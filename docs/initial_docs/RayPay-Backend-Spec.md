# RayPay Backend Spec

Backend for the RayPay wallet app. Supabase (Postgres, Auth, Realtime, Edge Functions). Portfolio demo with demo money, built to enterprise standards. The frontend is in `RayPay-Frontend-Spec.md`.

## 1. Principles

- **The server is the source of truth.** The app validates for UX only. Every rule is enforced again in the database.
- **Money is `bigint` in kobo.** Currency is NGN. Never floats.
- **Clients never write money tables.** Wallets, transactions, and ledger change only through `SECURITY DEFINER` functions.
- **Every money action is atomic and idempotent.** One Postgres transaction, one idempotency key per attempt.
- **The ledger is append-only.** A wallet balance must always equal the sum of its ledger entries.
- **Least privilege.** Revoke everything by default, then grant only what the app needs.

## 2. Stack and environments

| Piece | Choice |
| --- | --- |
| Database | Supabase Postgres, SQL migrations |
| Auth | Supabase Auth, email OTP (6 digits) |
| Realtime | Postgres changes on `wallets` and `transactions` |
| Server code | Postgres functions (money rules), Edge Functions (push, account deletion) |
| Types | `supabase gen types typescript` into `src/services/database.types.ts` |
| Tests | pgTAP (database), a concurrency script, Jest for the app |
| Email | Custom SMTP (Resend or similar). Supabase's default sender is rate limited and only suits development. |

Three environments: **local** (Supabase CLI with Docker), **staging**, and **prod**. Each has its own Supabase project and its own keys. Only the project URL and anon key ship in the app. The service-role key never leaves the server or CI.

## 3. Repo layout

```
supabase/
├─ config.toml                 # local config: auth, OTP length, rate limits
├─ migrations/                 # timestamped SQL, one concern per file
│  ├─ 0001_extensions_enums.sql
│  ├─ 0002_tables.sql
│  ├─ 0003_functions.sql
│  ├─ 0004_triggers.sql
│  ├─ 0005_rls_and_grants.sql
│  └─ 0006_realtime.sql
├─ functions/
│  ├─ notify-transaction/      # push notification
│  └─ delete-account/          # anonymise and disable the account
├─ tests/                      # pgTAP files
└─ seed.sql                    # local demo data and the demo account
```

## 4. Auth

- Email OTP only. Set the OTP length to 6 and the expiry to 10 minutes in the auth settings.
- Keep Supabase's built-in OTP rate limits on, and add the app-side resend timer and attempt cap.
- A trigger on `auth.users` creates the profile and the wallet (see 6.2).
- Session lives in SecureStore through the Supabase client adapter.
- **Demo account:** a recruiter can't easily receive an OTP. Seed one user with email and password, enable the password provider, and expose it in the app behind a hidden entry (long-press on the logo). Document it in the README.

## 5. User flow

New user: Welcome, Sign in, Verify OTP, Set PIN, Home. Returning user with a session: Lock screen (Face ID or PIN), Home. From Home: Send money, Top up, Pay bills, History, Profile.

Send money: Recipient, Amount, Confirm PIN, Sending, Result.

Failure paths that the backend must support:

| Case | Behaviour |
| --- | --- |
| OTP wrong or expired | Auth error, user can resend |
| 5 wrong PINs | PIN locked for 15 minutes, `verify_pin` returns `locked` |
| Recipient not found or is yourself | `RECIPIENT_NOT_FOUND` or `SELF_TRANSFER` |
| Not enough money | `INSUFFICIENT_FUNDS`, nothing is written |
| Network drops mid-send | Re-submit with the same idempotency key. The server returns the original result. |
| Double tap | Same key, same result, no second debit |
| Session expired | `NOT_AUTHENTICATED`, app signs the user out |

## 6. Data model

