create extension if not exists pgcrypto with schema extensions;

create type public.tx_type as enum ('transfer', 'topup', 'bill');
create type public.tx_status as enum ('pending', 'success', 'failed');
create type public.ledger_direction as enum ('debit', 'credit');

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
  type public.tx_type not null,
  status public.tx_status not null default 'success',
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
    and sender_wallet_id <> receiver_wallet_id
  ))
);

create table public.ledger_entries (
  id bigint generated always as identity primary key,
  transaction_id uuid not null references public.transactions(id),
  wallet_id uuid not null references public.wallets(id),
  direction public.ledger_direction not null,
  amount bigint not null check (amount > 0),
  balance_after bigint not null check (balance_after >= 0),
  created_at timestamptz not null default now()
);

create table public.bill_providers (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  active boolean not null default true
);

create table public.bill_payments (
  transaction_id uuid primary key references public.transactions(id),
  provider_id uuid not null references public.bill_providers(id),
  account_ref text not null,
  token text
);

create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  expo_token text not null unique,
  platform text not null,
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id),
  event text not null,
  device jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index on public.transactions (sender_wallet_id, created_at desc);
create index on public.transactions (receiver_wallet_id, created_at desc);
create index on public.ledger_entries (wallet_id, id desc);

create function public.new_reference() returns text
language sql as $$
  select 'RP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
$$;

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

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.transactions enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.bill_providers enable row level security;
alter table public.bill_payments enable row level security;
alter table public.push_tokens enable row level security;
alter table public.audit_log enable row level security;

revoke all on all tables in schema public from anon, authenticated;

grant select (id, email, full_name, avatar_url, has_pin, created_at)
  on public.profiles to authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;
grant select on public.wallets, public.transactions, public.ledger_entries,
  public.bill_providers, public.bill_payments to authenticated;
grant select, insert, delete on public.push_tokens to authenticated;

create policy "own profile read" on public.profiles
  for select using (id = auth.uid());

create policy "own profile update" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid());

create policy "own wallet" on public.wallets
  for select using (user_id = auth.uid());

create policy "own transactions" on public.transactions
  for select using (
    exists (
      select 1 from public.wallets w
      where w.user_id = auth.uid()
        and w.id in (sender_wallet_id, receiver_wallet_id)
    )
  );

create policy "own ledger" on public.ledger_entries
  for select using (
    exists (
      select 1 from public.wallets w
      where w.user_id = auth.uid()
        and w.id = wallet_id
    )
  );

create policy "active providers" on public.bill_providers
  for select using (active);

create policy "own bill payments" on public.bill_payments
  for select using (
    exists (
      select 1 from public.transactions t
      join public.wallets w on w.id = t.sender_wallet_id
      where t.id = transaction_id
        and w.user_id = auth.uid()
    )
  );

create policy "own push tokens" on public.push_tokens
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

