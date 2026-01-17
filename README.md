# BuildWithMe

BuildWithMe is a fully realized mobile-first accountability platform where makers join public or private build challenges, show progress through a social feed, and cement commitments with ritual prompts. The app blends Expo Router navigation, Firebase infrastructure, and NativeWind-powered design to deliver a polished experience that already mirrors production quality.

## Vision & Product Story

- **Challenge-first onboarding**: Users discover curated challenges through the Explore surface, where filters, tags, and Firestore-backed metadata highlight momentum, streaks, and host credibility.
- **Momentum-preserving detail pages**: Each challenge offers immersive storytelling—hero spotlight, live stats, ritual guidance, milestone timelines, and perk unlocks—so builders know exactly what “showing up” requires.
- **Community feed**: A Friends vs. Worldwide dual-tab experience showcases daily wins with lightweight media placeholders, challenge badges, and playful emoji trophies. Inline likes encourage low-friction encouragement.
- **Commitment flows**: Portal-hosted dialogs capture “Join” confirmations without leaving context, creating a smooth path from browsing to pledging.
- **Reusable design system**: Buttons, text variants, dialogs, and icon wrappers ensure every screen feels cohesive, whether users are on the onboarding carousel or deep inside a challenge timeline.

## Feature Highlights

- File-based navigation via Expo Router (tabs + nested stacks) with deep links to `/challenge?id=...`.
- Firebase Auth configured for React Native persistence and Firestore hooks for list/detail queries.
- NativeWind/Tailwind pipeline (Metro + global.css) enabling expressive, theme-aware styling inside JSX.
- Feed interactions: builder search, filter tabs, challenge chips, emoji badge tiles, aspect-ratio placeholders, and like toggles.
- Dialog stack powered by `@rn-primitives/dialog` + `PortalHost`, giving us modal overlays without leaving React Native primitives.

## Tech Stack

| Area         | Tools & Versions                                                            |
| ------------ | --------------------------------------------------------------------------- |
| Framework    | Expo 54 · React Native 0.81 · React 19                                      |
| Navigation   | Expo Router (Stack + tabs, typed params)                                    |
| Styling      | NativeWind 4 · Tailwind CSS · class-variance-authority · tailwind-merge     |
| Backend      | Firebase Auth, Firestore, Storage                                           |
| UI Utilities | lucide-react-native · @rn-primitives/dialog/portal/slot · safe-area-context |
| Tooling      | TypeScript 5.9 · ESLint (expo config) · Metro with NativeWind plugin        |

## Architecture & Directory Map

```
app/
  _layout.tsx           # Root stack, theme provider, PortalHost
  global.css            # NativeWind entry
  (tabs)/               # Bottom tabs
    index.tsx           # Home dashboard
    explore.tsx         # Challenge discovery
    feed.tsx            # Community feed
    profile.tsx         # Placeholder
  challenge/
    _layout.tsx         # Stack (auto registers children)
    index.tsx           # Challenge detail (uses router params)
components/
  ui/                   # Button, Dialog, Icon, Text, etc.
hooks/
  useChallenges.ts      # Firestore collection + single doc hooks
lib/
  firebase.ts           # Firebase app, auth (persistent), db, storage
types/
  exploreTypes.ts       # Challenge typing shared across hooks/screens
```

Key configs:

- `tailwind.config.ts` – content globs + NativeWind preset + custom tokens.
- `metro.config.ts` – wires `withNativeWind` to `app/global.css` (inline rem 16).
- `tsconfig.json` – `@/*` aliasing and Firebase auth typing overrides.

## Screen Tour

### Home (`/(tabs)`)

- Hero card surfaces streak + focus score metrics.
- Start/Explore CTAs plus a featured challenge carousel.
- “Today’s prompt” card encourages immediate journaling.

### Explore

- Search bar, category pills, and sort chips.
- Firestore-driven cards display region, participants, streak highlight, tags, and inline Join dialog.
- Tapping a title pushes `/challenge?id=<docId>` using Expo Router’s `router.push`.

### Feed

- Search for builders, toggle between Friends and Worldwide, and scroll posts with challenge badges, emoji trophies, 4:3 placeholders, and like buttons.
- Placeholder avatars keep privacy-friendly design while we wire actual uploads.

### Challenge Detail

- Hero gradient with location/cadence pills and host callout.
- Signal board stats, daily ritual checklist, milestone runway timeline, perk list, and Join dialog.
- Loads data via `useChallengeById` hook keyed off router params.

## Data & Firebase Integration

- `useChallenges()` performs a collection fetch on mount, normalizing docs into `ChallengeResult` objects.
- `useChallengeById(id)` loads a single doc with graceful null/error handling (used by `/challenge`).
- `lib/firebase.ts` initializes app + Firestore + Storage and configures Auth with `ReactNativeAsyncStorage` persistence.
- Env values use `EXPO_PUBLIC_*` prefix for runtime availability across Expo platforms.

## Styling System

- NativeWind classes store spacing, color, and typography tokens inline (Tailwind semantics with React Native output).
- `components/ui/button.tsx` + `text.tsx` leverage class-variance-authority for variant-focused styling.
- `Dialog` composition sits on top of `@rn-primitives`, animated via Reanimated overlays.
- Global palette stored in screen-specific constants where needed for bespoke gradients.

## Getting Started

1. **Install**
   ```bash
   npm install
   ```
2. **Configure env** (see variables below) and restart Metro.
3. **Run**
   ```bash
   npm run start          # dev server w/ QR
   npm run ios | android  # platform shortcuts
   npm run web            # Expo web renderer
   ```

### Environment Variables

Define in `.env` or `.env.local` (all use `EXPO_PUBLIC_` prefix):

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=
EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
```

Run `expo start --clear` after edits so Metro reloads them.

## Developer Tooling

- `npm run start` – Expo dev server.
- `npm run ios` / `npm run android` / `npm run web` – platform targets.
- `npm run reset-project` – moves starter code to `app-example/` and leaves `app/` fresh (handy for template reuse).
- `npm run lint` – Expo’s ESLint config.

## Future Directions

- Connect Explore filters + Feed tabs to real Firestore queries.
- Turn on auth gating in `app/_layout.tsx` and wire onboarding flows.
- Replace placeholder media with Firebase Storage uploads (and show progress states).
- Add tests (unit + detox/e2e) and CI automation before distributing builds.
- Layer in push notifications / reminders for rituals and streaks.

BuildWithMe already demonstrates a production-style vertical slice—extending it with auth gating, uploads, and analytics will bring it to launch readiness.

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Firebase setup

The project ships with Firebase initialized in `lib/firebase.ts`. To connect your project:

1. Create a Firebase project from the [Firebase console](https://console.firebase.google.com/) and add a Web app.
2. Copy the config values into a new `.env` file based on `.env.example` and ensure each key uses the `EXPO_PUBLIC_` prefix (these are required at runtime in Expo).
3. Restart the dev server (`npx expo start --clear`) so Metro picks up the updated environment.

You can now import `auth`, `db`, or `storage` from `@/lib/firebase` anywhere in the app.

### Google Sign-In

To enable the "Continue with Google" button on the `/auth` screen:

1. In the [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create OAuth client IDs for **Expo (web)**, **iOS**, **Android**, and **Web**.
2. Copy the client IDs into your `.env` file using the following keys:
   - `EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID`
   - `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`
   - `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`
   - `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
3. Restart Expo so Metro picks up the new environment variables (`npx expo start --clear`).

With the IDs in place, Firebase will exchange Google's ID token for a session automatically after the OAuth flow completes.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
