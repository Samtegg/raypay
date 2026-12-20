# RayPay Wallet App

A mobile wallet app with demo money in Naira, built in 21 days with **no agentic AI and no vibe coding. I write the code myself and understand every line.**

> **Status:** Day 1 of 21 done. Setup is complete and features start on day 2.
> **Follow the build:** _add playlist link_

**Disclaimer:** This is a portfolio demo. It uses demo money only, and no real money moves.

## What it will do

- Sign in with a 6-digit email code
- Set a 4-digit PIN, checked on the server
- Start with 50,000 NGN of demo money
- See your balance update live
- Send money to another user by email
- Browse transaction history
- Top up and pay bills (demo flows)
- Delete your account

Cards, Scan, and Chat will show Coming soon screens.

## Design credits

UI adapted from the free [Wallet UI Kit by RayPay](https://www.figma.com/community/file/1627787511134659176/wallet-ui-kit) on the Figma Community. Designer: _add name and link, and check the kit's licence_.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Expo (New Architecture), React Native, TypeScript (`strict: true`) |
| Navigation | Expo Router (`src/app`) |
| Styling | NativeWind v4 (Tailwind CSS) |
| Backend and auth | Supabase JS (email OTP and RPCs) |
| Validation and state | Zod, React Hook Form, TanStack Query, Zustand |
| Quality and CI | ESLint, Prettier, Husky, lint-staged, commitlint, EAS Build |

Packages are added when a feature needs them, so the list grows through the build log.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables. Copy `.env.example` to `.env` and fill in your Supabase credentials:

   ```bash
   cp .env.example .env
   ```

3. Start the development server:

   ```bash
   npx expo start --clear
   ```

Some features (such as device integrity checks) do not run in Expo Go. For those, use a development build:

```bash
npx expo run:android
```

An EAS development build for Android is also supported.

### Environment variables

| Name | Purpose |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon (public) key |

These are checked with Zod in `src/lib/env.ts`. The app stops with a clear error if one is missing. Never commit `.env`.

## Project structure

```
src/app/          screens and navigation (Expo Router)
src/components/   shared UI components
src/features/     feature code: auth, wallet, send, bills, profile
src/lib/          Supabase client, env validation, helpers
docs/             PRD, specs, API reference, test cases
supabase/         migrations, functions, tests (from day 4)
```

## Code quality

- TypeScript strict mode is on.
- ESLint and Prettier run on staged files before every commit.
- Commit messages follow Conventional Commits, and a bad message blocks the commit.

## How money will work

- Amounts are whole kobo (50,000 NGN is `5000000`), never decimals.
- Balances come from a ledger of transactions.
- Sending money is one atomic database function with an idempotency key, so a double tap never charges twice.
- Limits: 100 to 500,000 NGN per transfer.

## Security

- The server checks the PIN. 5 wrong tries lock it for 15 minutes.
- Row-level security: users read only their own rows.
- Recipient lookup is rate limited and shows a masked name.
- No secrets in the repo.

## Documentation

Planning documents live in [`docs/`](docs/):

- Product requirements, definition of done, and decision log
- Frontend spec and backend spec
- API reference
- 21-day build plan and feature list
- Test cases

## Build log

| Day | Focus | Summary |
| --- | --- | --- |
| 1 | Project setup and dev build | Configured Expo Router (`src/app`), TypeScript strict mode, NativeWind v4, ESLint, Prettier, Husky, lint-staged, commitlint, Zod environment validation (`src/lib/env.ts`), the base `src/` folder structure, and an EAS Android development build. |
| 2 | Theme and base components | |

## Licence

Add a `LICENSE` file before sharing widely.
