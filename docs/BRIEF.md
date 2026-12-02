# Project brief: LuxuryCatalogueApp

Repo: https://github.com/mashykaviktor/LuxuryCatalogueApp

A small, polished React Native code sample for senior/lead React Native roles
(first target: MILE, a members-only luxury commerce app). Reviewers will spend
10-20 minutes in the repo: the README, the folder structure, 3-4 key files and
the tests. Optimise for that, not for feature count.

Deadline: send to the recruiter by Friday 04.12.2026.

---

## 1. Goal

Show, in one small app, the things a senior RN reviewer looks for:

1. Clean architecture: API layer → validated data → query hooks → screens.
2. Correct state split: server state in TanStack Query, client state in Zustand.
3. A hand-authored design-token system in Tamagui (tokens, themes, variants).
4. One genuinely smooth gesture + animation (Reanimated + Gesture Handler).
5. Accessibility done properly (screen reader, adjustable carousel, reduced motion).
6. Meaningful tests and a CI that runs them.
7. A README that explains decisions and trade-offs honestly.

## 2. Target stack (match the MILE spec)

- Expo (latest SDK), Expo Router, TypeScript strict
- Tamagui (custom tokens and themes, not the default config)
- React Native Reanimated + React Native Gesture Handler
- TanStack Query v5
- Zustand (with persist)
- Zod at the API boundary
- expo-image, expo-haptics
- Jest (jest-expo) + React Native Testing Library
- GitHub Actions: typecheck, lint, test

Nice-to-have if time allows (MILE gaps worth closing, clearly labelled as portfolio work):
- TanStack Query persistence with MMKV (`@tanstack/query-async-storage-persister` or MMKV persister)
- A typed API client generated from an OpenAPI spec (Orval)
- A Maestro E2E flow

## 3. Scope

**MUST (by Thursday evening)**
- Catalogue screen with category filter
- Product detail screen with gesture image carousel
- Wishlist (add/remove, persisted, own screen)
- Loading, error (with retry) and empty states on every data screen
- Light and dark theme from the same tokens
- Unit + component tests, CI green
- README

**SHOULD (Friday morning, only if MUST is solid)**
- Swipe-to-remove on the wishlist (Gesture Handler swipeable)
- Haptic feedback on wishlist toggle
- Query cache persistence (MMKV)

**WON'T**
- Real backend, auth, payments/checkout, push notifications. Say so in the README.

## 4. Screens and how they should look

Visual direction: quiet luxury. Lots of white space, serif headings, small
radii, a single gold accent, no gradients, no emoji, photography does the work.

### Design tokens
| Token | Value |
|---|---|
| ink | #141210 (text, primary button) |
| ivory | #F7F3EC (light background) |
| sand | #E8E0D4 (borders, muted surfaces) |
| stone | #8A8178 (secondary text) |
| gold | #A8843A (accent: Members badge, active states) |
| white | #FFFFFF (cards) |
| error | #9B2C2C |
| space | 0, 4, 8, 12, 16, 20, 24, 32, 48 |
| radius | 0, 4, 8, 12, pill |
| heading font | serif (Georgia / system serif), regular weight |
| body font | system, 12 / 14 / 16 / 18 |

Themes `light` and `dark` expose the same keys: background, backgroundStrong,
backgroundMuted, color, colorMuted, borderColor, accent, accentContrast, danger.
Screens use only theme keys and tokens, never hex values.

### 4.1 Catalogue (home, `/`)
```
┌──────────────────────────────┐
│ MAISON                    ♡3 │  serif wordmark; wishlist icon with count
│ The Edit                     │  heading
│ (All)(Bags)(Shoes)(Watches)… │  horizontal chips, selected = ink filled
│ ┌──────────┐ ┌──────────┐    │
│ │  image   │ │  image   │    │  2-column grid, image 4:5
│ │       ♡  │ │       ♡  │    │  heart toggle on the image
│ └──────────┘ └──────────┘    │
│ MAISON ARLO  VELLUM & CO     │  brand: caps, small, letter-spaced, stone
│ Structured…  Mini Crossbody  │  name: 1-2 lines
│ £1,890       £950  MEMBERS   │  price; gold "Members" badge; "Sold out"
└──────────────────────────────┘
```
- Loading: skeleton cards (same grid), not a spinner.
- Error: short message + "Try again" button (refetch).
- Empty category: "Nothing here yet" + "Show all".
- Pull to refresh.

### 4.2 Product detail (`/product/[id]`)
```
┌──────────────────────────────┐
│ ‹                         ♡  │
│ ┌──────────────────────────┐ │
│ │        image 4:5         │ │  swipeable carousel, spring snap,
│ └──────────────────────────┘ │  rubber-band at the ends
│            ━ • •             │  animated dots follow the finger
│ HARTWELL                     │
│ Automatic Field Watch 38mm   │  serif heading
│ £4,200          MEMBERS ONLY │
│ Only 2 left                  │  stock message (or "Sold out")
│ Description text…            │
│┌────────────────────────────┐│
││     ADD TO WISHLIST        ││  sticky bottom button; "SAVED ✓" when in list
│└────────────────────────────┘│
└──────────────────────────────┘
```
- Opens instantly: use the list item from the query cache as `placeholderData`.
- Unknown id: "This piece is no longer available" + back to catalogue (no retry for 404).
- Carousel accessibility: one `adjustable` element, label "<name> images",
  value "Image 2 of 3", increment/decrement actions; respects reduced motion.

