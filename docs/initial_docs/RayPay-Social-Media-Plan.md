# RayPay social media content plan

Dec 19, 2026 · Osime Simon

## Concept and the rule

The series is “Building RayPay in 21 days”: one short video a day showing a mobile wallet app built from a Figma design, with no agentic AI and no vibe coding.

> No agentic AI and no vibe coding. I write the code myself and understand every line.

- **Say it the same way every time:** use that line in the intro, in the bio, and in the first line of every caption.
- **Be upfront if asked:** AI was used for research and planning. The code is written and understood by you.
- **Demo money:** say clearly that RayPay is a portfolio project and no real money moves.
- **Audience:** employers, potential clients, and other developers who want to see a real app built step by step.
- **Platforms:** YouTube Shorts, TikTok, Instagram, Facebook, X, and LinkedIn, all from one vertical video.

## How to record and edit

Every video is vertical (9:16, 1080 x 1920), 60 to 90 seconds, with your voice over screen recordings.

1. **Record the laptop screen** while you code (OBS or the built-in recorder). Use a large editor font and a dark theme.
2. **Record the phone screen** while the app runs, using the phone’s built-in screen recorder.
3. **Talk while you record** so the voice and the action match. Re-record only the parts that go wrong.
4. **Edit in CapCut or DaVinci Resolve** in a 9:16 project. Cut to code when you talk about code, and to the app when you talk about the app.
5. **Zoom the code:** crop the editor so a few lines fill the frame. Never show a whole file.
6. **Add captions** (auto-generate, then fix), and the “Day N of 21” graphic.
7. **Export once** and post the same file everywhere. Do not download from TikTok to repost, to avoid the watermark.

Keep shots under 10 to 15 seconds and the middle of the frame clear for captions. Keep the edit under 20 minutes a day.

## Intro video script

This is the Day 1 video, 90 seconds. Speak it in your own words. The script is a guide, so change anything that doesn’t sound like you.

| Time | Show | Say |
| --- | --- | --- |
| 0 to 10s | You on camera or the app logo | “I’m building a full mobile wallet app in 21 days. No agentic AI. No vibe coding. I write the code myself and understand every line.” |
| 10 to 35s | Scroll through the Figma file: light theme, then dark, then each screen | “This is the design I’m working from. It’s a free wallet UI kit on the Figma Community, made by RayPay. It has light and dark themes, sign-in, home, send money, transactions, and a profile. I’m going to build every one of these screens.” |
| 35 to 50s | A short clip of the finished design on a phone, or the Figma prototype | “The app is called RayPay. You sign in with an email code, protect your account with a PIN, see your balance, and send money to a friend. The money is demo money. This is a portfolio project.” |
| 50 to 65s | The editor with the empty project and the folder structure | “I’m using React Native with Expo and TypeScript for the app, and Supabase for the backend: the database, the sign-in, and the money logic.” |
| 65 to 80s | A simple 3-week plan on screen | “Week one is the foundation and sign-in. Week two is the balance, history, and sending money. Week three is top up, bill payments, polish, and testing.” |
| 80 to 90s | You or the logo with the Day 2 teaser | “I’ll post a short video every day. Follow along, and tell me what you want to see.” |

**Before you record:** check the Figma kit’s licence, and put its name and a link in the caption. The designer’s name should be shown on screen or in the caption.

## The 21 daily videos

Every video has the same shape: open with “Day N of 21. No AI writing my code.”, show what you built, then say what is next. Show code while you talk about code and the app while you talk about the app.

### Week 1: foundation and sign-in

| Day | Show the code | Show the app | Say |
| --- | --- | --- | --- |
| 1 (Fri 18 Dec) | Empty project and folder structure | Intro video, see above | The rule, the design, and the 21-day plan |
| 2 (Sat 19 Dec) | The theme file with colours and fonts | Switch between light and dark mode | All the colours live in one file, so changing it changes every screen |
| 3 (Sun 20 Dec) | One shared component, such as the Button | The shared pieces on one screen | Every screen is made from these pieces, so later days go faster |
| 4 (Mon 21 Dec) | The database table definitions | The tables in Supabase with demo data | Where users, wallets, and the payment ledger live |
| 5 (Tue 22 Dec) | The sign-in code that requests the email code | Enter an email, receive and enter the code | Sign-in with a 6-digit code instead of a password |
| 6 (Wed 23 Dec) | The PIN check on the server | Set a PIN, then enter a wrong one | The server checks the PIN, because a phone can be tampered with |
| 7 (Thu 24 Dec) | A sign-in test | The full sign-in flow running | Week 1 recap and what comes next |

