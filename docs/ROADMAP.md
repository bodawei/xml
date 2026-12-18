# Roadmap

Long-term, multi-session projects for tiramisu-xml. One-session tasks belong in
`.context/todos.md` or the PR description.

Status: `idea` → `onhold` → `next` → `active` → `blocked` → `done`

Agents: read this before starting work. Update the overview row and the project's
`Current state` / `Next actions` when work changes them. Only mark something `done`
after its verification steps pass. The initial entries below were seeded from the
README goals and the current code; edit, reorder, or replace them as priorities change.

## Overview

| ID  | Status | Project                                                                                 |
| --- | ------ | --------------------------------------------------------------------------------------- |
| P7  | done   | Bring all pkg dependencies up to date.                                                  |
| P8  | done   | Try swapping oxfmt in for prettier.                                                     |
| P9  | done   | Bring oxlint into the picture.                                                          |
| P10 | done   | Replace jest with vitest.                                                               |
| P4  | done   | Kill Jasmine; move its specs to Vitest.                                                 |
| P14 | done   | Make `xToken` lint-perfect on as near to the stock oxlint settings as possible          |
| P12 | done   | Switch to one of the mono repo systems so we can lock down cross "package" dependencies |
| P17 | done   | Make `basic` a workspace package                                                        |
| P29 | active | Polish and reorganize `basic`                                                           |
| P30 | idea   | Widen `xToken`'s lint rules to match `basic`'s                                          |
| P13 | idea   | Clarify/fix the impossible to "fix" core of the parsing loop                            |
| P15 | idea   | Make the suite safe for shared-worker (`isolate: false`) runs                           |
| P16 | idea   | Evaluate Nx on top of the pnpm workspace (`affected`, caching)                          |
| P18 | idea   | Make `token` a workspace package                                                        |
| P19 | idea   | Make `pToken` a workspace package                                                       |
| P20 | idea   | Make `attFixer` a workspace package                                                     |
| P21 | idea   | Make `flat` a workspace package                                                         |
| P22 | idea   | Make `wellformedness` a workspace package                                               |
| P23 | idea   | Make `expand` a workspace package                                                       |
| P24 | idea   | Make `valid` a workspace package                                                        |
| P25 | idea   | Make `node` a workspace package                                                         |
| P26 | idea   | Make `simpleobj` a workspace package                                                    |
| P27 | idea   | Make `demo` a workspace package                                                         |
| P28 | idea   | Make `conformance` a workspace package                                                  |
| P1  | onhold | Finish the `basic` extractor rewrite                                                    |
| P2  | idea   | Support documents larger than memory                                                    |
| P3  | idea   | Browser build                                                                           |
| P6  | idea   | Documentation and public API                                                            |

## P7: Bring all package dependencies up to date

### Goal

The package dependencies and devDependencies are all about 4 years old. Bring them up to current best practices for each of the packages.

### Done when

`npm outdated` is empty and `npm audit` reports no critical or high advisories, with
both suites still passing at their baseline counts. Full criteria in
`doc/dependencyUpgrade.md`. The only relaxation from the original goal is the audit
line: a clean audit including moderate and low advisories is not reliably achievable
in a dev-only toolchain.

Scope rule: P7 modernizes every dependency regardless of whether a later project
(P4, P8, P9, P10) would replace the tool. Replacement is decided later, from a
current baseline rather than a four-year-old one.

### Current state

**P7 is complete as of 2026-11-08:** DEP-1 … DEP-13 and the final bumps are done (see the
progress log in `doc/dependencyUpgrade.md`), `npm outdated` is empty, and `npm audit` has 0
critical and 0 high. One follow-up remains, and it does not block closing P7: re-enabling three
lint rules that crash `ts7-eslint` (see below). `doc/dependencyUpgrade.md` holds the staged plan
(DEP-1 … DEP-13), the measured baseline, and the peer-range constraints that fix
the ordering.

Baseline as of 2026-11-05: 930 packages, 59 audit advisories (27 critical), 29 of 43
direct deps behind. Both suites pass (265 Jest suites / 9768 tests, 336 Jasmine
specs). 26 of the 27 criticals sit in unreferenced Babel 6 packages, so DEP-1 removes
them with no version changes.

Three stages can each take a session or more: DEP-3 (TypeScript 4.6 → 6.0, unknown
type errors), DEP-6 (ESLint 10 + ESM flat config, which also means dropping both
airbnb configs) and DEP-11 (Jasmine 7, which removed the `jsLoader` option this repo
depends on — the alias-resolution mechanism has to be replaced, not reconfigured).

TypeScript 7 is in scope, and is decided. It ships no programmatic compiler API, so
typescript-eslint refuses it outright; DEP-13 therefore replaces typescript-eslint
with `ts7-eslint`, which reruns the published 8.66.0 rules unmodified over a rebuilt
compiler layer. That makes DEP-6 a hard prerequisite, since `ts7-eslint` needs
ESLint 9 or 10. Alternatives considered (oxlint + tsgolint, staying at 6.0.x, a
`@typescript/typescript6` hybrid) are recorded in the plan so the choice is not
relitigated from memory.

`tsc` on TS 7 is clean. `ts7-eslint@0.2.1` (the
replacement for typescript-eslint, since TS 7 ships no compiler API) had three independent
problems, details in `doc/dependencyUpgrade.md`:

1. `ts-node` cannot run on TS 7. Solved: `@babel/register` plus `tsconfig-paths/register`
   (Jasmine and the two build scripts). Node's own type stripping alone is not an option (no
   path aliases).
2. `import-x` loads `@typescript-eslint/parser` by name and gets the real TS 7. Solved: dropped
   `import-x/parsers` and turned off `namespace`, `export`, `default`, `no-named-as-default`.
3. Three `ts7-eslint` rules crash (upstream bugs, a stack trace aborts the whole lint run, and
   `eslint-disable` comments do not help): `no-deprecated` (115 files, 0 findings on TS 6),
   `no-unnecessary-condition` (49 findings) and `no-unnecessary-type-assertion` (15 findings).
   They are turned off in `eslint.config.mjs` with a comment; the findings are deliberately not
   hand-fixed because verifying the types is expensive. **Re-enable them when `ts7-eslint`
   fixes the crashes**, or delete the block if we stay on TS 6.

Also learned: the peer-warning override must cover `@typescript-eslint/eslint-plugin` as well
as the parser, and `ts7-eslint` must load before `eslint-plugin-import-x` (it uses top-level
await, so `eslint.config.mjs` uses dynamic imports). Fallback if the swap stays blocked: remain
on TypeScript 6.0.x.

### Next actions

