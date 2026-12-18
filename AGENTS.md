# Agent notes

This repository is **tiramisu-xml**, a TypeScript XML toolkit. It is organized as a
pipeline: `basic` → `pToken` → `token` / `xToken` / `flat` → `wellformedness` /
`valid`, with `node` and `demo` on top.

## Read first

- `docs/ROADMAP.md` — long-term projects and their current state.
- `docs/codingStyle.md` and `docs/BEST-PRACTICES.md` — written conventions.
- The `README.md` of the subsystem you are changing (`source/*/README.md`).

## Project tracking

- `docs/ROADMAP.md` is the source of truth for multi-session projects.
- Read it before starting work. If a request does not fit an existing item, add an
  item or ask; do not silently expand scope.
- At the end of a session, update only what actually changed: status, current state,
  and next action. Mark an item `done` only after its verification steps pass.
- One-session tasks belong in `.context/todos.md` or the PR description, never in
  `docs/ROADMAP.md`. `.context/` is local to a workspace and is not committed.

## Shared skills

The skills linked into `.claude/skills` and `.opencode/skills` come from
[repo-template](https://github.com/bodawei/repo-template), and git ignores them. If they
are missing, run `scripts/setup-skills.sh`. It also lists the ones this repo skips.

## Reporting back

- When you finish a piece of work, report only questions, concerns, surprises, and
  anything that went wrong or was left undone (failed checks, skipped steps, open
  decisions).
- Do not recap work that went as planned. If you did what you said you would and
  nothing came up, say so in one line or not at all.

## Commands

| Purpose            | Command                                                        |
| ------------------ | -------------------------------------------------------------- |
| Install            | `pnpm install`                                                 |
| Vitest, watch mode | `pnpm test`                                                    |
| All Vitest specs   | `pnpm run vitest:all`                                          |
| One Vitest spec    | `pnpm exec vitest run <path> --coverage=false`                 |
| xToken specs only  | `pnpm -F @tiramisu-xml/xtoken test` (`test:watch` to watch)    |
| xToken coverage    | `pnpm -F @tiramisu-xml/xtoken test:cover`                      |
| Type-check         | `pnpm run check:types` (TypeScript 7; should report no errors) |
| Lint touched files | `pnpm exec oxlint <files>`                                     |
| Format check       | `pnpm exec oxfmt --check <files>`                              |
| Dependency rules   | `pnpm run check:deps`                                          |
| Module graph       | `pnpm run graph:deps` (Mermaid, one box per module)            |

The package manager is pnpm, pinned by `packageManager` in `package.json`; do not use
npm (there is no `package-lock.json`). pnpm does not hoist transitive dependencies, so
anything the code, tests, build scripts, or tsconfig `types` import must be listed in
`package.json` itself. CI's `pnpm install --frozen-lockfile` rejects any package published
less than a day ago (pnpm's `minimumReleaseAge`), even when a local install accepts it, so
do not pin a release from the last day. A pnpm 10 install cannot switch itself to the pinned 12.x
(`ENOEXEC`); install pnpm 12 globally or run `npx pnpm@<pinned version> <command>`.

## Known pre-existing failures

Do not treat these as regressions, and do not fix them as part of unrelated work:

- `pnpm run lint` reports pre-existing errors, notably in `source/wellformedness/`,
  and some in `source/valid/`.
- Do not run repo-wide `pnpm run lint:fix` casually: it rewrites 140 files. `README.md`
  explains which three fixers are the problem and why. `pnpm run lint` fixes nothing, and
  `.vscode/settings.json` already switches those three off for fix-on-save. Note that
  `-A`/`--allow` cannot narrow a run to one rule here, because `.oxlintrc.jsonc` lists
  every rule explicitly and per-rule settings beat the category flags.
- `sort-keys` accounts for most of the count (1285 of 1785 findings). oxlint reports one
  finding per unsorted object; ESLint reported one per misplaced key, so the same code used
  to count as 2351.
- `typescript/no-unnecessary-condition` (46) and `typescript/no-unnecessary-type-assertion`
  (15) are also pre-existing. They were off under `ts7-eslint`, which crashed in them, and
  are on again under oxlint (ROADMAP P9). Fixing them means verifying the types are actually
  right, which is its own piece of work.

## Code style

- Canonical reference: `source/xToken/`. It has been carefully and thoroughly
  worked on by hand to be a "finished version" that could be shipped. Always use it
  as the standard for naming, formatting, and general code arrangement. When in
  doubt, ask before doing something different, or if something in that directory
  seems inconsistent.
- Treat that as a claim about _style_, not about lint. `xToken` has its own, near-stock
  `source/xToken/.oxlintrc.json` and `.oxfmtrc.json`, which oxlint and oxfmt use for its
  files instead of the root configs (run them with `pnpm -F @tiramisu-xml/xtoken lint` /
  `format:check`). It is formatting- and lint-clean under those configs, which are not the root
  rules the rest of the repo is held to.
- `source/basic/` and `source/valid/` follow the same conventions; use them for
  foundational patterns that `xToken` does not cover. `valid` is the module under the
  `import` rules and typescript-eslint's recommended-type-checked set in `.oxlintrc.jsonc`.
- `source/basic/` is being polished to `xToken`'s standard one file at a time (ROADMAP P29).
  Its own `.oxlintrc.jsonc` is stricter than xToken's, but an override switches off the rules
  that still report findings, for every file but those in its `excludeFiles`. When you finish
  polishing a file, add it there and make `pnpm -F @tiramisu-xml/basic lint` clean.
- Match: the copyright header, camelCase filenames, 3-space indentation, declarations
  before logic with a blank line after, and a `@test/` directory containing `*.test.ts`
  files.
- Import grouping is no longer yours to get right: oxfmt's `sortImports` owns it. It puts
  Node builtins first, then externals together with the `basic` / `pToken` / `token` style
  tsconfig aliases, then relative imports, with a blank line between groups and each group
  sorted by path. Write imports in any order and let `pnpm exec oxfmt <files>` place them.
- Copyright header years: every source file starts with a comment of the form
  `/* Copyright ® 2017-2021 by 柏大衛. All rights reserved. */` (or a single year,
  `2021`). Whenever you touch a file, set the last year to the current year, keeping
  the first year: `2017-2021` becomes `2017-2026`, and a single `2021` becomes
  `2021-2026`. If you create a new file that has no such comment, add it as the first
  line with the current year alone (`/* Copyright ® 2026 by 柏大衛. All rights reserved. */`).
  Do this for files you edit by hand; do not mass-update untouched files.
- `source/basic/extractor/*New.ts` is a mid-rewrite experiment; use completed files
  as the design model, not unfinished ones.
- oxfmt (config in `.oxfmtrc.json`, Prettier-compatible) is authoritative for formatting,
  and oxlint (config in `.oxlintrc.jsonc`) for everything else. Run both on the files you
  touch before finishing.
- If the exemplar and `docs/codingStyle.md` disagree, the written doc wins.
- Error and problem tokens must cite spec sections at the end of the message in the
  form `(§1.2.3)`.

## Tests

- Vitest specs live in `source/**/@test/**/*.test.ts`.
- Each test has exactly one `expect`. To check two things, write two tests.
- Each test has three sections, in this order, with a blank line between them: setup, the work
  being tested, then the `expect`. Leave out setup when there is none.
- Apply these two rules to tests you write or change. Many existing tests predate them; do not
  convert those as part of unrelated work.
- Inline snapshots use Vitest's own layout, not the 3-space code style: content 2 spaces past
  the line holding `toMatchInlineSnapshot`, and the closing backtick level with that line. That
  way `pnpm exec vitest run -u <file>` changes only what changed. Use it to update them.
- Custom matchers are registered by the `setupFiles` in `vitest.config.mts`. To add one,
  type it in a `declare module 'vitest'` block next to its implementation, as
  `source/pToken/@test/helper/matchers.ts` does, rather than suppressing the error with
  `@ts-expect-error` at each call.
- `build:xmlconf` and `build:flat` run their TypeScript with
  `node --import ./build/babelRegister.mjs -r tsconfig-paths/register ./build/runTs.cjs`.
  `babelRegister.mjs` compiles each `.ts` file with Babel as it is required (types are
  stripped, not checked; `pnpm run check:types` does that). A `.ts` entry file would go
  through Node's ESM loader, so `build/runTs.cjs` `require()`s it instead. The Babel config
  is the root `babel.config.json`, not a `.babelrc`: a `.babelrc` stops at the nearest
  `package.json`, so it would skip every workspace package.
- Import another module through its package name if it is a workspace package (see below),
  otherwise through its `tsconfig.json` path alias, rather than long relative paths. If you
  move a module, update the alias and the relevant `index.ts` export.

## Workspace packages

The repo is moving to one pnpm workspace package per module (ROADMAP P17 to P28). So far
`source/basic` (`@tiramisu-xml/basic`) and `source/xToken` (`@tiramisu-xml/xtoken`) are
packages. Everything else is still part of the root package and reached through path aliases.

- A package's `package.json` `exports` lists what other modules may import. Today that is
  `"."` pointing straight at `index.ts`, so there is no build step, and a deep import such
  as `@tiramisu-xml/xtoken/types` fails in `tsc`, Vitest, Node and `check:deps` alike.
- A package with a test helper exports it as the `./test` subpath, pointing at
  `@test/helper/index.ts` (`@tiramisu-xml/basic/test`), in place of a `<name>-test` alias.
  `check:deps` (`test-helpers-only-from-tests`) keeps non-test code from importing it; in
  `basic` and `xToken`, oxlint's `no-restricted-imports` also reports it in the editor.
- A package's own files never import it by its package name: code imports its siblings by
  relative path, and so do its tests.
- A consumer must declare the package (`"@tiramisu-xml/xtoken": "workspace:*"`); the root
  `package.json` does so for the rest of the repo.
- To split out the next module: add its directory to `pnpm-workspace.yaml`; give it a
  `package.json` (lowercase `@tiramisu-xml/<name>`, `private`, `exports`); add it to the
  dependencies of every package that imports it; delete its entries from `paths` in
  `tsconfig.json` and from `resolve.alias` in `vitest.config.mts` (an alias is resolved
  before `node_modules`, so it would bypass `exports`); rewrite the importers to the package
  name; `pnpm install`.
- A package declares the external packages its own files use, tests included (xToken lists
  `vitest`), at the root's exact version so pnpm links a single instance.
  `pnpm run check:deps` (`no-undeclared-package`) reports any it misses.
- Not enforced yet: xToken still reaches `token`, `pToken` and the `token-test` helper
  through aliases, since those are not packages. And because the packages live under
  the root, Node's upward search still finds the root's own dependencies from inside them.

## Dependency rules

`pnpm run check:deps` runs dependency-cruiser over `source/` with the rules in
`.dependency-cruiser.cjs`: no cycles, nothing unresolvable, no package a file's own
`package.json` does not declare, `basic` imports no other module, `basic` / `pToken` /
`token` import only each other, other modules are reached only through their `index.ts`,
a module's own code does not import its own `index.ts`, and only tests import test helpers.

- Violations that predate a rule are listed in `.dependency-cruiser-known-violations.json`
  and do not fail the check; new ones do. When you fix some, run
  `pnpm run check:deps:baseline` so they cannot come back unnoticed. Do not regenerate it to
  hide a violation you introduced.
- It parses with `@swc/core` (`parser: 'swc'`): TypeScript 7.0 has no JavaScript API, so
  dependency-cruiser prints a `missing-tsc-transpiler` warning on every run. Ignore it; the
  swc parse is complete. pnpm is told not to run swc's postinstall (`allowBuilds` in
  `pnpm-workspace.yaml`), which only checks for the native binding.

## Definition of done

- Relevant specs pass: `pnpm run vitest:all`.
- `pnpm exec oxlint` passes for the files you touched (no new errors or warnings).
- `pnpm exec oxfmt --check` passes for the files you touched.
- Type-check your changes: `pnpm run check:types` should report no errors.
- `pnpm run check:deps` reports no new dependency violations.
- `docs/ROADMAP.md` is updated if the work changed a project's state.
- Commit messages follow the existing `fix(Area): ...` / `feat(Area): ...` pattern.
- PRs target `main`.
