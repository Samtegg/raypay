# RayPay Wallet App: Frontend Specification

Frontend only. Built with Expo, TypeScript, Expo Router, and NativeWind. This is a portfolio demo with demo money, built to enterprise standards.

Design source: the RayPay "Wallet UI Kit" from the Figma Community (credit the designer in the README and check the file's license).

---

## 1. What the app is

A mobile wallet app. Users sign in with a one-time code, see their balance and transactions, send money to another user, and manage a profile with PIN, Face ID, language, and a light or dark theme.

**MVP scope:** onboarding, email OTP auth, required PIN setup, home, transactions, send money, profile with security, and simple demo Top up and Pay bills flows.
**Coming soon (built later):** Cards, Scan, and Chat. Their entry points stay visible and open a shared Coming soon screen.

---

## 2. Stack at a glance

| Area | Choice |
| --- | --- |
| Framework | Expo (New Architecture) with TypeScript in strict mode |
| Navigation | Expo Router (file-based, protected route groups) |
| Styling | NativeWind (Tailwind classes) with tokens in `tailwind.config.js` |
| Server state | TanStack Query |
| Client state | Zustand |
| Forms | React Hook Form with Zod |
| Backend client | Supabase JS (session in SecureStore) |
| Lists and images | FlashList, expo-image |
| Animation | Reanimated, Gesture Handler |
| Sheets | @gorhom/bottom-sheet |
| Icons | lucide-react-native with react-native-svg |
| Security | expo-secure-store, expo-local-authentication, expo-screen-capture, expo-crypto |
| Phone numbers | libphonenumber-js |
| i18n | i18next, react-i18next, expo-localization |
| Monitoring | Sentry |
| Testing | Jest, jest-expo, React Native Testing Library, Maestro |
| Release | EAS Build, EAS Update, GitHub Actions |

---

## 3. Setup and install commands

Use `npx expo install` for anything Expo-managed so versions match your SDK. It skips packages the template already includes. Check the current NativeWind docs for the exact Babel, Metro, and Tailwind version setup, because it changes between releases.

```bash
npx create-expo-app@latest raypay
cd raypay

# Expo and React Native packages (SDK-matched versions)
npx expo install expo-router expo-secure-store expo-local-authentication \
  expo-screen-capture expo-notifications expo-haptics expo-image \
  expo-linear-gradient expo-font expo-localization expo-crypto \
  expo-contacts expo-sharing expo-splash-screen expo-constants \
  expo-linking expo-status-bar expo-updates \
  react-native-reanimated react-native-gesture-handler \
  react-native-safe-area-context react-native-screens react-native-svg \
  react-native-view-shot @react-native-community/netinfo \
  @shopify/flash-list @react-native-async-storage/async-storage

# Styling (follow the NativeWind docs for the matching tailwindcss version)
npm i nativewind tailwindcss
npm i clsx tailwind-merge tailwind-variants

# Data, forms, validation, backend
npm i @tanstack/react-query zustand react-hook-form zod @hookform/resolvers
npm i @supabase/supabase-js react-native-url-polyfill

# UI and utilities
npm i @gorhom/bottom-sheet lucide-react-native libphonenumber-js date-fns
npm i i18next react-i18next

# Monitoring
npx expo install @sentry/react-native

# Device integrity (needs a development build, not Expo Go)
npm i jail-monkey

# Optional: persist the query cache for offline reads
npm i @tanstack/react-query-persist-client @tanstack/query-async-storage-persister

# Dev dependencies
npm i -D typescript @types/react @types/jest eslint eslint-config-expo prettier \
  prettier-plugin-tailwindcss husky lint-staged \
  @commitlint/cli @commitlint/config-conventional \
  jest jest-expo @testing-library/react-native supabase
```

Install Maestro separately by following its official instructions (it is a CLI, not an npm package).

**Suggested `package.json` scripts**

```json
{
  "start": "expo start",
  "ios": "expo run:ios",
  "android": "expo run:android",
  "lint": "eslint .",
  "format": "prettier --write .",
  "typecheck": "tsc --noEmit",
  "test": "jest",
  "types:db": "supabase gen types typescript --project-id <id> > src/services/database.types.ts"
}
```

---

## 4. Dependencies and what each is for

| Package | Purpose |
| --- | --- |
| expo-router | File-based routes, route groups, guards, typed routes |
| nativewind, tailwindcss | Tailwind styling, `dark:` variants |
| tailwind-variants, clsx, tailwind-merge | Component variants and safe class merging |
| @tanstack/react-query | Fetching, caching, mutations, retries |
| zustand | Small client stores (session mirror, lock state, theme) |
| react-hook-form, zod, @hookform/resolvers | Forms with schema validation |
| @supabase/supabase-js, react-native-url-polyfill | Backend client (auth, database, realtime) |
| expo-secure-store | Encrypted storage for the session and PIN hash |
| expo-local-authentication | Face ID and fingerprint |
| expo-screen-capture | Block screenshots on sensitive screens |
| expo-crypto | UUIDs for idempotency keys, PIN hashing |
| expo-notifications | Push token registration and notification handling |
| expo-contacts | Recipient suggestions |
| expo-haptics | Tactile feedback on keypad and actions |
| expo-image | Fast, cached images |
| expo-linear-gradient | Gradient backgrounds |
| expo-font, expo-splash-screen | Custom fonts and splash control |
| expo-localization, i18next, react-i18next | Language and locale |
| expo-sharing, react-native-view-shot | Share or save the receipt as an image |
| react-native-reanimated, react-native-gesture-handler | Animations and gestures |
| @gorhom/bottom-sheet | Bottom sheets and modals |
| @shopify/flash-list | Fast transaction lists |
| lucide-react-native, react-native-svg | Icons |
| libphonenumber-js | Phone parsing and E.164 formatting |
| date-fns | Date formatting |
| @react-native-community/netinfo | Offline detection |
| @sentry/react-native | Crash and error reporting |
| jail-monkey | Root and jailbreak detection (needs a development build) |
| expo-updates | Over-the-air updates |
| jest, jest-expo, @testing-library/react-native | Unit and component tests |
| eslint, prettier, husky, lint-staged, commitlint | Code quality and commit hygiene |
| supabase (CLI) | Generate typed database types |

---

## 5. Folder structure

```
raypay/
├─ src/
│  ├─ app/                         # Routes only. Thin screens, no business logic.
│  │  ├─ _layout.tsx               # Providers, fonts, splash, error boundary
│  │  ├─ index.tsx                 # Redirect based on onboarding and auth state
│  │  ├─ lock.tsx                  # App lock (PIN or Face ID)
│  │  ├─ +not-found.tsx
│  │  ├─ legal/
│  │  │  ├─ terms.tsx
│  │  │  └─ privacy.tsx
│  │  ├─ (onboarding)/
│  │  │  └─ welcome.tsx
│  │  ├─ (auth)/
│  │  │  ├─ _layout.tsx
│  │  │  ├─ sign-in.tsx
│  │  │  ├─ verify.tsx
│  │  │  └─ set-pin.tsx        # Required after first sign-in
│  │  └─ (app)/
│  │     ├─ _layout.tsx            # Auth guard and lock check
│  │     ├─ (tabs)/
│  │     │  ├─ _layout.tsx         # Floating tab bar
│  │     │  ├─ index.tsx           # Home
│  │     │  ├─ scan.tsx            # Coming soon screen
│  │     │  └─ support.tsx         # Coming soon screen
│  │     ├─ transactions/
│  │     │  ├─ index.tsx
│  │     │  └─ [id].tsx
│  │     ├─ send/
│  │     │  ├─ _layout.tsx
│  │     │  ├─ recipient.tsx
│  │     │  ├─ amount.tsx
│  │     │  ├─ sending.tsx
│  │     │  └─ success.tsx
│  │     ├─ cards.tsx              # Coming soon screen
│  │     ├─ topup/
│  │     │  └─ index.tsx
│  │     ├─ bills/
│  │     │  ├─ index.tsx
│  │     │  └─ [provider].tsx
│  │     └─ profile/
│  │        ├─ index.tsx
│  │        ├─ pin.tsx
│  │        ├─ language.tsx
│  │        └─ faq.tsx
│  ├─ features/
│  │  ├─ auth/        { api, components, hooks, schemas, store, types }
│  │  ├─ wallet/      { api, components, hooks, schemas, types }
│  │  ├─ transfer/    { api, components, hooks, schemas, store, types }
│  │  ├─ profile/     { api, components, hooks, schemas, types }
│  │  └─ security/    { components, hooks, store, lib }   # PIN, biometrics, app lock, device integrity
│  ├─ shared/
│  │  ├─ ui/                       # Design-system components
│  │  ├─ hooks/                    # useAppState, useNetwork, useReducedMotion, useDebounce
│  │  ├─ lib/                      # money.ts, format.ts, errors.ts, logger.ts, uuid.ts
│  │  ├─ constants/
│  │  └─ types/
│  ├─ services/
│  │  ├─ supabase.ts               # Client with SecureStore adapter
│  │  ├─ database.types.ts         # Generated types
│  │  ├─ query-client.ts
│  │  ├─ sentry.ts
│  │  ├─ notifications.ts
│  │  └─ i18n/                     # en.json and setup
│  ├─ config/
│  │  └─ env.ts                    # Zod-validated environment variables
│  └─ global.css                   # Tailwind directives
├─ assets/                         # fonts, images, icons, splash
├─ e2e/                            # Maestro flows
├─ .github/workflows/ci.yml
├─ app.config.ts
├─ babel.config.js
├─ metro.config.js
├─ tailwind.config.js
├─ nativewind-env.d.ts
├─ tsconfig.json                   # strict mode and the @/ path alias
├─ eas.json
├─ .env.example
├─ eslint.config.js
├─ .prettierrc
├─ commitlint.config.js
└─ .husky/
```

**Rules**
- Route files in `app/` only compose components and call hooks.
- Features never import from other features. Shared code goes in `shared/`.
- Flow of calls: screen, then hook, then `api`, then `services`.
- Every `api` function returns typed data and throws a typed `AppError`.

---

## 6. Design tokens (NativeWind)

Define tokens once in `tailwind.config.js` and use semantic names everywhere. Never hardcode a hex color in a component. Sample exact values from the Figma variables.

| Token | Used for |
| --- | --- |
| background | Screen background |
| surface, surface-muted | Cards, inputs, keypad keys |
| text, text-muted | Primary and secondary text |
| primary, primary-pressed | Buttons, links, active states |
| success | Incoming amounts, success status |
| warning | "Confirm your email" notice |
| danger | Errors, destructive actions |
| border | Dividers |

Also define spacing, radii (the kit uses large pill shapes), font sizes, and the font family. Use `dark:` variants for the dark theme and follow the system color scheme by default.

---

## 7. Screens

| Route | Screen | Contents | Data |
| --- | --- | --- | --- |
| `(onboarding)/welcome` | Welcome | 3-slide carousel, page dots, "Start experience" | Local flag |
| `(auth)/sign-in` | Sign in | Email field, "Get code", terms and privacy links | Request email OTP |
| `(auth)/verify` | Verify code | 6 code boxes, resend timer (59s), back | Verify OTP |
| `(auth)/set-pin` | Create PIN | Required after first sign-in. PIN dots, keypad, confirm step, then a Face ID opt-in prompt. Home is unreachable until done. | `set_pin` RPC, plus local lock gate |
| `lock` | Unlock | PIN keypad, Face ID prompt | Local |
| `(tabs)/index` | Home | Profile pill, card and settings buttons, balance, Top up, Send, Pay bills, verification banner, recent transactions | Wallet, transactions |
| `transactions/index` | All transactions | Grouped by date, filters, pull to refresh | Transactions |
| `transactions/[id]` | Transaction details | Amount, status, counterparty, date, receipt, share | Transaction |
| `send/recipient` | Send to | Email field, name preview from the lookup, contact suggestions | `find_recipient` RPC, contacts |
| `send/amount` | Amount | Recipient card, large amount, source wallet, Continue, keypad. Continue opens a PIN confirm sheet that calls `verify_pin`. | Wallet, `verify_pin` RPC |
| `send/sending` | Sending | Avatar, amount, spinner | Transfer mutation |
| `send/success` | Result | Success state with Save, Receipt, Details, Back to home. Also a failure state with Retry. | Transfer result |
| `topup/index` | Top up | Amount keypad, a "demo card" source, Continue, then the shared sending and success screens | Wallet, top-up mutation |
| `bills/index` | Pay bills | List of bill categories (for example airtime, data, electricity, TV) | Static list |
| `bills/[provider]` | Pay a bill | Provider, account or phone number, amount, Continue, then the shared sending and success screens | Bill payment mutation |
| `profile/index` | Profile | Avatar, name, email (verified), Language, Change PIN, Face ID toggle, FAQ, logout, Delete account (asks for PIN, then confirmation) | Profile, `delete-account` function |
| `profile/pin` | Set or change PIN | PIN dots, keypad, confirm step | Local |
| `profile/language` | Language | List of languages | Local |
| `profile/faq` | FAQ and support | Expandable questions | Static |
| `+not-found` | Not found | Message and a way home | None |
| `legal/terms`, `legal/privacy` | Terms and Privacy | Static text, reachable from sign-in and Profile | Static |
| `(tabs)/scan` | Scan | ComingSoon screen | None |
| `(tabs)/support` | Chat | ComingSoon screen | None |
| `cards` | Cards | ComingSoon screen, opened from the card button on Home | None |

**Every data screen needs:** a loading state (skeleton), an empty state, an error state with retry, and an offline state.

**Not in the kit (design these yourself from the same tokens and components):** Top up, Pay bills, transaction details, and transaction filters.

**Coming soon (built later):** Cards, Scan, and Chat. Each opens the shared ComingSoon screen, with an icon, a short message, and a back or home action.

---

## 8. Components to build

### Design-system primitives (`shared/ui`)

| Component | Notes |
| --- | --- |
| Screen | Safe area, background, optional scroll, keyboard handling |
| Text | Typed variants (title, body, caption, amount) |
| Button | primary, secondary, ghost, danger. Sizes. Loading and disabled states. Left and right icon. |
| IconButton | Round translucent buttons (card, settings) |
| Input | Label, helper text, error, left icon |
| PhoneInput | Country code picker plus number, libphonenumber validation |
| OTPInput | 6 boxes (length kept as a prop), focus handling, paste and code autofill. Resize the kit's 4 boxes to fit 6 across the screen. |
| Keypad | Digits, decimal point, backspace, haptics, light and dark styles |
| AmountDisplay | Formatted amount with blinking cursor |
| PinDots | Filled and empty dots with a shake animation on error |
| Avatar | Image or initials fallback |
| Card, ListRow, Divider | Surfaces and list rows |
| SettingsGroup, SettingsRow | Profile rows with chevron or switch |
| Switch | Themed toggle |
| Banner | info, warning, promo. Dismissible. |
| Badge | Status chips |
| PageDots | Carousel indicator |
| ScreenHeader | Back button, title, right action |
| FloatingTabBar | The floating pill navigation |
| BottomSheet, Dialog | Modals and confirmations |
| Skeleton, Spinner | Loading states |
| EmptyState, ErrorState | Icon, message, retry action |
| Toast | Short feedback messages |
| ErrorBoundary | Root fallback screen with a retry button, reports to Sentry |
| OfflineBanner | Shown when NetInfo reports no connection |
| DemoNotice | Persistent "demo app with demo money" notice |
| LegalLinks | Terms and Privacy links, used on sign-in and Profile |
| ComingSoon | Shared placeholder screen: icon, title, short message, back or home action |
| JailbreakBanner | Warning shown on rooted or jailbroken devices |
| PressableScale | Press animation with Reanimated |
| Icon | Wrapper around Lucide icons using tokens |

### Feature components

| Component | Feature |
| --- | --- |
| OnboardingSlide | auth |
| BalanceCard (patterned background), QuickActions, VerificationBanner | wallet |
| TransactionItem, TransactionList (FlashList with date sections) | wallet |
| ContactRow, ContactList, RecipientField | transfer |
| AmountEntry (keypad, display, validation), TransferSummary | transfer |
| SendingAnimation, SuccessActions, ReceiptCard | transfer |
| LockScreen, BiometricPrompt | security |

---

## 9. Forms and validation

One Zod schema per form, in `features/<name>/schemas`. Infer types with `z.infer`. Use `zodResolver` with React Hook Form.

| Form | Rules |
| --- | --- |
| Sign in | Valid email (Zod `email`), trimmed and lowercased |
| OTP | Exactly 6 digits, resend timer, attempt cap |
| Amount | Positive, at most 2 decimals, not above balance |
| PIN | Fixed length, confirm step, no trivial sequences |
| Recipient | Valid email, not your own account |
| Top up | Positive, at most 2 decimals, per-transaction cap |
| Bill payment | Provider required, account or phone number format per provider, amount rules as above |

**Money rule:** keep all amounts as integers in minor units. The currency is Naira (NGN), so the minor unit is kobo. Format with the locale `en-NG`, and check that the `₦` symbol renders correctly on your iOS and Android builds. Never use floating-point math for money.

```ts
// shared/lib/money.ts
export function parseToMinor(input: string): number | null {
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
}

export function formatMinor(minor: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(minor / 100);
}
```

```ts
// features/transfer/schemas/amount.ts
import { z } from 'zod';
import { parseToMinor } from '@/shared/lib/money';

export const amountSchema = (balanceMinor: number) =>
  z.string()
    .refine((v) => parseToMinor(v) !== null, 'Enter a valid amount')
    .refine((v) => (parseToMinor(v) ?? 0) > 0, 'Amount must be above zero')
    .refine((v) => (parseToMinor(v) ?? 0) <= balanceMinor, 'Insufficient balance');
```

**Transfer safety:** generate an idempotency key (`Crypto.randomUUID()`) per attempt, disable the button while sending, and treat client validation as UX only. The server must validate everything again.

---

## 10. State and data

- **Server state:** TanStack Query. Use a query key factory (`walletKeys.balance()`, `transactionKeys.list(filters)`). Wrap queries and mutations in hooks.
- **Client state:** Zustand for the session mirror (from `onAuthStateChange`), lock state, and theme preference.
- **After a transfer:** invalidate balance and transactions. Consider an optimistic update with rollback.
- **Realtime:** subscribe to wallet and transaction changes and invalidate queries on events.
- **Errors:** one `AppError` class and a mapper from Supabase and network errors to friendly messages.
- **Logout:** clear the query cache, stores, and secure storage entries.
- **Session refresh:** keep Supabase's token auto-refresh running while the app is in the foreground (start it when the app becomes active, stop it in the background). If a refresh fails or the session expires, sign out cleanly and route to sign-in.
- **Offline:** use NetInfo to show the offline banner, pause mutations that need the network, and serve cached reads.
- **Double taps:** every money action disables its button while pending and sends an idempotency key.
- **Every screen:** loading, empty, error, and offline states, and every user-facing string comes from i18n keys.

---

## 11. Security checklist

- Store the Supabase session in SecureStore through a storage adapter.
- The server owns the PIN. Set it with `set_pin`, and never store the plain PIN. Before every money action, call `verify_pin`, then the money function (`transfer_money`, `topup_wallet`, `pay_bill`), which uses a 60-second single-use grant. See the backend spec.
- For the app lock only, keep a salted local hash (expo-crypto) in SecureStore so the lock screen works offline.
- The PIN is required. Use the profile's `has_pin` flag so the route guard sends users to `set-pin` until it exists.
- Forgot PIN: sign the user out, re-verify by email OTP, then set a new PIN with `reset_pin` (the server only allows it right after an OTP sign-in).
- Lock the app after the app is backgrounded for a set time. Unlock with Face ID, falling back to the PIN.
- Lock out after repeated wrong PIN attempts. The server locks the PIN for 15 minutes after 5 wrong tries, so show the `locked` result clearly.
- If Face ID is unavailable or fails, fall back to the PIN.
- If contacts permission is denied, keep manual entry working and explain why access helps.
- Deep links and push notification taps must pass through the auth guard and lock screen before any money screen shows.
- Detect rooted or jailbroken devices with jail-monkey. On detection, show a warning banner, log a Sentry event without personal data, and still allow use. The server stays the source of truth for every check.
- Block screenshots on sensitive screens (expo-screen-capture).
- Any variable starting with `EXPO_PUBLIC_` ships inside the app bundle. Only put the Supabase URL and the anon key there. Never put a service-role key in the app.
- Scrub tokens and personal data from logs and Sentry events (`beforeSend`).
- No `console.log` in production. Use a small logger utility.
- HTTPS only.

---

## 12. Testing and quality

- **Unit:** money utilities, Zod schemas, error mapper.
- **Hooks and components:** React Native Testing Library for Keypad, OTPInput, Amount entry, and the send flow.
- **End to end:** Maestro flows in `e2e/` for sign in, send money, and lock.
- **Checks on every pull request (GitHub Actions):** lint, typecheck, tests.
- **Git hygiene:** conventional commits, Husky with lint-staged, small branches.
- **Accessibility:** labels on all controls, 44-point touch targets, dynamic type, contrast checks, reduced-motion support (Reanimated's `useReducedMotion`), and haptics that respect the device setting.

---

## 13. Environments and release

- `app.config.ts` reads the environment and sets the name, bundle IDs, scheme (`raypay://`), icons, and splash.
- iOS permission strings: Face ID usage description and contacts.
- `eas.json` profiles: development, preview, production.
- Variables: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_SENTRY_DSN`, `APP_ENV`. Validate them with Zod in `config/env.ts` at startup.
- Handle deep links and push notification taps with Expo Router, after the auth and lock checks.
- Include the app icon, adaptive icon, and splash screen, and keep a keyboard and safe-area check in the release checklist.
- Upload source maps to Sentry in release builds.
- Ship over-the-air fixes with EAS Update channels.
- Distribute through TestFlight or Android internal testing.

---

## 14. Required items (do not skip)

These came from the earlier "might be missing" list. All are required for the MVP.

- [ ] Error boundary at the root and a global error handler
- [ ] Offline banner and offline-safe reads (NetInfo, optional query persistence)
- [ ] Session refresh and expiry flow, with a clean logout
- [ ] Double-tap and idempotency protection on every money action
- [ ] Loading, empty, error, and offline state on every screen
- [ ] No hardcoded strings: use i18n keys from day one
- [ ] Typed routes and the `@/` path alias
- [ ] Typed Supabase client from generated types
- [ ] Keyboard and safe-area handling on every form screen
- [ ] Contacts permission denied fallback, and Face ID unavailable fallback
- [ ] Deep link scheme and push notification routing
- [ ] App icon, adaptive icon, and splash screen
- [ ] Privacy policy and terms links, plus a visible "demo with demo money" notice
- [ ] Haptics and reduced-motion respect
- [ ] Currency and locale: Naira, `en-NG` formatting (decided)
- [ ] PIN gate, server lockout, and forgot-PIN flow
- [ ] Delete account in Profile (App Store requirement), and a hidden demo login for reviewers
- [ ] Email OTP flow with resend limit and clear error states
- [ ] Jailbreak and root detection with a warning banner (needs a development build)

---

## 15. Decisions and open items

**Decided**
- **Currency:** Naira (NGN), kobo as the minor unit, `en-NG` formatting.
- **Auth:** email OTP. No SMS provider needed.
- **PIN:** required after first sign-in, before reaching Home. The server checks it (`verify_pin`) before every money action. Forgot PIN signs the user out and re-verifies by email.
- **Account deletion:** a Delete account action in Profile, handled by the backend (anonymise and disable, ledger kept).
- **Reviewer access:** a hidden demo login (long-press the logo) for one seeded email and password account.
- **Scope:** Top up and Pay bills are built as simple demo flows. Cards, Scan, and Chat show a Coming soon screen and are built later.
- **Recipient lookup:** by email, since sign-in is by email.
- **Extras:** jailbreak and root detection is included. Certificate pinning, Storybook, feature flags, and analytics are skipped.
- **Tab bar:** keep the kit's Home, Scan, and Chat bar. Scan and Chat open the Coming soon screen.
- **OTP length:** 6 digits, which matches Supabase's default. The kit's 4-box design is resized to 6.
- **Typo:** the kit's success screen says "Succes". Fix it to "Success".

**Still open**
- **Top up and Pay bills designs:** build them from the same tokens and components. The bill categories listed are examples.