- [x] Evaluate all the packages and put together a proposed order for upgrading
- [x] Decide the TypeScript 7 approach (`ts7-eslint`, DEP-13)
- [x] DEP-1 … DEP-5 (dead deps, Prettier 3, TypeScript 6.0, `@types/node` 26, typescript-eslint 8)
- [x] DEP-6a (remove airbnb-base)
- [x] DEP-6b (prune config; decisions on adopting stylistic/strict presets left open)
- [x] DEP-6c (flat config on ESLint 9), 6d (ESLint 10 + import-x)
- [x] DEP-7 … DEP-11 (Jest 30, Babel 8, iconv-lite, nodemon 3, Jasmine 7)
- [x] DEP-12 (`properties-parser`)
- [x] Swap `ts-node` for `@babel/register` (Jasmine and the two build scripts)
- [x] `import-x` cleanup (dropped 4 parsing rules and the parsers setting; per-rule counts unchanged)
- [x] Turn off `no-deprecated`, `no-unnecessary-condition`, `no-unnecessary-type-assertion` (they crash ts7-eslint)
- [x] DEP-13 (TS 7 swap): `tsc` 6.5× faster (2.39 s → 0.37 s); details in `doc/dependencyUpgrade.md`
- [x] Final bumps: `eslint-plugin-import-x` 4.18.1, `globals` 17.14.0; cleared the 2 high advisories (`braces`, `picomatch`)
- [x] Follow-up: the three rules are on again, under oxlint rather than `ts7-eslint` (P9).

## P8: Try swapping oxfmt in for prettier

### Goal

Oxfmt claims basically prettier compatibility with greater speed

### Done when

formatting works and we have built in the preferred tool

### Current state

**Done 2026-11-08.** `prettier` and `eslint-plugin-prettier` are removed; `oxfmt` 0.77 formats
the repo from `.oxfmtrc.json` (migrated with `oxfmt --migrate=prettier`, identical options).
`eslint-config-prettier` stays, to switch off formatting rules that conflict with the formatter.

Measured on 649 `source/**/*.ts` files: `prettier --check` 2.2-2.5 s, `oxfmt --check` 0.25 s
(about 10x); a full rewrite of every file takes 2.2 s vs 0.09 s. Output is nearly identical: after
formatting, only 3 files differ, all in how a long union type argument is broken across lines
(oxfmt puts one `|` member per line). The 91 files that were already non-conforming under
prettier were left alone, so the non-conforming count is still 91. ESLint total dropped from 3249
to 2795, exactly the 454 `prettier/prettier` findings that no longer exist.

### Next actions

- [x] Measure prettier performance, then try out oxfmt.
- [x] oxfmt caused no concerns, so it replaces prettier.
- [x] Reformatted the 91 non-conforming files in their own format-only commit (done with P9,
      because enabling oxfmt import sorting rewrites the whole tree anyway).

## P9: Try swapping oxlint

### Goal

oxlint is being touted as the newer bester faster eslint. It is not clear if the right answer is:
completely cut over to using oxlint, staying entirely with eslint, or some hybrid approach. We'd
like to explore all three routes: Get timings and number of lint errors from all eslint and all
oxlint. If we go completely oxlint, do we have the same number of lint errors? Do we get the same
rule coverage with oxlint as without? In a hybrid approach, do we put oxlint under eslint's
control or vice versa? Can oxlint use eslint rules to supplement those it ships with? Do things
like prettier, now oxfmt, provide lint rules of oxlint? In short, we know nothing about the
technical options for proceeding with an existing project.

### Done when

We have decided which path to pursue and have done it.

### Current state

**Done 2026-11-10.** Complete cutover. `eslint`, `eslint-config-prettier`,
`eslint-plugin-import-x`, `ts7-eslint`, `globals` and the unused local
`eslint-plugin-custom-rules` are gone, along with `eslint.config.mjs` and `build/eslint/`.
`oxlint` 1.93 reads `.oxlintrc.jsonc`; type-aware rules run through `oxlint-tsgolint`
(`"options": { "typeAware": true }`), which needs the TypeScript 7 toolchain from DEP-13.

`.oxlintrc.jsonc` was derived from `npx @oxlint/migrate --type-aware eslint.config.mjs` but is
hand-written: the generated file lost the typescript-eslint sets (it only converts explicit
`rules` entries, not `extends` presets) and filled the output with ~190 `@stylistic/*` entries
from `eslint-config-prettier` that oxlint has no rules for. Each group's rules are therefore
listed explicitly, extracted from `eslint --print-config` for one file per group.

**Timings** (whole repo, warm, this laptop):

| Command                               | ESLint 10 + ts7-eslint | oxlint 1.93 + tsgolint |
| ------------------------------------- | ---------------------- | ---------------------- |
| whole tree (647-649 `source/**/*.ts`) | 6.8-7.9 s              | 0.5 s (1.2 s cold)     |
| `lint:ci` subset (204 files)          | 2.3 s                  | 0.35 s                 |

**Findings.** 2795 under ESLint, 1785 under oxlint, and the difference is fully accounted for:

- `sort-keys` 2351 -> 1285. The same 136 files, no file added or dropped: oxlint reports one
  finding per unsorted object, ESLint reported one per misplaced key.
- All 18 other rules that both linters run report **identical** counts (439 findings in total).
- `+46 no-unnecessary-condition` and `+15 no-unnecessary-type-assertion`: re-enabled, see below.
  `no-deprecated` reports 0, as it did on TypeScript 6.
- `-3 import-x/order` and `-2` parse errors on `source/basic/extractor/*New.ts` (now in
  `ignorePatterns`, matching the `tsconfig.json` exclude).

**Rule coverage.** Of the 101 rules the ESLint config enabled, 90 exist in oxlint under the
`typescript/` or `import/` name, and 8 more exist as the plain core rule (oxlint folds the
TypeScript handling into `no-unused-vars`, `no-empty-function` and the like instead of shipping
a typescript-eslint extension rule). Three have no equivalent:

- `import-x/order` - "won't be implemented", and `@oxlint/migrate --details` gives the reason:
  "Not implementing this in Oxlint as its behavior is covered very well by Oxfmt's import
  sorting." So the replacement is the formatter's `sortImports` option, not a lint rule. It is
  off by default and not enabled here; see the follow-up below. The rule was reporting 3
  findings, and import grouping is part of `doc/codingStyle.md`.
- `import-x/no-extraneous-dependencies` - was on for the `basic`/`valid` Jest files only, 0 findings.
- `@typescript-eslint/typedef` - every one of its options was `false`, so it reported nothing.

