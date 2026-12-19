# RayPay build plan: timeline and features

Dec 18, 2026 · Osime Simon

## Overview

RayPay, a mobile wallet app with demo money in Naira, is built in 21 days, from Fri 18 Dec 2026 to Thu 7 Jan 2027. Each feature ships as a vertical slice: database changes, API, screen, and tests, before the next one starts.

- **Stack:** Expo, TypeScript, Expo Router, NativeWind, TanStack Query, Zustand, React Hook Form with Zod, and Supabase (Postgres, email OTP, Realtime, Edge Functions).
- **Pace:** 5 to 6 focused hours a day. Days 7 and 14 are the only slack.
- **Design source:** the free RayPay Wallet UI Kit from the Figma Community, light and dark themes.
- **Detail:** the frontend and backend specs hold folder structure, packages, SQL, and security rules.

## Timeline

Week 1 builds the foundation and sign-in, week 2 the wallet and send money, and week 3 the extras, polish, and release.

### Week 1: foundation and sign-in

| Day | Date | Build |
| --- | --- | --- |
| 1 | Fri 18 Dec | Expo project, TypeScript strict, NativeWind, Expo Router, lint, Husky, env validation, development build |
| 2 | Sat 19 Dec | Theme tokens from the kit (light and dark), fonts, Text, Button, Input, Screen, Card |
| 3 | Sun 20 Dec | Keypad, PinDots, OTPInput, Avatar, ListItem, BottomSheet, Skeleton, ErrorBoundary, OfflineBanner, DemoNotice |
| 4 | Mon 21 Dec | Supabase local setup, tables, signup trigger, RLS and grants, generated types, CI skeleton |
| 5 | Tue 22 Dec | Welcome, Sign in, Verify code with email OTP, custom SMTP, session in SecureStore, route guards |
| 6 | Wed 23 Dec | `set_pin` and `verify_pin`, Set PIN screen, lock screen, Face ID, app lock, pgTAP tests for PIN and RLS |
| 7 | Thu 24 Dec | Buffer, auth tests, demo account |

### Week 2: wallet and send money

| Day | Date | Build |
| --- | --- | --- |
| 8 | Fri 25 Dec | Home with balance card, realtime updates, skeletons (light day) |
| 9 | Sat 26 Dec | Transactions list with pagination, detail screen, receipt share |
| 10 | Sun 27 Dec | `find_recipient`, Recipient screen, contact suggestions |
| 11 | Mon 28 Dec | `transfer_money`, its pgTAP tests, the concurrency script, Amount screen and limits |
| 12 | Tue 29 Dec | PIN confirm sheet, Sending, Success and Failure screens, idempotency, error messages |
| 13 | Wed 30 Dec | Send flow tests (RNTL and Maestro), push notifications through the Edge Function |
| 14 | Thu 31 Dec | Buffer, CI green, fix whatever slipped |

### Week 3: extras, polish, ship

| Day | Date | Build |
| --- | --- | --- |
| 15 | Fri 1 Jan | Top up (`topup_wallet` and screens) |
| 16 | Sat 2 Jan | Pay bills (provider seed, `pay_bill`, screens) |
| 17 | Sun 3 Jan | Profile, language, Change PIN, forgot-PIN reset, FAQ, Terms and Privacy |
| 18 | Mon 4 Jan | Delete account, jailbreak banner, Coming soon screens, offline handling |
| 19 | Tue 5 Jan | Animations, haptics, accessibility, dark mode pass, Naira check on iOS and Android, “Succes” typo fix |
| 20 | Wed 6 Jan | Maestro flows, ledger invariant check, Sentry, security checklist pass |
| 21 | Thu 7 Jan | EAS builds, TestFlight or internal testing, prod Supabase with backups, README, architecture diagram, demo video |

## Features to build

The first release covers sign-in, a PIN-protected wallet, send money, and two demo money flows. Every feature includes its backend piece, screens, and tests.

| Area | What gets built | Days |
| --- | --- | --- |
| Foundation | Expo project, TypeScript strict, NativeWind, Expo Router, lint and commit hooks, env validation, CI | 1, 4 |
| Design system | Theme tokens (light and dark), Text, Button, Input, Card, Keypad, PinDots, OTPInput, Avatar, ListItem, BottomSheet, Skeleton, ErrorBoundary, OfflineBanner, DemoNotice | 2, 3 |
| Onboarding and sign-in | Welcome, email OTP with 6-digit code, resend timer and attempt cap, session in SecureStore, route guards | 5 |
| PIN and app lock | Required PIN after first sign-in, server check with 5-try lockout, lock screen, Face ID, lock after background, forgot-PIN reset | 6, 17 |
| Home | Balance card, recent activity, live balance through Realtime | 8 |
| Transactions | Paginated list, detail screen, receipt share | 9 |
| Send money | Recipient by email with masked name, amount keypad with limits, PIN confirm, sending, success and failure, idempotency | 10 to 13 |
| Notifications | Push notification to the receiver through an Edge Function | 13 |
| Top up | Demo top up from a demo card | 15 |
| Pay bills | Demo providers and categories, demo payment with token | 16 |
| Profile | Name and avatar, language, Change PIN, Face ID toggle, FAQ, Terms and Privacy, Delete account | 17, 18 |
| Safety and offline | Jailbreak and root warning banner, offline banner and handling, Coming soon screens | 18 |
| Polish | Animations, haptics, accessibility, dark mode pass, Naira formatting check, typo fix | 19 |
| Backend | Tables, ledger, signup trigger, RLS and grants, PIN and money functions, realtime, account deletion | 4, 6, 11, 18 |
| Quality | Jest and RNTL, pgTAP, concurrency script, Maestro flows, ledger invariant check, Sentry | 6, 11, 13, 20 |
| Release | EAS builds, TestFlight or internal testing, prod Supabase with backups, README, architecture diagram, demo video | 21 |

## Not in the first release

Cards, Scan, and Chat stay as Coming soon screens until the core app is done.

- **Coming soon:** the Cards screen and the Scan and Chat tabs share one placeholder screen and are built later.
- **Skipped extras:** certificate pinning, Storybook, feature flags, and analytics.
- **Out of scope:** real payments, identity checks, and SMS codes. The app uses demo money and email codes only.

## Buffers, risks, and open decisions

If a day is lost, cut polish on day 19 before touching tests or security. Days 7 and 14 absorb normal slippage.

| Risk | Fallback |
| --- | --- |
| OTP emails are slow or land in spam | Set up custom SMTP on day 5 and test in a real inbox. Use the demo account meanwhile. |
| Jailbreak detection needs a development build | Create the development build on day 1, not day 18 |
| TestFlight or store review takes longer than expected | Ship an internal testing build on day 21 and record the demo video from it |
| Money logic has a concurrency bug | The concurrency script and ledger invariant check run in CI from day 11 |

Open decisions:

- Daily transfer limit. The defaults cap only a single transaction at 500,000 NGN.
- Which bill providers and categories to seed.
- Whether the demo login ships in the production build or only in staging.
- The exact check that allows PIN reset only right after an OTP sign-in.
