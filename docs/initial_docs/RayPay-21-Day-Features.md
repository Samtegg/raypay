# RayPay: Features to Build in 21 Days

Fri 18 Dec 2026 to Thu 7 Jan 2027. Each feature ships as a vertical slice: database changes, API, screen, and tests. Days 7 and 14 are buffer days.

## Week 1: foundation and sign-in (days 1 to 7)

| Day | Feature | What it includes |
| --- | --- | --- |
| 1 | Project foundation | Expo project, TypeScript strict, NativeWind, Expo Router, ESLint, Prettier, Husky, env validation, development build |
| 2 | Theme and base components | Theme tokens from the kit (light and dark), fonts, Text, Button, Input, Screen, Card |
| 3 | Shared components | Keypad, PinDots, OTPInput (6 boxes), Avatar, ListItem, BottomSheet, Skeleton, ErrorBoundary, OfflineBanner, DemoNotice |
| 4 | Backend foundation | Supabase local setup, tables, ledger, signup trigger (profile and wallet), RLS and grants, generated types, CI skeleton |
| 5 | Onboarding and sign-in | Welcome, Sign in with email, Verify code (6 digits, resend timer, attempt cap), custom SMTP, session in SecureStore, route guards |
| 6 | PIN and app lock | `set_pin` and `verify_pin` functions, Set PIN screen, lock screen, Face ID, lock after background, 5-try lockout, pgTAP tests |
| 7 | Buffer | Auth tests, demo account for reviewers, catch-up |

## Week 2: wallet and send money (days 8 to 14)

| Day | Feature | What it includes |
| --- | --- | --- |
| 8 | Home | Balance card, recent activity, live balance through Realtime, skeletons |
| 9 | Transactions | Paginated list, detail screen, receipt share |
| 10 | Recipient lookup | `find_recipient` (rate limited, masked name), Recipient screen, contact suggestions |
| 11 | Transfer engine and amount | `transfer_money` (atomic, idempotent), pgTAP tests, concurrency script, Amount screen with limits |
| 12 | Confirm and result | PIN confirm sheet, Sending, Success and Failure screens, idempotency key, friendly error messages |
| 13 | Send tests and push | RNTL and Maestro tests for the send flow, push notification to the receiver through an Edge Function |
| 14 | Buffer | CI green, fix whatever slipped |

<div style="page-break-before: always"></div>

## Week 3: extras, polish, ship (days 15 to 21)

| Day | Feature | What it includes |
| --- | --- | --- |
| 15 | Top up | `topup_wallet`, demo top up from a demo card, screens |
| 16 | Pay bills | Demo providers and categories, `pay_bill`, demo token, screens |
| 17 | Profile | Name and avatar, language, Change PIN, forgot-PIN reset, Face ID toggle, FAQ, Terms and Privacy |
| 18 | Safety and cleanup | Delete account (anonymise and disable), jailbreak and root warning banner, Coming soon screens (Cards, Scan, Chat), offline handling |
| 19 | Polish | Animations, haptics, accessibility, dark mode pass, Naira formatting check on iOS and Android, "Succes" typo fix |
| 20 | Hardening | Maestro flows (sign in, send, top up), ledger invariant check, Sentry, security checklist pass |
| 21 | Release | EAS builds, TestFlight or internal testing, prod Supabase with backups, README, architecture diagram, demo video |

## Not in these 21 days

- **Coming soon:** Cards, Scan, and Chat share one placeholder screen and are built later.
- **Skipped extras:** certificate pinning, Storybook, feature flags, analytics.
- **Out of scope:** real payments, identity checks, SMS codes. The app uses demo money in Naira and email codes only.

## If time runs short

Cut polish on day 19 first. Do not cut tests or the security checks.