The three rules DEP-13 had to switch off because `ts7-eslint` crashed in them
(`no-deprecated`, `no-unnecessary-condition`, `no-unnecessary-type-assertion`) are on again:
oxlint-tsgolint runs all three without crashing. That closes the P7 follow-up item.

**Answers to the questions in the goal.** A hybrid is possible in either direction
(`eslint-plugin-oxlint` switches off the ESLint rules oxlint covers, and oxlint can load real
ESLint plugins through `jsPlugins`), but nothing here needed it: one `import/order` rule is not
worth keeping a second linter, a second config and ~75 packages for. oxfmt contributes no lint
rules; it just means no formatting rules have to be switched off, so `eslint-config-prettier`
went away with ESLint.

Two things were deliberately **not** done, to keep the cutover mechanical:

- oxlint turns its `unicorn` and `oxc` plugins on by default, and defaults the `correctness`
  category to on. `.oxlintrc.jsonc` switches all of that off, so the configuration is exactly
  what ESLint was running. Turning any of it on is a separate decision.
- The 70 `eslint-disable` comments in `source/` are left as they are. oxlint honours them
  (`respectEslintDisableDirectives` defaults to true); rewriting them to `oxlint-disable` would
  touch ~40 files for no behaviour change.

**Import ordering (done 2026-11-10, after the cutover).** `.oxfmtrc.json` now sets
`sortImports: true`, which is oxc's own answer to the `import-x/order` gap: the default `groups`
are `builtin`, `external`, `internal`/`subpath`, then `parent`/`sibling`/`index`, with newlines
between and an ascending case-insensitive sort inside each group, which is what `import-x/order`
was configured to do. The bare tsconfig aliases (`basic`, `pToken`, `token`, ...) classify as
`external`, so they share one alphabetised block with real packages, exactly as the ordered
modules already wrote them.

Evidence that the default matches the existing convention: `import-x/order` was only ever on for
`basic` and `valid`, and under `sortImports: true` those two change in 14 of 188 files (7%), all
of them a stray blank line inside a group or one import out of place. The rest of the tree, which
was never import-ordered, changes in 380 of 461 files (82%). Nothing in `source/` uses a
side-effect import, and `sortSideEffects` defaults to false anyway.

Rejected alternative: `{ partitionByNewline: true, newlinesBetween: false }` (317 files). It only
sorts within whatever blank-line blocks already exist, so it would not enforce the group order at
all. Note that `partitionByNewline: true` and `newlinesBetween: true` are rejected together, and
there is no zero-diff setting.

One script change that is not a straight translation: `lint` and `lint:all` no longer pass
`--fix`, and the fixing form moved to a new `lint:fix`. oxlint has fixers for rules ESLint only
had suggestions for, so `oxlint --fix source` rewrites 140 files (1785 findings down to 712):
`sort-keys` reorders object literals, and `no-unnecessary-type-assertion` strips `!` and
`as any`. The result still type-checks and the suites still pass, but that is not a diff anyone
should get from a `lint` command.

### Next actions

- [x] Measure eslint performance for the whole repo.
- [x] Measure oxlint performance for the whole repo.
- [x] Explore the options (full cutover / stay / hybrid) and pick one: full cutover.
- [ ] Optional: decide whether to turn on `correctness`, `unicorn` and `oxc`, and triage what
      they report.
- [x] Replaced `import-x/order` with oxfmt's `sortImports`, on its own branch. See below.
- [ ] Optional: `oxlint --type-check` can also report TypeScript compiler diagnostics, which
      could merge the Lint and Type check CI jobs. Not done: `npm run check:types` is the
      documented command and `tsc` is already 0.8 s.

## P10: Replace jest with vitest

### Goal

Explor the possibility of replacing jest with vitest.

### Background

