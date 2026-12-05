/**
 * Minimal, repo-specific architecture guardrails — not the full
 * `dependency-cruiser/configs/recommended` preset, which includes checks
 * (no-orphans, no-deprecated-core, …) unrelated to the layering rules this
 * repo actually cares about and that could produce noise of their own.
 *
 * Verified against the real src/ layout before writing these: as of this
 * commit, src/ui, src/api, and src/store already satisfy every rule below —
 * this is regression-prevention, not a fix for an existing violation.
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Dependency cycles make modules impossible to reason about or test in isolation.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'ui-not-importing-app-or-features',
      severity: 'error',
      comment:
        'src/ui holds generic, reusable primitives (Button, IconButton, …) — they must stay ' +
        'usable by any screen, which breaks the moment one imports a route or a feature ' +
        'component.',
      from: { path: '^src/ui' },
      to: { path: '^src/(app|components)' },
    },
    {
      name: 'data-layer-not-depending-on-presentation',
      severity: 'error',
      comment:
        'src/api and src/store own server/client state and must stay renderer-agnostic — ' +
        'importing a component or screen here would mean data can no longer be tested or ' +
        'reused without pulling in UI.',
      from: { path: '^src/(api|store)' },
      to: { path: '^src/(ui|components|app)' },
    },
    {
      name: 'domain-utils-not-depending-on-app',
      severity: 'error',
      comment:
        'src/lib holds low-level domain utilities (money formatting, navigation helpers) that ' +
        'every layer above it relies on — if one of them started importing a screen, that ' +
        'would invert the dependency direction the whole app assumes.',
      from: { path: '^src/lib' },
      to: { path: '^src/app' },
    },
  ],
  options: {
    tsConfig: { fileName: 'tsconfig.json' },
    doNotFollow: { path: 'node_modules' },
    exclude: {
      path: ['\\.test\\.(ts|tsx)$', '^src/__tests__', '^src/api/fixtures', '^src/assets'],
    },
  },
};
