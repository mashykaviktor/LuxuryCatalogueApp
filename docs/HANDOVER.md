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
  photography. Being generated externally by the project owner.
- [`CLAUDE.md`](../CLAUDE.md) / [`AGENTS.md`](../AGENTS.md) — standing
  engineering rules for this repo. Reviewed as part of this handover: no
  MMKV-specific content was ever present in either file, so nothing needed
  removing there.

## 1. Project objective and context

This is a personal portfolio code sample (not a take-home assignment) built
to demonstrate senior/lead React Native engineering for **MILE**, a
members-only luxury commerce app, and similar roles. The audience is an
experienced RN engineering team spending 10–20 minutes evaluating the repo.
Three competencies need to show clearly: senior RN engineering, design-system
ownership (Tamagui, hand-authored tokens/variants), and luxury mobile
product/visual quality. See `docs/BRIEF.md` §1 for the original framing.

Target original deadline: send to the recruiter by **Friday 2026-12-04**.
As of this handover, Stage A (correctness/reliability hardening on the
existing PR) is complete and PR #1 is open awaiting merge approval; Stage B
(design-system + visual refinement) has not started.

## 2. Current implementation and architecture

Unchanged from `README.md`'s "Architecture" section — read that for the
folder structure and data flow. Three screens (catalogue, product detail,
wishlist), Expo Router, TanStack Query for server state, Zustand for client
state (wishlist, ids only), Zod validation at the API boundary, Tamagui v3
hand-authored tokens/themes, Reanimated 4 + Gesture Handler 3 for the
product carousel and wishlist swipe-to-remove.

## 3. Stack and versions (installed, verified against `package.json`)

| Package | Version |
|---|---|
| Node | ≥22.13.0 (engines field; this session ran on 22.13.0) |
| expo | ~58.1.0 (patch 58.1.1 available, not yet taken — see §6) |
| expo-router | ~58.0.33 (patch 58.0.34 available, not yet taken) |
| react / react-native | 19.3.1 / 0.88.1 |
| @tamagui/core, @tamagui/cli | ^3.3.3 |
| @tanstack/react-query, react-query-persist-client, query-async-storage-persister | ^5.108.4 |
| react-native-gesture-handler | ~3.3.0 |
| react-native-reanimated | 4.7.1 |
| react-native-worklets | 0.13.0 |
| zustand | ^5.1.0 |
| zod | ^4.6.7 |
| @react-native-async-storage/async-storage | 2.2.0 |

**No longer dependencies** (removed in Stage A, see §5): `react-native-mmkv`,
`react-native-nitro-modules`. Do not reintroduce without a fresh approval —
see §5 for why they were removed.

`@tanstack/query-sync-storage-persister` is still listed in `package.json`
but unused (dead weight pre-dating this handover, not introduced by Stage
A) — flagged here, not yet cleaned up; low priority.