### 6.1 Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `profiles` | id (= auth user id), email (unique), full_name, avatar_url, pin_hash, pin_attempts, pin_locked_until, pin_verified_until, has_pin (generated), deleted_at, created_at, updated_at | The client can never read the PIN columns |
| `wallets` | id, user_id (unique), currency, balance, created_at | `balance >= 0` check. One wallet per user. |
| `transactions` | id, type (`transfer`, `topup`, `bill`), status, amount, currency, sender_wallet_id, receiver_wallet_id, initiator_id, idempotency_key, reference (unique), note, metadata, created_at | Unique on (initiator_id, idempotency_key) |
| `ledger_entries` | id, transaction_id, wallet_id, direction (`debit`, `credit`), amount, balance_after, created_at | Append-only. Two rows per transfer. |
| `bill_providers` | id, category, name, active | Airtime, data, electricity, TV are examples |
| `bill_payments` | transaction_id, provider_id, account_ref, token | Demo token for demo |
| `push_tokens` | id, user_id, expo_token (unique), platform, created_at | |
| `audit_log` | id, user_id, event, device (jsonb), created_at | Sign-ins, PIN failures, transfers, lookups. Never edited. |

### 6.2 Schema migration

```sql
create extension if not exists pgcrypto with schema extensions;

create type tx_type as enum ('transfer', 'topup', 'bill');
create type tx_status as enum ('pending', 'success', 'failed');
create type ledger_direction as enum ('debit', 'credit');

create table public.profiles (
  id uuid primary key references auth.users(id),
  email text not null unique,
  full_name text,
  avatar_url text,
  pin_hash text,
  pin_attempts int not null default 0,
  pin_locked_until timestamptz,
  pin_verified_until timestamptz,
  has_pin boolean generated always as (pin_hash is not null) stored,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id),
  currency text not null default 'NGN',
  balance bigint not null default 0 check (balance >= 0),
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  type tx_type not null,
  status tx_status not null default 'success',
  amount bigint not null check (amount > 0),
  currency text not null default 'NGN',
  sender_wallet_id uuid references public.wallets(id),
  receiver_wallet_id uuid references public.wallets(id),
  initiator_id uuid not null references public.profiles(id),
  idempotency_key uuid not null,
  reference text not null unique,
  note text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (initiator_id, idempotency_key),
  check (type <> 'transfer' or (
    sender_wallet_id is not null
    and receiver_wallet_id is not null
    and sender_wallet_id <> receiver_wallet_id))
);

create table public.ledger_entries (
  id bigint generated always as identity primary key,
  transaction_id uuid not null references public.transactions(id),
  wallet_id uuid not null references public.wallets(id),
  direction ledger_direction not null,
  amount bigint not null check (amount > 0),
  balance_after bigint not null check (balance_after >= 0),
  created_at timestamptz not null default now()
);

create index on public.transactions (sender_wallet_id, created_at desc);
create index on public.transactions (receiver_wallet_id, created_at desc);
create index on public.ledger_entries (wallet_id, id desc);

create function public.new_reference() returns text
language sql as $$
  select 'RP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
$$;
```

### 6.3 Signup trigger

Creates the profile and a wallet. The welcome balance is recorded as a top-up so the ledger always matches the balance.

```sql
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_wallet uuid;
  v_tx uuid;
  v_bonus constant bigint := 5000000;  -- 50,000 NGN in kobo
begin
  insert into profiles (id, email) values (new.id, lower(new.email));

  insert into wallets (user_id, balance) values (new.id, v_bonus)
  returning id into v_wallet;

  insert into transactions (type, amount, receiver_wallet_id, initiator_id,
                            idempotency_key, reference, note)
  values ('topup', v_bonus, v_wallet, new.id, gen_random_uuid(),
          new_reference(), 'Welcome bonus')
  returning id into v_tx;

  insert into ledger_entries (transaction_id, wallet_id, direction, amount, balance_after)
  values (v_tx, v_wallet, 'credit', v_bonus, v_bonus);

  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
```

## 7. Functions (the API for money and PIN)

The app calls these with `supabase.rpc(...)`. Errors are raised as plain codes (`INSUFFICIENT_FUNDS`) so the app can map each to a translated message.

