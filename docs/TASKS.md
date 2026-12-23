DAY1 - Setup (about 4 to 5 hours)

1. Create the repo. Make a public GitHub repo called raypay, and add the README skeleton and a docs/ folder with your PDFs. Commit often and keep each commit small.
2. Create the project. Run npx create-expo-app@latest raypay. Check that it runs on your phone with npx expo start.
3. Turn on TypeScript strict. Set "strict": true in tsconfig.json.
4. Check Expo Router. The template already has it. Confirm the app/ folder works.
5. Add NativeWind. Install nativewind, tailwindcss@^3.4, clsx, and tailwind-merge. Follow the NativeWind install page exactly for the config files. Prove it works by styling one <View> with className.
6. Set up quality tools. Add ESLint, Prettier with the Tailwind plugin, Husky, lint-staged, and commitlint. Make one bad commit and watch it get blocked.
7. Validate environment variables. Make src/lib/env.ts use Zod to check EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY. Add .env.example and put .env in .gitignore.
8. Create the folder structure. Follow the layout in the frontend spec: app/, src/components, src/features, src/lib.
9. Make the development build. Run npx expo run:android or npx expo run:ios, or use an EAS development build. It takes the longest and fails the most, so you want it done early.
10. Commit and push. Update the README build log with a Day 1 row. This is the list of things I did, can you summarize them into bullet points so I can say them

Day 2 is the theme and the first base components.

Goal: all colours, fonts, and spacing live in one place, and five base components use them. Light and dark mode both work.

Steps (about 5 hours)

Pull the design tokens from Figma. Open the kit's styles and write down the colours (background, surface, primary, text, muted text, border, success, error), font sizes, corner radius, and spacing. Do it for light and dark.
Put the tokens in the Tailwind config. Add them to tailwind.config.js as named colours, such as bg-surface and text-muted. Use CSS variables or dark: variants so one class works in both modes.
Add the fonts. Install expo-font and the font family the kit uses. Load it in the root layout, and hold the splash screen until it is ready.
Set up the theme switch. Follow the system setting by default, using NativeWind's colour scheme. Add a temporary toggle on the home screen to test both modes.
Build Text. Variants for heading, body, caption, and muted. It sets the font and colour.
Build Button. Primary, secondary, and ghost variants, with disabled and loading states. Use tailwind-variants here only if you've installed it, and add it today if you want it.
Build Input. Label, error message, focus state, and a secure option for passwords.
Build Screen. A safe-area wrapper with the background colour and optional padding.
Build Card. The surface colour, radius, and padding used for the balance and list cards.
Show them on one test screen. Render every component in both modes, then compare it against the Figma frames side by side.
Commit and update the README build log.

Day 3 is the shared components, the pieces the later screens are built from.

Goal: a set of reusable components that you check in a component gallery screen. Day 4 onward then moves faster.

Steps (about 5 hours)

Plan the list. From the plan: Keypad, PinDots, OTPInput, Avatar, ListItem, BottomSheet, Skeleton, ErrorBoundary, OfflineBanner, and DemoNotice. Open the Figma frames for each so you build what the design shows.
Build Keypad. A numeric pad with digits 0 to 9, a delete key, and an onPress callback. It is used for the PIN and the amount screen.
Build PinDots. 4 dots that fill as digits are entered, with a shake state for a wrong PIN.
Build OTPInput. 6 boxes for the email code. Support typing, paste, and moving between boxes, and call onComplete when all 6 are filled.
Build Avatar. An image with an initials fallback and a size option.
Build ListItem. An icon or avatar, a title, a subtitle, and a right-side amount. Transactions use it.
Build BottomSheet. Wrap @gorhom/bottom-sheet. Install it today with its peer packages (Reanimated and Gesture Handler are already in the template). Add the gesture handler wrapper to your root layout.
Build Skeleton. A grey pulsing placeholder for loading states.
Build ErrorBoundary. Catches render errors and shows a friendly "Something went wrong" screen with a retry button.
Build OfflineBanner. Install @react-native-community/netinfo today. Show a banner when the phone is offline.
Build DemoNotice. A small persistent "Demo app, demo money only" message.
Make a component gallery screen. Render every component from days 2 and 3 in light and dark mode. Use it as your visual test.
Commit and update the README build log.

Day 4 to-do, in the same format as Day 3.

Goal: a local Supabase database with tables, a signup trigger, security rules, and generated types. The app doesn't change yet.

Steps (about 5 hours)

Set up Supabase locally. Install Docker, then run npx supabase init and npx supabase start. Copy the local URL and anon key it prints into your .env.
Create a migration. Run npx supabase migration new init_schema. All SQL goes in this file, and none of it gets typed into the dashboard.
Write the tables. Use the backend spec as your guide: profiles, wallets, transactions, and the bill and PIN tables. Every amount is a bigint in kobo.
Write the signup trigger. handle_new_user creates the profile and wallet, and records the 50,000 NGN welcome bonus as a top-up transaction.
Turn on row-level security. Enable it on every table. Users read only their own rows. Block direct writes to money and PIN tables, so only functions can change them. Keep PIN columns hidden from the client.
Apply it. Run npx supabase db reset. This rebuilds the database from your migrations and tests the SQL.
Check it by hand. In Studio (localhost:54323), create a test user. Confirm a profile, a wallet, and the bonus transaction appear. Then confirm a second user sees none of the first user's rows.
Generate types. Run npx supabase gen types typescript --local > src/lib/database.types.ts.
Add the Supabase client. Create src/lib/supabase.ts using @supabase/supabase-js, react-native-url-polyfill, and a secure session storage adapter.
Add the CI skeleton. A GitHub Actions workflow that runs lint, typecheck, and supabase db reset on every push.
Commit and update the README build log.

Packages for today: @supabase/supabase-js, react-native-url-polyfill, expo-secure-store, and @react-native-async-storage/async-storage. Install the Expo ones with npx expo install. The supabase CLI is a dev dependency.
