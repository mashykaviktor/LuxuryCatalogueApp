# LuxuryCatalogueApp

A small, polished React Native code sample built for senior/lead React Native
roles (first target: MILE, a members-only luxury commerce app). Browse a
curated catalogue, filter by category, open a product with a gesture-driven
image carousel, and manage a wishlist that survives an app restart — built
with Expo Router, Tamagui, TanStack Query, Zustand, and Zod, with full test
coverage and CI.

The full spec this was built against is [`docs/BRIEF.md`](docs/BRIEF.md).

### Screenshots

| Catalogue (light) | Catalogue (dark) | Product detail |
|---|---|---|
| ![Catalogue, light theme](docs/screenshots/catalogue-light.png) | ![Catalogue, dark theme](docs/screenshots/catalogue-dark.png) | ![Product detail with carousel](docs/screenshots/product-detail.png) |

## Run it

```bash
npm install
npx expo run:ios      # or: npx expo run:android
```

Then press `i` for iOS Simulator, `a` for Android, or scan the QR code with
the **Expo Go** app on a physical device.

No native dependency in this app is MMKV/Nitro-Modules-backed anymore (see
"Decisions and trade-offs" below) — that was the one thing that previously
required a development build specifically. That said, this hasn't been
re-verified end-to-end in Expo Go itself (an attempted verification here
didn't finish downloading Expo Go onto a simulator within the available
time); `npx expo run:ios`/`run:android` (a development build) is the path
that's actually been confirmed clean — cold launch, terminate + relaunch,
background/foreground transitions, and a from-scratch simulator with no
prior app data, all verified with no errors in the device log, plus
confirmed-correct query-cache persistence by inspecting the actual on-disk
AsyncStorage contents after a run. If you do try Expo Go directly and hit
any issue, fall back to the development build above.

Requires Node ≥22.13.0 (declared in [`package.json`](package.json)'s
`engines` field — several dependencies require it and will warn loudly on an
older Node otherwise).

```bash
npx tsc --noEmit   # typecheck
npx expo lint      # lint
npx jest           # 21 suites, 133 tests
npm run arch       # dependency-cruiser architecture rules
```

All four also run in CI on every push/PR — see
[`.github/workflows/ci.yml`](.github/workflows/ci.yml). Native E2E (Maestro)
is not part of CI — see below.

## E2E testing (Maestro)

