# Project: TODO: Project Name

## Overview

<!-- TODO: customize — what does this app do? target platform? -->

A cross-platform mobile application built with React Native / Expo and TypeScript.

## Architecture

```
src/
├── app/              # Expo Router screens and layouts
│   ├── (tabs)/       # Tab-based navigation group
│   ├── (auth)/       # Auth flow screens
│   └── _layout.tsx   # Root layout with providers
├── components/
│   ├── ui/           # Base components (Button, Text, Input)
│   └── features/     # Feature-specific components
├── hooks/            # Custom hooks
├── services/         # API client, push notifications, analytics
├── stores/           # State management (Zustand / Jotai)
├── utils/            # Pure utility functions
├── constants/        # Colors, spacing, config values
└── types/            # TypeScript type definitions
```

<!-- TODO: customize — adjust for your navigation pattern and state management -->

## Build & Run

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start

# Run on iOS simulator
npx expo run:ios

# Run on Android emulator
npx expo run:android

# Run tests
npm test

# Run tests in watch mode
npm test -- --watch

# Type check
npx tsc --noEmit

# Lint
npm run lint

# Build for production (EAS Build)
# TODO: customize
eas build --platform ios
eas build --platform android

# Submit to App Store / Play Store
# TODO: customize
eas submit --platform ios
eas submit --platform android
```

## Code Style

### Components

```tsx
// GOOD: platform-aware, accessible, typed props
interface ListItemProps {
  title: string;
  subtitle?: string;
  onPress: () => void;
}

export function ListItem({ title, subtitle, onPress }: ListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </Pressable>
  );
}

// BAD: TouchableOpacity (deprecated feedback), inline styles, no accessibility
export default function({ data, onTap }) {
  return (
    <TouchableOpacity onPress={onTap} style={{ padding: 10, margin: 5 }}>
      <Text>{data.title}</Text>
    </TouchableOpacity>
  );
}
```

### Styling

```tsx
// GOOD: StyleSheet.create for performance, design tokens
const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
  },
  title: {
    fontSize: typography.body.fontSize,
    fontWeight: "600",
    color: colors.text,
  },
});

// BAD: inline styles (recreated every render), magic numbers
<View style={{ padding: 16, backgroundColor: "#fff", borderRadius: 8 }}>
```

### Navigation

```tsx
// GOOD: typed navigation with Expo Router
import { useRouter } from "expo-router";

export function UserList() {
  const router = useRouter();
  return (
    <Pressable onPress={() => router.push(`/users/${user.id}`)}>
      <Text>{user.name}</Text>
    </Pressable>
  );
}
```

### Data Fetching

```tsx
// GOOD: React Query with proper loading/error states
function useUser(id: string) {
  return useQuery({
    queryKey: ["user", id],
    queryFn: () => api.users.getById(id),
  });
}

export function UserProfile({ id }: { id: string }) {
  const { data: user, isLoading, error } = useUser(id);
  if (isLoading) return <LoadingSkeleton />;
  if (error) return <ErrorView retry={() => {}} />;
  return <ProfileCard user={user} />;
}
```

## Key Decisions

<!-- TODO: customize -->

- **Expo over bare React Native** — managed workflow, OTA updates, EAS Build
- **Expo Router** — file-based routing, deep linking out of the box
- **Zustand for state** — minimal boilerplate, works well with React Native
- **React Query for server state** — caching, background refresh, offline support

## Testing

```tsx
// Component test
describe("ListItem", () => {
  it("should call onPress when tapped", () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <ListItem title="Settings" onPress={onPress} />
    );
    fireEvent.press(getByText("Settings"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
```

- Unit test hooks and utilities with Jest
- Component tests with `@testing-library/react-native`
- E2E tests with Detox or Maestro
- Test on both iOS and Android — platform-specific bugs are real

## Never Do This

1. **Never use fixed pixel dimensions for layout** — use `flex`, percentage, or responsive utilities
2. **Never ignore the safe area** — always wrap with `SafeAreaView` or use `useSafeAreaInsets`
3. **Never block the JS thread** — offload heavy computation to `requestAnimationFrame` or native modules
4. **Never store secrets in the app bundle** — they can be extracted; use server-side token exchange
5. **Never skip platform-specific testing** — behavior differs between iOS and Android

## Common Patterns

### Secure storage

```tsx
import * as SecureStore from "expo-secure-store";

async function saveToken(token: string) {
  await SecureStore.setItemAsync("auth_token", token);
}

async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync("auth_token");
}
```

### Deep linking

```tsx
// app.json — configure scheme
{
  "expo": {
    "scheme": "myapp"
  }
}

// Expo Router handles deep links automatically via file-based routing
// myapp://users/123 → app/users/[id].tsx
```

### Offline-first pattern

```tsx
import NetInfo from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";

// React Query pauses mutations when offline, retries when back online
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected);
  });
});
```

## Environment Variables

<!-- TODO: customize -->

| Variable | Required | Description |
|----------|----------|-------------|
| `EXPO_PUBLIC_API_URL` | Yes | Backend API base URL |
| `EAS_PROJECT_ID` | For builds | EAS Build project ID |
