/* Copyright ® 2026 by 柏大衛. All rights reserved. */

// dependency-cruiser checks the real import graph of `source/` (ROADMAP P12). pnpm and
// `exports` enforce the boundaries of the modules that are workspace packages; these rules
// cover the rest of the repo, which is still one package joined by tsconfig aliases.
//
// Violations that already existed when a rule was added are recorded in
// `.dependency-cruiser-known-violations.json` and do not fail `pnpm run check:deps`. Fixing
// one makes it drop out; regenerate the file with `pnpm run check:deps:baseline` afterwards.

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
   forbidden: [
      {
         name: 'no-circular',
         severity: 'error',
         comment: 'A file must not import itself, however indirectly.',
         from: {},
         to: { circular: true },
      },
      {
         name: 'not-to-unresolvable',
         severity: 'error',
         comment: 'Every import must resolve to a file or a declared package.',
         from: {},
         to: { couldNotResolve: true },
      },
      {
         name: 'no-undeclared-package',
         severity: 'error',
         comment:
            'A file must only import packages that its own package.json declares. Inside a ' +
            "workspace package, Node's upward search would otherwise find the root's packages.",
         from: {},
         to: { dependencyTypes: ['npm-no-pkg', 'npm-unknown'] },
      },
      {
         name: 'basic-is-a-leaf',
         severity: 'error',
         comment: '`basic` is the bottom of the pipeline and imports no other module.',
         from: { path: '^source/basic/' },
         to: { path: '^source/', pathNot: '^source/basic/' },
      },
      {
         name: 'core-not-to-higher',
         severity: 'error',
         comment:
            '`basic`, `pToken` and `token` form the core of the pipeline and import only ' +
            'each other, never the modules built on top of them.',
         from: { path: '^source/(basic|pToken|token)/' },
         to: { path: '^source/', pathNot: '^source/(basic|pToken|token)/' },
      },
      {
         name: 'only-through-entry-point',
         severity: 'error',
         comment:
            "A module must reach another module only through that module's index.ts " +
            '(its alias), not by a relative path into its internals.',
         from: { path: '^source/([^/]+)/' },
         to: {
            path: '^source/',
            pathNot: ['^source/$1/', '^source/[^/]+/index\\.ts$', '^source/[^/]+/@test/helper'],
         },
      },
      {
         name: 'not-to-own-entry-point',
         severity: 'error',
         comment:
            "A module's own code must import its siblings directly, not through its own " +
            'index.ts (its alias): that is what makes most of the cycles. Tests may.',
         from: { path: '^source/([^/]+)/', pathNot: '/@test/' },
         to: { path: '^source/$1/index\\.ts$' },
      },
      {
         name: 'test-helpers-only-from-tests',
         severity: 'error',
         comment: 'Only test code may import a test helper (`basic-test`, `token-test`, ...).',
         from: { path: '^source/', pathNot: '/@test/' },
         to: { path: '/@test/' },
      },
   ],
   options: {
      // TypeScript 7 has no JavaScript compiler API, so dependency-cruiser cannot parse
      // TypeScript with it; swc does the parsing instead.
      parser: 'swc',
      tsConfig: { fileName: 'tsconfig.json' },
      tsPreCompilationDeps: true,
      // Resolve workspace packages through their `exports`, as Node and tsc do, so that a
      // subpath such as `@tiramisu-xml/basic/test` resolves and a deep import does not.
      enhancedResolveOptions: {
         exportsFields: ['exports'],
         conditionNames: ['import', 'require', 'node', 'default'],
      },
      doNotFollow: { path: 'node_modules' },
      // Unfinished rewrite (ROADMAP P1); tsconfig.json excludes it too.
      exclude: { path: '^source/basic/extractor/[^/]+New\\.ts$' },
   },
};
