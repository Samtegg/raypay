# RayPay explained simply

## What RayPay is

RayPay is a phone app that works like a digital wallet. You sign in, see how much money you have, and send some of it to a friend in a few taps. It is a practice project built to show how a real money app is made, so every naira in it is pretend.

## What you can do with it

- **Sign in with your email.** The app emails you a 6-digit code. There is no password to remember.
- **Set a PIN.** A 4-digit secret number that protects your money, like a card PIN.
- **See your balance and history.** Every payment you sent or received is listed, with a receipt you can share.
- **Send money.** Type a friend's email, enter an amount, confirm with your PIN, and they get the money straight away.
- **Top up and pay bills.** Add pretend money to your wallet and pay things like airtime or electricity, using made-up providers.
- **Choose your look and language.** Light or dark screens, and more than one language.

## How it keeps money safe

The app is built the way a real bank app would be, with several layers of protection.

- **A PIN and Face ID.** Opening the app, and sending money, both need your PIN or your face.
- **Locking after a pause.** If you leave the app for a while, it locks itself.
- **Wrong guesses are blocked.** Five wrong PINs in a row lock the PIN for 15 minutes.
- **The server double-checks everything.** The app on your phone only asks. A secure computer online decides whether a payment is allowed, so a tampered phone cannot cheat.
- **No double charging.** If your signal drops or you tap twice, the payment still goes through only once.
- **Every naira is recorded.** Each payment is written down as money out of one wallet and money into another, so the books always add up.
- **Warning on unlocked phones.** If a phone has had its built-in protections removed, the app shows a warning.

## How and why it is being built

The app is a portfolio project: a finished, working product that shows a developer's skills to employers and clients. It is built over 21 days, from 18 December 2026 to 7 January 2027, one feature at a time. Each feature is finished and tested before the next begins.

| Stage | Days | What happens |
| --- | --- | --- |
| Foundations | 1 to 7 | Set up the project, the look of the app, the online storage for data, and sign-in with a PIN |
| Wallet and sending | 8 to 14 | The home screen, payment history, and sending money to a friend |
| Extras and launch | 15 to 21 | Top up, bill payments, profile, polish, testing, and putting the app on test phones |

The screens follow a free design kit from the Figma Community. The data is kept online on a service called Supabase.

## What it is not

RayPay is not a real bank or payment company. No real money moves, nobody's identity is checked, and it cannot be used to pay for real things. Three parts of the design, Cards, Scan, and Chat, show a "Coming soon" screen and will be built later.
