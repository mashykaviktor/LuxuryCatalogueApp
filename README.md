# MAISON — Luxury Catalogue App

![CI](https://github.com/mashykaviktor/LuxuryCatalogueApp/actions/workflows/ci.yml/badge.svg)

An independently initiated personal portfolio project: a small, polished
React Native catalogue app inspired by quiet-luxury editorial commerce.
MAISON is a catalogue-and-wishlist app, not a commerce app: browse a curated
catalogue, filter by category, open a product with a gesture-driven image
carousel, and manage a wishlist that survives an app restart. There is no
checkout, no account, and no real backend — see Scope below. It explores
cross-platform design systems, gesture-driven interaction, persisted client
state, typed API boundaries, and native mobile behavior under test.

Built with Expo Router, Tamagui, TanStack Query, Zustand, Reanimated +
Gesture Handler, and Zod, with 138 automated tests and a green CI pipeline.
The project's own brief is [`docs/BRIEF.md`](docs/BRIEF.md); the complete,
unabridged development log — every phase, every defect found and fixed,
every verification actually performed — is in
[`docs/HANDOVER.md`](docs/HANDOVER.md).

### Scope

- **In scope:** catalogue grid with category filter, product detail with a
  swipeable image carousel, a wishlist (add/remove, swipe-to-remove,
  persisted across restarts), light/dark theme, loading/error/empty states,
  accessibility (screen reader labels, adjustable carousel, reduced motion).
- **Out of scope, by design:** checkout, authentication, push notifications,
  a real backend. This is a catalogue/wishlist sample, not a storefront.

## Demo & Screenshots

<a href="docs/media/maison-demo.mp4">
  <img src="docs/screenshots/01-splash-light.png" width="240" alt="Watch the demo video">
</a>

**[▶ Watch the demo](docs/media/maison-demo.mp4)** — 53 seconds, real app on
an iPhone 16 Simulator (iOS 18.2): cold launch and splash, catalogue
browsing and category filtering, product detail and carousel, wishlist, and
dark mode.

Screenshots below are from the same build, captured via Maestro driving the
real app — not mockups.

| Catalogue (light) | Catalogue (dark) |
|---|---|
| ![Catalogue, light theme](docs/screenshots/02-catalogue-light.png) | ![Catalogue, dark theme](docs/screenshots/03-catalogue-dark.png) |

| Product detail (light) | Wishlist, populated |
|---|---|
| ![Product detail with carousel](docs/screenshots/04-product-detail-light.png) | ![Populated wishlist with three saved products](docs/screenshots/06-wishlist-populated.png) |

More captures — the animated startup composition, a category filter applied,
dark-mode product detail, and the empty wishlist state — are in
[`docs/screenshots/`](docs/screenshots/).

All nine products and their brands are **fictional**, and their product
photography (`assets/products/`) is **AI-generated** — not real brand or
stock photography. The manifest and generation prompts are in
[`docs/PRODUCT_PHOTOGRAPHY.md`](docs/PRODUCT_PHOTOGRAPHY.md).

## Engineering Highlights

- **Strict API/UI boundary.** Every product object is validated against a
  Zod schema before anything else touches it — an in-memory, injectable
  catalogue API stands in for a real backend, but nothing downstream of the
  schema trusts unvalidated data.
- **Correct state split.** Server data lives only in TanStack Query;
  client state (wishlist ids) lives only in Zustand, enforced at the
  persistence boundary (`partialize`) and verified against what actually
  lands in `AsyncStorage`, not just assumed from config.
- **Gesture-driven carousel, with the math kept testable.** The product
  carousel's snap/rubber-band math is a pure, unit-tested worklet with no
  React or gesture dependency; the carousel's pagination dots share the same
  animated value as the image track, so dragging never triggers a React
  re-render.
- **A hand-authored Tamagui design system** — tokens and both themes
  (`background`, `color`, `accent`, …) are custom to this brief, not the
  default preset, with `styled()` + typed variants instead of components
  that branch on props with ternaries.
- **WCAG contrast correction, proven, not asserted.** Three of the brief's
  own color tokens fail 4.5:1 text contrast at the size they're actually
  used; each gets a dedicated text-safe sibling token, and a 21-assertion
  test (`contrast.test.ts`) checks every semantic color pairing the app
  renders against the real compiled theme values, not hand-typed hex that
  could drift from it.
- **Real on-device/simulator E2E, not just RNTL.** Five Maestro flows drive
  an actual simulator build and caught a genuine gesture-arbitration
  regression (swipe-to-remove vs. tap-to-navigate) that Jest structurally
  cannot reach — see [Engineering Challenges](#engineering-challenges).
- **Architecture boundaries enforced by tooling, not convention alone** —
  `dependency-cruiser` rules (no circular imports, UI never importing
  app/features, the data layer never depending on presentation) run in CI
  on every push.

## Technology Choices

| Library | Why |
|---|---|
| **React Native** | The target platform for this sample — native iOS/Android rendering and gesture handling, not a WebView wrapper. |
| **Expo + Expo Router** | File-based routing and Continuous Native Generation (no hand-edited `ios/`/`android/`) — keeps native config in `app.json`, reviewable like any other file. |
| **TypeScript (strict, `noUncheckedIndexedAccess`)** | Catches the specific class of bug an array/object-index lookup silently produces (`undefined` typed as present) — relevant here since product lookups by id go through exactly that. |
| **Tamagui v3** | Hand-authored tokens and themes instead of a default preset, so `light`/`dark` expose the same semantic keys and no screen reaches for a raw hex value. |
| **TanStack Query v5** | Server-state caching, retry policy, and `placeholderData` seeding — product detail renders immediately from the already-cached list item when one exists, instead of a hand-rolled cache lookup. |
| **Zustand** | The wishlist is a handful of ids with a toggle — a single small store with `persist` middleware is a better fit than Redux-style ceremony for state this size. |
| **Zod v4** | One schema is the single source of truth for what a "product" is, enforced at the API boundary (`src/api/client.ts`) rather than trusted implicitly through the type system alone. |
| **Reanimated 4 + Gesture Handler 3** | The carousel's drag/snap runs on the UI thread via worklets; the snap/rubber-band math is extracted as a pure function specifically so it can be unit-tested without a real gesture simulation. |
| **expo-image** | Caching and performant decoding for the product photography grid, over core `Image`. |
| **expo-haptics** | A small tactile confirmation on the wishlist toggle — one of the brief's SHOULD-scope items. |
| **AsyncStorage + `@tanstack/query-async-storage-persister`** | The query cache survives a restart. Originally MMKV-backed; replaced after repeated native module errors — see [Engineering Challenges](#engineering-challenges). |
| **dependency-cruiser** | Encodes the architecture boundaries below as a CI-enforced rule set instead of a convention reviewers have to trust. |
| **Jest (`jest-expo`) + React Native Testing Library** | Unit and component coverage, querying by role/label/text rather than `testID`, per this repo's own testing rule. |
| **Maestro** | Drives a real simulator/emulator build, which is what caught real gesture arbitration and a genuine process-restart — both structurally outside what Jest/RNTL can simulate. |

## Architecture & Data Flow

```
src/
  app/                  Expo Router routes — thin, no business logic
    _layout.tsx          Providers: GestureHandlerRootView, SafeAreaProvider,
                          Tamagui, PersistQueryClientProvider, Stack, StartupBrand
    index.tsx             Catalogue
    product/[id].tsx      Product detail
    wishlist.tsx           Wishlist
  api/
    schema.ts             Zod schema — the validated shape everything else trusts
    fixtures.ts            Mock catalogue data (fictional products/brands)
    client.ts              createCatalogueApi({ latencyMs }) — in-memory REST stand-in
    queries.tsx              productKeys factory, useProducts, useProduct, ApiContext
    persister.ts             AsyncStorage-backed query cache persister
  store/
    wishlist.ts            Zustand + AsyncStorage persist — ids only
  theme/
    tamagui.config.ts      Hand-authored tokens, light/dark themes, fonts
    contrast.ts              WCAG contrast-ratio math, unit-tested on its own
  ui/                      Button, Badge, Chip, LinkText, BackButton, IconButton,
                           Icon, HeartGlyph — shared design-system primitives
  components/              ProductCard, ImageCarousel (+ pure snap.ts worklet math),
                           StartupBrand (splash overlay), skeleton/error/empty states
  lib/
    money.ts                formatPrice (Intl, cached formatters)
    navigation.ts            navigateBack — falls back to the catalogue with no push history
```

**Data flow:** [`src/api/schema.ts`](src/api/schema.ts) defines the Zod
shape → [`src/api/client.ts`](src/api/client.ts) validates fixture data
against it behind an injectable, latency-configurable interface →
TanStack Query hooks in [`src/api/queries.tsx`](src/api/queries.tsx) cache
and expose it → screens in `src/app/` render it. **The "backend" here is
in-memory fixtures, not a real network API** — `createCatalogueApi` is
designed so a real HTTP client could be swapped in behind the same
interface without touching a screen, but that swap hasn't been built.

**Ownership boundaries.** Import direction is enforced in CI by
[`dependency-cruiser`](.dependency-cruiser.cjs) — `ui/` may never import
`app/` or `components/`, the data layer (`api/`, `store/`) may never import
from presentation, and no circular imports are allowed. A failing rule fails
the build, not just a review comment. The rest of the boundaries below are
code-review conventions, not lint-enforced — nothing currently stops a new
screen from breaking one, only the test suite and manual review would catch
it:

- Routes in `src/app/` stay thin — logic lives in `api/`, `store/`,
  `components/`, `ui/`.
- Server data is only ever read through the TanStack Query hooks in
  `src/api/queries.tsx`; it is never copied into the Zustand store.
- Client state (wishlist ids) lives only in `src/store/wishlist.ts`.
  Product data — price, stock, images — is never copied into that store;
  a wishlisted row looks up the current product from the query cache by id,
  the same cache every other screen reads from.
- All API data passes through the Zod schema at the boundary
  (`src/api/client.ts`) before anything else sees it.
- Styling only goes through Tamagui tokens and theme keys
  (`src/theme/tamagui.config.ts`); no screen holds a raw hex value.
- Prices are integer minor units everywhere; formatting only ever happens
  through `formatPrice` (`src/lib/money.ts`).

## Engineering Challenges

Five problems worth describing honestly, because the interesting part of a
portfolio isn't that everything worked — it's what broke and how it was
found and fixed.

- **MMKV / NitroModules instability.** Query cache persistence shipped
  first with an MMKV-backed persister (the brief's nice-to-have), which hit
  repeated, real `NitroModules` "TurboModule/NativeModule could not be
  found" errors on the development client — investigated at length (native
  build flags, linker flags, the Objective-C symbol table, a controlled
  single-Metro-client reproduction, a clean cold-launch session with zero
  recurrence, and a separate case where it *did* recur under still-
  unexplained conditions). For a portfolio app, a reliably-booting reviewer
  experience matters more than a synchronous native cache backend, so MMKV
  and `react-native-nitro-modules` were removed entirely in favor of
  `createAsyncStoragePersister` — `AsyncStorage`'s own `getItem`/`setItem`
  already matches the persister's expected shape, no adapter needed.
- **Gesture arbitration that Jest structurally cannot catch.** Swiping a
  wishlist row to reveal "Remove" instead navigated to product detail — a
  genuine regression, reproduced consistently and found only by Maestro
  Flow 5 driving a real simulator, not by hand and not by any Jest test.
  Root cause (found by reading the installed `react-native-gesture-
  handler@3.3.0` source): the row's plain React Native `Pressable` isn't
  gesture-handler-aware, so it won the touch via the legacy responder
  system before `Swipeable`'s own pan gesture could activate. Fixed by
  swapping that one control for gesture-handler's own `LegacyPressable` —
  scoped to the single control that conflicted, with the fix and its
  `@deprecated`-but-only-one-that-resolves-at-runtime caveat noted inline.
- **Android system back broke under real emulator input.** Enabling
  Android's predictive-back gesture *animation* as native polish caused a
  single back action — via the Android emulator's (Pixel 6 Pro, API 34)
  hardware-key equivalent or its edge-swipe gesture, reproduced twice, not
  on a physical device — to skip the screen directly underneath and exit
  straight to the Android home screen, instead of returning to it. The
  regression and its fix were experimentally verified; the suspected
  mechanism, from reading the generated manifest and this version's source
  (not an isolated reproduction in `react-native-screens` itself), is that
  `react-native-screens@4.30.1` doesn't correctly intercept the new
  `OnBackInvokedCallback` model before the Activity finishes itself.
  Reverted (`predictiveBackGestureEnabled: false`), re-verified fixed via
  both input methods from a clean launch, on the same emulator. Reliable
  navigation took priority over the animation; predictive-back is a known,
  documented limitation, not something claimed as working.
- **Visual refinement, verified rather than eyeballed.** Touch targets
  needed a real 48×48 `Pressable`, not `hitSlop` padding over a smaller
  glyph; several icon/back-button/wishlist-count layouts clipped at large
  Dynamic Type sizes and needed correction; the carousel's pagination dots
  needed more breathing room and a clearer active shape. Each fix came from
  an actual on-device/simulator check or a contrast-math test, not an
  assumption that the first pass looked right.
- **Accessibility trade-offs, made explicitly rather than defaulted into.**
  The brief's own color tokens (`accent`, `colorMuted`, `danger`) fail
  WCAG AA text contrast at the sizes they're actually used as text, while
  passing the lower non-text bar at their other, decorative uses (a large
  gold glyph, a fixed alert-red fill) — rather than retuning those tokens
  globally and changing that other job, each gets a text-only sibling
  token. Swipe-to-remove on the wishlist keeps an always-visible ✕ button
  rather than removing it in favor of the swipe, because a screen reader or
  keyboard user cannot perform a swipe gesture.

## Testing & Quality

```bash
npx tsc --noEmit   # typecheck — strict, noUncheckedIndexedAccess
npx expo lint      # ESLint (eslint-config-expo)
npx jest           # 22 suites, 138 tests
npm run arch       # dependency-cruiser architecture rules
```

All four run in GitHub Actions on every push to `main` and every pull
request — see [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
Tests query by role, label, or text (React Native Testing Library),
not `testID`, except where there is no accessible alternative (the splash
overlay is deliberately excluded from the accessibility tree, so it is the
one documented `testID` carve-out).

**Native E2E (Maestro)** — five flows in [`.maestro/flows/`](.maestro/flows/)
drive a real simulator/emulator build, reaching the two things Jest/RNTL
structurally cannot: real gesture arbitration and persistence across a
genuine process restart (not just backgrounding).

| Flow | iOS (iPhone 16 Simulator, iOS 18.2) | Android (Pixel 6 Pro, API 34) |
|---|---|---|
| 01 — catalogue filter | PASS | not executed (emulator instability) |
| 02 — product detail carousel | PASS | not executed (emulator instability) |
| 03 — wishlist journey | PASS | not executed (emulator instability) |
| 04 — wishlist persistence | PASS | not executed (emulator instability) |
| 05 — wishlist swipe independence | PASS | PASS |

iOS: all five flows pass, individually and as a batch, order-independent.
Android: only Flow 05 was actually executed and it passed; the other four
are authored and selector-verified against the real UI hierarchy but were
not run end-to-end this round — the Android emulator suffered a genuine
`system_server` crash and ADB/gRPC channel degradation mid-session,
documented in [`docs/HANDOVER.md` §7k](docs/HANDOVER.md). This is stated
as an infrastructure gap, not claimed as Android coverage that doesn't
exist. Native E2E is **not** part of CI — it needs a booted
simulator/emulator with a development build installed, which a hosted CI
runner doesn't provide here.

**Prerequisites to run Maestro locally:**
- [Maestro CLI](https://docs.maestro.dev)
  (`curl -fsSL "https://get.maestro.mobile.dev" | bash`) — not the
  unrelated `brew install maestro` cask.
- Java 17+ with `JAVA_HOME` set.
- A development build installed on a booted iOS Simulator and/or Android
  Emulator (`npx expo run:ios` / `npx expo run:android`). These are
  `--dev-client` debug builds, so **Metro must be running**
  (`npx expo start --dev-client`) for the whole session.

```bash
npm run test:e2e:ios       # all 5 flows, iPhone simulator
npm run test:e2e:android   # all 5 flows, Android emulator
maestro test --env APP_ID=com.victor-mashyka.LuxuryCatalogueApp .maestro/flows/03-wishlist-journey.yaml   # one flow
```

## Getting Started

Requires Node ≥22.13.0 (declared in [`package.json`](package.json)'s
`engines` field).

```bash
npm install
npx expo run:ios      # or: npx expo run:android
```

This builds and installs a **development build** — the verified path for
this project. Expo Go bundles most of the native modules this app uses
(Gesture Handler, Reanimated, Screens are all in Expo Go's standard native
module set), but it runs against Expo Go's own generic native shell, not
this project's own compiled `app.json` config — so it cannot show this
project's own native splash-screen customization (the `expo-splash-screen`
plugin config that produces the themed wordmark/monogram image and
background color before any JS runs). **Expo Go has not been verified
end-to-end against the current build.** If you try Expo Go directly and hit
any issue, fall back to the development build above, which is the path
that has actually been confirmed working.

Once installed, running `npx expo start --dev-client` and pressing `i`
(iOS Simulator) or `a` (Android emulator) relaunches against an existing
build without rebuilding.

## Design Decisions & Trade-offs

- **The API is injected through React context, not imported directly** —
  [`ApiProvider`](src/api/queries.tsx) wraps a `CatalogueApi` built by
  [`createCatalogueApi`](src/api/client.ts). Every test passes a
  zero-latency fake instead of hitting the 300ms-latency default, so tests
  don't need real timers or network mocking.
- **A 404 never retries; other failures retry twice, then stop** —
  [`useProduct`](src/api/queries.tsx)'s `retry` option treats a missing
  product as a fact, not a transient failure, while a transient error gets
  a couple of attempts before settling into a visible "Try again" state
  rather than retrying forever with growing backoff.
- **`useIsWishlisted(id)` is a per-id selector** — toggling one product's
  heart re-renders only the `ProductCard` subscribed to that id. Measured
  directly with `React.Profiler` against the specific cards under test, not
  assumed from the selector pattern alone; the full catalogue grid's
  re-render behavior under a toggle wasn't separately profiled.
- **Haptic feedback lives in the UI layer, not the Zustand store's
  `toggle()`** — even though every call site wants the same feedback.
  Many tests call `useWishlistStore.getState().toggle()` directly, and
  `expo-haptics` throws without a real native module; that side effect
  belongs in the UI layer regardless of the small duplication.
- **Tamagui's Metro compiler (`withTamagui`) isn't wired in** — it's a
  build-time optimization, not a runtime requirement, and it hit a real
  crash in this environment (a third-party package doing a plain
  `require()` of an ESM-only dependency). Tamagui's own setup guide says to
  skip it rather than fight it.
- **The splash screen is Native Stage A + JS Stage B, not one layer.**
  `expo-splash-screen` holds the native splash; a JS overlay
  (`StartupBrand`) takes over on its own first `onLayout` — a first-layout
  readiness signal, not a guaranteed post-paint one — and dismisses the
  native splash itself from there. A
  module-level `let`, not a `useRef`, guards the "once per cold start"
  behavior, because a ref resets on any remount of the component (or the
  root layout around it) while a module-scope flag only resets on a true
  process restart. The 2000ms hold/reveal/exit choreography is a stated
  brand decision (reviewed against platform HIG/Material Motion guidance),
  not a loading wait — it never gates on query, wishlist, or network
  readiness, and reduced-motion skips the decorative reveal entirely while
  still dismissing the splash on the same readiness signal.
- **Android's splash shows a compact "M" monogram, not the full wordmark**
  — confirmed from the installed `expo-splash-screen` plugin source that
  Android routes the splash image through an icon-safe-zone sizing
  constraint that iOS's unconstrained storyboard image doesn't have; a
  full wordmark would be clipped there.

See [`docs/HANDOVER.md`](docs/HANDOVER.md) for the complete reasoning
behind every decision above, including the ones not repeated here.

## Known Limitations & Future Improvements

- **Android E2E coverage is incomplete** — only one of five Maestro flows
  was actually executed on Android this round; the rest are authored but
  unverified end-to-end (see [Testing & Quality](#testing--quality)).
- **The iOS native splash image's own visibility is unconfirmed** —
  repeated cold-launch screenshot captures showed the correct themed
  background appearing instantly, but never the native wordmark image
  itself before the JS overlay (showing the identical wordmark) took over;
  this is reported as an observed development-build limitation, not
  re-verified on a release/TestFlight build.
- **Android's full startup transition past the native splash is
  unverified** — the native splash image itself was confirmed correct, but
  a Metro/JS-bridge stall on the emulator this round meant the transition
  to the running app was not observed end-to-end.
- **TalkBack (Android) and the carousel's VoiceOver gesture-alternative
  action were not tested.** Reduced motion is covered by an automated unit
  test, but not by a simulator-based accessibility-setting run.
- **No production-reachable API error-injection path exists**, so several
  error-state scenarios (a background refetch failure, offline cache
  restoration) are exercised only in Jest, not against the running app.
- **Predictive back (Android)** was attempted, found to break ordinary
  back navigation under real emulator test, and was reverted — a
  candidate for future work once the `react-native-screens` /
  `OnBackInvokedCallback` integration is better understood, not shipped.
- **No real backend.** The catalogue API is in-memory fixtures behind an
  interface designed to be swappable; a typed client generated from an
  OpenAPI spec (Orval) instead of hand-written fixtures is the natural next
  step, along with checkout, auth, and push notifications if this were ever
  to become a real commerce app — all explicitly out of scope today (see
  [`docs/BRIEF.md`](docs/BRIEF.md) §3).

## AI Assistance

This is a personal sample, built with [Claude Code](https://claude.com/claude-code)
assistance: the author wrote the brief, directed every design and
architecture decision, and reviewed every diff before it was committed.
This README was drafted the same way — from the actual code, tests, and
[`docs/HANDOVER.md`](docs/HANDOVER.md) development log, under direction and
review, not from memory or template text. No fake metrics, and no claim
here that the linked code doesn't back up directly.
