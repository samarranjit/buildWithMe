# Architectural Patterns

This document describes the architectural patterns, design decisions, and conventions used throughout the BuildWithMe codebase.

## Navigation Architecture

### File-Based Routing (Expo Router)
Routes are defined by the file system structure in `app/`. This eliminates boilerplate navigation config.

- **Tab navigation**: `app/(tabs)/_layout.tsx:1-50` configures the bottom tab navigator
- **Auth gating**: `app/_layout.tsx:52-61` handles redirects based on auth state
- **Deep linking**: Route params via `useLocalSearchParams()` (see `app/challenge/index.tsx`)

### Route Protection Pattern
```
if (!user && !inAuthFlow) → redirect to /login
if (user && inAuthFlow) → redirect to /(tabs)
```
Reference: `app/_layout.tsx:52-61`

---

## State Management

### Context + Hooks Pattern
Global state uses React Context, accessed via custom hooks that enforce provider boundaries.

**Implementation**: `providers/AuthProvider.tsx:25-74`
- Context created with `undefined` default
- Hook throws if used outside provider
- `useMemo` prevents unnecessary re-renders

**Pattern template**:
```typescript
const Context = createContext<T | undefined>(undefined);

export function useContext() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("Must be used within Provider");
  return ctx;
}
```

### Firestore Data Hooks
All data fetching hooks follow a consistent state shape:

```typescript
type HookState = {
  data: T | null;
  loading: boolean;
  error: Error | null;
};
```

**Examples**:
- Collection fetch: `hooks/useChallenges.ts:6-28`
- Single document: `hooks/useChallenges.ts:32-61`
- Real-time subscription: `hooks/useBadges.ts:32-74`
- Batch fetch: `hooks/useBadges.ts:91-141`

**Key conventions**:
1. Always return cleanup function from `useEffect`
2. Use `cancelled` flag for async operations to prevent state updates after unmount
3. Merge doc ID into returned data: `{ id: doc.id, ...doc.data() }`

---

## Component Patterns

### CVA (Class Variance Authority) for Variants
Components with multiple visual variants use CVA for type-safe styling.

**Implementation**: `components/ui/button.tsx:6-54`
- Define base styles + variants in `cva()` call
- Export variant props type via `VariantProps<typeof variants>`
- Platform-specific styles via `Platform.select()`

**Button variants**: default, destructive, outline, secondary, ghost, link
**Text variants**: h1, h2, h3, h4, p, lead, large, small, muted, code

### Compound Components
Complex UI elements use composition pattern with multiple related components.

**Dialog example**: `components/ui/dialog.tsx:11-164`
- Root, Trigger, Portal, Overlay, Content, Header, Footer, Title, Description, Close
- Portal-based rendering avoids z-index issues
- Reanimated for enter/exit animations

### Platform Adaptation
Cross-platform differences handled inline with `Platform.select()`:

```typescript
Platform.select({
  web: 'hover:bg-primary/90',
  ios: /* iOS-specific */,
  android: /* Android-specific */,
})
```

Reference: `components/ui/button.tsx:9-11`, `components/ui/dialog.tsx:35-37`

---

## Styling System

### NativeWind + Tailwind
Tailwind classes compile to React Native styles via NativeWind's Babel plugin.

**Configuration**:
- `tailwind.config.ts` - theme, colors, dark mode
- `babel.config.js` - NativeWind transformer
- `app/global.css` - CSS entry point

**Dark mode**: Class-based strategy (`darkMode: "class"`)

### Utility Function
`lib/utils.ts` exports `cn()` for conditional class merging (clsx + tailwind-merge).

---

## Firebase Integration

### Singleton Initialization
Firebase is initialized once and reused across the app.

**Implementation**: `lib/firebase.ts`
```typescript
const app = getApps().length ? getApps()[0] : initializeApp(config);
```

### Environment Variables
All Firebase config uses `EXPO_PUBLIC_*` prefix for Expo runtime access.

### Collections
| Collection | Purpose |
|------------|---------|
| Challenges | Challenge metadata, participants, stats |
| Users | User profiles, streaks, focus scores |
| Badges | Achievement definitions |

---

## Error Handling

### Hook-Level Error State
Errors are captured in hook state, not thrown. Components receive `{ data, loading, error }` and render accordingly.

**Pattern**: `hooks/useChallenges.ts:18-20`
```typescript
} catch (err: any) {
  setError(err.message);
}
```

### Auth Error Handling
Auth operations return promises; callers handle errors at the call site.

Reference: `providers/AuthProvider.tsx:40-48`

---

## Type Definitions

### Shared Types
Common types live in `types/` directory for cross-file sharing.

**Example**: `types/exploreTypes.ts` - `ChallengeResult` type used across hooks and components

### Index Pattern
Types are organized by domain (e.g., `exploreTypes.ts` for explore feature).

---

## Animation Patterns

### Reanimated Integration
Animations use `react-native-reanimated` with entering/exiting props.

**Example**: `components/ui/dialog.tsx:43-52`
```typescript
<NativeOnlyAnimatedView
  entering={FadeIn.duration(200)}
  exiting={FadeOut.duration(150)}
>
```

### Web Fallback
Some components use CSS animations on web via Tailwind's `animate-*` classes with Reanimated on native.
