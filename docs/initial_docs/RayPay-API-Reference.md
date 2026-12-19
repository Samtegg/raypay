# RayPay API reference

Dec 19, 2026 · Osime Simon

## Conventions

RayPay has no custom server. The app talks to Supabase, and every money or PIN action is a database function (RPC) that checks the rules itself. This is a contract draft: the SQL has not been run yet, so confirm each signature on the day you build it and update this doc.

| Item | Rule |
| --- | --- |
| Base URL | `https://<project-ref>.supabase.co` (one project for dev, one for production) |
| Headers | `apikey: <anon key>` and `Authorization: Bearer <user access token>` |
| Tables | `GET/PATCH /rest/v1/<table>`, filtered by row-level security |
| Functions (RPC) | `POST /rest/v1/rpc/<name>` with a JSON body |
| Edge functions | `POST /functions/v1/<name>` |
| Auth | `/auth/v1/...`, called through `supabase-js` |
| Money | Whole numbers in kobo. 50,000 NGN is `5000000`. Never decimals. |
| IDs and time | UUIDs, and ISO 8601 timestamps in UTC |
| Writes | Money and PIN tables cannot be written from the client. Only the functions below can change them. |
| Idempotency | Every transfer carries a client-made UUID `idempotency_key`. Repeating it returns the first result. |

Table names below (`profiles`, `wallets`, `transactions`) follow the backend spec.

## Auth and profile

Sign-in uses Supabase Auth with a 6-digit email code. A database trigger (`handle_new_user`) creates the profile and wallet and records the 50,000 NGN welcome bonus when a new user first verifies.

| Operation | Call | Input | Result |
| --- | --- | --- | --- |
| Request code | `auth.signInWithOtp` | `email` | Email with a 6-digit code |
| Verify code | `auth.verifyOtp` | `email`, `token`, `type: "email"` | Session (access and refresh token) |
| Refresh | handled by `supabase-js` | refresh token | New session |
| Sign out | `auth.signOut` | none | Session ends |
| Read profile | `GET /rest/v1/profiles?id=eq.<uid>` | none | Own profile only. PIN columns are never returned. |
| Update profile | `PATCH /rest/v1/profiles?id=eq.<uid>` | `full_name`, `language` | Updated profile |

**Errors:** a wrong or expired code returns an auth error. Show “That code is not right or has expired”, and offer to send a new one.

**Demo login:** a hidden email-and-password sign-in for app reviewers. Whether it ships in production is an open decision in the PRD.

## PIN

The server owns the PIN. It stores only a hash, counts wrong tries, and locks after 5 wrong tries for 15 minutes. `verify_pin` and `transfer_money` are separate calls because an error raised inside one transaction would roll back the wrong-try counter.

| RPC | Input | Result |
| --- | --- | --- |
| `set_pin` | `pin` (4 digits) | `{ status: "ok" }`. Fails if a PIN already exists. |
| `verify_pin` | `pin` | `{ status: "ok" \| "invalid" \| "locked" \| "no_pin", attempts_left?, locked_until? }`. On `ok`, opens a grant valid for 60 seconds and usable once. |
| `reset_pin` | `new_pin` | `{ status: "ok" }`. Needs a fresh email sign-in. The exact check is an open decision. |

**Client rules**

- Never send or store the PIN anywhere except in these calls.
- A local hash of the PIN is kept only to unlock the app on the same phone.
- On `locked`, show the time left and disable the keypad.

## Wallet and transactions

Both are read-only for the app. Row-level security returns only the signed-in user’s rows.

| Operation | Call | Notes |
| --- | --- | --- |
| Get balance | `GET /rest/v1/wallets?user_id=eq.<uid>&select=balance_kobo,currency` | Balance is derived from the ledger, never typed in by the client |
| List transactions | `GET /rest/v1/transactions?order=created_at.desc&limit=20&offset=0` | Page by `limit` and `offset`, 20 at a time |
| One transaction | `GET /rest/v1/transactions?id=eq.<id>` | Used by the details screen |
| Live updates | Realtime channel on `wallets` and `transactions` for the user | Updates the balance and list without a refresh |

**Transaction fields:** `id`, `type` (`top_up`, `transfer_in`, `transfer_out`, `bill`), `amount_kobo`, `status`, `counterparty_name` (first name and initial only), `reference`, `created_at`.

## Recipient lookup and transfer

| RPC | Input | Result |
| --- | --- | --- |
| `find_recipient` | `email` | `{ recipient_id, display_name }` with a masked name such as “Ada O.”. Rate limited to 20 lookups per 10 minutes. |
| `transfer_money` | `recipient_id`, `amount_kobo`, `idempotency_key`, optional `note` | `{ status: "ok", transaction_id, new_balance_kobo }` |

**What `transfer_money` does, in one transaction**

1. Consumes the 60-second PIN grant. No grant means no transfer.
2. Checks the amount is between 10,000 kobo (100 NGN) and 50,000,000 kobo (500,000 NGN).
3. Locks both wallets in a fixed order so two transfers cannot deadlock.
4. Refuses if the sender has too little money, or the recipient is the sender.
5. Writes the two ledger entries and updates both balances.
6. Returns the first result again if the same `idempotency_key` is sent twice.

**Error codes:** `pin_grant_required`, `amount_too_small`, `amount_too_large`, `insufficient_funds`, `recipient_not_found`, `self_transfer`, `rate_limited`. A failed call changes no balance.

## Top up and bills

Both are demo flows: no real payment happens. They still go through the ledger and the same safety rules. Function names here are proposed and not yet in the backend spec.

| RPC | Input | Result |
| --- | --- | --- |
| `top_up` | `amount_kobo`, `idempotency_key` | `{ status: "ok", transaction_id, new_balance_kobo }`. Adds money from a pretend card. |
| `list_bill_providers` | none | Providers such as airtime or electricity, with their fields. The provider list is an open decision. |
| `pay_bill` | `provider_id`, `account_ref`, `amount_kobo`, `idempotency_key` | `{ status: "ok", transaction_id, new_balance_kobo }`. Needs a PIN grant like a transfer. |

Shared error codes: `amount_too_small`, `amount_too_large`, `insufficient_funds` (bills only), `pin_grant_required` (bills only).

## Account deletion, limits, and errors

| Item | Detail |
| --- | --- |
| `delete_account` | Needs a PIN grant. Removes the email and name, anonymises the profile, soft-deletes the user, signs out, and keeps ledger rows. Returns `{ status: "ok" }`. |
| Push token | Saved in the profile after sign-in, and cleared on sign-out or deletion. |

**Limits**

| Limit | Value |
| --- | --- |
| Transfer amount | 100 to 500,000 NGN |
| PIN | 4 digits, 5 wrong tries, 15-minute lock |
| PIN grant | 60 seconds, single use |
| Recipient lookups | 20 per 10 minutes per user |
| Sign-in code | 6 digits |

**How the app handles errors**

| Response | App behaviour |
| --- | --- |
| Network failure | Show the offline notice and keep the form. Retry with the same `idempotency_key`. |
| `rate_limited` | Tell the user to wait and try again |
| `pin_grant_required` | Send the user back to the PIN screen |
| Unknown error | Show a generic message, log it to Sentry, and never show raw database text |
