# RayPay

A mobile wallet app with demo money in Naira, built in 21 days with no agentic AI and no vibe coding. I write the code myself and understand every line.

> Status: in progress. Day 1 of 21 started Fri 18 Dec 2026.

## What it does

- Sign in with a 6-digit email code
- Set a 4-digit PIN (checked on the server)
- Start with 50,000 NGN of demo money
- See your balance update live
- Send money to another user by email
- Browse transaction history
- Top up and pay bills (demo flows)
- Delete your account

Cards, Scan, and Chat show Coming soon screens.

## Demo

- Video: _add link on day 21_
- Build series: _add playlist link_
- Test accounts: _add demo logins on day 21_

## Stack

Expo, TypeScript (strict), Expo Router, NativeWind, TanStack Query, Zustand, React Hook Form with Zod, Supabase (Postgres, Auth, Realtime, Edge Functions), Jest, React Native Testing Library, Maestro, Sentry, EAS.

## Design

Free "Wallet UI Kit" by RayPay from the Figma Community: https://www.figma.com/community/file/1627787511134659176/wallet-ui-kit

## Getting started

```bash
git clone <repo-url>
cd raypay
npm install
cp .env.example .env   # add your Supabase URL and anon key
npx expo start
```

Requirements: Node LTS, a Supabase project, and a development build for jailbreak detection (not available in Expo Go).

## Project structure

```
app/            screens and navigation (Expo Router)
src/components  shared UI components
src/features    feature code (auth, wallet, send, bills, profile)
src/lib         Supabase client, helpers, money formatting
supabase/       migrations, functions, tests, seed.sql
```

## How money works

- Amounts are whole kobo (50,000 NGN is `5000000`), never decimals.
- Balances come from a ledger of transactions.
- `transfer_money` runs in one database transaction and uses an idempotency key, so a double tap never charges twice.
- Limits: 100 to 500,000 NGN per transfer.

## Security

- The server checks the PIN. 5 wrong tries lock it for 15 minutes.
- Row-level security: users only read their own rows.
- Recipient lookup is rate limited and returns a masked name.
- No secrets in the repo.

## Tests

```bash
npm test                 # unit and component tests
supabase test db         # database tests
maestro test e2e         # end-to-end flows
```

## Build log

| Day | Date | What I built |
| --- | --- | --- |
| 1 | 18 Dec | Project setup and intro video |
| 2 | 19 Dec | |

## Docs

PRD, frontend spec, backend spec, API reference, and test cases live in `docs/`.

## Licence and credits

Design: Wallet UI Kit by RayPay (check the kit's licence before publishing). Code: MIT, add a LICENSE file.