### Week 2: wallet and send money

| Day | Show the code | Show the app | Say |
| --- | --- | --- | --- |
| 8 (Fri 25 Dec) | The balance query and live updates | Balance changes on one phone while another sends money | The balance updates by itself. Short video, Merry Christmas |
| 9 (Sat 26 Dec) | The transactions list with paging | Scroll the list and open a payment | Loading a page at a time keeps long lists fast |
| 10 (Sun 27 Dec) | The recipient lookup | Find a friend by email and see the masked name | Show only a first name and initial, to protect privacy |
| 11 (Mon 28 Dec) | The money-moving function | Send money and watch both balances change | Money out and money in happen together or not at all |
| 12 (Tue 29 Dec) | The confirm sheet and double-tap protection | Confirm with the PIN, tap twice, see one payment | A double tap can never charge twice |
| 13 (Wed 30 Dec) | An automated test of the send flow, plus the notification code | The test running, then a notification arriving | Tests that use the app for you, and alerts for the receiver |
| 14 (Thu 31 Dec) | The fixes made today | The whole send flow from start to finish | Half the app is done. Year-end recap |

### Week 3: extras, polish, ship

| Day | Show the code | Show the app | Say |
| --- | --- | --- | --- |
| 15 (Fri 1 Jan) | The top-up function | Add pretend money from the demo card | Top up reuses the same safety rules as sending |
| 16 (Sat 2 Jan) | The bill-payment function | Pay a demo airtime or electricity bill | Reusing the pieces from sending money saved a lot of time |
| 17 (Sun 3 Jan) | The change PIN and forgot PIN code | Change language, change PIN, and recover a forgotten PIN | How to recover access safely |
| 18 (Mon 4 Jan) | The delete-account code | Delete account and the Coming soon screens | Closing an account while keeping payment records intact |
| 19 (Tue 5 Jan) | Animation code | Before and after: plain versus polished | Small details change how an app feels |
| 20 (Wed 6 Jan) | The test results and the ledger check | Every test passing | The checks that make a demo trustworthy |
| 21 (Thu 7 Jan) | The finished project structure | The final demo of the whole app | What I built, what I learned, and what comes next |

If a day goes differently, change the “Say” line to match what really happened. Never claim a feature is done before it works.

## Captions, titles, and hashtags

Use one caption structure everywhere and change only the length.

**Template:** Day N of 21. No AI writing my code. Today: \[what you built, one sentence\]. Next: \[tomorrow\]. Building RayPay, a wallet app with demo money, from a free Figma kit.

| Platform | What to use |
| --- | --- |
| TikTok | The template, with 3 to 5 hashtags |
| Instagram Reels | The template, with 3 to 5 hashtags, and the series name in the first line |
| YouTube Shorts | Title: “Day N of 21: \[what you built\]”. Put the template in the description |
| Facebook Reels | The template, with 2 to 3 hashtags |
| X | The first two lines of the template, plus the video |
| LinkedIn | The template, plus 2 or 3 extra sentences on what you learned that day |

**Hashtags:** #buildinpublic #reactnative #expo #supabase #typescript #mobiledev

**Always add:** a link to the repo once it is public, and credit to the Figma kit in the Day 1 caption.

## Before you start

- [ ] Public repo created, with small daily commits and a one-line daily log in the README
- [ ] Recording set up: screen recorder, microphone, phone screen recording, caption tool, tested once
- [ ] Nothing secret on screen: no `.env` files, keys, or real emails. Use demo data in every recording
- [ ] Figma kit licence checked, and its name and designer ready to credit
- [ ] Bio and pinned video on each platform, with the rule line and a link to the repo
- [ ] One title card and one “Day N of 21” graphic, reused every day
- [ ] Royalty-free music or no music
- [ ] Two or three spare videos recorded for buffer days (7, 14) and Christmas
- [ ] A missed-day rule decided: skip and say so, or catch up the next day

## After day 21

- **Launch video (60 to 90 seconds):** the finished app, what you built in 21 days, and the repo link.
- **Playlist or highlight:** group all 21 videos under one playlist or pinned collection.
- **Portfolio page:** a short case study with the Figma design, screenshots, the stack, and the series.
- **Longer pieces:** 3 or 4 deeper videos or posts later, such as how money moves safely, how the PIN works, and how it was tested.
- **Reply to comments:** answer questions in the first hour of each post, and keep the best ones as ideas for future videos.