| Function | Purpose |
| --- | --- |
| `set_pin(p_pin)` | First PIN only. Four digits, rejects trivial sequences, stores a bcrypt hash. |
| `change_pin(p_old, p_new)` | Requires the current PIN |
| `reset_pin(p_new)` | After "forgot PIN". Allowed only if the session was authenticated by OTP in the last 5 minutes (check the `amr` claim timestamp in the JWT). |
| `verify_pin(p_pin)` | Returns `ok`, `invalid`, `locked`, or `no_pin`. On `ok` it opens a 60-second grant. |
| `find_recipient(p_email)` | Returns masked name and avatar, or nothing. Rate limited. |
| `transfer_money(...)` | Atomic transfer, needs a PIN grant |
| `topup_wallet(p_amount, p_key)` | Demo top up from the demo card. Capped per transaction. |
| `pay_bill(p_provider, p_account, p_amount, p_key)` | Demo bill payment with a generated token |
| `list_transactions(p_limit, p_before_created, p_before_id)` | Keyset pagination. Returns direction and counterparty name. |
| `register_push_token(p_token, p_platform)` | Upsert the device token |

### 7.1 Why PIN checking is a separate call

A function that raises an error rolls back everything it did, including the failed-attempt counter. So a wrong PIN inside `transfer_money` would never be counted. The fix is two calls: `verify_pin` records the attempt and returns a value (no error), and `transfer_money` then consumes the short grant it opened. This makes the PIN a real server gate, not just a phone check, which matters because a rooted device can skip any client-only check.

```sql
create function public.verify_pin(p_pin text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  select * into p from profiles where id = auth.uid() for update;
  if p.id is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if p.pin_hash is null then return 'no_pin'; end if;
  if p.pin_locked_until is not null and p.pin_locked_until > now() then
    return 'locked';
  end if;

  if p.pin_hash = crypt(p_pin, p.pin_hash) then
    update profiles
       set pin_attempts = 0,
           pin_locked_until = null,
           pin_verified_until = now() + interval '60 seconds'
     where id = p.id;
    return 'ok';
  end if;

  update profiles
     set pin_attempts = case when pin_attempts + 1 >= 5 then 0 else pin_attempts + 1 end,
         pin_locked_until = case when pin_attempts + 1 >= 5
                                 then now() + interval '15 minutes'
                                 else pin_locked_until end
   where id = p.id;
  insert into audit_log (user_id, event) values (p.id, 'pin_failed');
  return 'invalid';
end $$;
```

### 7.2 Transfer

```sql
create function public.transfer_money(
  p_recipient_email text,
  p_amount bigint,
  p_idempotency_key uuid,
  p_note text default null
) returns public.transactions
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_min constant bigint := 10000;       -- 100 NGN
  v_max constant bigint := 50000000;    -- 500,000 NGN
  v_existing public.transactions;
  v_recipient uuid;
  v_sender wallets;
  v_receiver wallets;
  v_tx public.transactions;
  v_sender_balance bigint;
  v_receiver_balance bigint;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if p_amount is null or p_amount < v_min or p_amount > v_max then
    raise exception 'INVALID_AMOUNT';
  end if;

  -- same key again: return the original result, do nothing else
  select * into v_existing from transactions
   where initiator_id = v_uid and idempotency_key = p_idempotency_key;
  if found then return v_existing; end if;

  -- consume the PIN grant opened by verify_pin
  update profiles set pin_verified_until = null
   where id = v_uid and pin_verified_until > now();
  if not found then raise exception 'PIN_REQUIRED'; end if;

  select id into v_recipient from profiles
   where email = lower(trim(p_recipient_email)) and deleted_at is null;
  if v_recipient is null then raise exception 'RECIPIENT_NOT_FOUND'; end if;
  if v_recipient = v_uid then raise exception 'SELF_TRANSFER'; end if;

  -- lock both wallets in a fixed order so two transfers cannot deadlock
  perform 1 from wallets
   where user_id in (v_uid, v_recipient)
   order by id for update;

  select * into v_sender from wallets where user_id = v_uid;
  select * into v_receiver from wallets where user_id = v_recipient;
  if v_sender.balance < p_amount then raise exception 'INSUFFICIENT_FUNDS'; end if;

  insert into transactions (type, status, amount, sender_wallet_id,
                            receiver_wallet_id, initiator_id, idempotency_key,
                            reference, note)
  values ('transfer', 'success', p_amount, v_sender.id, v_receiver.id, v_uid,
          p_idempotency_key, new_reference(), p_note)
  returning * into v_tx;

  update wallets set balance = balance - p_amount where id = v_sender.id
  returning balance into v_sender_balance;
  update wallets set balance = balance + p_amount where id = v_receiver.id
  returning balance into v_receiver_balance;

  insert into ledger_entries (transaction_id, wallet_id, direction, amount, balance_after)
  values (v_tx.id, v_sender.id,   'debit',  p_amount, v_sender_balance),
         (v_tx.id, v_receiver.id, 'credit', p_amount, v_receiver_balance);

  insert into audit_log (user_id, event) values (v_uid, 'transfer');
  return v_tx;

exception when unique_violation then
  -- two requests with the same key raced: return the winner
  select * into v_existing from transactions
   where initiator_id = v_uid and idempotency_key = p_idempotency_key;
  return v_existing;
end $$;
```

