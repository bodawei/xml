# Build helpers

-  `vitestSetup.ts`: repo-wide Vitest setup (adds `console.json()`). Module-specific
   matchers are registered by the other `setupFiles` listed in `vitest.config.mts`.
-  `babelRegister.mjs` and `runTs.cjs`: run the TypeScript build scripts
   (`build:xmlconf`, `build:flat`) under plain `node`; see the comments in each file.

Test globals (`describe`, `it`, `expect`, `vi`) and matcher types come from Vitest
(`vitest/globals` in `tsconfig.json`). Custom matchers are typed with a
`declare module 'vitest'` block beside their implementation.
