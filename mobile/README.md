# mobile

The urOS React Native (Expo SDK 57) app. **Not scaffolded yet** — this folder holds the parts carried over from `urOS-expo-legacy`, at the same relative paths, so the new app can be built around them:

- `src/theme/`, `tailwind.config.js`, `global.css`, `scripts/gen-global-css.cjs`, `nativewind-env.d.ts` — urOs design tokens (NativeWind v4)
- `src/components/ui/`, `components.json`, `src/lib/utils.ts`, `src/lib/theme.ts` — React Native Reusables, rethemed
- `src/components/brand/`, `assets/brand/` — logo, app icons, splash images
- `assets/fonts/` — HarmonyOS Sans
- `src/i18n/` — EN / VI
- `src/lib/format/money.ts` — the one money formatter

Pinned paths (do not move): `global.css` at app root, `src/components/ui/`, `src/lib/utils.ts`, `src/lib/theme.ts`. See `../ARCHITECTURE.md`.

Next step: scaffold the Expo app here (package.json, app.json, babel/metro config, Expo Router) — phase 3 of the plan, or earlier if needed.
