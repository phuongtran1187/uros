# urOs brand assets

Drop-in logo and app-icon exports. Everything is generated from one geometry spec — **never redraw a glyph by hand, scale the SVG uniformly.**

## Construction

- Grid of squares on a 5-row grid. Wordmark unit `14px`, inner gap `3px`, glyph gap `10px`.
- The **O** is the brand mark: a filled 5×5 block with a **2×2 notch at rows 1–2, columns 1–2** (upper-left interior).
- Mark exports use unit `18px`, gap `3px` → a `102×102` viewBox.
- Wordmark viewBox is `256×85`.

## Color rules

| Surface | u / r / s | O |
|---|---|---|
| Dark (`#09090B`) | `#FAFAFA` | `#FF2D87` |
| Light (`#FFFFFF`) | `#09090B` | `#FF2D87` |
| Pink (`#FF2D87`) | `#FFFFFF` | `#FFFFFF` |

The O is pink on every neutral surface. It never takes a gain/loss color, and the wordmark is never recolored to anything outside this table.

## Files

### Wordmark (SVG, `256×85`)

| File | Use |
|---|---|
| `uros-wordmark.svg` | `currentColor` glyphs + pink O — **preferred**, inherits from text context |
| `uros-wordmark-on-dark.svg` | Baked `#FAFAFA` glyphs |
| `uros-wordmark-on-light.svg` | Baked `#09090B` glyphs |
| `uros-wordmark-on-pink.svg` | All-white, for pink surfaces |

### Mark (SVG, `102×102`)

`uros-mark.svg` (pink) · `uros-mark-on-light.svg` (black) · `uros-mark-on-pink.svg` (white) · `uros-mark-currentcolor.svg`

### App icons

| File | Use |
|---|---|
| `app-icon-pink.svg` / `png/icon-1024.png` | Primary — white O on pink, full bleed, mark at 56% |
| `app-icon-dark.svg` / `png/icon-512-dark.png` | Dark alternate — pink O on `#09090B` |
| `app-icon-maskable.svg` / `png/maskable-512.png` | Android adaptive / PWA maskable — mark at 44% for the safe zone |
| `favicon.svg` | Full-bleed pink, mark at 62% (legible at 16px) |
| `png/favicon-16/32/48.png` | Legacy favicon raster |
| `png/apple-touch-icon-180.png` | iOS home screen |
| `png/icon-192.png`, `png/icon-256.png`, `png/icon-512.png` | PWA manifest / general |
| `png/mark-1024-transparent.png` | Pink mark on transparency — compositing, and the Expo splash logo |
| `png/icon-1024-dark.png` | iOS dark appearance icon (pink O on `#09090B`, no alpha) |
| `png/icon-1024-tinted.png` | iOS tinted appearance icon (grayscale: white O on black, no alpha) |
| `png/adaptive-mark-1024.png` | Android adaptive foreground + monochrome — white O on transparency, 44% safe zone |

Icons are **full-bleed squares with no corner rounding** — iOS, Android, and macOS apply their own mask. Do not pre-round them.

Everything under `png/` is rendered from the SVGs — never hand-edit a raster:

```sh
rsvg-convert -w 1024 -h 1024 app-icon-dark.svg -o png/icon-1024-dark.png
sed 's/fill="#09090B"/fill="#000000"/; s/fill="#FF2D87"/fill="#FFFFFF"/' app-icon-dark.svg |
  rsvg-convert -w 1024 -h 1024 -o png/icon-1024-tinted.png
sed 's|<rect width="1024" height="1024" fill="#FF2D87"></rect>||' app-icon-maskable.svg |
  rsvg-convert -w 1024 -h 1024 -o png/adaptive-mark-1024.png
```

### React

`UrosLogo.jsx` exports `<UrosMark size color />` and `<UrosWordmark size color markColor />`. Zero dependencies, no CSS.

```jsx
import { UrosMark, UrosWordmark } from "./brand/UrosLogo";

<UrosWordmark size={128} />                          // inherits text color, pink O
<UrosWordmark size={96} color="#fff" markColor="#fff" />  // on a pink surface
<UrosMark size={24} />                               // nav / avatar / favicon slot
```

## Web wiring

```html
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/brand/png/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/brand/png/apple-touch-icon-180.png">
<meta name="theme-color" content="#FF2D87">
```

```json
{
  "icons": [
    { "src": "/brand/png/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/brand/png/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/brand/png/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "theme_color": "#FF2D87",
  "background_color": "#09090B"
}
```

### React Native

`src/components/brand/uros-logo.tsx` is the same geometry drawn with `<View>` squares — no `react-native-svg`, no raster. Colours are token classes, so both marks follow the active theme.

```tsx
import { UrosMark, UrosWordmark } from '@/components/brand/uros-logo';

<UrosWordmark size={112} />                                  // bg-fg glyphs, bg-brand O
<UrosWordmark size={96} glyphClassName="bg-on-brand" markClassName="bg-on-brand" />  // on pink
<UrosMark size={24} />                                       // nav / avatar / favicon slot
```

`className` is layout only; colour goes through `glyphClassName` / `markClassName`.

## Expo app config

Wired in `app.json`. Regenerate the native projects with `npx expo prebuild` after changing any of it.

```json
{
  "icon": "./assets/brand/png/icon-1024.png",
  "backgroundColor": "#09090B",
  "primaryColor": "#FF2D87",
  "userInterfaceStyle": "automatic",
  "ios": {
    "icon": {
      "light": "./assets/brand/png/icon-1024.png",
      "dark": "./assets/brand/png/icon-1024-dark.png",
      "tinted": "./assets/brand/png/icon-1024-tinted.png"
    }
  },
  "android": {
    "adaptiveIcon": {
      "foregroundImage": "./assets/brand/png/adaptive-mark-1024.png",
      "monochromeImage": "./assets/brand/png/adaptive-mark-1024.png",
      "backgroundColor": "#FF2D87"
    }
  },
  "web": { "favicon": "./assets/brand/png/favicon-48.png", "themeColor": "#FF2D87" }
}
```

The splash comes from the `expo-splash-screen` plugin — the transparent pink mark at `imageWidth: 144`, on `#FFFFFF` light / `#09090B` dark. `backgroundColor` needs `expo-system-ui` installed to reach the iOS root view.

## Clear space & minimum size

- Clear space on all sides = **one grid unit** (the square's own width). Nothing enters it.
- Wordmark minimum width `96px` (digital) / `24mm` (print). Below that, use the mark alone.
- Mark minimum `16px`. The 2×2 notch is what makes it read as an O — if the notch closes up, you're too small.

## Don't

- Don't stretch, skew, rotate, or outline.
- Don't add a shadow, glow, gradient, or stroke.
- Don't place the wordmark on a photo or patterned background.
- Don't rebuild the glyphs at a different unit/gap ratio.
- Don't recolor the O to anything but pink, white (on pink), or black (mark-only, light surface).