Five flows in [`.maestro/flows/`](.maestro/flows/) drive the real app on a
simulator/emulator — the one thing Jest/RNTL can't reach: actual gesture
arbitration (swipe-to-remove vs. the wishlist row's own tap-to-navigate) and
persistence across a genuine process restart.

**Prerequisites:**
- [Maestro CLI](https://docs.maestro.dev) (`curl -fsSL "https://get.maestro.mobile.dev" | bash`) —
  not the unrelated `brew install maestro` cask.
- Java 17+ with `JAVA_HOME` set.
- A development build installed on a booted iOS Simulator and/or Android
  Emulator (`npx expo run:ios` / `npx expo run:android`) — these are
  `--dev-client` debug builds, so **Metro must be running**
  (`npx expo start --dev-client`) for the whole session.

**Run everything:**
```bash
npm run test:e2e:ios       # iPhone simulator, bundle com.victor-mashyka.LuxuryCatalogueApp
npm run test:e2e:android   # Android emulator, package com.victormashyka.LuxuryCatalogueApp
```

**Run one flow** (either platform, substitute the matching `APP_ID`):
```bash
maestro test --env APP_ID=com.victor-mashyka.LuxuryCatalogueApp .maestro/flows/03-wishlist-journey.yaml
```

**State reset:** every flow calls `launchApp: { clearState: true }` as its
first step, so flows don't depend on each other or on prior runs. The one
exception is `04-wishlist-persistence.yaml`, which deliberately clears state
only at the *start*, then does a real `stopApp` + `launchApp` (no
`clearState`) to prove the wishlist survives an actual process restart, not
just backgrounding.

**Platform results:** all 5 flows pass on iOS Simulator (iPhone 16/iOS
18.2), including a real regression this suite caught and fixed (see
`docs/HANDOVER.md` §7k). Android (Pixel 6 Pro/Android 14, API 34) hit
genuine emulator infrastructure instability (`system_server` crash,
ADB/gRPC channel degradation) mid-session — one flow completed and passed
before that, the other four are authored and selector-verified but not yet
executed end-to-end; full per-flow/per-platform status in §7k.

## Architecture

```
src/
  app/                  Expo Router routes — thin, no business logic
    _layout.tsx          Providers: GestureHandlerRootView, SafeAreaProvider, Tamagui, PersistQueryClientProvider, Stack
    index.tsx             Catalogue
    product/[id].tsx      Product detail
    wishlist.tsx           Wishlist
  api/
    schema.ts             Zod schema — the validated shape everything else trusts
    fixtures.ts            Mock catalogue data
    client.ts              createCatalogueApi({ latencyMs }) — in-memory REST stand-in
    queries.ts              productKeys factory, useProducts, useProduct, ApiContext
    persister.ts             AsyncStorage-backed query cache persister
  store/
    wishlist.ts            Zustand + AsyncStorage persist — ids only
  theme/
    tamagui.config.ts      Hand-authored tokens, light/dark themes, fonts
  ui/                      Button, LinkText, Badge, Chip — shared design-system primitives
  components/              ProductCard, ImageCarousel (+ pure snap.ts), skeleton/error/empty states
  lib/
    money.ts                formatPrice
```

**Data flow:** [`src/api/schema.ts`](src/api/schema.ts) defines the Zod shape
→ [`src/api/client.ts`](src/api/client.ts) validates fixture data against it
behind an injectable, latency-configurable interface → TanStack Query hooks
in [`src/api/queries.tsx`](src/api/queries.tsx) cache and expose it → screens
in `src/app/` render it. Nothing downstream of the schema trusts unvalidated
data, even though the "backend" here is in-memory fixtures, not a real API.

## Decisions and trade-offs

- **The API is injected through React context, not imported directly** —
  [`ApiProvider`](src/api/queries.tsx) wraps a `CatalogueApi` built by
  [`createCatalogueApi`](src/api/client.ts). Every test passes a
  zero-latency fake instead of hitting the 300ms-latency default, so tests
  don't need real timers or network mocking.
- **One query key factory** — `productKeys` in
  [`src/api/queries.tsx`](src/api/queries.tsx), so no screen hand-rolls a
  cache key.
- **Opening a product never shows a spinner** —
  [`useProduct`](src/api/queries.tsx) seeds `placeholderData` from whichever
  product-list query is already cached (checking every cached category
  filter, not just the unfiltered list), so the detail screen renders
  instantly when arriving from the catalogue.
- **A 404 never retries; other failures retry twice, then stop** — same
  hook, `retry: (failureCount, error) => !(error instanceof NotFoundError) &&
  failureCount < 2`. A missing product is a fact, not a transient failure, so
  it never retries; a transient error (the "something went wrong" screens)
  gets a couple of attempts before settling into a visible error state with a
  working "Try again" button, rather than retrying with growing backoff
  forever.
- **Zustand only ever stores ids** —
  [`src/store/wishlist.ts`](src/store/wishlist.ts)'s `partialize` enforces
  this at the persistence boundary too (tested directly against what lands
  in AsyncStorage, not just assumed from the config). Product data — price,
  stock, images — always comes from the query cache, so a wishlisted item
  can never show stale data.
- **`useIsWishlisted(id)` is a per-id selector** — toggling one product's
  heart re-renders only that card, not the whole grid.
- **The carousel's math is pure, worklet-marked, and unit-tested
  independently of the gesture** —
  [`src/components/ImageCarousel/snap.ts`](src/components/ImageCarousel/snap.ts)'s
  `snapIndex` and `rubberBand` have no React Native or gesture dependency at
  all; [`snap.test.ts`](src/components/ImageCarousel/snap.test.ts) covers
  threshold, fling velocity, clamping at both ends, and that a drag can
  never skip more than one page (true by construction — direction is always
  -1/0/+1). There's no real native gesture simulation available in Jest, so
  that's deliberately where the carousel's test coverage stops; the
  gesture wiring itself (`index.tsx`) is checked by hand on a device plus a
  separate test for the accessibility actions
  ([`index.test.tsx`](src/components/ImageCarousel/index.test.tsx)).
- **The dots are driven by the same shared value as the image track** — see
  the `Dot` component in
  [`src/components/ImageCarousel/index.tsx`](src/components/ImageCarousel/index.tsx) —
  so dragging never triggers a React re-render; only the gesture's end and
  the accessibility increment/decrement actions touch React state.
- **Hand-authored Tamagui v3 tokens, not the default preset** —
  [`src/theme/tamagui.config.ts`](src/theme/tamagui.config.ts) defines the
  brief's exact palette and both themes expose the same keys
  (`background`, `color`, `accent`, …), so no screen ever reaches for a raw
  hex value.
- **Tamagui's Metro compiler (`withTamagui`) isn't wired in** — see the
  comment in [`metro.config.js`](metro.config.js). It's a build-time
  optimization, not something the app needs at runtime, and it hit a real
  crash in this environment (a third-party package doing a plain `require()`
  of an ESM-only dependency). Tamagui's own setup guide says to skip it
  rather than fight it, so that's what happened here.
- **Decorative color tokens get a separate text-safe variant where the brief's
  own color fails WCAG AA at the size it's actually used — the token stays,
  a second one joins it.** `accent` (gold) is 3.15:1 on light mode's ivory
  background; `colorMuted` (stone) is 3.46:1 on the same; `danger` (error
  red) is 2.48:1 on dark mode's ink background — all below AA's 4.5:1 for
  text, and none of them implementation bugs (they're the brief's own
  palette, used as specified). Rather than darkening/lightening those tokens
  globally — which would also change their *other* job (gold as a large
  decorative glyph only needs the 3:1 non-text bar; error as a fixed
  alert-red fill needs to read as "alert" regardless of theme, not be tuned
  per theme) — each gets a sibling token used only where it renders as small
  text: `accentText` (darker gold, light mode only — dark mode's gold
  already clears 4.5:1 so it just reuses `accent`), `colorMuted` itself
  getting a per-theme value (darker stone in light mode; dark mode's
  unchanged), and `dangerText` (lighter red, dark mode only).
  [`src/theme/contrast.ts`](src/theme/contrast.ts) is the WCAG contrast-ratio
  math (unit-tested on its own), and
  [`contrast.test.ts`](src/theme/contrast.test.ts) asserts the actual
  shipped values for every semantic pairing the app renders — primary/muted/
  accent/danger text, button and chip fills, both themes — 21 assertions
  pulled from `tamagui.config.ts`'s real `config.themes`, not hand-typed hex
  that could drift from it.
- **`Button`, `Badge`, and `Chip` are `styled()` components with a typed
  `variants` block, not plain components branching on props with
  ternaries.** `Button` takes `tone` (`primary`/`danger`) and
  `disabled`/`pressed` variants — `disabled` now actually suppresses
  `onPress` and sets `accessibilityState.disabled` (previously accepted but
  unused). `Chip` uses one `state` variant
  (`default`/`selected`/`pressed`) rather than two independent booleans, so
  selected-over-pressed precedence is explicit instead of depending on
  variant merge order. `pressed` on both is driven by the wrapping
  `Pressable`'s own render-prop, not Tamagui's built-in `press` pseudo state
  — the pseudo only activates on whichever component actually receives the
  touch, and here that's the outer `Pressable` (kept for its explicit
  accessibility props and, on `Button`, its `disabled` handling), not the
  styled frame inside it.
- **Haptic feedback lives in the UI layer, not the Zustand store's
  `toggle()`** — even though every call site wants the same feedback, which
  would argue for putting it in one place in the store. Many tests call
  `useWishlistStore.getState().toggle()` directly, and `expo-haptics` throws
  an `UnavailabilityError` without a real native module; that's a side
  effect that belongs in the UI layer regardless of the duplication.
- **Swipe-to-remove uses `react-native-gesture-handler/ReanimatedSwipeable`,
  a subpath import** — `Swipeable` isn't exported from the package's main
  entry in Gesture Handler 3. The always-visible ✕ button stays rather than
  being replaced by the swipe — a screen reader or keyboard user can't
  swipe a row, and the swipe action is marked
  `importantForAccessibility="no-hide-descendants"` so it doesn't duplicate
  the ✕ button's label as a second, gesture-only-reachable control. The
  row's nav-to-detail control uses gesture-handler's own `LegacyPressable`,
  not core React Native's `Pressable` — a plain RN `Pressable` nested inside
  `Swipeable`'s children isn't gesture-handler-aware, so it won the touch via
  the legacy responder system before the swipe's pan gesture could activate,
  and a swipe navigated to product detail instead of revealing Remove. Found
  by Maestro Flow 5 (`docs/HANDOVER.md` §7k), not by hand — Jest can't
  simulate real gesture arbitration. `LegacyPressable` is marked
  `@deprecated` in favor of a `Pressable` the library's own source
  references, but that replacement isn't in this installed v3.3.0's compiled
  public API, so it's the only one that actually resolves at runtime today.
- **Query cache persistence is AsyncStorage-backed, not MMKV** —
  [`src/api/persister.ts`](src/api/persister.ts) started as an MMKV/Nitro
  Modules persister (the brief's nice-to-have), and that's what shipped
  first. It was replaced after real, repeated `NitroModules` "Turbo/Native-
  Module could not be found" runtime errors on the development client —
  investigated at length (native build flags, linker flags, the full
  Objective-C symbol table, a controlled single-Metro-client reproduction, a
  cold-launch-to-idle session with zero recurrence, and a case where it
  *did* recur under still-unexplained conditions) rather than guessed at.
  For a small portfolio app, a reliably-booting reviewer experience matters
  more than a synchronous native cache backend, so MMKV and
  `react-native-nitro-modules` were removed entirely.
  `createAsyncStoragePersister` is the documented pattern for this —
  AsyncStorage's `getItem`/`setItem`/`removeItem` already match the
  persister's expected storage shape directly, no adapter needed (MMKV's
  synchronous API previously needed one). `QueryClient`'s `gcTime` is bumped
  to 24h in [`src/app/_layout.tsx`](src/app/_layout.tsx) to match
  `persistQueryClientRestore`'s own 24h default `maxAge` (confirmed in its
  compiled source, not documented inline) — a shorter `gcTime` would evict
  queries from memory, and persist that smaller cache, before the persisted
  snapshot itself would have expired. Invalid or corrupted persisted data
  doesn't crash the app either — confirmed by reading
  `PersistQueryClientProvider`'s installed source: a failing restore is
  caught, the bad entry is discarded, and the app falls back to an empty
  cache (a normal first-load fetch), not a thrown error — and by a
  dedicated test ([`persister.test.ts`](src/api/persister.test.ts)) that
  seeds corrupt data and asserts exactly that self-healing behavior.

## What I'd do next with more time

- A real API layer, with a typed client generated from an OpenAPI spec
  (Orval) instead of hand-written fixtures.
- Checkout, auth, push notifications, a real backend — explicitly out of
  scope (see `docs/BRIEF.md` §3's WON'T list). This is a catalogue/wishlist
  sample, not a commerce app.

All three of the brief's SHOULD-scope items ended up built, not left for
later: haptic feedback on the wishlist toggle, swipe-to-remove on the
wishlist, and query cache persistence (originally MMKV, since replaced with
AsyncStorage — see "Decisions and trade-offs" above).

## Honest note

This is a personal sample — every commit in this repo's history lands on a
single day. It was built with [Claude Code](https://claude.com/claude-code)
assistance: I wrote the brief and directed every design and architecture
decision in it, reviewed every diff before it was committed, and ran the
test suite (and a senior-engineer-style review pass against the repo) before
writing this README. No fake metrics, no claim here that the linked code
doesn't back up directly.

All nine products and their brands are fictional, and their product
photography (`assets/products/`) is AI-generated — not real brand or stock
photography — matching the manifest and generation prompts in
`docs/PRODUCT_PHOTOGRAPHY.md`.
