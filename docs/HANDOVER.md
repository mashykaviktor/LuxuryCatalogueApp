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

This is a personal portfolio code sample (not a take-home assignment) built
to demonstrate senior/lead React Native engineering for **MILE**, a
members-only luxury commerce app, and similar roles. The audience is an
experienced RN engineering team spending 10–20 minutes evaluating the repo.
Three competencies need to show clearly: senior RN engineering, design-system
ownership (Tamagui, hand-authored tokens/variants), and luxury mobile
product/visual quality. See `docs/BRIEF.md` §1 for the original framing.

**Current submission deadline: Monday 2026-12-07.** (The brief's original
target of Friday 2026-12-04 was for Stage A/MUST+SHOULD scope, which shipped
and merged on that date — see §4. The deadline above is the one that applies
to the Stage B–F "luxury refinement" work this handover is about.)

As of this handover: **Stage A is merged** (PR #1, into `main`). **Stage B
(mobile correctness) and Stage C (Tamagui design-system ownership) are
complete**, **Stage D's D1/D6–D9 (execution polish) are complete** (§7a),
**with a post-review corrective pass also complete and approved** (§7b),
and **D2/D3 (photography integration) are now also complete** (§7d) — all
on branch `feat/luxury-refinement`, pushed, with **PR #2 open as a draft**
against `main`. **A separate, approved final visual refinement pass is
planned for the next session** (not yet started — see §7c/§7d). See
§5–§7d for everything needed to resume.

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
  fresh at the start of this update).
- **HEAD:** `3e60605` — this handover-checkpoint commit, immediately after
  `3ece809` ("feat: integrate curated luxury product photography" — D2/D3,
  see §7d).
- **Pushed.** `origin/feat/luxury-refinement` exists. **PR #2 is open as a
  draft**: https://github.com/mashykaviktor/LuxuryCatalogueApp/pull/2 —
  "Refine luxury UX, design system and application reliability", targeting
  `main`. Still in draft; do not mark ready for review or merge without
  explicit approval.
- **PR #1** (`feat/catalogue-app` → `main`): merged 2026-12-04T20:12:43Z.
- **Remote CI on PR #2's current HEAD (`ac824d0`): green** (`gh pr checks 2`
  → `test: pass`), confirmed fresh via `gh pr view 2 --json
  headRefOid,statusCheckRollup` (`headRefOid` matched the pushed commit,
  `conclusion: SUCCESS`), not assumed.
- **Local quality gates, re-run fresh at the end of this session:**
  `npx tsc --noEmit` clean, `npx expo lint` clean, `npx jest` → **17 suites,
  102/102 passing** (91 from before this session + 11 new from the
  photography integration (§7d): 6 asset-registry tests
  (`src/assets/productImages.test.ts`), 2 cache-buster-discard tests
  (`src/api/persister.test.ts`), 1 each in `ProductCard.test.tsx`,
  `product/[id].test.tsx` and `wishlist.test.tsx` asserting a local, not
  remote, image source — none removed, the 2 `ImageCarousel` tests kept
  their count but swapped Picsum fixture strings for plain numbers). Re-run
  these yourself before trusting them further into a new session.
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
- **Submission deadline: Monday 2026-12-07** (unchanged from §1 — two days
  out as of this update).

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

## 10. Prioritised next steps

1. **Done across this session and the ones before it:** D1/D6–D9
   implemented (§7a); an independent review of those commits found four
   real issues, all fixed with regression tests (§7b); that corrective pass
   and the seven review screenshots were themselves reviewed and approved
   (§7c); **D2/D3 photography integration is complete** (§7d), native-
   verified, pushed; PR #2 open as a draft, CI green throughout.
2. **Next, when its prompt arrives:** a separate, already-approved final
   visual refinement pass (§7c) — a fresh session should expect this as the
   next piece of work, not re-derive scope from this handover.
3. Phase E, when explicitly started: work through §7a's manual-verification
   checklist by hand (the repo owner has said they'll do this personally —
   `Button` danger tone, both gestures, the populated wishlist row, the
   generic product-detail error view, now with real photography per §7d),
   plus any new logic from the final visual refinement pass needs tests for.
4. Phase F: recapture screenshots and record the demo video once the Phase
   E manual checklist is actually done, not before — D2/D3 landing (§7d)
   doesn't on its own make the existing `docs/screenshots/` stale captures
   (still Picsum-era) a priority to replace ahead of that. The screenshots
   from §7b/§7c/§7d are for independent review, not final portfolio
   screenshots — they're all git-excluded, not committed.
5. Do not mark PR #2 ready for review, merge it, or start Phase E without
   the repo owner's explicit go-ahead at that specific checkpoint.
6. **Submission deadline: Monday 2026-12-07** — re-derive the actual days
   remaining from the current date rather than trusting a number copied
   from an earlier draft of this handover.
