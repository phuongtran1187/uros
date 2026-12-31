# mobile

The urOS app for iOS and web: one Expo SDK 58 codebase that renders screens from view specs with a typed component catalog. Styling is Uniwind (Tailwind 4); components start from React Native Reusables.

- How components are built: [`../docs/component-library.md`](../docs/component-library.md)
- Stack, folders, tokens, invariants: [`../ARCHITECTURE.md`](../ARCHITECTURE.md)

## Run

Needs Node 22.13+, pnpm, and Xcode 27 with an iOS 27 simulator for iOS.

```bash
pnpm install
pnpm ios        # Expo Go on the iOS simulator (forces Xcode 27 via DEVELOPER_DIR)
pnpm web        # http://localhost:8081
```

In dev builds, Home links to the component preview at `/dev`. To open a route directly (handy for simulator screenshots), start with `EXPO_PUBLIC_START_ROUTE`, for example `EXPO_PUBLIC_START_ROUTE='/dev?mode=light&accent=blue&radius=full' pnpm ios`.

## Checks

```bash
pnpm typecheck
pnpm lint       # includes the folder-level import rule
pnpm test
```
