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
  manifest and per-image generation prompts for replacing placeholder
  photography. Still being generated externally by the project owner —
  **`assets/products/` does not exist in the repo yet** (confirmed by
  listing `assets/` as of this handover). Do not wire up photography
  (Phase D2/D3 below) until it does.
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
complete**, on branch `feat/luxury-refinement`, not yet pushed, no PR open.
**Stage D (visual refinement) has not started** — this handover exists
specifically so a fresh session can pick it up. See §5–§7 for everything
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

## 4. Git / PR status (as of this handover — 2026-12-04, re-verified fresh)

- **Branch:** `feat/luxury-refinement`, created from `main` after PR #1
  merged. Clean working tree (`git status` → "nothing to commit").
- **HEAD:** `4cb12d8` — "fix: revert category chips to a plain row, not a
  horizontal ScrollView".
- **Not pushed.** `origin` has no `feat/luxury-refinement` branch yet —
  confirmed via `git branch -r` (only `origin/feat/catalogue-app` and
  `origin/main` exist remotely). **No PR #2 exists.** Push and open the PR
  when Stage D–F work is further along or when explicitly asked to —
  nothing in this handover authorizes pushing on its own.
- **PR #1** (`feat/catalogue-app` → `main`): merged 2026-12-04T20:12:43Z
  (created 2026-12-02T14:10:06Z). CI green on the merge commit.
- **Local quality gates, re-run fresh at the end of this session** (not
  carried over from memory): `npx tsc --noEmit` clean, `npx expo lint`
  clean, `npx jest` → **15 suites, 82/82 passing**. Re-run these yourself
  before trusting them further into a new session — they're a snapshot, not
  a guarantee against environment drift.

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

## 7. Approved Stage D–F plan (not yet started — resume here)

This is the agreed scope for the rest of this branch, carried over verbatim
from the prior handover with D1–D9's identifiers, scope, and acceptance
criteria preserved. **Do not re-litigate this plan without new evidence** —
it was already agreed; Stage B/C above is what "agreed scope, now done"
looks like. **Do not start implementation until the repo owner explicitly
says to.**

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
  later, different action. `feat/luxury-refinement` is currently local-only;
  pushing it and opening PR #2 both need separate explicit go-aheads.

## 10. Prioritised next steps

1. Get explicit confirmation to begin Phase D implementation (this handover
   was written specifically to *not* start it yet).
2. Before or alongside D1/D6–D9: finish the outstanding native visual
   verification from §6/§7 if a touch-injection tool becomes available
   (`Button` tones, product detail, wishlist) — this is higher-value than
   new polish work on screens nobody has actually seen render correctly on
   a device yet.
3. Implement D1 and D6–D9 (execution polish on existing screens), committing
   in small steps per the repo's standing workflow.
4. Check in on D2/D3's blocker (`assets/products/` existence) before
   finishing Phase D — don't let it silently stay blocked past the point
   where it should have been escalated.
5. Phase E: add tests for whatever new logic Phase D introduces.
6. Phase F: recapture screenshots and record the demo video once D2/D3 and
   D6–D9 are actually done, not before.
7. Push `feat/luxury-refinement` and open PR #2 only when explicitly asked.
