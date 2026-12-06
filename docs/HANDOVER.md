# Handover — LuxuryCatalogueApp

Written for a fresh Claude Code session picking this project up with no
prior conversation context. Read this first, then the cross-referenced
docs below as needed — this file summarizes and points, it doesn't
duplicate them.

- [`docs/BRIEF.md`](BRIEF.md) — the original spec this app was built
  against (requirements, screens, token table, test list). Historical:
  describes what was *asked for*, not necessarily the final state.
- [`README.md`](../README.md) — current architecture, decisions/trade-offs,
  run instructions, honest limitations. The source of truth for "what the
  app actually does today."
- [`docs/PRODUCT_PHOTOGRAPHY.md`](PRODUCT_PHOTOGRAPHY.md) — the asset
  manifest and per-image generation prompts the delivered photography was
  checked against. **D2/D3 are now complete** (commit `3ece809`) —
  `assets/products/<slug>/<angle>.webp` exists (21 files, all 9 products)
  and is wired into the app via `src/assets/productImages.ts`. See §7d.
- [`CLAUDE.md`](../CLAUDE.md) / [`AGENTS.md`](../AGENTS.md) — standing
  engineering rules for this repo. Re-reviewed as part of this handover
  against the current repo state (Phase B/C's token and component changes):
  still accurate, nothing needed updating.

## 1. Project objective and context

This is an independently initiated personal portfolio project — a
members-only luxury commerce catalogue app, built to demonstrate senior-level
React Native engineering. The intended reader is an experienced RN engineer
spending 10–20 minutes evaluating the repo. Three competencies need to show
clearly: senior RN engineering, design-system ownership (Tamagui,
hand-authored tokens/variants), and luxury mobile product/visual quality.
See `docs/BRIEF.md` §1 for the original framing.

**Current target completion date: Monday 2026-12-07.** (The brief's original
target of Friday 2026-12-04 was for Stage A/MUST+SHOULD scope, which shipped
and merged on that date — see §4. The date above is the one that applies
to the Stage B–F "luxury refinement" work this handover is about.)

As of this handover: **Stage A is merged** (PR #1, into `main`). **Stage B
(mobile correctness) and Stage C (Tamagui design-system ownership) are
complete**, **Stage D's D1/D6–D9 (execution polish) are complete** (§7a),
**with a post-review corrective pass also complete and approved** (§7b),
**D2/D3 (photography integration) are complete** (§7d), **the Phase D
final targeted visual refinement pass is complete** (§7e), **and a
follow-up touch-target accessibility correction from independent review is
also complete** (§7f) — all on branch `feat/luxury-refinement`, pushed,
with **PR #2 open as a draft** against `main`. See §5–§7f for everything
needed to resume.

## 2. Current implementation and architecture

Unchanged in its broad shape from `README.md`'s "Architecture" section —
read that for the folder structure and data flow. Three screens (catalogue,
product detail, wishlist), Expo Router, TanStack Query for server state,
Zustand for client state (wishlist, ids only, never server data), Zod
validation at the API boundary, Tamagui v3 hand-authored tokens/themes
(now including a semantic-token-for-accessible-text layer — see §6),
Reanimated 4 + Gesture Handler 3 for the product carousel and wishlist
swipe-to-remove. `Button`/`Badge`/`Chip` are now typed `styled()` components
(§6) rather than plain components with inline ternaries.

**Architectural decisions established in Stage A — still in force, do not
reopen without new evidence:**
- Query-cache persistence is AsyncStorage-backed, not MMKV (`react-native-mmkv`
  and `react-native-nitro-modules` were removed after a real, repeatedly
  reproduced native crash — see README's "Decisions and trade-offs" for the
  full investigation). Do not reintroduce MMKV.
- Server state only in TanStack Query; client state (wishlist ids only)
  only in Zustand. Product data is never copied into Zustand.
- API injected through React context (`ApiProvider`/`createCatalogueApi`),
  so tests use a zero-latency fake instead of mocking network calls.

## 3. Stack and versions (installed, verified against `package.json`)

| Package | Version |
|---|---|
| Node | ≥22.13.0 (engines field) |
| expo | ~58.1.0 (patch 58.1.1 available, not taken — pre-existing, out of scope) |
| expo-router | ~58.0.33 (patch 58.0.34 available, not taken) |
| react / react-native | 19.3.1 / 0.88.1 |
| @tamagui/core, @tamagui/cli | ^3.3.3 |
| @tanstack/react-query, react-query-persist-client, query-async-storage-persister | ^5.108.4 |
| react-native-gesture-handler | ~3.3.0 |
| react-native-reanimated | 4.7.1 |
| react-native-worklets | 0.13.0 |
| zustand | ^5.1.0 |
| zod | ^4.6.7 |
| @react-native-async-storage/async-storage | 2.2.0 |

**No new dependencies were added in Stage B/C.** No `ios`/`android` native
config was hand-edited; no `expo prebuild` was needed (no native dependency
changed).

`@tanstack/query-sync-storage-persister` is still listed in `package.json`
but unused (pre-existing dead weight, not introduced by Stage A or B/C) —
flagged again here, still not cleaned up, still low priority.

Per `AGENTS.md`: before writing any code touching an Expo/RN/native API,
check the installed version's actual types/docs. This handover's own Phase
C work needed exactly this check twice: Tamagui v3's `styled()` variant
typing (verified against `node_modules/@tamagui/web/types/styled.d.ts` and
`extractPseudoState.ts` — pseudo props are `press`/`hover`/`focus` object
clauses on native, not `pressStyle`/`hoverStyle`), and Reanimated 4's
`ReduceMotion.System` default (verified in
`node_modules/react-native-reanimated/src/animation/spring/springConfigs.ts` —
`withSpring` already respects the system reduced-motion setting without any
extra config).

## 4. Git / PR status (updated 2026-12-05, ready for a fresh session)

- **Branch:** `feat/luxury-refinement`, created from `main` after PR #1
  merged. Clean working tree (`git status` → nothing to commit, re-verified
  fresh at the end of the Phase D accessibility-correction session).
- **HEAD:** `32a87e9` — the touch-target correction (§7f), immediately
  after the Phase D final targeted visual refinement pass (§7e).
- **Pushed.** `origin/feat/luxury-refinement` exists. **PR #2 is open as a
  draft**: https://github.com/mashykaviktor/LuxuryCatalogueApp/pull/2 —
  "Refine luxury UX, design system and application reliability", targeting
  `main`. Still in draft; do not mark ready for review or merge without
  explicit approval.
- **PR #1** (`feat/catalogue-app` → `main`): merged 2026-12-04T20:12:43Z.
- **Remote CI on PR #2's current HEAD (`32a87e9`): green**, confirmed via
  `gh run list --branch feat/luxury-refinement` keyed to that exact commit
  SHA, not assumed.
- **Local quality gates, re-run fresh at the end of this session:**
  `npx tsc --noEmit` clean, `npx expo lint` clean, `npx jest` → **20 suites,
  112/112 passing** (107 from §7e + 5 new from the §7f touch-target
  correction: `BackButton.test.tsx` plus one each in `ProductCard.test.tsx`,
  `product/[id].test.tsx`, `index.test.tsx`, and
  `WishlistEmptyState.test.tsx`, all asserting the rendered `Pressable`'s
  own 48×48 `style`). Re-run these yourself before trusting them further
  into a new session.
- **An independent engineering review of commits `13dfca1`..`6fb3179` (the
  D1/D6–D9 work) found four real issues; all four were fixed in the
  corrective pass (§7b: commits `a47a41b`, `7d3bfb7`, `f552314`,
  `622c767`), and that corrective pass has itself since been reviewed and
  approved.** Nothing in either review required reopening D1/D6–D9's own
  design decisions — all four issues were either a missed edge case (nested
  Pressable, deep-link history, stale-error branching) or a request for
  visual evidence that hadn't been provided yet, not a flaw in the
  approach. **The independent visual review (based on the seven screenshots
  in §7b/§7c) is also complete** — a separate, already-approved final
  visual refinement prompt will be supplied in the next session; this
  handover's job is to make that session self-sufficient, not to start that
  work.
- **Target completion date: Monday 2026-12-07** (unchanged from §1 — two
  days out as of this update).

## 5. Stage B — mobile correctness (complete)

All on `feat/luxury-refinement`, in commit order:

1. **`a211701`** — wishlist back-navigation affordance (mandatory fix from
   the prior handover's §6). Matches product detail's exact back-chevron
   pattern (glyph, label, hitSlop). New test: wishlist back button has
   role `button`/name `Back`.
2. **`4b09a31`** — product detail content now scrolls (B1). Carousel + text
   wrapped in a `ScrollView`; the "Add to wishlist" CTA stays in its own
   sticky bottom container, unaffected.
3. **`cf09294`** then **`4cb12d8`** — category chips. `cf09294` wrapped the
   chip row in a horizontal `ScrollView` (the prior handover's B3, a
   speculative defensive fix for large-Dynamic-Type overflow that was never
   verified by hand). **This broke chip text rendering on-device** — "All"/
   "Bags"/"Shoes"/"Watches" rendered as a few stray pixel fragments instead
   of legible labels. Reproduced and confirmed with a simulator check using
   a fully cleared Metro cache (ruling out Fast Refresh staleness, which
   produced several false leads before that — see commit body for the full
   trail). The break was in the `ScrollView` wrapper itself, independent of
   whether the row layout lived in `contentContainerStyle` or an inner
   `View`, and independent of whether the chip label was a plain `Text` or a
   `styled()` component. `4cb12d8` reverts to the plain, non-scrolling row
   (confirmed fixed on the same clean-cache device check). **Net effect:
   B3 is reverted, not re-attempted** — the four chips fit fine at normal
   text sizes (per the original audit), and a guaranteed break at every size
   is worse than a hypothetical, unverified overflow risk at large Dynamic
   Type. If overflow at large accessibility text sizes genuinely needs
   solving later, it needs a different approach than a horizontal
   `ScrollView` around this `Chip` — investigate *why* first, don't just
   retry the same pattern.
4. **`58ab31f`** — carousel layout/orientation resync (B5 verification
   pass, not a rewrite, per the prior plan's own framing). Real defect
   found by code reading: `handleLayout` updated `pageWidthSV` on every
   layout pass (including orientation changes) but never re-derived
   `translateX` from the new width, so rotating the device left the track
   visually offset. Fixed by rescaling `translateX` proportionally to the
   width change. The rest of B5's scope (gesture cancellation via
   `onDeactivate`'s `canceled` flag, rapid re-gesture mid-spring, reduced
   motion) was reviewed with no other defect found — reduced motion in
   particular needed no code change: `withSpring` already defaults to
   `ReduceMotion.System` (verified in the installed Reanimated source, not
   assumed).

## 6. Stage C — Tamagui design-system ownership (complete)

1. **`8e7f8ce`** — contrast token fix, audit extended well beyond the one
   gold/ivory pair the prior handover flagged. Real WCAG AA failures found
   and fixed, not just the known one:

   | Pair | Theme | Before | After |
   |---|---|---|---|
   | accent (gold) on background | light | 3.15:1 | **4.61:1** via new `accentText` token |
   | accent (gold) on background | dark | 5.36:1 (already passed) | unchanged (`accentText` reuses `accent`) |
   | colorMuted (stone) on background | light | 3.46:1 | **4.66:1** (per-theme value, same key) |
   | colorMuted (stone) on background | dark | 4.89:1 (already passed) | unchanged |
   | danger (error) on background | light | 6.80:1 (already passed) | unchanged |
   | danger (error) on background | dark | 2.48:1 | **4.58:1** via new `dangerText` token |

   `src/theme/contrast.ts` is the pure WCAG contrast-ratio math (unit
   tested on its own — identity, max-contrast, symmetry).
   `src/theme/contrast.test.ts` has 21 assertions pulled from the **shipped**
   `config.themes` object itself (not hand-typed hex that could drift from
   it) — covers primary/muted/accent/danger text and button/chip fills in
   both selected and pressed states, across both themes. Full rationale and
   the "why a separate `*Text` token instead of changing the original" logic
   is written inline in `src/theme/tamagui.config.ts` and in README's
   "Decisions and trade-offs".
2. **`730ea63`** — typed `styled()` variants for `Button`, `Badge`, `Chip`.
   - `Button`: `tone` (`primary`/`danger`), `disabled`, `pressed` variants.
     `disabled` now actually suppresses `onPress` and sets
     `accessibilityState.disabled` (previously accepted as a prop but
     unused — dead code, now live).
   - `Badge`: `tone` (now using `accentText`/`dangerText`, not the
     decorative `accent`/`danger`) and `size` variants.
   - `Chip`: single `state` variant (`default`/`selected`/`pressed`) rather
     than two independent booleans, so selected-over-pressed precedence is
     explicit instead of depending on variant merge order.
   - `pressed` on both is driven by the wrapping `Pressable`'s own
     render-prop, not Tamagui's built-in `press` pseudo state — verified
     against the installed `@tamagui/web` source that the pseudo only
     activates on whichever component directly receives the touch, which
     here is the outer `Pressable` (kept for its accessibility props and,
     on `Button`, its `disabled` handling), not the styled frame inside it.
   - Public prop APIs of all three components are unchanged — no call-site
     changes anywhere in `src/app/` or `src/components/`.
   - New tests: `src/ui/Button.test.tsx` (6 — role/label, disabled actually
     preventing `onPress`, `accessibilityState.disabled` both ways),
     `src/ui/Chip.test.tsx` (4 — role/label, `accessibilityState.selected`
     both ways, `onPress` still fires).
3. **`b750d7f`** — README's design-system documentation updated: replaced
   the now-stale "known, not fixed: accent has weak contrast" bullet with
   the real `accentText`/`colorMuted`/`dangerText` rationale, documented the
   `styled()`-variants approach, corrected the test count (50 → 82).

### Verification performed, and its real limits (read before claiming more than this)

- **Visually verified on a live simulator, both themes**: built a dev-client
  via `npx expo run:ios`, then (after that dev-client build's Metro
  connection proved unreliable for repeated checks) used Expo Go directly
  against a manually started `npx expo start --ios` for faster iteration.
  Screenshotted the **catalogue screen** in light and dark theme — gold
  "Members" badge legible in both, selected chip correctly inverted,
  "Sold out" badge legible, category chips legible (after the B3 revert,
  §5). This is real device-log/screenshot evidence, not reasoning from code.
- **NOT visually verified, and genuinely unconfirmed either way**: `Button`
  in any tone (no screen currently reaches an error/retry state or a
  danger-tone button without navigating there), the **product detail**
  screen (carousel, badges, the sticky CTA, the new scrollable layout from
  B1), and the **wishlist screen** (the new back button from §5, swipe-to-
  remove, badge states). The reason: **no touch-injection tool was available
  in this session** — no `idb`/`idb_companion`, no granted macOS
  Accessibility permission for scripted taps via `osascript`/System Events,
  and `xcrun simctl` has no tap/touch subcommand. Only deep-linking
  (`simctl openurl`) and screenshotting were possible, which only reaches
  the initial route (`/`, the catalogue). **If a fresh session has
  Accessibility permission or an `idb` install available, finishing this
  verification (tap into a product, tap into the wishlist, trigger an error
  state for `Button`) is higher-value than starting new Phase D work.**
- **A real bug was found and fixed by the visual check that *was* possible**
  (§5's chip `ScrollView` regression) — concrete evidence that this class of
  check matters and isn't redundant with `tsc`/`lint`/`jest`, none of which
  caught it (RNTL doesn't do real native text layout/font rendering).
- **Fast Refresh was unreliable for verifying structural edits** (import
  changes, removing/renaming functions) during this session — it produced
  at least two misleading `ReferenceError`s from stale incremental module
  state that had nothing to do with the actual current file contents. A
  fresh session doing on-device verification should prefer `npx expo start
  --clear` (or an app relaunch after confirming the bundler log shows a
  fresh full `iOS Bundled … (NNNN modules)` line) over trusting a
  Fast-Refresh-patched reload, especially after removing/renaming anything.

## 7. Approved Stage D–F plan (D1, D6–D9 complete and reviewed — see §7a–§7c)

This is the agreed scope for the rest of this branch, carried over verbatim
from the prior handover with D1–D9's identifiers, scope, and acceptance
criteria preserved. **Do not re-litigate this plan without new evidence** —
it was already agreed; Stage B/C above (and §7a below) is what "agreed
scope, now done" looks like.

### Git workflow (unchanged from the prior handover, still applies)
Already on `feat/luxury-refinement` with Stage B/C committed. Continue
committing small, Conventional Commits on this same branch — don't create a
new one. Suggested remaining structure (adjust to actual diffs; B/C's actual
commits above already cover several of the originally-suggested messages):
```
feat: introduce curated luxury product photography   (D2/D3, blocked — see below)
feat: refine editorial catalogue design               (D1, D6)
feat: polish product detail and wishlist experience    (D1, D7-D9)
test: add regression coverage for critical scenarios    (Phase E, as gaps are found)
docs: update portfolio documentation and screenshots     (Phase F)
```
Target PR #2 title (unchanged): **"Refine luxury UX, design system and
application reliability"**. Clearly separate implemented changes from any
future recommendations in its description; CI must be green before
requesting merge. Push and open the PR only when asked.

### Phase D — Luxury visual and product design refinement
- **D1**: keep the existing quiet-luxury direction (Georgia serif headings,
  system sans body, single gold accent, pill chips, 4:5 image ratio) —
  refine execution, don't replace the direction or add new font
  dependencies without approval.
- **D2/D3 — BLOCKED, do not start**: `assets/products/` does not exist in
  the repo as of this handover (confirmed by directory listing). Photography
  is still being generated externally per `docs/PRODUCT_PHOTOGRAPHY.md`.
  Once assets land at `assets/products/<slug>/<angle>.webp`, wire them into
  `src/api/fixtures.ts` via static `require()`s Metro can resolve — keep the
  Zod schema/contract unweakened; don't introduce unsafe unions to
  accommodate local assets. **Do not substitute other random remote
  photography as a stand-in** — confirm with the repo owner before any
  different sourcing approach.
- **D6–D9**: catalogue/product-detail/wishlist/micro-interaction polish —
  refinement of existing screens, not new screens or a promotional landing
  page. No unsupported performance/FPS claims.
- **Outstanding verification, not yet done** (carried over from §6, not a
  new Phase D task but a prerequisite worth finishing before claiming D6–D9
  "done" on screens that were never actually seen rendered): category chip
  row behavior on a narrow device and with large Dynamic Type (the exact
  thing B3 was originally trying to defend against — now worth actually
  checking by hand since the `ScrollView` approach is reverted); native
  visual verification of `Button` (all tones), product detail, and the
  wishlist screen, per §6's "not visually verified" list.

## 7a. Phase D — what was actually done this session (D1, D6–D9 complete)

All on `feat/luxury-refinement`, in commit order, pushed and CI-green on
PR #2:

1. **`13dfca1`** — the outstanding Dynamic-Type verification from §6/§7 was
   done first, by hand, before any polish work: an iPhone SE simulator
   (narrow, 375pt-wide device) had Expo Go installed by copying the already-
   downloaded `.app` bundle from another simulator's container (no network
   download needed — the thing that failed in a prior session), and
   `xcrun simctl ui <device> content_size accessibility-extra-extra-extra-large`
   set the largest accessibility text size. Screenshotted both before and
   after. **A real bug was confirmed, not the hypothetical one B3 guessed
   at**: at that size, "Watches" and part of "Shoes" rendered entirely
   off-screen, unreachable, with the original no-wrap chip row. Fixing it
   needed two things, not just `flexWrap`: the chip row itself now wraps,
   *and* the whole header (wordmark, heading, chips) moved into the
   catalogue's `FlatList`'s `ListHeaderComponent` (with a `ScrollView` for
   the loading/error/empty branches that don't use a `FlatList`) — wrapping
   alone still clipped the last chip, because the header previously sat
   outside any scrollable area. Confirmed fixed by screenshot at the same
   AX5 size; confirmed no regression at the normal size. New regression
   test asserts the chip row's resolved style has `flexWrap: 'wrap'`
   (`src/__tests__/app/index.test.tsx`) — the only way to catch this class
   of regression in Jest, since RNTL doesn't do real layout.
2. **`d50b779`** (D9) — the product card gained the same pressed-opacity
   feedback `Button`/`Chip` already had; it was the one navigable, tappable
   surface in the app with no visual press feedback at all.
3. **`569c357`** (D6) — catalogue's error/empty states now vertically center
   in the remaining viewport instead of top-aligning with dead space below.
   The loading skeleton stays top-aligned on purpose (it previews the real
   grid's shape).
4. **`1cdb04c`** (D7) — product detail's header (back button, and the
   wishlist heart once a product has loaded) now renders in *every* state,
   not just the loaded one. Previously a generic fetch error left the screen
   with no way back except a swipe gesture, and the 404 state relied solely
   on its own "Back to catalogue" link. Loading/error content now also
   centers vertically. **This is also the first real on-device visual
   verification of product detail** (§6/§7's outstanding item) — screenshot-
   confirmed via deep link for the loaded-product view and the 404 view, in
   both themes. The generic (non-404) error branch is structurally identical
   but wasn't itself reachable without network mocking, so it's not directly
   screenshotted.
5. **`6fb3179`** (D8) — same centering fix applied to the wishlist's
   error/empty states. **First real on-device visual verification of the
   wishlist screen**: the empty state, screenshot-confirmed via deep link in
   both themes.

**What this means for §6/§7's "not visually verified" list:** product
detail (loaded + 404 views) and wishlist (empty view) have now actually
been seen rendering correctly on a simulator, in both themes — not just
reasoned about from code. What's still **not** verified, because it needs
an actual tap and no touch-injection tool is available in this environment
(same constraint as before — not re-attempted; see §9):
- `Button`'s `danger` tone (no screen currently reaches one).
- The product detail carousel's swipe gesture itself, and the wishlist
  heart's tap-to-toggle, on-device (component tests cover the accessibility
  actions and state changes; the actual gesture/touch is untested here).
- The wishlist's *populated* list row (thumbnail, remove button) and
  swipe-to-remove — only the empty state was reachable without a tap.
- Product detail's generic (non-404) error branch's rendering, specifically
  (the 404 branch and the loaded view were both confirmed; this one
  structurally shares the same `ProductHeader` and centering but wasn't
  itself triggered).

These are carried forward as the Phase E manual-verification checklist —
the repo owner will perform them directly (see §9's approval boundaries:
no touch-injection tooling or Accessibility-permission changes were made to
work around this, per explicit instruction).

## 7b. Post-review corrective pass (2026-12-04, same session)

An independent engineering review of the published D1/D6–D9 commits
(`13dfca1`..`6fb3179`) raised four issues. All four were real; none were
pushback or re-litigation of D1/D6–D9's actual design. Fixed in commit
order, each with regression tests, pushed to PR #2, CI re-confirmed green
after each push:

1. **`a47a41b`** — a failed *background* refetch (pull-to-refresh,
   refetch-on-focus, etc.) was blanking an already-loaded, perfectly usable
   screen with a full-page "Something went wrong.", because all three
   screens branched on the coarse `isError` flag. Confirmed in the
   installed TanStack Query v5 source (`query.ts`'s `error` reducer case):
   `data` is kept on a failed fetch, only `status`/`isError` flip. The
   library already models the distinction the review asked for —
   `isLoadingError` (true only when there's genuinely no usable data) vs
   `isRefetchError` (data kept) — so the fix was switching the blocking-error
   condition to `isLoadingError` in all three screens, not inventing new
   state. Product detail's 404 check deliberately stayed on `isError`: a
   `NotFoundError` is a definitive fact about the product (per the existing
   retry policy), so it should win even over stale cached data, unlike a
   generic transient error. Three new tests (one per screen) seed a query's
   cache with real prior-success data, then give the screen an
   always-failing api, asserting the already-visible data survives and no
   blocking error appears.
2. **`7d3bfb7`** — `router.back()` is a silent no-op with no push history to
   act on, reachable whenever product detail or wishlist is opened via a
   deep link rather than in-app navigation (exactly how this session's own
   on-device verification reaches them, via `simctl openurl`). Both
   screens' back buttons now check `router.canGoBack()` first, falling back
   to `router.replace('/')`. Factored into `src/lib/navigation.ts`
   (`navigateBack`) rather than duplicated in both screens, with its own
   unit tests (mocking `expo-router`'s `router`) covering both paths.
3. **`f552314`** — the product card's wishlist heart was a `Pressable`
   nested inside the card's navigation `Pressable`, relying on
   `event.stopPropagation()` — exactly the nested-interactive-control
   pattern Phase B's accessibility pass was meant to avoid. Restructured as
   two sibling `Pressable`s under a plain wrapping `View`; the heart keeps
   its exact visual position (same `top`/`right` offset, now anchored to
   the outer wrapper instead of the image container — equivalent, since the
   image already spanned the card's full top edge) and wins touch
   hit-testing there by ordinary paint-order stacking, no
   `stopPropagation()` needed since there's no shared `Pressable` ancestor
   left to suppress. The wishlist accessibility label changed from a bare
   "Wishlist" (identical on every card in the grid) to
   `"Add/Remove {name} to/from wishlist"`. Four new tests cover: label
   correctness, the two controls being distinct elements, a heart tap not
   calling `router.push`, and a card tap not touching wishlist state.
4. **Visual evidence** — seven simulator screenshots were captured for the
   reviewer's own independent judgment of the Quiet Luxury / Editorial
   Minimalism direction: catalogue (light/dark), product detail
   (light/dark), wishlist empty (light/dark), and the catalogue at the
   largest accessibility text size on the narrow iPhone SE simulator. One
   capture (wishlist-empty-dark) needed a retake — the first attempt landed
   on a stale mid-transition frame with a background color that matched no
   theme token, before the color-scheme change had fully propagated to the
   running app; terminating and relaunching Expo Go produced the correct
   near-black `ink` background. No new automation tooling or macOS
   Accessibility permission changes were used to capture these — same
   `xcrun simctl`/deep-link/screenshot approach as before. Saved at
   `docs/screenshots/review-2026-12-04/` (git-excluded via a line in
   `.git/info/exclude`, not `.gitignore` — local-only, never committed, not
   visible to other clones of this repo) — see §7c for why this directory,
   not the session scratchpad they were first written to.

## 7c. Session wrap-up (2026-12-05) — ready for a fresh session

**The independent visual review referenced throughout §7b is complete and
approved** (both the four corrective-pass issues and the screenshots
themselves). **A separate, already-approved final visual refinement pass
is planned for the next session** — its actual prompt/scope will be
supplied then, not derived from this handover. This session did no further
application-code changes beyond what's described in §7a/§7b; it only:

- Moved the seven screenshots from the session's temporary scratchpad
  directory (which does not persist across sessions) to
  `docs/screenshots/review-2026-12-04/` inside the repo, excluded from git
  via `.git/info/exclude` so they survive on this machine without ever
  being tracked or pushed. If a fresh session runs on a different machine
  or a fresh clone, these won't be present — regenerate them with the same
  `xcrun simctl` deep-link/screenshot approach (§7b point 4) if needed
  again, rather than assuming they exist.
- Stopped the one lingering background process from earlier in this
  session: a `node .../expo/bin/cli start` Metro bundler (and its `npm
  exec` parent), left running after the on-device verification work in
  §7a/§7b. Killed cleanly; nothing else was left running. A fresh session
  needing the dev server again should start its own
  (`npx expo start` or `npx expo start --clear` per §6's Fast-Refresh
  caveat).
- Updated this handover (§1, §4, this section) to the current checkpoint.
  No code, dependencies, or test files were touched.

**Nothing is blocking a fresh session from starting immediately on the
next approved piece of work** (the final visual refinement pass, once its
prompt arrives) **or on D2/D3 if the photography assets have landed by
then** — check `ls assets/products/` fresh rather than trusting this
handover's "still blocked" claim, since that's exactly the kind of fact
that changes between sessions without this file being updated.

## 7d. Phase D2/D3 — photography integration (2026-12-05, complete)

The externally-generated photography package landed
(`~/Downloads/luxury-product-assets-final.zip`) and was integrated this
session, on the same branch, in commit `3ece809` (`feat: integrate curated
luxury product photography`).

**Archive validation, performed before any code changed:** 21 images across
all 9 products, matching `docs/PRODUCT_PHOTOGRAPHY.md`'s manifest exactly;
every file independently confirmed 1000×1250 WebP by parsing its own RIFF/
VP8 header (not trusting the extension); every file's sha256 matches the
archive's own `PHOTO_STATUS.json` ledger, and all 21 hashes are mutually
unique (no duplicates); 3 sample images (one bag, one shoe, one watch)
visually spot-checked — genuine studio photography, no logos/text. Total
3,720,122 bytes (3.55 MB) for the 21 images. `PHOTO_STATUS.json` and the
archive's own duplicate copy of `PRODUCT_PHOTOGRAPHY.md` were **not**
committed — informational only, not something this session could verify as
independently authoritative.

**Architecture** (approved before implementation — see the plan this
session proposed and the explicit refinements that came back):
- `src/api/schema.ts`'s `images` field is now `z.array(z.enum(['front',
  'side', 'detail'])).min(1)` — a closed set, strictly *more* constrained
  than the old `z.url()`, not a weakened contract. Picsum is gone from the
  data model, not just from what's rendered.
- `src/assets/productImages.ts` is the only module that calls `require()` —
  a hand-written table of all 21 files (Metro needs literal require() path
  strings, so this can't be generated from the fixtures), with
  `resolveProductImage`/`resolveProductImages` throwing a descriptive error
  on any drift between it and `fixtures.ts` (both hand-authored; not a real
  transport boundary, but worth failing loudly rather than rendering blank).
  Typed via `ImageRequireSource` from `react-native` (confirmed as the
  actual exported type for a required image — it's `number` — by reading
  the installed package's `.d.ts`, not assumed), which is also directly
  part of `expo-image`'s own `source` prop union (confirmed the same way).
  No `any`, no casts.
- `_layout.tsx`'s `PersistQueryClientProvider` got `buster: 'photography-v1'`
  — confirmed in the installed `@tanstack/query-persist-client-core` source
  that a buster mismatch makes `persistQueryClientRestore` discard the
  whole persisted cache via `removeClient()` before hydrating, so this is
  the smallest possible migration: no custom versioning code, any device's
  stale Picsum-URL cache just gets dropped and refetched once. The wishlist
  store's ids live under their own, separate AsyncStorage key (`'wishlist'`)
  and are untouched by this — covered by a new regression test, and also
  visually confirmed on-device (the wishlist badge still showed its
  pre-existing count after the integration).
- `ImageCarousel`'s per-image key switched from the resolved source itself
  to the list index: a required asset is a plain number in a real Metro
  bundle, but jest-expo's own asset-mock object under test — not usable as
  a React key in both environments (this was caught by an actual React
  "duplicate key" console error during the jest run, not spotted by
  inspection). Index is safe here specifically because `product.images` is
  fixed for the carousel's whole mounted lifetime (a different product
  fully remounts the screen) — not a general "always use index" pattern.

**A latent, pre-existing bug in `persister.test.ts` was found and fixed as
part of this work, not introduced by it:** its "disk full" test did
`jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(...)` then
`.mockRestore()`. Because the jest-mocked `AsyncStorage.setItem` is already
a `jest.fn()` (not a "real" original method), `mockRestore()` on a spy of an
already-mocked function wipes its implementation entirely, rather than
restoring it — confirmed by reproduction (every `AsyncStorage.setItem` call
anywhere else in that file silently became a no-op afterward). This was
invisible before because no test in the file ran after it and depended on
`setItem` still working; adding this session's two new tests at the end of
the same file exposed it immediately. Fixed by removing the unnecessary,
harmful `.mockRestore()` call — `mockRejectedValueOnce` is self-limiting
and needs no cleanup.

**New focused tests** (11, none removed — see §4's count): asset-registry
integrity (`src/assets/productImages.test.ts`, 6 — every fixture product/
angle resolves, all 21 combinations present, ordering preserved, unknown
product/angle throws, no fixture references Picsum); cache-buster discard
(`persister.test.ts`, 2 — an old-buster cache is discarded on restore, and
that discard never touches the wishlist's own AsyncStorage key); one each
in `ProductCard.test.tsx`, `product/[id].test.tsx` (plus carousel count/
order) and `wishlist.test.tsx` asserting the rendered image source carries
no remote `uri` field. These prove wiring, not native rendering — see the
next paragraph for that.

**Native-verified on simulator** (iPhone 16 Plus, Expo Go, fresh
`npx expo start --clear`, deep-link + `xcrun simctl` screenshot — same
approach as §6/§7a, no new tooling): catalogue in light and dark theme
(4 of 9 primary images visible in the initial viewport: Maison Arlo,
Vellum & Co, Arnaud House, Luca Ferrand — all correctly matched, badges and
pricing intact, pre-existing wishlist count of 2 undisturbed by the cache
buster); product detail for the remaining 5 products
(`orsini-suede-ankle-boot`, `belmore-classic-derby`,
`hartwell-automatic-field-watch-38mm`, `selkirk-vane-chronograph-steel`,
`the-orrery-co-moonphase-dress-watch`) via direct deep-link to each, since
no touch-injection tool is available to scroll or tap through the grid
(same constraint as §6/§7a/§9 — not re-attempted); Hartwell's 3-image
carousel (front/side/detail) confirmed by 3 dots, both light and dark.
**All 9 products' primary images and all 21 image mappings are now
accounted for** between this on-device check and the Jest asset-registry
test. Screenshots saved at
`docs/screenshots/photography-integration-2026-12-05/`, git-excluded the
same way as §7b's (not committed, won't exist on a fresh clone).
**Not verified, same constraint as before**: the carousel's actual swipe
gesture and the populated wishlist row's swipe-to-remove, with real
photography — carried forward to Phase E's manual-verification checklist
(§7a), unchanged in scope by this work.

### Phase E — Testing
Extend, don't replace, existing coverage: design-system variant/a11y-state
tests once C2 exists (it does now — see §6 for what's already covered;
further tests here should target new Phase D behavior, not re-cover C2).
Asset-resolution test once D3 exists. Carousel boundary/index-sync tests if
gaps are found during further verification. Keep using behavior-focused
tests (query by role/label/text), not snapshots or implementation-detail
tests — this is what every test added in Stage A/B/C already does; don't
regress to testID or snapshot tests.

### Phase F — Portfolio presentation
- README: current after Stage B/C (see §6's commit `b750d7f`); revisit again
  once Stage D visual work and photography land so it describes the *final*
  state.
- Screenshots in `docs/screenshots/`: still reflect the picsum placeholders
  and pre-Stage-A README state — need recapturing after D2/D3 and D6–D9
  land. No fabricated screenshots.
- Demo video: not started. A 30–60s sequence is specified in the original
  brief discussion (catalogue → categories → product → carousel swipe →
  wishlist add → wishlist screen → swipe-to-remove → dark theme). Only claim
  it exists once actually recorded.

### Explicitly out of scope (unchanged)
No auth, checkout, payments, push notifications, real backend/database, new
major navigation flows, Storybook, large E2E frameworks, custom native
modules, or unverified EAS/compiler integrations. Any scope expansion beyond
this plan needs the repo owner's explicit approval first.

## 8. Testing requirements and acceptance criteria for Stage D–F

Carried over unchanged:
- `npx tsc --noEmit`, `npx expo lint`, `npx jest` must all pass before any
  "done" claim — run them fresh in the new session, don't assume this
  handover's numbers (82/82, both gates clean) still hold if any file has
  changed since.
- New logic needs tests; RNTL for screens queries by role/label/text, not
  `testID`, unless there's no accessible alternative.
- Any numeric claim in docs (contrast ratios, test counts) must come from
  an actually-executed check, not copied from a prior draft — this
  handover's own contrast-ratio numbers in §6 came from
  `src/theme/contrast.test.ts`, which is itself the durable, re-runnable
  source of truth; re-run it rather than trusting the table if anything in
  `tamagui.config.ts` changes.
- Device/simulator verification claims must be backed by an actual `simctl`
  run + screenshot or log capture (or a real device check) in the session
  that makes the claim — "tests pass" is not evidence a screen renders
  correctly, and neither is "the frame component's resolved style looked
  right in a Jest diagnostic" (§6 describes exactly this near-miss: resolved
  styles were correct, the real on-device render still wasn't).

## 9. Approval boundaries (unchanged going forward)

- Plan first for new features; wait for explicit OK before writing code —
  this handover itself exists because that's what was asked for before
  starting Phase D.
- Don't add a dependency without asking; use `npx expo install` for
  Expo-related packages. No dependencies were added in Stage B/C.
- Don't touch native config/`ios`/`android` by hand — regenerate via
  `expo prebuild` if a native dependency changes, and say so explicitly.
  None changed in Stage B/C.
- Don't push or merge without the repo owner's explicit approval at that
  specific checkpoint — an earlier approval doesn't carry forward to a
  later, different action. Pushing and opening PR #2 were both explicitly
  approved and done (§4); merging it was not, and still isn't.

## 7e. Phase D — final targeted visual refinement (2026-12-05, complete)

The separate, already-approved final visual refinement pass referenced
throughout §7c/§7d/§10 arrived this session and was implemented in full, on
the same branch, in five commits (`f235e16`, `5776a69`, `95c88e8`,
`b56054f`, `ccac866`), pushed, CI green on the final HEAD.

**P0 — large Dynamic Type accessibility (both confirmed defects fixed):**
- The catalogue header's `MAISON` wordmark broke mid-word ("MAISO"/"N") and
  the wishlist control clipped past the right edge at AX5, both confirmed
  in the prior session's screenshot. Fixed by shrinking the wordmark to the
  same small-caps, letter-spaced treatment already used for brand names on
  `ProductCard` (reads as a lockup, not a second heading — also directly
  requested by the plan's own §6/wordmark-hierarchy item), adding a
  narrowly-scoped `maxFontSizeMultiplier` to the wordmark and to icon
  glyphs specifically (not body text), and making the header's top row
  `flexWrap` instead of a rigid `space-between` so the wishlist control
  drops to its own line rather than clipping when it doesn't fit.
  Re-verified by hand on the same iPhone SE simulator/AX5 content-size
  combination as the original defect — `docs/screenshots/
  final-visual-refinement-2026-12-05/07-catalogue-ax5-se.png`: `MAISON`
  intact on one line, wishlist control fully visible on its own line below.
- Hartwell's product detail (the plan's stress case) also checked at AX5:
  the back button, heart, and two-line-wrapped "ADD TO WISHLIST" CTA all
  render with no overflow or clipping
  (`08-hartwell-detail-ax5-se.png`) — only the initial viewport (image +
  header + CTA) was captured, since no touch/scroll-injection tool is
  available in this environment to scroll down to the price/badge row and
  description at this size; a defensive `flexWrap` was added to both
  `ProductCard`'s and product detail's price/badge row on inspection (not
  itself a previously-confirmed defect) but its on-device rendering at AX5
  is unverified — carried forward to Phase E.

**P1 — iconography:** no vector-icon library (`@expo/vector-icons` or
otherwise) is installed in this project (confirmed — not in `package.json`,
not in `node_modules`, not a transitive dependency of `expo`), and per both
the plan's own instruction and `AGENTS.md`/`CLAUDE.md`, one wasn't added
without approval. Instead, `HeartGlyph` and `BackButton`
(`src/ui/HeartGlyph.tsx`, `src/ui/BackButton.tsx`) unify the existing
Unicode-glyph approach into one consistently-sized, theme-token-driven chip
used identically everywhere a heart or chevron appears (previously
`ProductCard`'s heart sat on a translucent dark scrim illegible over light
photography, while product detail's was a bare glyph with no backing shape
at all — the exact inconsistency flagged). Each is a fixed 28pt box; with
each caller's existing 8pt `hitSlop` this clears the 44pt/48dp minimum
touch target. Selected-state heart is `color`-token background with an
`accent` (gold) glyph — gold-on-ink is 5.36:1 (light theme), gold-on-ivory
is 3.15:1 (dark theme), both clearing the 3:1 non-text bar a decorative
icon needs (not 4.5:1 — this isn't body text), reusing the same pairing
already accepted for the Members badge glyph. **Trade-off to flag
explicitly**: these are still Unicode-glyph icons, not true vector icons
with configurable stroke weight — if "install `@expo/vector-icons`" is
approved in a future session, `HeartGlyph`/`BackButton` are the only two
places that would need updating.

**P1 — carousel pagination:** dots separated from the photo (`marginTop`
8→16) and the active dot now elongates into a capsule rather than relying
on opacity alone — both are style interpolations off the same shared values
already driving the track (`pageWidth`, `translateX`), not a new animation
trigger, so gesture behavior, layout/width sync, and reduced-motion support
are unchanged. Visually confirmed in `03-maison-arlo-detail-light.png` and
`04-…-dark.png`.

**P1 — wishlist empty state:** `WishlistEmptyState`
(`src/components/WishlistEmptyState.tsx`) replaces the generic `EmptyState`
on this one screen only (catalogue's empty-category state is untouched)
with a serif heading, supporting copy ("Save the pieces you love."), and a
decorative heart glyph explicitly hidden from the accessibility tree
(`accessibilityElementsHidden` + `importantForAccessibility="no-hide-
descendants"`, regression-tested). Confirmed on-device in both themes
(`05-wishlist-empty-light.png`, `06-…-dark.png`) — required clearing a
stale persisted wishlist (3 items left over from an earlier session's
on-device check) by removing Expo Go's per-project `RCTAsyncLocalStorage`
sandbox directory on disk, not by any in-app action.

**Engineering constraints:** all previously-approved architectural
decisions untouched (TanStack Query, Zustand, AsyncStorage persistence,
Zod, injectable API, Expo Router, Tamagui semantic tokens). No new
dependencies. No native config touched.

**A real bug was found and fixed via native verification, not by
`tsc`/`lint`/`jest`:** the catalogue header's wishlist icon row originally
used `minHeight="28"` — a quoted token-string, but `28` isn't on the
space/size token scale (`0/4/8/12/16/20/24/32/48`), so Tamagui silently
snapped it to the nearest token (`24`) with a console warning rather than
erroring, which would have quietly undersized the touch target below 44pt.
Caught via the Metro log during the on-device AX5 check, fixed by using a
raw number (`minHeight={28}`) instead, same as `HeartGlyph`/`BackButton`
already did correctly for their own fixed-size boxes (`ccac866`).

**Automated verification, re-run fresh after all five commits:** `npx tsc
--noEmit` clean, `npx expo lint` clean, `npx jest` → **19 suites, 107/107
passing** (102 from the photography-integration checkpoint + 5 new: 2 in
`HeartGlyph.test.tsx`, 2 in `WishlistEmptyState.test.tsx`, 1 new assertion
in `index.test.tsx` for the header row's `flexWrap`). None removed.
**Remote CI on PR #2's final HEAD (`ccac866`): green**, confirmed via `gh
run list` keyed to that exact commit SHA, not assumed from an earlier push.

**Native verification** (iPhone 16 Plus for themed/empty-state screenshots,
iPhone SE 3rd-gen at AX5 content size for the Dynamic Type stress case,
Expo Go, fresh `npx expo start --clear`): all 8 screenshots listed above
saved at `docs/screenshots/final-visual-refinement-2026-12-05/`
(git-excluded via `.git/info/exclude`, same convention as §7b/§7c/§7d —
won't exist on a fresh clone). One environment wrinkle worth recording: a
stale native dev-client build (`com.victor-mashyka.LuxuryCatalogueApp`,
from an earlier `expo run:ios`) was still installed on the iPhone 16 Plus
simulator and intercepted the app's custom URL scheme, showing an "Open
in…" disambiguation dialog instead of Expo Go on every deep link;
uninstalling that stale build (a disposable local build artifact, not
source) resolved it — a fresh session hitting the same dialog should check
for this before assuming deep-linking is broken.

**Not verified, same constraint as every prior session (no touch/scroll-
injection tool available, none installed this session per the plan's own
instruction):** the carousel's actual swipe gesture, the wishlist heart's
tap-to-toggle, the populated wishlist row and its swipe-to-remove, a
scrolled view of the catalogue at AX5, and Hartwell's price/badge/
description content below the AX5 stress-case screenshot's initial
viewport. All carried forward to Phase E unchanged in scope, plus two new
items this session's own work surfaced: the price/badge row's `flexWrap`
at AX5 (code-level fix, not on-device-confirmed), and the `HeartGlyph`/
`BackButton` tap interaction itself (component tests cover the
`Pressable`'s accessibility props and that `onPress` fires; no real touch
was exercised on a simulator).

## 7f. Phase D — final accessibility correction (2026-12-05, complete)

An independent code review of §7e's five commits found one concrete issue:
`HeartGlyph`'s and `BackButton`'s own comments claimed a 28pt visual box +
8pt `hitSlop` ("effective 44×44") cleared "the platform-recommended
44pt/48dp minimum" — but 44 isn't 48, and Android's 48dp bar wasn't
actually met. Nothing else from the review needed changing; fixed in one
commit (`32a87e9`), pushed, CI green on the final HEAD.

**Fix:** every control the review named — `BackButton`, `ProductCard`'s
heart overlay, product detail's header heart, the catalogue header's
wishlist link, and the wishlist empty state's "Browse the edit" action —
now sizes its own `Pressable` to a real 48×48 (or `minWidth`/`minHeight`
48 where the content can legitimately grow larger, e.g. the catalogue
wishlist link at large Dynamic Type) via a plain RN `style` object, not
`hitSlop` layered over a smaller box. Plain RN style, not a Tamagui token
prop, so there's no risk of a non-scale number silently snapping (the same
bug class §7e's own `ccac866` fixed for `minHeight`). `HeartGlyph`'s visual
chip stays exactly 28pt — only the touch target grew, not the icon's
appearance.

**ProductCard's heart is absolutely positioned**, so making its `Pressable`
bigger without repositioning would have shifted the visible chip inward
(no longer centered on the same spot). Its wrapping `View`'s offset moves
from `top="8" right="8"` to `top={-2} right={-2}` — half the 20pt size
difference — so the 28pt chip renders at the exact same on-screen position
as before. Confirmed by a fresh simulator screenshot
(`docs/screenshots/final-visual-refinement-2026-12-05/
10-touch-target-catalogue.png`), pixel-identical to §7e's own catalogue
capture.

**Regression tests added** (5, all asserting the rendered `Pressable`'s
own `style`, not just its presence): `BackButton.test.tsx` (new),
one each in `ProductCard.test.tsx`, `product/[id].test.tsx`,
`index.test.tsx`, and `WishlistEmptyState.test.tsx`.

**Automated verification:** `npx tsc --noEmit` clean, `npx expo lint`
clean, `npx jest` → **20 suites, 112/112 passing** (107 from §7e + 5 new).
Remote CI on PR #2's final HEAD (`32a87e9`): green, confirmed via `gh run
list` keyed to that exact SHA.

**Native layout sanity check** (iPhone 16 Plus, Expo Go, fresh `npx expo
start --clear`): catalogue, product detail, and wishlist empty state all
re-screenshotted — no header overflow, no unwanted card spacing, no
clipped icons, no overlapping controls; the Metro log showed no new
Tamagui token-snapping warning this time (confirming the plain-`style`
approach sidesteps that class of bug entirely, not just this instance of
it). Screenshots: `09-touch-target-wishlist-empty.png`,
`10-touch-target-catalogue.png`, `11-touch-target-product-detail.png`
(same git-excluded directory as §7e). **A static screenshot proves layout,
not interaction** — no tap was exercised on any control in this session;
whether each 48×48 region is actually reachable and registers a real touch
is unverified, same constraint as throughout this project, carried to
Phase E.

**Phase F note:** final portfolio screenshots must be captured without the
Expo Go floating developer overlay visible (the blue gear icon present in
every capture this session and the ones before it) — not yet done in any
session, since none of these captures were intended as final portfolio
assets.

## 7g. Phase D.7 — final engineering hardening & capability alignment (2026-12-05, complete)

A senior-level audit pass across seven workstreams (design-system sizing,
reusable icon primitives, vector icons, Android polish, dependency
architecture, i18n readiness, dependency hygiene), run as read-only
investigation first, then a concise plan presented for approval, then
implementation. Commits: `8a2b3f7`, `e7e516c`, `08da2eb`, `a53ec1e`,
`d6b4873`, `7702243`, `9a3a4f2`, `fdd2bc6`.

**Revalidated findings (all confirmed against actual code, not assumed):**
- **F1** (stale README count): confirmed — said "82 tests", actual 112 at
  the time, now 117. Fixed (`fdd2bc6`).
- **F2** (wishlist row Remove lacks a real 48×48 target): confirmed —
  `wishlist.tsx` had only `hitSlop={8}` on a glyph-sized `Pressable`; §7f's
  fix only reached `BackButton`, not this control. Fixed (`08da2eb`).
- **F3** (product-detail wishlist toggle has a generic label): confirmed —
  static `"Wishlist"` vs. `ProductCard`'s dynamic `"Add/Remove {name} …"`.
  Fixed (`08da2eb`).
- **F5** (duplicated `48` literal): confirmed — 6 independent copies, no
  shared source, despite Tamagui's own scale already containing a `48`
  key. Fixed via one exported `MIN_TOUCH_TARGET` (`e7e516c`).
- **F7** (uniform haptics): the prior finding's framing was backwards —
  haptics weren't uniformly applied, they were *missing* on the wishlist
  row's Remove control while present on the other two wishlist toggles.
  Fixed by adding the same `Haptics.impactAsync(Light)` there (`08da2eb`).
- **F8** (unused `@tanstack/query-sync-storage-persister`): confirmed
  unused (zero references outside `package.json`). Removed (`8a2b3f7`).
- **New, not in the original audit**: the catalogue wishlist count label
  said `"Wishlist, 1 items"` at count 1, and the existing regression
  test's own regex (`/^Wishlist, \d+ items$/`) hardcoded "items", so it
  couldn't have caught the bug it was meant to guard against. Fixed, with
  explicit 0/1/2+ test cases (`e7e516c`).

**Independent reviewer's challenges, checked against evidence, not assumed:**
- Dependency cycles: a full `@/` import-graph trace (not just "manual
  inspection") found **zero** circular or layering violations across
  `src/ui`, `src/api`, `src/store`, `src/components`, `src/app` — ui only
  imports `@/lib/navigation`; api/store import nothing from
  components/ui/app. dependency-cruiser now enforces this going forward
  (`7702243`).
- Zustand re-render claims: measured, not inferred — a `React.Profiler`-based
  test (`ProductCard.test.tsx`) confirms toggling one card's wishlist state
  doesn't re-render a sibling card, without any `React.memo` added. No
  speculative memoization was introduced.
- Predictive back native verification: see below — attempted for real, not
  assumed clean from reading docs alone.
- Expo Doctor mismatches: all three resolved or explained with evidence,
  not dismissed. See "Dependency hygiene" below.

**Design system / sizing decision (Workstream A):** `MIN_TOUCH_TARGET = 48`
now lives in `src/theme/tamagui.config.ts` as the sole authoritative
source — the existing token scale's `48` entry now reads from it instead
of a second magic number. Deliberately *not* used as a Tamagui `size`/`space`
token prop at call sites (same reasoning as §7f's own fix): a plain RN
style number sidesteps the token-snapping bug class entirely. No new
foundations directory — one constant, colocated with the design-system
file that already owned the token scale.

**IconButton primitive (Workstream B):** new `src/ui/IconButton.tsx`.
Extending the existing `Button` wasn't a fit — it's a label/padding-driven
frame with no fixed-box sizing concept. `IconButton` wraps a plain RN
`Pressable` sized to `MIN_TOUCH_TARGET`, with pressed-opacity feedback,
`android_ripple` (color derived from the current Tamagui theme's `color`
token at ~15% alpha — no new token needed), a required
`accessibilityLabel`, and the icon content marked
`importantForAccessibility="no-hide-descendants"` so it's never announced
as a second element alongside the control's own label. Migrated:
`BackButton`, `ProductCard`'s heart, the product-detail heart, and the
wishlist row's Remove control. Navigation, haptics, and wishlist logic all
stay in each caller — the primitive only owns sizing/feedback/a11y.

**Icon provider decision (Workstream C) — deviates from the brief's
literal wording, by design:** the brief conditionally approved
`@expo/vector-icons`, but current Expo docs state plainly that package
"will be deprecated and is not recommended" in favor of scoped
`@react-native-vector-icons/*` packages, confirmed (via the Expo blog, not
training-data memory) to work identically in Expo Go, dev builds, and
native builds, with no extra setup. Presented as a choice; the repo owner
chose the current-recommended package.
`@react-native-vector-icons/ionicons@14.0.0` installed; a thin
`src/ui/Icon.tsx` wrapper hides the vendor import and restores the 1.3x
Dynamic Type cap every glyph already had (the library's own default is
`allowFontScaling={false}`, which would have been a silent regression).
Replaced: heart (`ProductCard`, product detail, catalogue nav, empty
state), back chevron, wishlist-remove — all via the shared `HeartGlyph`/
`BackButton`/call sites, no visual hierarchy, dimensions, or color
pairings changed. Two tests that previously matched literal Unicode
characters (♡/♥/✕) now resolve the icon font's real rendered codepoint
from its own public glyphmap export, since a vector glyph isn't the
Unicode character it visually resembles.

**Android (Workstream D) — staged verification, outcome below:**
- `predictiveBackGestureEnabled: true` (`d6b4873`) — confirmed, by reading
  `@expo/config-plugins`' `PredictiveBackGesture.js` directly, that this
  writes `android:enableOnBackInvokedCallback` into `AndroidManifest.xml`
  at prebuild time, and confirmed via current Expo docs it is **"Not
  available in Expo Go."** No gesture-conflict theory was needed or
  invented — it's a plain native-manifest flag.
- `IconButton`'s `android_ripple` is plain RN, needing no native build.
- **Stage 1 (Expo Go on `Pixel_6_Pro_API_VanillaIceCream`, API 35):**
  completed. Catalogue rendered correctly — vector heart icons visible and
  correctly outlined/filled, category chips, pluralization-safe "0" wishlist
  count, layout intact. The emulator (x86_64, software-rendered — boot log
  showed `cannot add library …/libvulkan.dylib: failed`, i.e. no GPU
  acceleration in this sandboxed environment) repeatedly raised "Process
  system isn't responding" / "Expo Go isn't responding" ANR dialogs under
  Metro's dev-mode JS overhead, which limited interactive verification
  (tapping, toggling, navigating) — this is an emulator-environment
  performance constraint, not a reproduction of an app defect; static
  render correctness was confirmed, interaction was not.
- **Stage 3 (native build, `npx expo run:android`, 30-minute cap):** the
  **build itself succeeded in 13m 40s** — well inside the cap — generating
  `android/` via CNG prebuild (gitignored, not committed) and correctly
  autolinking every native module including
  `react-native-vector-icons_ionicons`. Gradle auto-provisioned
  Build-Tools 36/37 and Platform 37 as part of the standard Android
  Gradle Plugin build (not a separate SDK-component decision made here).
- **Stage 4/5 — blocked, reported honestly:** after the 14-minute build,
  the emulator's `system_server`/package service became unresponsive
  (`adb install` → `Can't find service: package`), consistent with the
  same resource-contention symptoms Stage 1 already showed. A reboot was
  attempted and did not recover within a further ~5 minutes; the emulator
  was terminated rather than continuing indefinitely. **Predictive back,
  ripple-in-a-dev-build, carousel/swipe-to-remove gesture interaction, and
  deep-link fallback were not verified on-device** — the APK was never
  installed. This is an environment constraint (CPU-bound x86_64 emulation
  with no GPU acceleration available here), not a code-level finding.
  Deferred to Phase E, where a real device or a properly accelerated
  emulator should be used.

**Dependency architecture (Workstream E):** `dependency-cruiser@18.9.0`
installed. `.dependency-cruiser.cjs` defines 4 rules (no-circular,
ui-not-importing-app-or-features, data-layer-not-depending-on-presentation,
domain-utils-not-depending-on-app) against the actual `src/` layout and
`tsConfig`-resolved `@/*` alias — not the full `recommended` preset, to
avoid noise from checks unrelated to this repo's actual layering. All four
pass today (regression-prevention, not a fix for an existing violation).
Detection verified with a temporary bad-import fixture, confirmed caught,
then deleted before committing — never left in the tree. `npm run arch`
added, wired into `.github/workflows/ci.yml` between lint and test.

**Internationalization readiness (Workstream F):** `formatPrice` already
had locale/currency as independent params, cached correctly — no change
needed. Fixed the wishlist-count pluralization bug above. Stock messages
("Only N left") are grammatically fine at any count already (no pluralized
noun). Long-name wrapping (`numberOfLines`, `flexWrap`) was already in
place from §7e. Scope remains honestly English-only, GBP-only, LTR-only —
no localization infrastructure added or implied.

**Dependency/Expo hygiene (Workstream G):** removed
`@tanstack/query-sync-storage-persister`. Bumped `expo` → `~58.1.1` and
`expo-router` → `~58.0.34` (real published patches, narrowly applied via
`npx expo install <pkg>@<version>`, not `--fix`). The remaining Expo
Doctor flag (`react` 19.3.1 vs. expected 19.3.0) was verified via
`npm view expo@58.1.0 peerDependencies` to be `react: '*'` — Expo doesn't
pin React beyond a wildcard, so this is a doctor-table lag, not a real
incompatibility; left as-is, documented rather than silently dismissed.

**Automated verification (this phase, re-run fresh before every commit):**
`npx tsc --noEmit` clean, `npx expo lint` clean, `npx jest` → **20 suites,
117/117 passing**, `npm run arch` → **0 violations**, `npx expo-doctor` →
19/20 (the one documented, benign `react` patch-table lag above).

**Performance (Workstream 12) — measured, not inferred:** `ProductCard`
has no `React.memo`; both `FlatList`s have no `getItemLayout`/`windowSize`
tuning. A `React.Profiler`-based test shows the per-product Zustand
selectors (`useIsWishlisted`) already prevent unnecessary sibling
re-renders without any memoization — so none was added. `FlatList` tuning
was not added either: the catalogue's product count is small enough
(single-digit pages via the mock API) that `getItemLayout`/`windowSize`
wouldn't currently change anything measurable; revisit if/when the
catalogue's real data volume grows.

**Deferred, with reasons:** Full Phase F README rewrite, final portfolio
screenshots, EAS — all explicitly out of scope for this phase, untouched.
(The Android on-device verification and `expo-system-ui` items noted here
previously are resolved in §7h below — see there for the actual findings
rather than this placeholder.)

## 7h. Phase E — native QA, compatibility investigation, and an Android
navigation defect found and fixed (2026-12-05, in progress)

Read-only context restoration first (branch/HEAD/PR/CI all confirmed
consistent with this document, no stale claims found), then a timeboxed
engineering re-review (~20 min, not a repeat of the full D.7 audit): the
`ProductCard` heart's `top={-2} right={-2}` offset math checks out against
the 16px grid gutter (`columnWrapperStyle` in `src/app/index.tsx`) — a 2px
overflow can't reach a neighbouring card's hit area by code inspection
alone, though actual corner-tap resolution needed on-device confirmation
(see below). The touch-target doc claim (48 satisfies both iOS's 44pt and
Android's 48dp) was already accurate after §7f/§7g's own correction — no
further fix needed. The Profiler re-render test (§7g) was re-checked and
does assert a real behavioural split, not a vacuous pass.

**React/Expo Doctor, re-verified with evidence, not re-asserted:**
installed `react@19.3.1` vs. Expo SDK 58's `bundledNativeModules.json`
pinning `19.3.0` exactly. React Native's own `peerDependencies` declares
`react: ^19.3.0`, which `19.3.1` satisfies under semver (patch-level, no
breaking surface by definition). Confirms the existing §7g conclusion
independently — left alone.

**`expo-system-ui` / `userInterfaceStyle: "automatic"`, resolved precisely
against the fetched SDK 58 docs (not recalled from memory, per `AGENTS.md`):**
the package is required for `userInterfaceStyle` to take effect **on
Android only** — the docs state this explicitly for the Android-scoped
config and explicitly omit it for the iOS-scoped one. This app's actual
light/dark switching (`src/app/_layout.tsx`) is 100% JS-driven via RN's
`useColorScheme()` → Tamagui theme + `expo-status-bar style="auto"`,
independent of this native Android config lock on either platform —
verified visually on both iOS (simulator) and Android (emulator, via
`adb shell cmd uimode night yes`), both switched cleanly with no hardcoded
light-mode colours bleeding through. Since existing functionality doesn't
require it, `expo-system-ui` was **not installed**; the prior vague note
above is superseded by this precise one.

**iOS native QA (iPhone 16 simulator):** fixed a stale CocoaPods lockfile
(`ExpoModulesCore`/`ExpoModulesWorklets` drift from the pre-D.7 cached
build) via a clean `pod install`, built and installed a fresh dev client
reflecting current `HEAD`. Cold launch: no red screen, catalogue renders
with real photos/prices/badges, dark theme verified. Dynamic Type at the
largest accessibility size (`accessibility-extra-extra-extra-large` via
`simctl ui content_size`) applies correctly — but only after a **fresh
relaunch**, not live on an already-running JS instance; a one-time iOS
trait-collection nuance, not a text-scaling defect. Initial viewports (
catalogue, product detail) show no clipping at AX5; the sticky CTA is
fully visible. Deep-linking genuinely requires a human tap on iOS's
system "Open in app?" confirmation — confirmed this is a hard automation
boundary, not worked around.

**Owner-performed Manual QA Session 1 (iOS, all 17 steps passed):** deep
link resolution + back fallback, independent `ProductCard` navigation vs.
wishlist heart (including the corner-tap edge case flagged above),
category filters, carousel swipe/pagination/boundaries, vertical scroll
without gesture conflict, wishlist screen swipe-to-remove and explicit
Remove, empty-state transition, and — critically — wishlist persistence
confirmed after a **genuine app termination and relaunch**, not Fast
Refresh. No defects found. Recorded as owner-performed manual native
verification, not automated.

**Android native QA — and a real, reproduced, fixed defect.** Android's
`adb shell input tap/swipe` and `keyevent` are already-installed
platform-tools (not new automation software), so unlike iOS this session
could drive real gesture verification directly: cold launch (clean,
Ionicons render correctly, wishlist state correctly isolated from iOS's),
heart-tap/card-tap independence, category filters, carousel swipe through
all three images each direction with correct boundary behaviour, wishlist
screen with explicit-remove and the empty-state transition, and automatic
dark theme via `cmd uimode night yes`.

While testing back navigation, found that a **single back action — via
either the hardware back key or an edge-swipe gesture, reproduced twice
independently from a clean force-stopped launch — skipped the catalogue
screen entirely and exited straight to the Android home screen**, instead
of returning to the screen directly underneath in the stack. The regression
itself and its fix (below) are experimentally verified; the suspected
mechanism — read from the code (no custom `BackHandler` anywhere in
`src/app/`), not isolated in a standalone reproduction against
`react-native-screens` itself — is `android:enableOnBackInvokedCallback="true"`
in the generated manifest, produced by `app.json`'s
`predictiveBackGestureEnabled: true` (added in §7g, commit `d6b4873`): the
new Android predictive-back callback model appears not to be correctly
intercepted by react-native-screens (`4.30.1`) before falling through to the
Activity finishing itself. This
is exactly what §7g's own text warned about ("attempted for real, not
assumed clean") — on actual test, it didn't just lack the animation, it
broke ordinary back navigation, a core journey.

**Fix (commit `0cf3b7c`):** `predictiveBackGestureEnabled` set to `false`
in `app.json`; `android/` regenerated via `npx expo prebuild --platform
android --clean` (never hand-edited, per `AGENTS.md`) — confirmed the
manifest now reads `enableOnBackInvokedCallback="false"`. Rebuilt via
`npx expo run:android` (one transient NDK/clang-18 internal compiler
crash on the first attempt, building `react-native-reanimated`'s native
code — a known class of toolchain flakiness on this machine per earlier
sessions' emulator notes, not caused by this change; the identical build
succeeded on retry). **Verified fixed** by repeating the exact original
reproduction from a clean launch, independently via both the hardware
back key and the edge-swipe gesture: catalogue → product detail → single
back → now correctly returns to the catalogue, confirmed twice. Regression
checks also passed post-fix: catalogue ⇄ wishlist back (both directions),
wishlist explicit-remove and empty-state transition, and the carousel
swipe gesture (still works, unaffected by this manifest-only change). A
direct product deep link with **no** prior in-app history correctly exits
to Home on back — this is standard Android convention for an app with no
synthesized parent stack, not a defect, and is distinct from the bug above
where an existing, just-visited screen was wrongly skipped.

**Trade-off, stated plainly:** predictive back's gesture *animation* was
enabled in §7g as native polish; it is now disabled because it broke
ordinary one-level back navigation under test. Reliable navigation takes
priority. Predictive-back support is a known, documented limitation and a
candidate for future work once the react-native-screens/
`OnBackInvokedCallback` integration issue is actually understood — not to
be claimed as working in the README or the capability alignment matrix.

**Not verified this session (static-screenshot methods can't establish
these):** Android's `android_ripple` visual feedback and haptics — both
need either a video capture or a physical device/human observer, neither
available here.

**Automated verification after the fix:** `npx tsc --noEmit` clean,
`npx expo lint` clean, `npx jest` → 20 suites, 117/117 passing, `npm run
arch` → 0 violations. Commit `0cf3b7c` pushed to `feat/luxury-refinement`;
CI confirmed green keyed to that exact SHA via `gh run view`.

## 7i. Phase E — final closure, acceptance matrix, and capability alignment
(2026-12-05, complete for this round)

**Owner-performed Manual QA Session 2 (iOS, Dynamic Type/VoiceOver/Reduced
Motion):** steps 1–7 and 9 **PASS** (AX5 full-screen scroll reachability on
catalogue, detail, and wishlist; sticky CTA stays reachable; VoiceOver
announces every control meaningfully with decorative images excluded;
selected category pill announces its selected state). Steps 8 and 10–12
**NOT TESTED** — carousel VoiceOver swipe-equivalent actions, and Reduced
Motion's actual effect on the carousel transition — by the owner's explicit
decision to end accessibility testing here, not because anything failed.

**Final non-accessibility check (timeboxed):** `Button`'s `danger` tone
(`src/ui/Button.tsx`) uses the semantic `danger` Tamagui token for its fill,
not a hardcoded value, and has dedicated contrast coverage in
`contrast.test.ts` ("danger button label (white) on the danger fill"). Real
on-device visual confirmation also exists: the wishlist row's swipe-reveal
action (captured on Android during §7h) is a live instance of this exact
token — red fill, white "REMOVE" label — rendering correctly. At the time,
this was the only live evidence of `danger` rendering correctly; it is
evidence for the shared token, not for `Button`'s own `tone="danger"` branch,
which that swipe action doesn't use (it's a plain `Pressable`, not `Button`).
Phase E.8 closed that specific gap directly — `Button.test.tsx` now renders
`tone="danger"` itself.

### Phase E acceptance matrix

| Scenario | iOS | Android |
|---|---|---|
| Cold launch, no red screen | PASS (sim, owner+agent) | PASS (emulator, agent) |
| Catalogue render/filter/badges | PASS | PASS |
| ProductCard nav vs. wishlist independence | PASS (incl. corner-tap edge case) | PASS |
| Carousel swipe/pagination/boundaries | PASS (owner) | PASS (agent, `adb input`) |
| Wishlist sync across screens | PASS | PASS |
| Wishlist swipe-to-remove | PASS (owner) | PASS (agent) |
| Wishlist explicit Remove + empty state | PASS | PASS |
| Wishlist persistence, genuine restart | PASS (owner) | PASS (agent) |
| Deep link resolution | PASS (owner, after system dialog) | PASS (agent, no dialog) |
| Back fallback, no prior history | PASS — exits cleanly to Home/springboard (correct platform convention) | PASS — same |
| Back navigation, existing screen underneath | PASS — always worked; not affected by the Android-only predictive-back regression below | PASS (fixed this phase, was FAIL — predictive-back regression, see §7h) |
| Light/dark theme, no hardcoded colours | PASS | PASS |
| Dynamic Type AX5, no clipping | PASS (owner) | NOT TESTED |
| VoiceOver labels/roles/selected-state | PASS (owner) | NOT TESTED (TalkBack) |
| VoiceOver carousel gesture-alternative | NOT TESTED | N/A this round |
| Reduced Motion behaviour | NOT TESTED | N/A this round |
| Android ripple / haptics | N/A | BLOCKED — needs video capture or physical device, neither available |
| Generic product-detail error + retry | BLOCKED | BLOCKED |
| Cached data during background refetch failure | BLOCKED | BLOCKED |
| Query-cache restoration without network | NOT TESTED | BLOCKED this attempt — Debug build's bundle itself needs network, confounds the test; needs a Release build |
| `Button` danger tone | PASS — token-driven, contrast-tested (`contrast.test.ts`), directly exercised by `Button.test.tsx` (Phase E.8); the Android sighting below is corroborating visual evidence, not the primary proof | — |

BLOCKED items share one root cause: `createCatalogueApi`/`ApiProvider`
(`src/api/client.ts`, `src/api/queries.tsx`) has no production-reachable
failure-injection switch — only a test-only `ApiProvider` override used in
Jest. Per this phase's own rule ("do not introduce permanent debug
controls"), no workaround was added. This is a real, articulable gap for
Phase E.8 or Phase F to decide on, not a silent omission.

### Engineering capability and verification matrix (evidence-based, against this project's own technical objectives)

| Area | Status | Evidence |
|---|---|---|
| Tamagui design system ownership | Demonstrated | Token architecture, `Button`/`IconButton`/`Badge` variants, `MIN_TOUCH_TARGET` single-sourced, light/dark themes verified on-device both platforms. Web platform not targeted — scope decision, stated honestly. |
| Gesture-driven UX, carousel | Demonstrated | Reanimated/Gesture Handler carousel, verified swiping/pagination/boundaries on real iOS and Android runtimes this phase. |
| Haptics | Partially demonstrated | `Haptics.impactAsync` wired on wishlist toggles; not a first-class "timing/intensity" system as a production-grade bar would imply. |
| Re-render discipline (Zustand) | Demonstrated | Per-product selectors measured via `React.Profiler`, not inferred (§7g). |
| React Compiler, Redux | Deliberately outside scope | Explicit project decision — no checklist-driven adoption without a real need. |
| TanStack Query v5 + persistence | Demonstrated | `react-query-persist-client`, buster-based cache invalidation, `gcTime` matched to persist `maxAge` — real, considered logic, not boilerplate. |
| Orval codegen, MMKV | Deliberately outside scope | No real backend to codegen against; MMKV considered and rejected in §7g's dependency hygiene pass. |
| Stripe / Apple Pay / Google Pay | Deliberately outside scope | No commerce backend — explicitly excluded this phase. |
| Native debugging & build troubleshooting | Demonstrated | This phase's own native QA work **is** direct evidence: resolved a stale CocoaPods lockfile conflict, diagnosed and worked around an NDK/clang-18 compiler crash, and found/fixed a real `OnBackInvokedCallback`/react-native-screens integration defect — the regression and fix experimentally verified, the suspected internal mechanism inferred from the generated manifest and library version, not isolated in a standalone reproduction. |
| Implementing custom native modules / JSI / Fabric / TurboModules | Not demonstrated | This project uses only off-the-shelf Expo/community modules; no custom native module, JSI binding, Fabric component, or TurboModule was written. The row above is debugging experience with existing native code, not authorship of new native code — a distinct skill, not claimed here. |
| Android polish to iOS's standard | Partially demonstrated | Predictive back was attempted, found to **break core navigation** under real on-device test, and was correctly reverted rather than shipped half-working — itself a demonstration of the kind of judgment a senior engineering bar asks for ("know the difference between code that works and code that's right"). Ripple, edge-to-edge, and type rendering remain unverified this round. |
| Dependency-graph tooling (dependency-cruiser) | Demonstrated | A stated project objective; wired into CI, verified to actually catch violations (§7g), re-run clean this phase. |
| EAS build pipeline, OTA | Deliberately outside scope | No EAS project configured — out of scope for a sample this size. |
| Storybook | Deliberately outside scope | Explicitly excluded by this phase's own rules. |
| Testing discipline | Demonstrated | 133 RNTL/Jest tests (post Phase E.8), role/label queries (not testID), a measured re-render test, contrast test for the danger tone. No Appium/WebdriverIO — listed only as a nice-to-have, not a requirement. |
| Expo/EAS prebuild lifecycle, diagnosing build failures | Demonstrated | This phase's own troubleshooting — stale `Podfile.lock`, `expo prebuild --clean` regenerating the manifest correctly, diagnosing a transient NDK crash — is real, first-hand evidence, not a claim. |
| Bonus: analytics, Branch, push, Appium | Not demonstrated | Out of scope; not claimed. |

### Final repository checkpoint (as of §7i)

Branch `feat/luxury-refinement`, HEAD will be this commit once pushed,
working tree clean, in sync with `origin`. PR #2 remains **open, draft**.
CI green on every commit through `f34758d`; confirm the final SHA's run
separately after this commit lands.

### Phase E.8 handover (for a fresh session — do not start here)

1. **Wishlist item navigation to Product Detail** — tapping a wishlist row
   currently does nothing beyond the swipe/remove actions; add navigation
   to the matching product detail screen.
2. **DevDigest reviewer test-quality findings** — targeted test-quality
   improvements flagged separately from this phase's own work; scope them
   from that review's actual findings, not from memory.
3. Resolve or consciously accept as a documented limitation: the
   BLOCKED items above (API error-injection for QA, offline cache-restore
   testing — likely needs a Release build), VoiceOver carousel gesture
   alternative, Reduced Motion actual behaviour, Android ripple/haptics,
   TalkBack.
4. Do **not** reopen the predictive-back investigation without new
   evidence — it was found broken, fixed, and documented as a deliberate
   trade-off this phase.

## 7j. Phase E.8 — wishlist item navigation and DevDigest test-quality
findings (2026-12-05, complete)

Read-only context restoration confirmed branch/HEAD/PR/CI consistent with
this document before any change (HEAD `48d2826`, PR #2 open/draft/mergeable,
CI green). Both items from §7i's own handover list are implemented and
test-covered this round; full on-device gesture verification of item 1 is
partial — see below.

**Wishlist item navigation (confirmed gap, now fixed).** `WishlistRow`
(`src/app/wishlist.tsx`) wrapped its image+text content in a plain `View`
with no `Pressable` — tapping it did nothing. Fix: the image+text block is
now its own `Pressable` (`router.push('/product/' + id)`), a sibling of the
Remove `IconButton`, not a parent — the same independent-controls shape
`ProductCard` already uses, reused rather than reinvented. Visual layout is
unchanged (same gaps, same flex distribution). Regression tests added to
`src/__tests__/app/wishlist.test.tsx`: tapping the row navigates to the
correct product; the content Pressable and Remove control are distinct
sibling nodes; the existing Remove test now also asserts `router.push` is
never called. Swipe-vs-tap gesture exclusivity and stack-restoration on
`back()` aren't Jest-testable (no real gesture simulation here, same
limitation already documented for swipe-to-remove) — intended to be
verified by an on-device gesture walkthrough; see below for why that could
only be partially completed this session.

**DevDigest test-quality findings — all five inspected directly against the
actual implementation, not taken on faith:**

| # | Finding | Disposition |
|---|---|---|
| 1 | `IconButton` had no direct test file | **Confirmed, fixed.** New `src/ui/IconButton.test.tsx`: role/label, enabled/disabled press, disabled+selected `accessibilityState`, decorative-child exclusion (via RNTL's own `isInaccessible`), and `android_ripple`'s radius/color as a *configuration* assertion (requires forcing `Platform.OS = 'android'` for the test, since Pressable only emits the native ripple prop on that platform — restored after). Pressed-opacity and the ripple's actual visual paint remain native-verification gaps, same disposition as the rest of this app's touch feedback. |
| 2 | `ImageCarousel`'s layout-width resync was untested | **Confirmed, fixed.** New behavioral test in `index.test.tsx`: moves to image 2, fires a second `layout` event with a different width, asserts the announced index is preserved and the images' rendered width updates — without re-deriving the rubber-band/ratio math inside the test. |
| 3 | `Button`'s `danger` tone had zero direct test coverage | **Confirmed, fixed.** New test renders `tone="danger"` and asserts role/label/`onPress` — contrast stays `contrast.test.ts`'s job. The wishlist swipe action's shared use of the `danger` token (§7i) was corroborating visual evidence, not proof of `Button`'s own branch — it's a plain `Pressable`, not `Button`. |
| 4 | `Chip`'s pressed-vs-selected precedence was untested | **Confirmed (minor), fixed.** Exported the already-pure `chipState()` helper and added 4 direct unit tests of the precedence rule (selected beats pressed) — avoids brittle assertions against `ChipFrame`/`ChipLabel`'s internal styling, per the same rule this repo already applies to `snapIndex`/`rubberBand`. |
| 5 | `BackButton` had no test that pressing it does anything | **Confirmed, fixed.** New test mocks `@/lib/navigation` and asserts `navigateBack` is called once — reuses `navigation.test.ts`'s own canGoBack/replace-fallback coverage instead of duplicating it. |

No DevDigest finding required a production-behavior change beyond exporting
`chipState` (a visibility change, not a logic change) and the wishlist
navigation fix itself, which was this phase's own primary task, not a
finding.

**Documentation corrections made to this file** (per the independent
review that opened this phase): the acceptance matrix's "Back navigation,
existing screen underneath" row no longer implies iOS ever failed — only
Android had the predictive-back regression (§7h); the `Button` danger-tone
row and §7i's own prose now distinguish the shared-token visual sighting
from direct `Button` verification; the capability alignment matrix's
native-modules row is split into "native debugging & build troubleshooting" (demonstrated,
with the §7h evidence) and "implementing custom native modules / JSI /
Fabric / TurboModules" (not demonstrated — no custom native code exists in
this project). The Expo Doctor, predictive-back, physical-haptics, and
unverified-native-accessibility limitations from §7h/§7i are unchanged and
still accepted.

**Native verification, partial this session.** Built and cold-launched the
existing dev client against current `HEAD` on the iOS Simulator (iPhone 16)
via `npx expo run:ios` (incremental — no native code changed, only JS):
installs and opens cleanly, no red screen, consistent with Phase E's own
iOS findings. A full on-device gesture walkthrough of the new wishlist
navigation (tap a row → product detail → back → wishlist restored) was
attempted on the Android emulator (`Pixel_6_Pro_API_VanillaIceCream`) but
could not be completed: the host machine's disk was found critically full
during this session (352Mi free of 466Gi, 98–100% capacity), which caused
repeated `system_server` crashes and "Process system isn't responding"
ANRs independent of anything in this diff — confirmed by `df -h` mid-session,
not guessed. This is a host environment condition, flagged directly to the
owner, not a defect in the wishlist navigation change itself; the emulator
and its build processes were stopped to stop consuming further disk/CPU.
The change's correctness rests on the Jest coverage above (which does
exercise the real `Pressable`/`Swipeable` component tree, just not real
native touch) plus the ProductCard pattern it reuses, which **was** verified
on-device in §7h. Completing a real device/emulator walkthrough of this
specific journey is open for Phase E.9 once the host has free disk space.

**Automated verification:** `npx tsc --noEmit` clean, `npx expo lint` clean,
`npx jest` → **21 suites, 133/133 passing** (117 baseline + 16 new: 3
wishlist, 7 `IconButton`, 1 `ImageCarousel`, 1 `Button`, 4 `Chip`, 1
`BackButton`), `npm run arch` → **0 violations**. `README.md`'s test-count
line corrected to match.

### Final repository checkpoint (as of §7j)

Branch `feat/luxury-refinement`, HEAD is this commit once pushed, working
tree clean, in sync with `origin`. PR #2 remains **open, draft** — not
merged, not marked ready for review, per this phase's own scope freeze.

## 10. Prioritised next steps

1. **Done across this session and the ones before it:** D1/D6–D9
   implemented (§7a); an independent review of those commits found four
   real issues, all fixed with regression tests (§7b); that corrective pass
   and the seven review screenshots were themselves reviewed and approved
   (§7c); **D2/D3 photography integration is complete** (§7d); **Phase D's
   final targeted visual refinement is complete** (§7e) — both P0 AX5
   defects fixed and re-verified, icon/pagination/empty-state polish done;
   **a follow-up touch-target correction from independent review is also
   complete** (§7f) — every icon/action control now has a real 48×48
   `Pressable`, not hitSlop over a smaller box; native-verified, pushed; PR
   #2 open as a draft, CI green throughout. **Phase D.7 final engineering
   hardening is also complete** (§7g) — IconButton primitive, vector icons,
   predictive back enabled, dependency-cruiser architecture rules,
   i18n/dependency hygiene fixes, measured (not inferred) performance
   evidence. **Phase E native QA is substantially complete (§7h)** —
   Manual QA Session 1 on iOS passed all 17 steps (owner-performed); on
   Android, cold launch, navigation independence, category filters,
   carousel gestures, wishlist explicit-remove/empty-state, and automatic
   dark theme are all verified via `adb input`/`keyevent`; a real
   predictive-back navigation defect was found, diagnosed (suspected
   mechanism, not an isolated reproduction — see §7h), fixed, and
   re-verified (commit `0cf3b7c`, CI green).
2. **Phase E is closed for this round (§7i)** — full acceptance matrix and
   capability alignment matrix recorded there. Owner-performed Manual QA Session
   2 passed what it tested (Dynamic Type AX5 reachability, VoiceOver
   labels/roles); the owner stopped accessibility testing deliberately
   before the carousel VoiceOver action and Reduced Motion checks, not
   because anything failed. Remaining gaps (Android ripple/haptics,
   TalkBack, generic-error/offline states blocked by no production-reachable
   failure injection) are Phase E.8/F decisions, not silent omissions —
   see §7i's handover list.
3. **Phase E.8 next** (fresh session): wishlist-row → product-detail
   navigation, and the DevDigest reviewer's test-quality findings. Do not
   start Phase E.9 (optional animated splash) or Phase F before this.
4. Phase F: recapture screenshots and record the demo video once Phase E.8
   is done, not before — the existing `docs/screenshots/` stale captures
   (still Picsum-era) aren't a priority to replace ahead of that. The
   screenshots from §7b/§7c/§7d/§7e are for independent review, not final
   portfolio screenshots — they're all git-excluded, not committed.
5. **Done (§7g):** vector icons approved and implemented —
   `@react-native-vector-icons/ionicons` via a thin `src/ui/Icon.tsx`
   wrapper, replacing every Unicode heart/chevron/remove glyph app-wide.
6. Do not mark PR #2 ready for review, merge it, or start Phase E.8, E.9,
   or Phase F without the repo owner's explicit go-ahead at that specific
   checkpoint.
7. **Target completion date: Monday 2026-12-07** — re-derive the actual days
   remaining from the current date rather than trusting a number copied
   from an earlier draft of this handover.

## 7k. Phase E.9 — native automated E2E testing with Maestro (2026-12-05,
complete for this round)

Read-only context restoration confirmed branch `feat/luxury-refinement`,
HEAD `b1f81f0`, working tree clean, in sync with `origin`, PR #2 open/
draft/mergeable, CI green — then a read-only Maestro feasibility assessment
(CLI absent; Java 17 and Xcode/CLT already satisfied; an existing dev-client
build already installed on the booted iPhone 16 simulator; an existing
debug APK already built for Android) was presented and approved before any
install or repo change, per this phase's own execution strategy.

**Maestro installed:** `2.13.0`, via the official curl script
(`get.maestro.mobile.dev`) — **not** `brew install maestro`, which resolves
to an unrelated cask ("AI agent command center", `runmaestro.ai`); flagged
in the assessment and avoided.

**Smoke-tested before writing all five flows, per the approved plan:**
`launchApp: { clearState: true }` does **not** strand the dev client on
Expo's native launcher screen — it reconnects to Metro automatically (this
app's dev-client apparently discovers the already-known bundler URL some
other way than what `clearState` clears) — so no custom reconnection
strategy was needed, simplifying the original plan. Verified `clearState`
genuinely clears AsyncStorage, not a no-op: toggled the wishlist to 1 item,
relaunched with `clearState: true`, confirmed it read back as 0.

**Selector corrections made by inspecting the actual Maestro-visible UI
hierarchy, not assumed from source reading alone** (the approved plan's own
instruction): prices render with a trailing `.00` even for whole-pound
amounts (`£1,890.00`, not `£1,890`) — `formatPrice`'s
`trailingZeroDisplay: 'stripIfInteger'` (`src/lib/money.ts`) is evidently
not honoured by this engine/ICU build at runtime, a real, previously-
unnoticed discrepancy between source intent and on-device behaviour,
distinct from anything this phase's scope authorized changing. Also: a bare
string selector is a **full match**, not substring — `"Leather Loafer"`
alone did not match the card's collapsed `"LUCA FERRAND Leather Loafer,
£680.00"` label; `.*Leather Loafer.*` does. Flows use product-name-only
regexes (`.*Structured Shoulder Bag.*`) rather than hardcoded full price
strings wherever a tap/assert doesn't specifically need the price, per the
approved correction.

**Carousel assertion uses the existing `accessibilityValue` text (`"Image N
of total"`)** — no new testID was needed. This is real **state** evidence
(verified: `"Image 1 of 3"` → swipe → `"Image 2 of 3"`), and by construction
of `ImageCarousel`'s `onDeactivate` (`goTo`'s `translateX` and
`activeIndex` are set from the same `next` value computed by `snapIndex`,
already unit-tested in `snap.test.ts`) the visible track position cannot
drift from the announced index — but this suite does not independently
verify the rendered pixel content at that position, only the index/state
transition; that distinction is stated here rather than overclaimed.

**A real regression was found and fixed — Flow 5
(`05-wishlist-swipe-independence.yaml`) did exactly the job it was written
for.** Swiping a wishlist row navigated to product detail instead of
revealing the Remove action — reproduced consistently (screenshot
confirmed: the product-detail screen, not the Remove panel, after the
swipe), at multiple swipe durations, ruling out a synthetic-gesture
artifact. Root cause, found by reading the actual installed
`react-native-gesture-handler@3.3.0` source
(`ReanimatedSwipeable.tsx`): `Swipeable` wraps its `children` in its own
`GestureDetector`; `WishlistRow`'s nav control was a plain
`react-native` `Pressable`, which isn't gesture-handler-aware and won the
touch via the legacy responder system before the swipe's pan gesture could
activate. This is new as of `b1f81f0` (§7j), which added that Pressable
without a real device/gesture test existing yet to catch the conflict — the
exact native-verification gap Flow 5 and this phase were scoped to close.

**Fix** (`src/app/wishlist.tsx`): swapped that one `Pressable` for gesture-
handler's own `LegacyPressable` (aliased `GestureAwarePressable`), minimal
and scoped to the one control that conflicted — the Remove `IconButton` and
the swipe action's own button were untouched. `LegacyPressable` carries an
`@deprecated` JSDoc tag pointing at a `Pressable` the library's `src/v3`
references, but that replacement is **not** part of this installed
version's compiled public API (checked `lib/module/index.js` and
`lib/typescript/index.d.ts` directly — neither exports it), so
`LegacyPressable` is the only one that actually resolves at runtime today;
noted inline and in `README.md` rather than silently used. Verified by
re-running the exact failing Maestro sequence before and after: before,
screenshot showed product detail; after, the swipe reveals Remove, Remove
removes the product and shows the empty state, and a plain tap still
navigates correctly. `src/__tests__/app/wishlist.test.tsx`'s own
`react-native-gesture-handler` mock was extended with `LegacyPressable:
Pressable` (RN's own) so the existing Jest suite keeps passing — these
tests still can't simulate real gesture arbitration, which is exactly why
Flow 5 exists.

**Android cold-start timing, a second real (infrastructure-shaped, not
app-shaped) finding.** The dev-client's bridgeless JS bootstrap on this
x86_64 emulator — `isMetroRunning()` → `loadJSBundleFromMetro()` →
`BridgelessReactContext` creation → `"Running main"` — plus the catalogue's
own simulated API latency, together routinely exceeded `assertVisible`'s
default timeout on a fresh `launchApp`. Fixed by replacing the first
content-dependent assertion after each `launchApp` with
`extendedWaitUntil` (condition-based, `timeout: 30000`) across all five
flows — not a fixed delay, and harmless on iOS, which resolves near-
instantly either way.

### Platform execution results

**iOS Simulator (iPhone 16, iOS 18.2)** — primary platform, fully executed,
both individually and as a batch (`npm run test:e2e:ios`), order-independent:

| Flow | Result |
|---|---|
| 01-catalogue-filter | **PASS** |
| 02-product-detail-carousel | **PASS** |
| 03-wishlist-journey | **PASS** |
| 04-wishlist-persistence | **PASS** |
| 05-wishlist-swipe-independence | **PASS** (after the fix above; **FAIL**, confirmed and screenshotted, before it) |

**Android Emulator (`Pixel_6_Pro_API_VanillaIceCream`, Android 14/API 34)**
— secondary platform, genuinely unstable this session, independent of
anything in this diff:

| Flow | Result |
|---|---|
| 05-wishlist-swipe-independence | **PASS** (completed during an earlier, still-stable window) |
| 01-catalogue-filter | **BLOCKED** |
| 02-product-detail-carousel | **BLOCKED** |
| 03-wishlist-journey | **BLOCKED** |
| 04-wishlist-persistence | **BLOCKED** |

The Android `system_server` crashed outright mid-session
(`DeadSystemException` across multiple system apps in `logcat`, `cmd:
Can't find service: package`), requiring a full emulator restart (a stale
`multiinstance.lock` left by the crashed instance also had to be cleared
for the restart itself to proceed) — confirmed via `logcat`, not guessed.
After that restart, a real `adb shell pm install` initially raced a
`StorageManager` that wasn't registered yet (an `NullPointerException` from
`PackageInstallerService`), and even after package installation and a
successful app launch (confirmed in `logcat`: `ReactNativeJS: Running
"main"`), the ADB/gRPC channel between Maestro's driver and the device
remained unreliable enough that a bare `adb exec-out screencap` hung past
120s. This matches a previously-documented pattern in this repo (§7j: host
disk exhaustion causing `system_server` ANRs) in kind, though not in root
cause — available disk this session was confirmed at ~46 GiB free, not the
constraint this time. Per this phase's own pre-approved 20-minute
Android-instability timebox and explicit instruction not to undertake
another broad infrastructure troubleshooting exercise, investigation
stopped there rather than continuing to chase the emulator. This is an
environment limitation, not a code defect: the one flow that did complete
on Android (05) passed, and nothing observed on Android contradicts the
iOS results.

### Automated regression results

`npx tsc --noEmit` clean, `npx expo lint` clean, `npx jest` → **21 suites,
133/133 passing** (unchanged — the fix only swapped an import, no new
production logic), `npm run arch` → **0 violations**.

### Files changed this phase

`.maestro/flows/01-catalogue-filter.yaml` through
`05-wishlist-swipe-independence.yaml` (new); `src/app/wishlist.tsx` (the
`LegacyPressable` fix); `src/__tests__/app/wishlist.test.tsx` (mock update
for the above); `package.json` (`test:e2e:ios`/`test:e2e:android` scripts);
`README.md` (E2E section, decisions-and-trade-offs addendum, "what's next"
bullet removed now it's done); this file.

### Final repository checkpoint (as of §7k)

Branch `feat/luxury-refinement`, HEAD is this commit once pushed, working
tree clean, in sync with `origin`. PR #2 remains **open, draft** — not
merged, not marked ready for review, per this phase's own scope freeze. CI
unchanged (no native E2E job added, per this phase's own instruction — a
separate opt-in workflow was not requested this round either).

### Phase E.9 handover (for a fresh session — do not start Phase E.10/F here)

1. Android E2E flows 01–04 are authored and selector-verified (confirmed
   individually against the real UI hierarchy during development) but were
   not successfully *executed* end-to-end this session due to emulator
   instability — re-run `npm run test:e2e:android` on a fresh, stable boot
   before relying on this as Android regression coverage. This specifically
   means the wishlist navigation round trip (Flow 3) and the §8 native
   system-back checks (Maestro's `back` command against the Android
   predictive-back regression from §7h) were never actually attempted on
   Android this session — not run-and-failed, simply not reached.
2. Do not re-open the `LegacyPressable` vs. the library's `v3` `Pressable`
   question without first re-checking the installed package version's
   compiled exports — this was deliberately verified against the actual
   `node_modules` build, not assumed from the `@deprecated` tag alone.
3. Do not undertake another broad Android emulator infrastructure
   troubleshooting exercise without a specific new trigger — this session's
   instability was investigated to its documented root causes (`system_server`
   crash, stale AVD lock, ADB/gRPC channel degradation) within the
   pre-approved timebox, not abandoned without diagnosis.
4. Do not start Phase E.10 or Phase F, mark PR #2 ready for review, or merge
   it without the repo owner's explicit go-ahead.

## 7l. Phase E.10 — premium animated splash screen (2026-12-05, complete with
documented native-verification limitations)

Read-only assessment confirmed branch `feat/luxury-refinement`, working tree
clean, PR #2 open/draft/mergeable, CI green. **Checkpoint correction:** the
phase brief's expected HEAD (`65ca854`) was one commit stale — actual HEAD was
`de35ffb` (a docs-only commit noting §7k's Android gaps); accepted as the
baseline per owner approval, no re-opening of E.9.

**Dependency approved and installed:** `expo-splash-screen@~58.0.15` via
`npx expo install` — the only new dependency this phase.

### Design

Native Stage A (OS-level) + JS Stage B (Reanimated overlay), no new splash
route, no provider remounting, per the approved architecture:

- **Assets**: four transparent PNGs generated locally with Python/Pillow (a
  pre-existing system tool, not a project dependency) rendering "MAISON" in
  Georgia (matching `headingFont`) with manual letter-tracking — `ink`
  (`#141210`) on light, `ivory` (`#F7F3EC`) on dark. iOS gets the full
  wordmark (`splash-wordmark-{light,dark}.png`). **Android gets a compact "M"
  monogram instead** (`splash-monogram-{light,dark}.png`, glyph ~42% of a
  square canvas) — confirmed by reading the installed `expo-splash-screen`
  plugin source (`withAndroidSplashStyles.js`) that Android routes the image
  through `windowSplashScreenAnimatedIcon` on a theme parented to the real
  `Theme.SplashScreen` (AndroidX's Android 12+ SplashScreen API), which
  enforces its own icon-safe-zone sizing — a full-width wordmark would be
  clipped/shrunk there, unlike iOS's unconstrained storyboard image.
- **`app.json`**: `expo-splash-screen` plugin config with top-level
  `backgroundColor`/`image`/`dark` (iOS) and a nested `android` override
  (its own `image`/`imageWidth`/`dark`) — confirmed from the plugin's own
  `getAndroidSplashConfig`/`getIosSplashConfig` source that platform objects
  merge over the root rather than replacing it.
- **`src/components/StartupBrand.tsx`** (new): a brand overlay mounted once
  inside `RootLayout`, alongside `<Stack/>`, not gating it. Design points,
  each tied to an explicit approval note:
  - `SplashScreen.preventAutoHideAsync()` is called at **module scope** in
    `_layout.tsx` (the API's own requirement), not in an effect.
  - Readiness signal is the overlay's **own first `onLayout`**, not a bare
    mount effect — a real post-layout paint signal. `hideAsync()` is called
    there unconditionally, never gated on query/wishlist/network state.
  - **Once-per-process guard is a module-level `let`**, not a `useRef` —
    deliberately, per the approval's own correction: a ref resets on any
    remount of the component (or of the root layout around it), while a
    module-scope flag only resets on a true cold start. A `resetStartupBrandForTests`
    export is the test-only seam (module-reset tricks via `jest.resetModules`
    were tried first and rejected — they fracture React/Tamagui/Reanimated's
    internal singletons, surfacing as `null.useRef`).
  - Reduced motion uses Reanimated's own `useReducedMotion()`; when true,
    `hideAsync()` still fires on readiness but the decorative reveal/fade is
    skipped entirely and the app shows immediately.
  - The overlay is `pointerEvents="none"` and excluded from the accessibility
    tree (`accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"`)
    for its **entire** lifetime, not just after the fade — it has nothing
    accessible to offer and must never intercept touches or focus.
  - Animation: wordmark is present and theme-matched from the very first
    frame (no fade-in-then-fade-out double flash); after readiness, a gold
    `accent` hairline divider + "THE CURATED EDIT" subtitle reveal
    (`withTiming`, 260ms), then the whole overlay fades out (260ms) and
    unmounts (`phase: 'done'`) — ~520ms total, inside the approved
    400–650ms window, no artificial minimum delay.
  - `hideAsync().catch(() => {})` — the code and its comment are explicit
    that catching a rejection only silences an unhandled-promise warning; it
    is **not** proof the native splash actually hid.
  - `runOnJS` is deprecated in this installed Reanimated version (confirmed
    via `node_modules` type defs, not memory) — used `scheduleOnRN` from
    `react-native-worklets` instead, matching `ImageCarousel`'s existing
    pattern.
- **eslint-plugin-react-hooks v7 friction**: its new immutability/compiler-
  aligned rule flags any mutation of a Reanimated `SharedValue` that also
  appears in an effect or hook dependency array. Resolved by (a) dropping a
  cleanup effect that cancelled in-flight animations — unnecessary anyway,
  since `finish()`'s own `isMounted` ref already no-ops a late completion
  callback safely — and (b) excluding shared values from `useCallback`'s
  deps (their identity is stable for the component's lifetime, same as a
  ref), with an inline comment explaining why for the next reader.

### Native rebuilds

Both platforms required a full native rebuild (`expo prebuild --clean` +
`expo run:ios` / `expo run:android`) — `expo-splash-screen` is a new native
module, and `app.json` plugin config only takes effect through CNG
regeneration, confirmed via the brief's own AGENTS.md rule.

### iOS verification (dev-client debug build, iPhone 16 Simulator, iOS 18.2)

Confirmed by static inspection: `Images.xcassets` now has a real
`SplashScreenLogo.imageset` (light + dark variants, previously **absent** —
the pre-existing native splash referenced an image that didn't resolve to
any asset at all) and a `SplashScreenBackground.colorset` matching
ivory/ink exactly.

**Observed, not inferred:** repeated rapid-fire cold-launch screenshot
captures (`simctl terminate`/`launch` + `simctl io screenshot` at ~100–150ms
intervals), including after a full `simctl uninstall`+reinstall (to rule out
the package's own documented "iOS caching" known issue), consistently showed
the correct themed **background color** appearing instantly in both light
and dark, but the native wordmark **image** itself was not visible in any
captured frame before the JS `StartupBrand` overlay (which independently
renders the identical wordmark) took over, correctly themed, within a few
hundred ms. This was investigated to the point of ruling out the most likely
causes (stale SpringBoard launch-screen snapshot cache, stale install) within
a bounded timebox, then stopped per the approved instruction not to
undertake disproportionate native troubleshooting. **This is reported as an
observed dev-client limitation**, consistent with the package's own
documentation that development builds may not fully replicate splash-screen
behaviour — re-verification on a release/TestFlight build is recommended
before treating this as final production behaviour. No white flash was
observed at any point; the catalogue (photography, pricing, wishlist count)
rendered correctly after the transition with no navigation side effects.

**iOS Maestro**: all 5 existing flows pass, unchanged —
`01-catalogue-filter`, `02-product-detail-carousel`, `03-wishlist-journey`,
`04-wishlist-persistence`, `05-wishlist-swipe-independence`.

### Android verification (debug build, Pixel_6_Pro_API_VanillaIceCream, API 34)

Confirmed by static inspection: `expo prebuild` regenerated
`Theme.App.SplashScreen` parented to the real `Theme.SplashScreen` (AndroidX
SplashScreen compat theme) with `windowSplashScreenAnimatedIcon`, plus a new
`values-night/colors.xml` dark override — neither existed before this phase.

**Observed, not inferred:** the emulator booted cleanly this session (no
repeat of §7k's `system_server` crash). `expo run:android`'s own build
succeeded (`BUILD SUCCESSFUL in 5m 49s`), but its post-build ADB-wait step
failed (`CommandError: Expo stopped waiting for the ADB device property/boot
query operation to finish`) — a CLI-level flake, not a build or emulator
failure; worked around with a manual `adb install` + `adb shell am start`.
**The native monogram splash rendered correctly on the very first captured
frame** — the actual verification goal for this platform — on the correct
ivory background. Several subsequent capture attempts then reproduced the
exact ADB/gRPC channel degradation already documented in §7j/§7k
(`adb exec-out screencap` hanging past its timeout); a later screenshot
~4 minutes after launch showed the app still on a plain black screen with no
further progress, while `adb shell pidof` confirmed the process was still
alive (not crashed) — consistent with a stuck Metro/JS-bridge connection,
the same class of pre-existing Android infrastructure instability already
documented as independent of application code, not a new regression from
this diff. Per the pre-approved timebox and the explicit instruction not to
re-open broad Android infrastructure troubleshooting, investigation stopped
there; the Android Maestro suite was not attempted this round since the
bridge was already stuck for reasons unrelated to the app.

### Automated regression results

`npx tsc --noEmit` clean, `npx expo lint` clean, `npx jest` → **22 suites,
138/138 passing** (5 new tests in `StartupBrand.test.tsx`: readiness/hideAsync,
no-replay-on-remount, reduced-motion skip, accessibility exclusion, rejected-
hideAsync safety), `npm run arch` → **0 violations**.

### Files changed this phase

`app.json` (splash plugin config); `package.json`/`package-lock.json`
(`expo-splash-screen`); `src/app/_layout.tsx` (`preventAutoHideAsync` +
mounting `StartupBrand`); `src/components/StartupBrand.tsx` (new) and its
test; four new PNG assets under `assets/`; this file. `ios/` and `android/`
are regenerated/gitignored, not committed.

### Phase E.10 handover (for a fresh session)

1. The iOS native wordmark-image rendering gap is a real, reproducible
   observation from this session, investigated and bounded — not something
   to re-chase without a new trigger (e.g. a release-build test showing the
   same gap, which would upgrade it from "dev-client limitation" to a real
   defect).
2. Android's native splash image itself is confirmed working correctly; the
   black-screen/Metro-bridge stall seen afterward is the same pre-existing
   infrastructure instability class as §7h/§7j/§7k, not scoped to this
   phase's diff — re-attempt Android Maestro on a fresh, stable boot before
   relying on it as coverage, same standing note as §7k left.
3. Do not start Phase F, mark PR #2 ready for review, or merge it without
   the repo owner's explicit go-ahead.

## 7m. Phase E.10 follow-up — motion design refinement (2026-12-05, JS-only,
complete)

Owner review judged the original ~520ms transition too rushed and, after
reviewing Apple HIG, Android splash-screen guidance, and Material Motion,
selected a more deliberate 1500ms choreography as an intentional brand
decision, not a technical requirement.

**`src/components/StartupBrand.tsx`**: replaced the two named constants with
three — `DECORATION_MS = 550`, `BRAND_HOLD_MS = 500`, `EXIT_MS = 450` — and
inserted the hold as an added delay before the overlay's own fade-out
(`withDelay(DECORATION_MS + BRAND_HOLD_MS, withTiming(...))`), still pure
Reanimated sequencing, no JS timers. Everything else (readiness signal,
once-per-process guard, reduced-motion bypass, accessibility exclusion,
navigation/providers) is unchanged from §7l.

**Verified, not assumed:** reran the full Jest suite with the new durations
before touching anything else — all 5 `StartupBrand` tests and the full
138-test suite still pass in ~8s, confirming Reanimated's non-native/web
test driver here doesn't block on real wall-clock time (so the 3x duration
increase carries no flakiness risk for these `waitFor`-based assertions).
Then rebooted the iOS Simulator (previously shut down at the end of §7l) and
captured a fresh cold-launch screenshot burst — no native rebuild needed, a
JS-only change — which caught the completed composition mid-hold: wordmark,
gold divider, and "THE CURATED EDIT" subtitle all visible together, matching
the intended choreography.

### Automated regression results

`npx tsc --noEmit` clean, `npx expo lint` clean, `npx jest` → **22 suites,
138/138 passing** (unchanged counts — only the two duration constants and
the delay expression changed, no new test surface), `npm run arch` → **0
violations**.

### Files changed this round

`src/components/StartupBrand.tsx` (timing constants + hold delay); this
file. No `app.json`/dependency/native changes — confirmed no native rebuild
was required or performed.

### Scope notes

Android was not reopened this round, per the owner's explicit instruction —
§7l's documented Metro-bridge stall stands as-is. PR #2 remains open, draft,
not merged.

## 7n. Phase E.10 — final motion refinement and test quality correction
(2026-12-05, JS-only, complete)

### 1. Final approved timing

After reviewing the §7m 2000ms choreography on-device, the owner set the
final values: `DECORATION_MS = 700`, `BRAND_HOLD_MS = 800`, `EXIT_MS = 500`
(total unchanged at 2000ms, redistributed). Same mechanism as §7m — pure
Reanimated `withDelay`/`withTiming` sequencing, no JS timers, no native
change. The 800ms hold remains documented in-code as an intentional brand
decision, not a loading wait.

### 2. Test quality correction — a real defect, found and fixed

Independent review correctly identified that four `StartupBrand.test.tsx`
dismissal assertions queried `queryByTestId`/`queryByText` **without**
`includeHiddenElements: true`. Since the overlay is deliberately
accessibility-hidden *while still mounted*, those queries returned `null`
regardless of whether the component had actually unmounted — they proved
nothing. Added `includeHiddenElements: true` to all four.

**This surfaced three real, separate problems, each run down to a verified
root cause before any further change was made** (per the instruction to
report before touching production code):

1. **`waitFor`'s default 1000ms timeout vs. a 2000ms real animation.**
   A diagnostic test with `waitFor(..., { timeout: 10000 })` confirmed
   `StartupBrand` unmounts correctly, in **2042ms** — matching the
   700+800+500 total almost exactly. **No production defect** — `finish()`
   and the module-level guard both behave correctly; the test's own wait
   budget was simply shorter than the real sequence it now had to
   genuinely observe.
2. **A real timer leaking across test boundaries.** One test fired
   `handleReady` (starting a real ~2s animation) and ended immediately
   without waiting for or unmounting it, so its completion callback fired
   during a *later, unrelated* test — causing `act()`/"overlapping act()
   calls" warnings and spurious failures elsewhere in the file. Fixed, per
   the explicit instruction to avoid brittle real-time assertions, by
   mocking `withTiming`/`withDelay` in this test file to resolve
   synchronously (the callback fires immediately; `withDelay` is a no-op) —
   these tests verify `StartupBrand`'s *logic*, not real animation timing,
   so nothing is lost and the whole suite now runs in ~4s instead of
   needing multiple real multi-second waits.
3. **A genuine test-authoring bug, found after fix #2 didn't fully resolve
   the symptom.** The "second mount" test called `first.unmount()`
   **without `await`** — `@testing-library/react-native`'s `unmount()` is
   `async` and wraps its own `act()` call; not awaiting it left that `act()`
   scope open, corrupting React's (module-global, not per-test) act()
   tracking for every test that ran afterward in the file. This was
   confirmed by isolating: running the suspect test alone passed, running
   every *other* test without it passed, running the full file failed —
   conclusively implicating that one test. Fixed with `await first.unmount()`.

None of this was a `StartupBrand.tsx` production defect — confirmed
explicitly before any production code (beyond the approved timing values)
was touched.

The "second mount" test also now properly unmounts the first instance
before rendering the second, per the review's request — previously it left
two independent trees mounted side by side rather than genuinely simulating
a remount.

### 3. Verification

- **iOS** (existing dev-client, iPhone 16 Simulator, iOS 18.2, light and
  dark): cold-launch screenshot bursts confirmed a clean wordmark-only
  frame early, and the fully-rendered catalogue (photography, pricing,
  wishlist count, correct theme) at the end, with no visible glitch or
  flash, in both appearances. The exact mid-hold frame (wordmark + divider
  + subtitle together) was **not** re-captured at this round's specific
  700/800/500 values — the capture cadence landed before and after that
  window, not inside it, this time. This is not claimed as directly
  re-observed; it rests on (a) the identical JSX/animated-style code path
  having been directly screenshot-confirmed showing the complete
  composition mid-hold at the §7m 550/500/450 timing, and (b) this round's
  confirmed clean start→end transition in both themes. A follow-up capture
  at a finer interval would be needed to re-confirm the exact mid-hold
  frame at these specific new values if that distinction matters.
- `npx tsc --noEmit` clean, `npx expo lint` clean, `npx jest` → **22 suites,
  138/138 passing**, `npm run arch` → **0 violations**.
- iOS Maestro: **5/5 pass** (`01-catalogue-filter`, `02-product-detail-carousel`,
  `03-wishlist-journey`, `04-wishlist-persistence`,
  `05-wishlist-swipe-independence`), unchanged.
- Android was not reopened this round, per explicit instruction.

### 4. Documented limitations (carried forward, stated precisely)

- iOS native wordmark-image visibility (the pre-JS native layer) remains
  **unconfirmed** — the §7l finding stands; not re-investigated this round.
- Android's full startup transition (past the native splash) remains
  **unverified** — the §7l Metro-bridge stall stands; not re-attempted.
- Native reduced-motion behavior and deep-link startup were **not
  explicitly re-verified on-device this session** — reduced motion is
  covered by an automated test (`StartupBrand.test.tsx`) but not by a
  native accessibility-setting-enabled device run; deep-link startup was
  not exercised this round (no route/provider changes were made that would
  affect it, but that is an inference, not an observation).
- Interrupted-animation and pre-completion-remount edge cases (e.g.
  backgrounding the app mid-decoration, or a remount while the exit fade is
  still in flight) remain **unverified** on a real device — covered only to
  the extent the mocked-timing unit tests exercise the equivalent logical
  paths.

### Files changed this round

`src/components/StartupBrand.tsx` (three timing constants only — no logic
change); `src/components/StartupBrand.test.tsx` (the three fixes above);
this file. No `app.json`, dependency, or native changes.

### Scope notes

PR #2 remains open, draft, not merged. No new dependencies, features, or
screen redesigns introduced. Session closure / Feature Freeze follows this
entry.
