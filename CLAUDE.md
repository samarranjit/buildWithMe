# BuildWithMe

Mobile-first accountability platform for makers and builders to join challenges, track progress, and build in public.

## Tech Stack

| Layer      | Technology                              |
| ---------- | --------------------------------------- |
| Framework  | Expo 54, React Native 0.81, React 19    |
| Navigation | Expo Router (file-based)                |
| Styling    | NativeWind 4.2 + Tailwind CSS           |
| Backend    | Firebase (Auth, Firestore, Storage)     |
| State      | React Context + Firestore subscriptions |
| UI         | lucide-react-native, @rn-primitives     |
| Animation  | react-native-reanimated                 |

## Project Structure

```
app/                    # Expo Router file-based routes
├── (tabs)/             # Bottom tab navigator (home, explore, feed, profile)
├── auth/               # Auth flow screens
├── login/              # Login screen
├── signup/             # Signup screen
├── challenge/          # Challenge detail (route params)
├── createChallenge/    # Create new challenge
└── _layout.tsx         # Root layout with auth gating

components/
├── ui/                 # Design system (Button, Text, Dialog, Icon)
└── *.tsx               # Feature components

hooks/                  # Data fetching hooks (Firestore)
├── useChallenges.ts    # Challenge collection/single doc
├── useBadges.ts        # Badge subscriptions
└── useUserAdditionalInfo.ts

lib/
├── firebase.ts         # Firebase initialization
├── utils.ts            # cn() utility for class merging
└── theme.ts            # Theme utilities

providers/
└── AuthProvider.tsx    # Auth context (user, login, logout)

types/
└── exploreTypes.ts     # Shared type definitions
```

## Commands

```bash
npm run start          # Expo dev server
npm run ios            # iOS simulator
npm run android        # Android emulator
npm run web            # Web browser
npm run lint           # ESLint
```

## Firebase Collections

| Collection | Purpose                                 |
| ---------- | --------------------------------------- |
| Challenges | Challenge metadata, participants, stats |
| Users      | User profiles, streaks, focus scores    |
| Badges     | Achievement definitions                 |

## Environment Setup

Copy `.env.example` to `.env` and add Firebase keys:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

## Key Entry Points

| File                         | Purpose                                  |
| ---------------------------- | ---------------------------------------- |
| `app/_layout.tsx`            | Root layout, auth gating, theme provider |
| `app/(tabs)/_layout.tsx`     | Tab navigator configuration              |
| `lib/firebase.ts`            | Firebase singleton initialization        |
| `providers/AuthProvider.tsx` | Auth context and hooks                   |

## Routing

Routes map directly to filesystem:

- `/` → `app/(tabs)/index.tsx` (Home)
- `/explore` → `app/(tabs)/explore.tsx`
- `/feed` → `app/(tabs)/feed.tsx`
- `/profile` → `app/(tabs)/profile.tsx`
- `/challenge?id=xxx` → `app/challenge/index.tsx`
- `/login` → `app/login/index.tsx`
- `/signup` → `app/signup/index.tsx`

Auth redirects handled in `app/_layout.tsx:52-61`.

## Component Variants

UI components use CVA (class-variance-authority) for variants:

- **Button**: default, destructive, outline, secondary, ghost, link
- **Text**: h1, h2, h3, h4, p, lead, large, small, muted, code

Reference: `components/ui/button.tsx`, `components/ui/text.tsx`

## Data Hooks Pattern

All hooks return `{ data, loading, error }` shape:

```typescript
const { challenges, loading, error } = useChallenges();
const { challenge, loading, error } = useChallengeById(id);
const { badges, loading, error } = useBadges(badgeIds);
```

## Additional Documentation

When working on specific areas, consult these docs:

| Topic                 | File                                     |
| --------------------- | ---------------------------------------- |
| Architecture patterns | `.claude/docs/architectural_patterns.md` |

## Adding New Features or Fixing Bugs

**IMPORTANT**: When you work on a new feature or bug, create a git branch first. Then work on the changes in that branch for the remainder of the session.

## Development Notes

- Auth flow redirects: unauthenticated users go to `/login`
- Real-time data: hooks use Firestore `onSnapshot()` with cleanup
- Platform differences: use `Platform.select()` for web/native styles
- Modals: use Portal-based Dialog component to avoid z-index issues
