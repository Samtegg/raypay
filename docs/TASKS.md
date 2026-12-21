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