### 4.3 Wishlist (`/wishlist`)
- List rows: thumbnail, brand, name, price, remove button (SHOULD: swipe to remove).
- Empty state: "Your wishlist is empty" + "Browse the edit".
- Only product ids are persisted; product data comes from the API cache, so
  prices and stock are never stale.

## 5. Architecture

```
src/
  app/                  Expo Router routes only (thin screens)
    _layout.tsx         providers: GestureHandlerRootView, QueryClient, Tamagui, Stack
    index.tsx           catalogue
    product/[id].tsx    detail
    wishlist.tsx
  api/
    schema.ts           Zod schemas + inferred types (prices in minor units, pence)
    fixtures.ts         mock data (fictional brands, picsum images)
    client.ts           createCatalogueApi({ latencyMs }) – in-memory REST stand-in
    queries.ts          productKeys factory, useProducts, useProduct, ApiContext
  store/
    wishlist.ts         Zustand + persist (AsyncStorage or MMKV), selector hooks
  theme/
    tamagui.config.ts   tokens, fonts, themes
  ui/                   design-system primitives built with styled() + variants
  components/           ProductCard, ImageCarousel (+ pure snap.ts), skeletons, states
  lib/money.ts          formatPrice (Intl, cached formatters)
__tests__/ or *.test.tsx next to files
```

Key decisions to make visible in code and README:
- API injected through React context → tests use a zero-latency fake.
- Query key factory in one place.
- `placeholderData` from list cache → no spinner when opening a product.
- No retry on NotFound.
- Zustand selector per card (`useIsWishlisted(id)`) → a toggle re-renders one card.
- Gesture math (`snapIndex`, `rubberBand`) as pure worklet functions → unit-tested.
- Dots driven by the same shared value as the track → no React re-renders while dragging.

## 6. Tests (minimum)

- `snap.test.ts`: threshold, fling velocity, clamping at both ends, never skips more than one page.
- `money.test.ts`: whole pounds, pence, thousands separator.
- `wishlist.test.ts`: toggle add/remove, ordering, persistence partialize.
- `client.test.ts`: category filter, NotFound, invalid payload fails Zod.
- `catalogue.test.tsx` (RNTL): loading → items, filter by chip, error → retry.
- `product.test.tsx` (RNTL): renders from cache immediately, wishlist button toggles label, 404 state.
- Carousel a11y: increment action changes accessibility value.

## 7. README outline

1. One-paragraph summary + 2-3 screenshots/GIF (light + dark).
2. Run it: `npm i`, `npx expo start`, development build note (Reanimated/Gesture Handler need a dev build or Expo Go if bundled).
3. Architecture diagram (the folder tree above) and data flow.
4. Decisions and trade-offs (section 5).
5. What I'd do next with more time (real API + OpenAPI codegen, MMKV query persistence, Maestro E2E, checkout).
6. Honest note: personal sample built in N days; AI-assisted with Claude Code (I directed the design, reviewed every change and wrote/approved the tests).

## 8. Version gotchas (checked against npm on 02.12.2026)

The latest packages differ from older tutorials and from Claude's training data.
Read the installed package types/docs before writing code against them:

- **Expo SDK 58 / RN 0.88 / React 19.3.** The template ships an `AGENTS.md`: always `npx expo install` packages (SDK-compatible versions).
- **Tamagui v3**: token and theme keys are **unprefixed** (`backgroundColor: 'background'`, `padding: '4'`, `fontFamily: 'heading'`), `$`-prefixed values no longer type-check; `true` token keys are rejected; `pressStyle`/`hoverStyle` are gone; use prefixed values like `opacity: 'press:0.8'`.
- **Gesture Handler 3**: new hook API (`usePanGesture({ onBegin, onUpdate, onDeactivate, activeOffsetX, failOffsetY })` with `<GestureDetector gesture={pan}>`); event fields are flat (`event.translationX`, `event.velocityX`). The old `Gesture.Pan()` builder still exists as legacy.
- **Reanimated 4** needs `react-native-worklets`; use `scheduleOnRN` (from `react-native-worklets`) instead of `runOnJS`.
- **RNTL 14**: `await render(...)`; needs `test-renderer` as a dev dependency.
- **Jest + Tamagui**: use a `jest.config.js` extending `jest-expo` and add a `\.mjs$` transform (Tamagui ships `.mjs`), plus `tamagui|@tamagui/.*` in `transformIgnorePatterns`.
- **Zod 4**: `z.url()` instead of `z.string().url()`.

## 9. Plan by day

- **Wed:** scaffold, tokens/theme, API + schema + query hooks, tests for API/money/store.
- **Thu:** catalogue + detail + carousel + wishlist, states, component tests, CI.
- **Fri morning:** polish (dark mode, haptics, a11y pass on device), README, screenshots, record a short GIF, send to Emily.
