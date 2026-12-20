# RayPay Wallet App

A mobile wallet portfolio demo built to enterprise standards with Expo, TypeScript (strict mode), Expo Router, NativeWind, and Supabase.

> **Disclaimer:** This is a portfolio demo application using demo money only.

## Design Credits

- UI design adapted from the **RayPay "Wallet UI Kit"** on the Figma Community *(credit designer name/link here per file license)*.

## Tech Stack

- **Framework:** Expo (New Architecture), React Native, TypeScript (`strict: true`)
- **Navigation:** Expo Router (`src/app`)
- **Styling:** NativeWind v4 (Tailwind CSS)
- **Backend & Auth:** Supabase JS (Email OTP + RPCs)
- **Validation & State:** Zod, React Hook Form, TanStack Query, Zustand
- **Quality & CI:** ESLint, Prettier, Husky, `lint-staged`, `commitlint`, EAS Build

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env
   ```
3. **Start the development server:**
   ```bash
   npx expo start --clear
   ```

## Build Log

| Day | Focus | Summary |
| --- | --- | --- |
| Day 1 | Project Setup & Dev Build | Configured Expo Router (`src/app`), TypeScript strict mode, NativeWind v4, ESLint/Prettier/Husky/commitlint, Zod environment validation (`src/lib/env.ts`), base `src/` folder structure, and EAS Android development build. |