Top up and pay bill follow the same pattern: check the key, check limits, write the transaction and ledger row, update the balance. A top up credits the wallet. A bill payment debits it, and also needs the PIN grant.

### 7.3 Recipient lookup

`find_recipient(email)` returns only a first name with an initial and the avatar, and nothing if the email is unknown or is the caller's own. It writes a `recipient_lookup` row to `audit_log` and raises `RATE_LIMITED` after 20 lookups in 10 minutes. Without this, the endpoint lets anyone check which emails have accounts.

### 7.4 Limits

| Rule | Default |
| --- | --- |
| Minimum transfer | 100 NGN |
| Maximum per transaction | 500,000 NGN |
| Maximum single top up | 500,000 NGN |
| PIN | 4 digits (must match the app's PinDots), lock after 5 wrong tries for 15 minutes |
| PIN grant | 60 seconds, single use |

## 8. Security: RLS and grants

Turn everything off first, then grant back only what is needed. The PIN columns are not readable by the client, so a stolen session can't download the hash.

```sql
alter table profiles enable row level security;
alter table wallets enable row level security;
alter table transactions enable row level security;
alter table ledger_entries enable row level security;
alter table bill_providers enable row level security;
alter table push_tokens enable row level security;
alter table audit_log enable row level security;   -- no policies: nobody reads it

revoke all on all tables in schema public from anon, authenticated;

grant select (id, email, full_name, avatar_url, has_pin, created_at)
  on profiles to authenticated;
grant update (full_name, avatar_url) on profiles to authenticated;
grant select on wallets, transactions, ledger_entries, bill_providers to authenticated;
grant select, insert, delete on push_tokens to authenticated;

create policy "own profile read"   on profiles for select using (id = auth.uid());
create policy "own profile update" on profiles for update using (id = auth.uid());
create policy "own wallet"         on wallets  for select using (user_id = auth.uid());
create policy "own transactions"   on transactions for select using (
  exists (select 1 from wallets w
           where w.user_id = auth.uid()
             and w.id in (sender_wallet_id, receiver_wallet_id)));
create policy "own ledger"         on ledger_entries for select using (
  exists (select 1 from wallets w
           where w.user_id = auth.uid() and w.id = wallet_id));
create policy "active providers"   on bill_providers for select using (active);
create policy "own push tokens"    on push_tokens
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- functions: callable by signed-in users only
revoke execute on all functions in schema public from public, anon;
grant execute on function
  public.set_pin, public.change_pin, public.reset_pin, public.verify_pin,
  public.find_recipient, public.transfer_money, public.topup_wallet,
  public.pay_bill, public.list_transactions, public.register_push_token
  to authenticated;
```

Check the exact function signatures when writing the grant (Postgres needs the argument types). Every `SECURITY DEFINER` function sets `search_path` explicitly.

Other rules:

- Only the project URL and anon key go in `EXPO_PUBLIC_` variables. No service-role key in the app, ever.
- Keep `audit_log` entries for sign-in, PIN failure, transfer, lookup, and account deletion. Never store PINs, OTPs, or tokens in logs.
- Strip personal data (emails, amounts with names) before anything reaches Sentry.

## 9. Realtime and push

- Add `wallets` and `transactions` to the realtime publication. RLS applies, so each user only receives their own changes.
- The app subscribes after sign-in and updates the TanStack Query cache for balance and transactions.
- **Push:** a database webhook on `transactions` inserts calls the `notify-transaction` Edge Function. For a transfer it looks up the receiver's tokens in `push_tokens` and calls the Expo push API ("You received ₦X from Name"). Delete tokens that Expo reports as invalid.

## 10. Account deletion

Apple requires in-app account deletion when the app lets users create accounts. Because the ledger must stay intact, deletion means anonymise and disable, not delete rows:

1. Profile screen asks for the PIN and shows a confirmation.
2. The `delete-account` Edge Function (service role) checks the user, clears `full_name`, `avatar_url`, and `pin_hash`, sets the email to `deleted-<id>@raypay.invalid`, sets `deleted_at`, and deletes push tokens.
3. It then soft-deletes the auth user so foreign keys stay valid. Confirm the soft-delete option against the current Supabase admin API docs.
4. The app signs out and clears local storage.

## 11. Testing

| Layer | What to test |
| --- | --- |
| pgTAP: RLS | User A cannot read B's wallet, transactions, or ledger. Anon reads nothing. The client cannot select `pin_hash`. The client cannot update `wallets` or insert `transactions`. |
| pgTAP: functions | Transfer moves exactly the amount. Insufficient funds writes nothing. Self-transfer and unknown recipient fail. Same idempotency key twice gives one debit. A transfer without a PIN grant fails. |
| pgTAP: PIN | 5 wrong tries lock the PIN. A correct PIN resets the counter. A grant works once. |
| Concurrency script | Run 10 transfers in parallel from one wallet that can only afford 3. Exactly 3 succeed and the balance never goes below zero. Fire the same key 10 times at once and see one debit. |
| Ledger invariant | After every test run, this query must return zero rows. |

```sql
select w.id
from wallets w
left join (
  select wallet_id,
         sum(case direction when 'credit' then amount else -amount end) as total
  from ledger_entries group by wallet_id
) l on l.wallet_id = w.id
where w.balance <> coalesce(l.total, 0);
```

## 12. Migrations and CI

- Never edit a migration that has been applied. Add a new one.
- Local: `supabase start`, `supabase db reset` (applies migrations and `seed.sql`), `supabase test db`.
- Regenerate types after each schema change and commit them.
- GitHub Actions on every PR: `supabase db lint`, `supabase test db`, and a check that the generated types match what is committed.
- On merge to main: apply migrations to **staging**. Prod migrations run from a manual, approved workflow.
- Keep secrets in GitHub and Supabase secrets, never in the repo.

## 13. Operations

- **Backups:** turn on point-in-time recovery for prod, and write down how to restore.
- **Logs and alerts:** use the Supabase logs for database and Edge Function errors. Send app errors to Sentry.
- **Email:** use custom SMTP with a verified sender. Test that OTP emails arrive in a real inbox.
- **Cleanup:** a scheduled job removes expired PIN grants and old audit rows.

## 14. Required items (do not skip)

- [ ] All money columns are `bigint` kobo, with `balance >= 0` check
- [ ] Ledger entries for every balance change, and the invariant query passes
- [ ] `transfer_money` locks wallets in a fixed order and honours idempotency keys
- [ ] PIN checked on the server through `verify_pin`, with lockout
- [ ] RLS on every table, PIN columns hidden, no client writes to money tables
- [ ] `find_recipient` rate limited and returns masked data only
- [ ] pgTAP tests and the concurrency script in CI
- [ ] Separate local, staging, and prod projects
- [ ] Custom SMTP for OTP emails
- [ ] Account deletion that keeps the ledger
- [ ] Demo account for reviewers
- [ ] PITR backups on prod

## 15. Decisions and open items

**Decided**

- Supabase with email OTP, NGN in kobo, recipients found by email.
- PIN is checked on the server (`verify_pin`, then a 60-second single-use grant). The phone also keeps a local PIN gate for app lock.
- Ledger-based balances, with the welcome bonus recorded as a top up.
- Top up and Pay bills are demo flows with demo providers.
- Account deletion is anonymise and soft-delete.

**Open**

- Daily transfer limit (the defaults only cap a single transaction).
- Which bill providers and categories to seed.
- Whether the demo account is shown in the production build or only in staging.
- The exact JWT `amr` check for `reset_pin`. Confirm against current Supabase docs when you build it.
