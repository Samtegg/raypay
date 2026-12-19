# RayPay PRD, definition of done, and decision log

Dec 19, 2026 · Osime Simon

## Overview

RayPay is a mobile wallet app with demo money in Naira, built in 21 days (Fri 18 Dec 2026 to Thu 7 Jan 2027) as a portfolio project, with no agentic AI and no vibe coding.

**Problem.** Most portfolio apps stop at lists and forms. This one handles the hard parts of a fintech app: moving money safely, protecting a PIN, and keeping balances correct.

**What it does.** A user signs in with a 6-digit email code, sets a 4-digit PIN, and receives a 50,000 NGN welcome bonus. They can see their balance update live, send money to another user by email, browse their history, and run demo top-up and bill-payment flows.

**Who it is for.**

| Audience | What they get from it |
| --- | --- |
| Hiring managers and recruiters | A working, tested app with a public repo and a README to judge your skills |
| People watching the 21-day series | A real build they can follow, day by day |
| Demo users | Two test accounts they can use to send demo money to each other |

The design is the free “Wallet UI Kit” by RayPay from the Figma Community. The backend is Supabase and the styling is NativeWind.

## Goals and non-goals

The app succeeds if a stranger can sign in, send demo money, and trust that the numbers are right.

**Goals**

1. A working end-to-end app running on a real phone by day 21.
2. Money is always correct: no double charge, no negative balance, every change recorded in a ledger.
3. Security is visible: the server checks the PIN, row-level security protects data, lookups are rate limited.
4. Every feature has tests, and the key flows are covered by automated tests.
5. 21 short build videos, one per day, posted publicly.
6. You write and understand every line of code.

**Non-goals**

- Real money, real banks, or any regulated activity
- Identity checks (KYC)
- Cards, QR scanning, and chat (shown as Coming soon screens only)
- A web or admin app
- More than one currency

## Scope

Everything below ships in the 21 days. Days 7 and 14 are buffer days.

| Feature | Type | Day built |
| --- | --- | --- |
| Project setup, theme, shared components | Real | 1 to 3 |
| Database tables, trigger, security rules | Real | 4 |
| Onboarding and email-code sign-in | Real | 5 |
| PIN and app lock | Real | 6 |
| Home with live balance | Real | 8 |
| Transaction list and details | Real | 9 |
| Recipient lookup | Real | 10 |
| Send money, PIN confirm, success and failure | Real | 11 to 12 |
| Push notifications for received money | Real | 13 |
| Top up | Demo flow | 15 |
| Pay bills | Demo flow | 16 |
| Profile, language, change PIN, forgot PIN, FAQ, legal | Real | 17 |
| Delete account, jailbreak banner, offline handling | Real | 18 |
| Cards, Scan, Chat | Coming soon screen | 18 |

If time runs short, cut in this order: Pay bills, push notifications, language switch.

## User stories and acceptance criteria

Each story is done only when its acceptance criteria pass. The test cases doc has the detailed cases.

| ID | As a user, I want to | Acceptance criteria |
| --- | --- | --- |
| US-1 | Sign in with my email | A 6-digit code arrives by email and signs me in. A wrong or expired code shows an error. |
| US-2 | Protect my money with a PIN | I set a 4-digit PIN after my first sign-in. 5 wrong tries lock it for 15 minutes. |
| US-3 | Start with some money to try | A new account gets 50,000 NGN, shown in my history as a top-up. |
| US-4 | See my balance live | The balance changes without a refresh when money arrives. |
| US-5 | Browse my history | I see my transactions newest first, loaded a page at a time, and can open one. |
| US-6 | Find a friend to pay | Typing their email shows their first name and initial only. An unknown email shows a clear message. |
| US-7 | Send money safely | Amounts under 100 or over 500,000 NGN are refused. I confirm with my PIN. A double tap sends once. A failed send changes no balance. |
| US-8 | Know when I get paid | The receiver gets a push notification and sees the payment in their history. |
| US-9 | Top up and pay a bill | The demo flows update my balance and history with the same safety rules as sending. |
| US-10 | Recover a forgotten PIN | I can reset it after proving my email again. |
| US-11 | Delete my account | My personal details are removed. The payment records stay, anonymised. |
| US-12 | Use the app offline without surprises | The app shows an offline notice and blocks sending until I am back online. |

## Success criteria, risks, and open decisions

**Success on day 21 means:**

- All 12 user stories pass on a real phone.
- Every test in the test cases doc that applies to built features passes.
- The ledger check shows every balance equals the sum of its transactions.
- The repo is public with a README, and 21 videos are posted.

**Risks**

| Risk | Fallback |
| --- | --- |
| 21 days is tight | Buffer days 7 and 14, and the cut order in the Scope section |
| The SQL in the backend spec has not been run | Run and test it on day 4, with database tests before the send flow |
| Jailbreak detection needs a development build, not Expo Go | Set up the development build early in week 3, or cut the banner |
| Daily videos slow the build | Keep videos simple, and use spare videos on buffer days |

**Open decisions**

- Is there a daily transfer limit on top of the per-transfer limit?
- Which bill providers to seed (airtime, electricity, TV)?
- Does the hidden demo login ship in production?
- What exact JWT check should `reset_pin` use to confirm a fresh email sign-in?

## Definition of done

A day’s work counts as done only when every box below is ticked.

**Per feature**

- [ ] I typed the code myself and can explain every line
- [ ] TypeScript strict passes with no errors, and lint is clean
- [ ] The feature matches its Figma screen, in light and dark mode
- [ ] Loading, empty, and error states exist
- [ ] Its test cases pass (unit or database tests for logic, a Maestro flow for key journeys)
- [ ] I tried it by hand on a real phone
- [ ] No secrets or real data in code, screenshots, or the recording
- [ ] Committed in small commits with clear messages, and the README log updated
- [ ] The day’s video is recorded, captioned, and posted

**Per release (day 21)**

- [ ] All user stories pass
- [ ] The ledger check passes on the production database
- [ ] A production build is installable (TestFlight or internal track)
- [ ] README covers setup, architecture, and a demo link
- [ ] Demo video and playlist are published

## Decision log

Add a row whenever you choose something that would be hard to change later.

| Decision | Choice | Why |
| --- | --- | --- |
| App framework | Expo with TypeScript strict and Expo Router | Fast setup, one codebase, typed navigation |
| Styling | NativeWind | Utility classes match the Figma tokens, and you chose it |
| Backend | Supabase (Postgres, Auth, Realtime, Edge Functions) | Real database and security rules without running a server |
| Build order | Vertical slices: one screen plus its backend at a time | Each day ends with something that works end to end |
| Sign-in | Email code, 6 digits | No passwords to store, and simple to demo |
| PIN | Checked on the server, 4 digits, 5 tries then 15-minute lock | A phone can be tampered with, a server cannot |
| Money format | Whole kobo in a bigint, NGN, locale en-NG | No rounding errors |
| Balances | Calculated from a ledger of transactions | The history always explains the balance |
| Sending money | One atomic function with an idempotency key | No double charge, no half-finished transfer |
| Welcome bonus | Recorded as a top-up transaction | Ledger stays complete |
| Account deletion | Anonymise and soft-delete, keep the ledger | Records stay consistent without keeping personal data |
| Extra screens | Top up and Pay bills as demo flows, the rest Coming soon | Fits 21 days |
| Coding rule | No agentic AI and no vibe coding, I write the code myself | The story of the series |
| Video format | 9:16, 60 to 90 seconds, one export for all platforms | Less editing work |