Jest was innovative in its time, but last I saw it had a tiny team working on it (effectively 1 person). Meanwhile, the view ecosystem has been building excellent tooling. One of their tools is vitest ( https://vitest.dev ).

### Done

1. we have gather timing for running the whole jest suite now
2. Replace jest with vitest, including moving configuration and updating any test files as needed to match vitest's style
3. Measure vitest's performance
4. Report performance changes along with code changes needed to get vitest into into the repo
5. Human decides whether to proceed.
6. If proceed, we create a final PR (basically the same as #4) with vitest added to the system, and if not proceed, we revert to where we were before starting P10

### Current state

**Done.** Migration implemented and verified on 2026-11-11; kept, and merged in #48.

All 265 suites and 9768 tests pass under Vitest 5.1.0, the 68 inline snapshots match
unchanged, and `npm run check:types` is clean. Coverage is 98.09 / 98.31 / 98.46 /
98.08 (statements / branches / functions / lines) against Jest's Babel-provider
98.18 / 98.40 / 98.57 / 98.18.

Measured on an M4 / 10-core, Node 26, wall clock including npm:

| Runner                    | With coverage | Without coverage |
| ------------------------- | ------------- | ---------------- |
| Jest (baseline)           | 16.5-17.5 s   | 10.3-13.6 s      |
| Vitest, `pool: 'threads'` | 20.6-22.4 s   | 13.5-14.6 s      |
| Vitest, default `forks`   | 24.8-27.5 s   | 19.0-20.3 s      |

Watch mode reverses the result: a single test-file edit reruns in 0.27-0.39 s
under Vitest versus 0.52-0.68 s under Jest (0.41-0.49 s versus 3.5-6.9 s with
coverage), and a 9-file source edit takes 2.8-4.0 s versus 7.2-10.8 s. Edits to a
module re-exported through the `basic` barrel invalidate most of the suite for both
runners, so full-run costs apply there.

Vitest's default `forks` pool spawns a process per test file and is clearly slower
than Jest. `pool: 'threads'`, now in `vitest.config.mts`, closes most of the gap;
`isolate: false` is not usable (46 files fail from leaked module state).

The diff is wide but mechanical: `@jest/globals` → `vitest`, `jest.*` → `vi.*`
across every spec, 404 `done` callbacks rewritten as promises (Vitest 5 throws on
`done`), four automock fixes, `xmlconf.json` loaded through `?raw` because Vite's
JSON loader rejects its lone surrogate escape, and the config, dependency, tsconfig
and CI swap. Full detail, including the six tests that needed behavioural changes,
is in `doc/vitestMigration.md`.

Decided: keep Vitest, and (in P4) rename `*.jest.ts` to `*.test.ts`. Still open: v8
versus istanbul coverage; keep `threads`.

### Next actions

- [x] Gather timing for the whole Jest suite.
- [x] Replace Jest with Vitest, including configuration and test updates.
- [x] Measure Vitest's performance.
- [x] Report the performance change and the code changes required.
- [x] Human decides whether to proceed: kept.
- [x] Merge the migration (#48).

## P12: Switch to one of the mono repo systems so we can lock down cross "package" dependencies

### Goal

Right now the code in the repo is interconnected without necessarily clear boundaries between modules. It is easy for one file to import from another file anywhere in the repo.

We would like to get a system where each separate module is clearly distinct from the others, and where it becomes impossible for one file to import from another module without going through its own entrypoint. For exampl: each module is its own npm package with a package.json file, and that file has an exports statement that lists exactly what may be imported by other modules. The end result of this is that the dependency graph will be enforced and easy for both human and machines to discover and understand.

Some of these monorepo systems also provide build/test/etc optimizations. This is merely a "nice to have".

### Done when

We have the basic system in place and xToken is set up as an example module (that is, for example, the whole of the code in the repo remains as it is except xtoken which is set up as a separate module.

### Tool choice

Decided (2026-12-02): **pnpm workspaces are the base.** dependency-cruiser is an optional
add-on (now in; see Current state). Nx is split out of this project into P16.

- **The enforcement comes from the package manager plus `exports`, not from a monorepo
  tool.** pnpm links into a package's `node_modules` only what that package's
  `package.json` declares, so an undeclared cross-module import fails to resolve in both
  `tsc` and at runtime. The `dependencies` lists then _are_ the enforced graph. npm
  workspaces do not give this: they hoist every workspace package into the root
  `node_modules`, so any module can import any other without declaring it.
- **`exports` blocks deep imports** into a declared dependency. TypeScript only honours
  `exports` under `moduleResolution: "bundler"` (or `nodenext`); the root tsconfig sets
  neither today. With `bundler`, a `customConditions` entry lets `exports` point straight
  at the `.ts` sources, so no build step is needed.
- **tsconfig `paths` defeat both.** `paths` is resolved before `node_modules`, so each
  module's alias (in `tsconfig.json` and `vitest.config.mts`) must be removed when the
  module becomes a package.
- **dependency-cruiser (optional):** rules checked against the real import graph, plus
  Graphviz/Mermaid output. Useful while most of the code is still unpackaged, which pnpm
  cannot police; could replace an oxlint `no-restricted-imports` rule for deep paths.
- **Nx:** not part of P12 (see P16). Its boundary rules (`@nx/enforce-module-boundaries`,
  tags) are ESLint rules, and the repo uses oxlint (P9), so it would add little
  enforcement here.
- Turborepo's `boundaries` check was experimental when last looked at; moon enforces
  layering from declared dependencies only, not actual imports.

### Notes for the xToken extraction

- Inbound: only `node/pToXTokenStream.ts`, `simpleobj/so.ts`, and one `node` test import
  xToken, all through the `xToken` alias.
- Outbound: about 63 non-test imports, all through the `basic`, `token`, and `pToken`
  entry points.
- There is no real cycle. `basic`, `token`, and `pToken` never import xToken, so the
  module graph is `basic` ← `pToken` ⇄ `token` ← `xToken` ← `node` / `simpleobj`. A
  cycle appears only if "everything else" is lumped into one package. Plan: the rest of
  the repo stays as the root (not a package) and depends on `@tiramisu-xml/xtoken`;
  xToken keeps reaching `basic` / `token` / `pToken` through the existing aliases until
  they are packaged, so its outbound edges are undeclared (not enforced) until then.
  (`basic` imports no other module and is the natural next leaf. `pToken` and `token`
  import each other and will be the hardest split.)
- Done (2026-12-02): `elementDeclarationXToken.test.ts` deep-imported
  `ElementDeclarationPToken` from `pToken/token/elementDeclaration`; it now imports it
  from `pToken`, which already re-exported it.
- Elsewhere, `expand/@test/EntityExpander.test.ts` imports pToken internals as module
  namespaces (for spying). That pattern will need a decision when `pToken` is packaged.
- xToken tests use the `token-test` helper (4 imports): keep it alias-only for tests, or
  expose a test-helper subpath.
- npm package names must be lowercase, so the specifier changes (e.g.
  `@tiramisu-xml/xtoken`) and the three importers need updating.
- Every consumer must resolve the package the same way: `tsc`, Vitest, and the `build:*`
  scripts (Babel register + `tsconfig-paths`; check they follow pnpm's symlinks).

### Current state

xToken is the first workspace package (2026-12-02), which meets "Done when". The rest of
the repo is unchanged and is the root package.

- `pnpm-workspace.yaml` lists `source/xToken` (the files did not move).
  `source/xToken/package.json` names it `@tiramisu-xml/xtoken`, with
  `exports: { ".": "./index.ts" }`.
  The root `package.json` depends on it as `workspace:*`; pnpm links
  `node_modules/@tiramisu-xml/xtoken` to the directory.
- The `xToken` and `xToken-test` aliases are gone from `tsconfig.json`, and `xToken` from
  `vitest.config.mts` (`xToken-test` pointed at a directory that does not exist).
  `node/pToXTokenStream.ts`, its test (including `vi.mock`) and `simpleobj/so.ts` import
  `@tiramisu-xml/xtoken`.
- No `moduleResolution` change was needed: TypeScript 7 already resolves with `bundler`,
  so `tsc` honours `exports`. Checked with a throwaway import of
  `@tiramisu-xml/xtoken/types`: it fails in `tsc`, in Vitest and in Node, and the root
  import works in all three.
- `.babelrc` became `babel.config.json` (same contents). A `.babelrc` only applies up to
  the nearest `package.json`, so under the Babel hook the files in `source/xToken` were no
  longer compiled and Node's own loader failed on their extensionless imports. A root
  `babel.config.json` applies project-wide.
- Verified: 323 spec files / 10104 tests pass, coverage unchanged (98.09 / 98.31 / 98.46 /
  98.08); `check:types` and `lint:ci` clean; `build:flat`, `build:xmlconf`, `build:locale`
  run (only the known stale `xmlconf.json` differences).
- The recipe for splitting out the next module is in `AGENTS.md` ("Workspace packages").
- Not enforced yet: xToken's outbound imports (`basic`, `token`, `pToken`, `token-test`)
  still go through aliases, since those are not packages. The packages sit under the
  root, so Node's upward search also finds the root's dependencies from inside them.
- dependency-cruiser added (2026-12-02): `pnpm run check:deps` checks the real import graph
  of `source/`, also in CI (rules listed in `AGENTS.md`, "Dependency rules"). It parses with
  `@swc/core`, because TypeScript 7.0 has no JavaScript API (dependency-cruiser supports
  `typescript` 7.1+, not released yet; Babel would need its own config). The layering rules
  (`basic-is-a-leaf`, `core-not-to-higher`) already hold. Existing violations are baselined in
  `.dependency-cruiser-known-violations.json` (168): `no-circular` 106 (mostly through a
  module's own `index.ts`, plus the `pToken` ⇄ `token` cycle), `only-through-entry-point`
  52 (relative paths into another module, mostly between `pToken` and `token`
  and from their tests), and `not-to-own-entry-point` 10. `no-undeclared-package` found
  xToken's tests importing `vitest` undeclared (33); `source/xToken/package.json` now lists
  it in `devDependencies`, at the root's version, so both resolve to one instance.
  `pnpm run graph:deps` prints the module graph as Mermaid.

### Next actions

None. Each remaining module is its own project: P17 to P28.

## P14: Make `xToken` lint-perfect on close-to-stock oxlint settings

### Goal

`AGENTS.md` calls `source/xToken/` the canonical reference, "a finished version that could be
shipped". It should earn that: clean against a configuration that leans on oxlint's own defaults,
including the `unicorn` and `oxc` plugins and the `correctness` category, rather than against the
hand-trimmed rule list inherited from the ESLint config.

Depends on P8 and P9 landing first. Picking up stock settings is only cheap now that there is a
single linter with a single config to widen.

### Done when

`xToken` reports zero findings under whatever widened configuration this project settles on, and
that configuration is recorded in `source/xToken/.oxlintrc.json`.

### Current state

2026-12-02: `xToken` now has its own configs, `source/xToken/.oxlintrc.json` (oxlint's stock
settings plus `sort-keys`, with the root's options) and `source/xToken/.oxfmtrc.json`, and its own
`lint`, `format` and `format:check` scripts. oxlint and oxfmt use the nearest config for each file,
so root runs apply them too, and `xToken` is gone from the root `.oxlintrc.jsonc` overrides and the
root `check` script. Type-aware linting stays switched on from the root config (oxlint rejects
`options.typeAware` in a nested config), and the package's `lint` script passes `--type-aware`.

`sort-keys` is applied in `xToken`: five `oxlint --fix` passes (with only that rule on) took its
236 findings to 0, every change a pure reordering, with no spreads moved and no computed-key
tables in the package; `tsc` and all 323 Vitest files pass. What remains is 8
`no-misused-spread` and 1 `no-duplicate-type-constituents` warning. The widened configuration
this project settles on goes in `source/xToken/.oxlintrc.json`, not `.oxlintrc.jsonc`. The
measurements below predate this.

2026-12-18: `xToken` reports **zero** findings under its own config (stock oxlint plus `sort-keys`),
with `no-misused-spread` left on. Its 8 findings were all copies made by spreading a class instance
(`{ ...item }`), which silently turned each copy into a plain object typed as the class. A new
`common/cloneInstance.ts` copies an object while keeping its prototype, and replaces every such
spread; the clone tests now use `toStrictEqual` so they check the class too. The last
`no-duplicate-type-constituents` was a redundant `| undefined` on an optional parameter.

Measured 2026-11-10 on the P9 branches, over `xToken`'s 76 files:

- **Formatting is already perfect.** `oxfmt --check` is clean, as it now is for the whole tree.
- **247 findings** under the committed config: 236 `sort-keys`, plus 9
  `no-unsafe-enum-comparison`, 1 `no-duplicate-type-constituents`, 1
  `switch-exhaustiveness-check`.
- **255** on oxlint's actual defaults, i.e. adding the `unicorn` and `oxc` plugins and switching
  the `correctness` category on. The 8 new ones are all `no-misused-spread`, which the old ESLint
  config switched off deliberately: this code spreads token class instances into modified props
  objects (`{ ...pToken, externalId }`) and losing the prototype is the intent. At `correctness`
  only, `unicorn` contributes 0 and `oxc` 1 repo-wide.
- **1376** with every non-nursery category on (49 distinct rules): eslint 672, typescript 306,
  import 215, unicorn 169, oxc 14.

So the gap is small on stock defaults and large only if every category is switched on. Most of
that 1376 comes from rules that contradict conventions this repo has already chosen, and those
are the easy "no" decisions:

| rule                                                                                           | n   | why not                                                         |
| ---------------------------------------------------------------------------------------------- | --- | --------------------------------------------------------------- |
| `import/no-relative-parent-imports`                                                            | 140 | the codebase imports by relative path by design                 |
| `eslint/sort-imports`                                                                          | 139 | sorts by binding name; oxfmt's `sortImports` owns ordering (P9) |
| `eslint/no-undefined`                                                                          | 96  | `undefined` is used deliberately throughout the token model     |
| `typescript/prefer-readonly-parameter-types`                                                   | 78  | known to be very noisy                                          |
| `unicorn/filename-case`                                                                        | 74  | wants kebab-case; `AGENTS.md` mandates camelCase                |
| `import/no-named-export`                                                                       | 70  | the whole public surface is named exports                       |
| `eslint/one-var`, `no-ternary`, `no-magic-numbers`, `max-lines-per-function`, `max-statements` | 139 | style opinions, not defects                                     |

The candidates actually worth a decision are a much shorter list: `consistent-type-imports` (101,
auto-fixable), `explicit-member-accessibility` (59), `unicorn/switch-case-braces` (50,
auto-fixable), `no-unsafe-type-assertion` (35), `unicorn/no-zero-fractions` (18),
`init-declarations` (18), `func-style` (16), `consistent-type-exports` (10),
`unicorn/text-encoding-identifier-case` (6).

`sort-keys` alone is 236 of the current 247, and 1285 of the repo's 1785. **Decision: adopt it
and apply the fixer.** That was checked rather than assumed, on a scratch copy of the tree with
every other rule switched off (measured 2026-11-10):

- Iterating `oxlint --fix` takes the repo from **1285 findings to 7**, rewriting 134 files. One
  pass is not enough: the fixer handles one object per pass, so a single run only reaches 257.
  It converges after four passes.
- Afterwards `tsc` is clean, Jest passes 265 suites / 9768 tests including all **68 snapshots**,
  and Jasmine passes 336 specs.
- **Object spreads are never reordered.** The only `...` lines the fixer touched were array
  spreads inside a property value that moved as a unit, so the deliberate
  `{ ...pToken, externalId }` pattern is untouched. That was the main semantic risk and it is
  not real.

The 7 that survive are all **computed-key tables**, in four files: `wellformedness/ContentChecker.ts`
(3), `wellformedness/checkMap.ts` (1), `conformance/@test/data/expectedCodes.ts` (2) and
`conformance/@test/build/buildTestData.ts` (1). The fixer cannot reorder `[ELEMENT_START_PTOKEN]:`
style keys because it cannot know the constant's value, and no option waives them: oxlint's
`sort-keys` accepts only `caseSensitive`, `natural`, `minKeys` and `allowLineSeparatedGroups` --
there is no `ignoreComputedKeys` (that option exists in ESLint, not here), and
`allowLineSeparatedGroups: true` still leaves all 7. They want 7
`oxlint-disable-next-line sort-keys` comments, which is the right answer regardless: those tables
are ordered by XML spec production order with comment-grouped sections, and sorting them by
constant name would destroy real information.

Also still open: `sort-keys` is currently scoped to the strict file set only, so `basic` and
`valid` are exempt. Widening it is part of this project.

### Next actions

- [ ] Apply the `sort-keys` fixer to the rest of the repo (done for `xToken`), in its own commit: run `oxlint --fix` to
      convergence (four passes), then `oxfmt`, then add the 7 `oxlint-disable-next-line`
      comments with a one-line reason each. Verified safe; see above.
- [ ] Decide whether `sort-keys` should also cover `basic` and `valid`, which it exempts today.
- [ ] Triage the shortlist above rule by rule; widen `.oxlintrc.jsonc` to match, recording the
      deliberate exclusions and their reasons the way the current config already does.
- [x] Fix the residue in `xToken` so it reports zero, including the 9 `no-unsafe-enum-comparison`
      and the 1 `switch-exhaustiveness-check` it reports today.
- [x] Decide whether `no-misused-spread` stays off, or whether the token-spreading pattern should
      be expressed in a way that does not need the rule off. It stays on; see 2026-12-18 above.
- [ ] Only then consider holding other modules to the same bar.

## P15: Make the suite safe for shared-worker (`isolate: false`) runs

### Goal

Make the test suite pass without Vitest's per-file isolation. `isolate: false` lets
one worker reuse its module registry across files; it is Vitest's recommended fastest
mode and makes watch reruns cheaper. Today the suite depends on a fresh module
registry per file, which hides shared mutable state; that also makes test order
matter and makes leaks easy to miss.

Depends on P10. If P10 does not land, this stays shelved, or is re-scoped to
whatever runner replaces Jest.

### Done when

- `npx vitest run --no-isolate` passes every suite, with and without coverage.
- The same run passes with shuffled file/test order.
- Any deliberately process-wide module state is identified and reset or owned;
  there are no order-dependent tests left.
- The result, including whether `isolate: false` is then adopted in the Vitest
  config, is recorded in the P10 migration report (`doc/vitestMigration.md`). If
  the speed gain is not worth it, the leaks are still fixed and the choice is
  written down.

### Current state

Not started. Measured 2026-11-11 on the P10 branch: the normal isolated run passes
265 files / 9768 tests, while `npx vitest run --no-isolate` fails **46 files / 181
tests** in about 57 s. The failures have not been triaged yet; likely causes are
module-level mutable singletons, `vi.mock` state shared between files, and helpers
that cache per-file data.

### Next actions

- [ ] Capture the 46 failing files and group them by cause.
- [ ] Fix shared helpers first (anything under `@test/helper`) if they are
      implicated, then the individual specs.
- [ ] Re-run `--no-isolate` after each group and track the failing-file count.
- [ ] Add a shuffled-order run (`--sequence.shuffle`) to verification.
- [ ] Decide whether to set `isolate: false` in the Vitest config, and record the
      result in `doc/vitestMigration.md`.

## P16: Evaluate Nx on top of the pnpm workspace

### Goal

Get the build/test optimizations P12 called a "nice to have": `nx affected` in CI and local
caching of lint, format and test runs. Nx layers onto the pnpm workspace without changing it
(projects are inferred from `pnpm-workspace.yaml` and each `package.json`), so it adds no
boundary enforcement; that stays with pnpm, `exports` and dependency-cruiser (P12).

Split out of P12 on 2026-12-02. Not worth doing while only xToken is a package: Nx would see
two projects (the root and `@tiramisu-xml/xtoken`), and the root's Vitest run covers
`source/**`, xToken's tests included, so any xToken change would rerun the whole suite.
Revisit once `basic` (and ideally `pToken` / `token`) are packages with their own test scripts.

### Done when

- Nx is installed at an exact version, with an `nx.json` whose `targetDefaults` mark the
  cacheable targets with their `inputs` / `outputs`, and `.nx/cache` and
  `.nx/workspace-data` are git-ignored; or the decision not to adopt it is recorded here.
- If adopted: CI runs `nx affected` (checkout `fetch-depth: 0`, `nrwl/nx-set-shas`), and
  `AGENTS.md` documents the commands.

### Current state

Not started.

### Next actions

- On a throwaway branch, run `pnpm dlx nx init` and `nx graph` to check that Nx builds its
  project graph under TypeScript 7.0, which has no JavaScript API (the same problem
  dependency-cruiser hit in P12). Decline Nx Cloud, the `@nx/js` plugin and TS
  project-references sync.
- Give each package its own test target (scoped `vitest run` or Vitest `projects`), so
  `affected` and caching have per-project work to skip.
- Measure CI time with and without `affected` before deciding.

## P1: Finish the `basic` extractor rewrite

**Goal:** Replace the legacy extractor classes with the `ExtractorNew` design, so
there is one extractor implementation and one set of tests.

**Done when:** `source/basic/extractor` contains only the new implementation, all
callers use it, and the Jest suite passes.

**Current state:** `ExtractorNew.ts` and `SpaceExtractorNew.ts` exist but are
incomplete. The legacy `Extractor.ts` and `SpaceExtractor.ts` are still the ones
used by the rest of the module.

**Next actions:**

- [ ] Finish `ExtractorNew` and `SpaceExtractorNew` and add their Jest specs.
- [ ] Port the remaining extractors (All, Char, Digit, Match, MultiMatch, Peek, Word).
- [ ] Switch `defaultExtractors.ts` to the new classes.
- [ ] Delete the legacy files and run `npm run vitest:all`.

**Notes:** `source/basic/RANGES.md` records the open questions about ranges in
segments, and `source/basic/README.md` documents the token model.

## P2: Support documents larger than memory

**Goal:** Make the streaming pipeline usable for documents that cannot be held in
memory, as promised in the README.

**Done when:** A documented entry point can process a large document with bounded
memory, and a benchmark or test exercises that path.

**Current state:** The pipeline is stream-shaped, but `STokenSource` and parts of
the parsing/expansion path may retain the full document text.

**Next actions:**

- [ ] Identify every place that buffers the full document.
- [ ] Define the memory and back-pressure contract for the stream entry point.
- [ ] Add a repeatable large-input benchmark.

## P3: Browser build

**Goal:** Make the toolkit usable in the browser as well as Node, as promised in
the README.

**Done when:** A browser bundle can parse and process a document in a browser test,
with no Node-only APIs on the core path.

**Current state:** The core still depends on Node-oriented pieces (for example
`stream` and `iconv-lite`) and there is no browser entry point or build.

**Next actions:**

- [ ] Define supported environments and the intended browser entry point.
- [ ] Inventory Node-only dependencies and decide replacements or adapters.
- [ ] Add a minimal browser smoke test and a bundling step.

## P4: Consolidate the test suites on Vitest

**Goal:** Have one test runner, so there is one convention and one command.

**Done when:** No Jasmine specs remain, `build/jasmine.json` is removed, and
`npm test` runs the Vitest suite.

**Current state:** Done on 2026-12-02. This item absorbed P11 ("Kill jasmine, move those
to vitest"), which duplicated it.

All 58 Jasmine specs are now Vitest specs in place (`source/simpleobj`'s one
moved into a new `@test/`), and all 336 tests pass. `npm run vitest:all` runs 323 files /
10104 tests (265 / 9768 before, plus the 336). Jasmine, `@types/jasmine`, nodemon,
`build/jasmine.json`, the `test:jasmine` script and its CI job are gone, and `npm test` is
`vitest --watch`.

The port followed P10's conventions: `done` callbacks became promises, `jasmine.createSpy`
became `vi.fn()`, and `spyOn` became `vi.spyOn(...).mockImplementation(() => undefined)`
(Jasmine spies stub by default; Vitest's call through). The two custom matchers from
`beforeJasmine.ts` now live, typed, in `source/pToken/@test/helper/matchers.ts` with their spec
beside them. Typing them made 144 `// @ts-expect-error 2329/matchers` comments in pToken specs
unnecessary, so those were removed. The build scripts no longer pass
`--no-experimental-strip-types`; both produce byte-identical output without it.

Coverage is unchanged (98.09 / 98.31 / 98.46 / 98.08), because `vitest.config.mts` measures only
a curated list of modules and `token`, most of `expand`, `node` and `simpleobj` are not on it.
The ported specs exercise them, but adding them to that list is a separate decision.

**Next actions:**

- [x] Inventory the remaining Jasmine files and their helpers.
- [x] Port them to `@test/*.jest.ts`, keeping the existing coverage.
- [x] Rename every `*.jest.ts` spec to `*.test.ts` now that `.test.ts` is free (open from P10).
- [x] Remove the Jasmine config, nodemon script, and the `--no-experimental-strip-types` workaround.
- [x] Update `AGENTS.md` and the README once the switch is complete.

**Notes:** Coverage scope is left open and does not block `done`.

## P5: Toolchain modernization

**Goal:** A predictable toolchain with a supported Node version and a green
type-check/lint baseline.

**Done when:** The documented Node version is supported, `npm run check:types` is
green, and every npm script points at paths that exist.

**Current state:** The project is used on Node 26 but was written for Node 17-era
tooling. `check:types` fails on `source/node/@test/data/flatDocs.json`, the `check`
script references the removed `source/stringify` directory, and lint has a large
pre-existing error baseline.

**Next actions:**

- [ ] Decide and document the supported Node version(s).
- [ ] Fix or exclude the `flatDocs.json` type-check failure.
- [ ] Repair or remove the stale scripts (`check`, `lint:all`, `build:locale`).
- [ ] Reduce the lint baseline, starting with `source/basic` and `source/valid`.

## P6: Documentation and public API

**Goal:** A newcomer can understand what the project is, how the pipeline fits
together, and which APIs are public.

**Done when:** The root README explains the project and the architecture, and each
subsystem README is current.

**Current state:** The root README is mostly a title and a goals list ("What Is It"
is empty). Some subsystem docs are stale; for example, `source/conformance/README.md`
still describes a Jasmine `.test.ts` file.

**Next actions:**

- [ ] Write the root architecture overview: modules, data flow, and entry points.
- [ ] Update the conformance and node READMEs to match the current Jest layout.
- [ ] Document the public API surface and what is internal.

## P17 to P28: One module per workspace package

Each project makes one module a package, following "Workspace packages" in `AGENTS.md`.
P12 has the reasoning behind the approach.

**Done when** (each project): the module is a package with `exports`, every module that
imports it declares it, its aliases are gone, its entries in
`.dependency-cruiser-known-violations.json` are fixed and the baseline regenerated, and the
checks under "Definition of done" in `AGENTS.md` pass.

The order below follows the imports: a module's dependencies mostly come before it. Imports
of a module that is not yet a package stay on aliases, unenforced, until it becomes one.
Baseline violations are counted by the importing file, out of 168.

## P17: Make `basic` a workspace package

Imports no other module, so it goes first. Declare it in `source/xToken/package.json`. It
is also the first module with a test helper (`basic-test`), so decide here how helpers are
shared: alias-only for tests, or a test-helper subpath in `exports`. Baseline violations: 13.

**Current state** (2026-12-18): done. `source/basic` is `@tiramisu-xml/basic`, declared by the
root package and by `xToken`; the `basic` and `basic-test` aliases are gone and 476 importers
use the package name.

- Test helpers: a `./test` subpath in `exports` (`@tiramisu-xml/basic/test`), so they resolve
  the same way as the package itself; `test-helpers-only-from-tests` still keeps them out of
  non-test code. P18 and later follow the same pattern.
- The 13 baseline violations were `basic` files importing `basic`'s own `index.ts`; they now
  import the defining files directly (tests too, since the alias is gone).
- dependency-cruiser now resolves through `exports` (`enhancedResolveOptions`), so the subpath
  resolves and a deep import such as `@tiramisu-xml/basic/util/range` is reported as
  unresolvable. The baseline is down from 168 to 155.
- Verified: 324 spec files / 10118 tests pass, coverage unchanged (98.09 / 98.31 / 98.46 /
  98.08); `check:types`, `check:deps`, `lint:ci` and xToken's `lint` / `format:check` clean;
  oxlint findings on the touched files identical to `main`; `build:flat` and `build:xmlconf`
  run (only the known stale `xmlconf.json` difference).

## P18: Make `token` a workspace package

Imports `basic` and `pToken`; `pToken` imports it back, so plan this together with P19. Its
test helper (`token-test`) is used by `xToken` and `valid` tests, so it needs the helper
decision from P17. Baseline violations: 47.

## P19: Make `pToken` a workspace package

Imports `basic` and `token` (see P18). `expand/@test/EntityExpander.test.ts` imports its
internals as module namespaces for spying, which needs a decision. Baseline violations: 87.

`pToken/util/externalIdToEntityId.ts` does not follow `EntityId`'s rule (see `basic/README.md`):
its `valueToString()` returns `''` for a missing literal, so a missing public identifier, and a
missing system identifier when there is no external identifier at all, become `''` instead of
`undefined`.

## P20: Make `attFixer` a workspace package

Imports `basic`, `pToken` and `token`. Baseline violations: 3.

## P21: Make `flat` a workspace package

Imports `basic`, `pToken` and `token`; its tests also import `wellformedness`. Baseline
violations: none.

## P22: Make `wellformedness` a workspace package

Imports `basic`, `pToken` and `token`; its tests also import `node`, which imports it
back. Baseline violations: 9.

## P23: Make `expand` a workspace package

Imports `basic`, `pToken` and `token`; its tests also import `node` and `wellformedness`.
Baseline violations: 6.

## P24: Make `valid` a workspace package

Imports `attFixer`, `basic`, `pToken` and `token`; its tests also import `node`. Baseline
violations: none.

## P25: Make `node` a workspace package

Imports most other modules, so it goes after them. Baseline violations: 1.

## P26: Make `simpleobj` a workspace package

Imports `xToken`; its tests also import `basic` and `node`. It has no `index.ts` to export
yet. Baseline violations: none.

## P27: Make `demo` a workspace package

Imports `basic`, `pToken` and `token`; its tests also import `node`. It has no `index.ts`,
so decide what, if anything, it exports. Baseline violations: none.

## P28: Make `conformance` a workspace package

Only tests import other modules, and it has no `index.ts`. Decide first whether it should
be a package at all. Baseline violations: 2.

## P29: Polish and reorganize `basic`

### Goal

Bring `basic` up to the standard of `xToken`: clean, consistently named and arranged code
that could be shipped, with a public surface (its `index.ts`) that contains only what other
modules should use.

Decided (2026-12-18): polish `basic` in place, after P17 has made it a package, rather than
building a new package (for example `foundation`) and migrating approved code into it. The
package boundary lets the internals be rearranged without touching the importers, and
keeps the import rewrite of P17 a mechanical change on its own. A side-by-side package is
worth it only where the new API cannot be shared with the old callers.

### Done when

`basic` is formatting- and lint-clean under its own `.oxlintrc.jsonc` and `.oxfmtrc.json`
with no unpolished-files override left, its tests follow the one-`expect`, setup / work / expect
rules, and its `README.md` describes what it holds.

### Current state

Decided (2026-12-18): keep the name `basic`. Leave `extractor/*New.ts` as it is (P1 decides
its future). Apply the stricter lint rules file by file.

- `basic` has its own `.oxlintrc.jsonc` and `.oxfmtrc.json`, and `lint` (`--max-warnings 0`)
  / `format` / `format:check` scripts. The root `.oxlintrc.jsonc` no longer configures it.
- Lint rules, decided 2026-12-18: stricter than xToken's (P30 revisits xToken). oxlint has no
  "recommended" preset, only categories, and only `correctness` is on by default, so:
   - the `correctness`, `suspicious` and `pedantic` categories are on, as errors, plus the `import`
     plugin;
   - named from `restriction` and `style`: `no-explicit-any`, `no-var`, `no-namespace`,
     `no-require-imports`, `no-empty-object-type`, `prefer-const`, `prefer-rest-params`,
     `prefer-spread`, `import/no-duplicates`;
   - plus `sort-keys` and the test-helper import rule;
   - no rule in those categories is off for polished files, so they are held to
     `max-lines` (300), `max-lines-per-function` (50) and `no-inline-comments` too.

   This covers the import and recommended-type-checked rules `basic` had in the root config.

- One override switches off, for every file except those in its `excludeFiles` (the polished
  files, none yet), the 43 rules that report anywhere in `basic`. oxlint overrides cannot set
  `categories`, hence the rule list.
- Measured against the full rules (2026-12-18): 689 findings, 391 of them `sort-keys`, 79
  `no-underscore-dangle`, 30 `no-unsafe-type-assertion`.
- `RANGES.md` is excluded from oxfmt, which would flatten its ASCII-art ranges.

### Next actions

- Polish files and add each to the override's `excludeFiles`. Small, self-contained ones first
  (`type/version.ts`, `token/`, the small `util/` files), then `sToken/` and `extractor/`.
- Bring each test file in with its source file, under the one-`expect` and setup / work /
  expect rules.
- Review the exports of `index.ts`. Used by no other module: `getSTokenStartOffset`,
  `isSToken`, `makeOffset`, `isRestrictedChar`, `ExtractorMap`, `ProblemConstructor`,
  `ProblemParam`.
- Problem `source` values are mid-transition; `basic/README.md` describes where they are
  heading (upper case: `WELLFORMED`, `SYNTAX`). `wellformedness` still sets `'wellformed'`.
- Decide the `source` value for validity problems: `valid`'s `Error` and `Warning` use
  `'VALID'`, and its `ValidityError` (not yet used outside its test) uses
  `'VALIDITY_CONSTRAINT'`.
- `wellformedness/error/wellFormedError.ts` uses 116 fatal codes in 3000-3999, a range the code
  table in `basic/README.md` does not cover (also from the earlier, unfinished cleanup).
  Renumber them or document the range.
- When the list covers every file, drop the override.

## P30: Widen `xToken`'s lint rules to match `basic`'s

### Goal

`xToken`'s `.oxlintrc.json` is stock oxlint plus `sort-keys`, which turns on only the
`correctness` category. It leaves out rules the rest of the repo relies on, such as
`no-explicit-any` and the `no-unsafe-*` family. P29 gave `basic` a wider set (see its
"Current state"); `xToken` should be held to the same rules, so it stays the reference.

### Done when

`xToken`'s `.oxlintrc.json` has the same rules as `basic`'s (without its unpolished-files
override), and `pnpm -F @tiramisu-xml/xtoken lint` is clean.

### Current state

Not started. Measured 2026-12-18 with `suspicious` and `pedantic` on top of the current
config:

- `suspicious`: 53 findings, 38 `no-unsafe-type-assertion`, 9 `no-unsafe-enum-comparison`,
  4 `no-new`.
- `pedantic`: 112 findings, mostly `prefer-readonly-parameter-types` (71) and
  `max-lines-per-function` (24), both off in `basic`'s set. None from the `no-unsafe-*`
  rules.

### Next actions

- Copy `basic`'s rules into `xToken`'s config and fix what they report.
