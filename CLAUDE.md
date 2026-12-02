@AGENTS.md

# CLAUDE.md – rules for this repo

This is a personal React Native code sample that will be reviewed by hiring
teams. Code quality, clarity and honesty matter more than feature count.
The full brief is in `docs/BRIEF.md`; read it before planning or coding.

## How we work
- Plan first. For any new feature, propose a short plan (files, components, tests) and wait for my OK before writing code.
- Small steps: one feature or refactor per change, so I can review every diff.
- Explain non-obvious decisions in one line in the code comment or the PR/commit message, not in long essays.
- Do not add a dependency without asking. Install Expo-related packages only with `npx expo install`.
- Versions are newer than your training data (Expo SDK 58, RN 0.88, Tamagui v3, Gesture Handler 3, Reanimated 4, RNTL 14). Before using an API, check the installed package types in `node_modules` or the versioned docs. Never write from memory. See `docs/BRIEF.md` section 8.

## Code rules
- TypeScript strict, `noUncheckedIndexedAccess`. No `any`, no `@ts-ignore`.
- Routes in `src/app/` stay thin; logic lives in `src/api`, `src/store`, `src/components`, `src/ui`.
- Styling only through Tamagui tokens and theme keys. No hex values or magic numbers in screens.
- Server data only through TanStack Query hooks in `src/api/queries.ts`; client state only in Zustand stores. Never copy server data into Zustand.
- Validate API data with Zod at the boundary (`src/api/client.ts`).
- Prices are integer minor units; format only with `formatPrice`.
- Every interactive element has an accessible role and label; respect reduced motion.
- Gesture and animation logic that can be pure (maths) lives in a separate worklet function with a unit test.

## Definition of done (run before saying a task is finished)
```
npx tsc --noEmit
npx expo lint
npx jest
```
All three must pass. New logic comes with tests (RNTL for screens: query by role/label/text, not testID, unless there is no accessible alternative).

## Honesty
- No fake metrics, no claims in the README that the code does not back up.
- The README states that this is a personal sample built with Claude Code assistance.