Per `AGENTS.md`: before writing any code touching an Expo/RN/native API,
check the installed version's actual types/docs — the versions here are
newer than most training data and several APIs (Tamagui token syntax,
Gesture Handler's hook API, Reanimated's `scheduleOnRN`, Zod's `z.url()`)
differ from older patterns. `docs/BRIEF.md` §8 has specific gotchas already
discovered; re-verify rather than trusting memory for anything not listed
there.

## 4. Git / PR status (as of this handover)

- Branch: `feat/catalogue-app`, clean working tree, up to date with
  `origin/feat/catalogue-app`.
- Latest commit: `50d3fe6` — "refactor: replace MMKV query persistence with
  AsyncStorage".
- PR #1 (`feat/catalogue-app` → `main`): **OPEN, MERGEABLE**, description
  up to date with Stage A work. **Not merged** — awaiting the repo owner's
  explicit approval. Do not merge without it.
- CI: green on the latest commit (`gh pr checks 1` → `test: pass`).
- Local quality gates as of the latest commit: `npx tsc --noEmit` clean,
  `npx expo lint` clean, `npx jest` → 12 suites, 50/50 passing.

## 5. Stage A — what was done and verified

Full detail is in the PR #1 description and commit messages
(`366aee8`, `c9815bd`, `50d3fe6`); summarized here:

1. **Bounded TanStack Query retry** (`src/api/queries.tsx`) — `retry` was
   unbounded for non-404 errors (`!(error instanceof NotFoundError)` with
   no failure-count check), so a persistent transient failure retried
   forever with growing backoff instead of ever reaching a visible error
   state. Now capped at 2 retries. Regression test added
   (`src/api/queries.test.tsx`).
2. **MMKV → AsyncStorage query-cache persistence** (`src/api/persister.ts`)
   — this is the one substantive architectural change from the original
   brief. **Rationale**: MMKV (via `react-native-nitro-modules`) produced a
   recurring `NitroModules` "Turbo/Native-Module could not be found"
   runtime error on the development client. This was investigated at
   length — native build flags, linker flags (`-ObjC`, explicit
   `-lNitroModules`), the full compiled Objective-C symbol table (all
   confirmed present and correct), and a controlled single-Metro-client
   reproduction (cold launch, explicit reload, background/foreground
   transition, ~90s idle) that showed **zero** recurrence — but the error
   *did* recur once more under conditions that couldn't be conclusively
   pinned down within a reasonable timebox. Given this is a portfolio app
   where a reviewer hitting *any* native crash is costlier than losing a
   synchronous cache backend, the decision was made to remove
   `react-native-mmkv` and `react-native-nitro-modules` entirely rather
   than keep chasing an intermittent, not-fully-explained native issue.
   `createAsyncStoragePersister` (already a dependency) takes
   `AsyncStorage` directly — no adapter needed, unlike MMKV's synchronous
   API before. Query-cache and wishlist keep separate AsyncStorage keys
   (`'query-cache'` / `'wishlist'`). The native `ios/` project was
   regenerated via `expo prebuild --clean` + `expo run:ios` to drop the
   compiled native pods.
3. **Launch-workflow clarity** — `package.json`'s `ios`/`android` scripts
   now pass `--dev-client` explicitly so they can't silently default to
   Expo Go. README's "Run it" section rewritten to match current reality
   (see README directly — don't duplicate here, it changes independently).
4. **`docs/PRODUCT_PHOTOGRAPHY.md`** added (see cross-reference above).

### Verification performed (and its limits)

Real device/simulator verification was done via `xcrun simctl` + live
device-log capture + on-disk filesystem inspection (not just "tests pass"):
cold launch, terminate+relaunch, a from-scratch simulator with no prior
app data, and corrupt-persisted-data recovery (confirmed via
`persistQueryClientRestore`'s installed source and a dedicated test in
`src/api/persister.test.ts`) all came back clean. Real dehydrated
query-cache data was confirmed present in AsyncStorage's actual on-disk
store after a run.

**What was NOT verified, and remains open:**
- **Expo Go end-to-end**: attempted (`npx expo start --ios --go`), but the
  Expo Go simulator build didn't finish downloading within the available
  session time. Not claimed as working or broken — genuinely unverified.
  If a fresh session has time, this is worth finishing: nothing in the
  current dependency set should block it now that MMKV/Nitro Modules are
  gone, but that's an expectation, not a confirmed fact.
- **Interactive wishlist persistence round trip** (add a product to the
  wishlist → force-quit the app → relaunch → confirm it's still there) —
  no UI-tap automation is available in a CLI-driven session (only process
  control, log capture, and filesystem/screenshot inspection). The repo
  owner said they would verify this manually. **As of this handover, no
  confirmation has been received either way** — do not assume it's done;
  ask, or verify it yourself with a real tap if you have device access.
- Patch-version drift noted by `npx expo install --check` /
  `npx expo-doctor` (`expo` 58.1.0→~58.1.1, `expo-router` 58.0.33→~58.0.34,
  `react` 19.3.1→19.3.0) is pre-existing, unrelated to Stage A, and was
  deliberately left untouched to avoid scope creep — flagged, not fixed.

## 6. Known limitations / unresolved issues going into Stage B

Confirmed by direct code inspection during the initial audit (not
speculative):

- **B1 — Product detail screen is not scrollable.**
  `src/app/product/[id].tsx` renders carousel + text + sticky CTA in a
  single non-scrolling `View`. On a small device or with large Dynamic
  Type, the description can be clipped with no way to reach it. Needs a
  `ScrollView` for content + a separate sticky bottom action container.
- **Wishlist screen has no back-navigation affordance (mandatory fix).**
  `src/app/wishlist.tsx` renders only a plain heading ("Wishlist") — no
  back chevron/button, unlike `product/[id].tsx` which has an explicit `‹`
  `Pressable`. The only way back to the catalogue today is an *implicit*
  edge-swipe gesture from Expo Router's Stack (global
  `screenOptions={{ headerShown: false }}` in `_layout.tsx` means there's
  no header-provided back button anywhere). This is inconsistent with the
  rest of the app and not discoverable — add an explicit, accessible back
  control to the wishlist screen, matching the product detail screen's
  pattern.
- **C2 — No typed Tamagui `styled()` variants.** `src/ui/Button.tsx`,
  `Badge.tsx`, `Chip.tsx`, `LinkText.tsx` are plain functional components
  with inline ternaries, not `styled()` + a `variants` block. This is the
  single highest-leverage gap for the "design-system ownership" competency
  the brief calls for.
- **C3 — Contrast: real issue, and the existing self-disclosed numbers are
  wrong.** `src/theme/tamagui.config.ts` and the old README both cited
  contrast ratios (gold-on-ivory ~1.7:1, ink-on-gold ~8:1, white-on-gold
  ~1.8:1) that don't match reality. Actual computed WCAG ratios (verified
  with a manual sRGB-luminance calculation, not estimated):

  | Pair | Previously claimed | Actual |
  |---|---|---|
  | gold text on ivory (light) | ~1.7:1 | **3.15:1** |
  | ink on gold (`accentContrast`) | ~8:1 | **5.36:1** |
  | white on gold (rejected) | ~1.8:1 | **3.48:1** |

  All three conclusions ("don't use gold for small text," "ink-on-gold is
  fine," "white-on-gold isn't") still hold, but 3.15:1 fails WCAG AA for
  normal text (needs 4.5:1) while technically clearing the 3:1 bar for
  large text/UI indicators — a more nuanced picture than "1.7:1" implied.
  Needs an `accentText` (or similarly-named) semantic token: a darker gold
  for small/essential text, keeping the brighter gold for large/decorative
  use (dots, badges' background fills, selected-state chips).
- **B3 — Category chip row has no `ScrollView`.** `src/app/index.tsx`
  renders chips in a plain `flexDirection="row"` View. Only 4 chips today
  (All/Bags/Shoes/Watches) likely fit at normal sizes, but large Dynamic
  Type on a narrow device could wrap/clip. Low-confidence, low-effort —
  wrap defensively rather than verify by hand across every font scale.
- **D2 — Product photography.** `src/api/fixtures.ts` still uses
  `picsum.photos` — generic, unrelated stock images. This is the single
  biggest "looks like a luxury product" gap. Manifest is ready
  (`docs/PRODUCT_PHOTOGRAPHY.md`); images are being generated externally by
  the repo owner. **Do not substitute other random remote photography as a
  stand-in** — wait for the real assets or confirm a different sourcing
  plan with the owner first.
- Screenshots in `docs/screenshots/` still reflect the picsum placeholders
  and the pre-Stage-A README state — need recapturing once Stage B visual
  work and photography land.

**Already resolved — do not re-investigate:**
- Wishlist orphaned-ID handling, empty-state-vs-loading distinction, and
  silent API-error swallowing — all fixed and tested (`c6120a1`, `1f0ea16`,
  pre-dating this handover).
- `useProduct`'s `placeholderData` crash on a second product's cached
  detail query — fixed (`1f0ea16`).
- Swipe-to-remove overshoot animation bug — fixed (`1f0ea16`).
- Nested-Pressable accessibility on `ProductCard` (B4 in the original
  audit) — already correct: `event.stopPropagation()` on the wishlist
  heart, distinct accessible labels/roles on both the card and the heart.
  No further action needed here.

## 7. Approved Stage B–F plan (not yet started)

This is the agreed scope for the next branch. **Do not implement any of
this until the repo owner explicitly says to start Stage B** — PR #1 must
merge first.

### Git workflow
```bash
git checkout main
git pull origin main
git checkout -b feat/luxury-refinement
```
Small, Conventional Commits; suggested structure (adjust to actual diffs,
don't manufacture commits to match this list):
```
fix: resolve catalogue and wishlist edge cases
fix: add wishlist back-navigation affordance
fix: improve product detail layout and navigation
refactor: introduce typed Tamagui component variants
fix: improve semantic colour tokens and accessibility contrast
feat: introduce curated luxury product photography
feat: refine editorial catalogue design
feat: polish product detail and wishlist experience
test: add regression coverage for critical scenarios
docs: update portfolio documentation and screenshots
```
Target PR #2 title: **"Refine luxury UX, design system and application
reliability"**. Clearly separate implemented changes from future
recommendations in its description; CI must be green before requesting
merge.

### Phase B — Mobile correctness and UX edge cases
- B1: scrollable product detail content + separate sticky CTA (§6).
- Wishlist back-navigation (§6, called out separately as mandatory).
- B3: wrap category chips in a horizontal `ScrollView` (§6).
- B5: carousel layout sync — review width/orientation changes, gesture
  cancellation, first/last boundaries, rapid gestures, reduced-motion;
  current implementation is already solid per README's own trade-offs
  section — treat as a verification pass, not a rewrite, unless a real
  defect turns up.

### Phase C — Tamagui design-system ownership (highest-leverage for MILE)
- C1: light semantic-token extension — add `accentText` (see §6); don't
  rename the existing `background`/`color`/`colorMuted`/`accent` layer,
  it's already a reasonable semantic layer over the raw palette.
- C2: typed `styled()` variants for `Button`, `Badge`, `Chip` — variants,
  sizes, pressed/disabled/selected states, accessibility semantics, theme
  adaptation. Don't rewrite every primitive; these three are the stated
  priority.
- C3: corrected, actually-fixed contrast (§6) — use the real numbers
  above, not the old claimed ones, anywhere contrast is documented.

### Phase D — Luxury visual and product design refinement
- D1: keep the existing quiet-luxury direction (Georgia serif headings,
  system sans body, single gold accent, pill chips, 4:5 image ratio) —
  refine execution, don't replace the direction or add new font
  dependencies without approval.
- D2/D3: once photography assets land at `assets/products/<slug>/...` per
  `docs/PRODUCT_PHOTOGRAPHY.md`, wire them into `src/api/fixtures.ts` via
  static `require()`s Metro can resolve — keep the Zod schema/contract
  unweakened; don't introduce unsafe unions to accommodate local assets.
- D6–D9: catalogue/product-detail/wishlist/micro-interaction polish —
  refinement of existing screens, not new screens or a promotional
  landing page. No unsupported performance/FPS claims.

### Phase E — Testing
Extend, don't replace, existing coverage: design-system variant/a11y-state
tests once C2 exists; asset-resolution test once D3 exists; carousel
boundary/index-sync tests if gaps are found during the B5 verification
pass. Keep using behavior-focused tests (query by role/label/text), not
snapshots or implementation-detail tests.

### Phase F — Portfolio presentation
- README: mostly current after Stage A; revisit once Stage B visual work
  and photography land so it describes the *final* state.
- Screenshots: recapture after D2/D6–D8 land. No fabricated screenshots.
- Demo video: not started: a 30–60s sequence is specified in the original
  brief discussion (catalogue → categories → product → carousel swipe →
  wishlist add → wishlist screen → swipe-to-remove → dark theme). Only
  claim it exists once actually recorded.

### Explicitly out of scope (unchanged)
No auth, checkout, payments, push notifications, real backend/database,
new major navigation flows, Storybook, large E2E frameworks, custom native
modules, or unverified EAS/compiler integrations. Any scope expansion
beyond this plan needs the repo owner's explicit approval first.

## 8. Testing requirements and acceptance criteria for Stage B

Carried over from the original brief/audit, unchanged:
- `npx tsc --noEmit`, `npx expo lint`, `npx jest` must all pass before any
  "done" claim — run them, don't assume.
- New logic needs tests; RNTL for screens queries by role/label/text, not
  `testID`, unless there's no accessible alternative.
- Any numeric claim in docs (contrast ratios, test counts) must come from
  an actually-executed check, not copied from a prior draft.
- Device/simulator verification claims must be backed by an actual
  `simctl` run + log capture (or a real device check) in the session that
  makes the claim — "tests pass" is not evidence an app boots or renders
  correctly on a device.

## 9. Approval boundaries (unchanged going forward)

- Plan first for new features; wait for explicit OK before writing code.
- Don't add a dependency without asking; use `npx expo install` for
  Expo-related packages.
- Don't touch native config/`ios`/`android` by hand — regenerate via
  `expo prebuild` if a native dependency changes, and say so explicitly.
- Don't push or merge without the repo owner's explicit approval at that
  specific checkpoint — an earlier approval doesn't carry forward to a
  later, different action.

## 10. Prioritised next steps

1. Get the repo owner's explicit merge approval for PR #1 (confirm their
   manual wishlist-persistence check first, if they haven't already).
2. Merge PR #1, then create `feat/luxury-refinement` from `main`.
3. Within Stage B, prioritize in this order if time is constrained: (a)
   wishlist back-navigation + B1 scrollable product detail — small,
   high-value correctness fixes; (b) C2 typed Tamagui variants + C3
   corrected contrast — the design-system competency signal; (c)
   photography integration, once assets exist; (d) remaining visual
   polish and portfolio presentation (Phase F).
