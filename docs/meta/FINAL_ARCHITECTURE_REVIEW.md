# Final Architecture Review

**Repo:** child-agent-foundation
**Review date:** 2026-04-24
**Scope:** architecture and repository coherence after normalizing `@child-agent/spec` into `packages/spec`
**Verdict:** READY_WITH_MINOR_FOLLOW_UP

## 1. Repository Coherence

The repository now matches its documented package model.

Current workspace packages:

| Package | Path | Status |
| --- | --- | --- |
| `@child-agent/spec` | `packages/spec` | Real workspace package, contains spec markdown and package manifest |
| `@child-agent/core` | `packages/core` | Real workspace package, governed runtime contracts and deterministic skeletons |
| `@child-agent/evals` | `packages/evals` | Real workspace package, scenario fixtures and scorecard |
| `@child-agent/shared` | `packages/shared` | Real workspace package, neutral shared vocabulary |

`pnpm-workspace.yaml` uses `packages/*`, and `pnpm list -r --depth -1` recognizes `@child-agent/spec` at `packages/spec`. `pnpm-lock.yaml` also has `packages/spec` as an importer. That is the correct integration point for a markdown-first spec package with no runtime dependencies.

There are no remaining markdown spec files sitting directly under `packages/`; the top-level `packages/` directory now contains only package folders.

The main architecture docs are aligned with the real layout:

- `README.md` describes `packages/spec`, `packages/core`, `packages/evals`, and `packages/shared`.
- `docs/architecture.md` uses `packages/spec` as the policy source of truth.
- `docs/repo-boundaries.md` lists `packages/spec` as the spec boundary.
- `docs/spec-overview.md` says the spec lives in `packages/spec`.
- `packages/core/contracts.md` references spec files through `packages/spec/...`.

Assessment: coherent.

## 2. Package Boundary Quality

### `packages/spec`

Purpose clarity: strong. The package is the authoritative markdown source for rules, policy, safety posture, privacy, voice behavior, parent governance, compliance posture, and MVP scope.

Boundary cleanliness: good. It is content-only and has no runtime dependencies. It does not import from downstream implementation packages.

Belongs in foundation: yes. The repo is explicitly spec-first, and the spec package is the correct source of truth for behavior.

Product-shaped assumptions: acceptable for a foundation spec. Some documents refer to downstream surfaces and review gates. Those are not implementation leakage; they define constraints that consumers must obey. The one wording concern was historical surface-specific wording in `packages/spec/mvp-scope.md`. It was not a blocker, but it was worth tightening in a documentation pass.

### `packages/core`

Purpose clarity: strong. `packages/core/contracts.md` gives a detailed contract map and clearly separates ROOT_API, SUBPATH_API, and INTERNAL_ONLY areas.

Boundary cleanliness: strong. `@child-agent/core` depends only on `@child-agent/shared`. There are no provider, telemetry, persistence, UI, or runtime-platform dependencies.

Belongs in foundation: yes. It is the governed runtime contract package and the main executable foundation layer.

Product-shaped assumptions: low. The core uses surface concepts only as platform-neutral enum values and decision context. Provider integrations remain interfaces or are intentionally absent.

One API note: the root response barrel exports deterministic rule helpers through `packages/core/src/response/index.ts`. This appears intentional in the current contract model, but it is a slightly broader ROOT_API than a pure interface-only surface. It is safe now because it is documented and tested, but future additions should avoid exporting helper rules by default.

### `packages/evals`

Purpose clarity: good. It contains scenario JSON fixtures and an MVP scorecard.

Boundary cleanliness: good. It has no runtime dependencies and no product code.

Belongs in foundation: yes. Shared eval scenarios are an appropriate foundation artifact because they validate spec behavior across consumers.

Product-shaped assumptions: low. The package delegates runners to consumers or CI, which is correct. It is intentionally fixture-only.

Future publish note: if `@child-agent/evals` is ever published, it will need an explicit consumption contract for JSON fixtures, likely via `exports` or `files`. That is not needed for the current standalone repo.

### `packages/shared`

Purpose clarity: good. It contains neutral vocabulary: age bands, languages, surfaces, modalities, response modes, risk categories, capability types, and voice policy constants.

Boundary cleanliness: mostly clean. It has no dependencies and is consumed by `packages/core`. Product-specific configuration is not exported from the package root.

Belongs in foundation: yes. Shared vocabulary belongs in the foundation as long as it remains neutral and small.

Product-shaped assumptions: limited and controlled. `ChildProfile`, `ParentGovernanceSettings`, `GovernanceChannel`, and reference defaults exist in source but are not exported from the root barrel. `docs/public-api.md` now classifies the `REFERENCE_*` constants as INTERNAL_ONLY, which resolves a prior documentation gap.

Remaining concern: `docs/repo-boundaries.md` still says `packages/shared` is "under audit." That is not structurally wrong, but it now reads stale because `packages/shared` is a real package, root-exported, documented, and consumed by core. This is a minor documentation follow-up.

## 3. Public API And Internal Boundary Quality

### ROOT_API

`@child-agent/core` root exports:

- `policy`
- `profiles`
- `session`
- `safety`
- `events`
- `voice`
- `response`
- `orchestration`
- `output`

These match `docs/public-api.md` and `packages/core/contracts.md`.

`@child-agent/shared` root exports only the documented neutral types and constants. Pending or reference-config items remain excluded from the root barrel.

Assessment: intentional and coherent.

### SUBPATH_API

`@child-agent/core` subpaths are declared consistently in `packages/core/package.json`, `tsconfig.base.json`, `docs/public-api.md`, and `packages/core/contracts.md`:

- `render`
- `text`
- `audio`
- `presentation`
- `catalog`
- `text-realization`
- `audio-realization`
- `bundle`

These are correctly unavailable from the root barrel. The subpath boundary is clear enough for current development.

Assessment: coherent.

### INTERNAL_ONLY

The documented internal-only helpers are not exported from the package root or package subpaths:

- policy normalization, keywords, signals, and classification rule builder
- event mapping helpers
- `createDefaultOrchestrationDependencies`
- memory contracts
- shared reference defaults

The code still uses TypeScript source files directly, so internal files are physically present in the repo. That is normal for local development, but not a publish boundary. Before npm publishing, package `exports` and built output must become the enforcement boundary.

Assessment: good for local and repository use; not yet a publish-grade encapsulation boundary.

### Surface Breadth

The current public surface is slightly broad in `@child-agent/core` because deterministic implementation helpers and constants are exported alongside interfaces. This is acceptable for an early foundation package because the repo intentionally provides deterministic baseline behavior. The guardrail is already documented: do not broaden exports casually.

No current surface looks dangerously leaky.

## 4. Documentation Quality

The documentation is good enough for a standalone foundation repo.

Strong points:

- `README.md` clearly states this is the reusable foundation layer.
- `docs/architecture.md` accurately describes package layers and dependency direction.
- `docs/public-api.md` gives useful ROOT_API, SUBPATH_API, and INTERNAL_ONLY classifications.
- `docs/repo-boundaries.md` clearly excludes downstream implementation concerns.
- `docs/spec-overview.md` maps spec documents to enforcing core modules.
- `docs/testing.md` explains local validation and the eval fixture role.
- `packages/core/contracts.md` is detailed enough to orient a new maintainer.

Minor documentation issues:

- `CONTRIBUTING.md` still says to read or update spec documents in `packages/`; it should now say `packages/spec`.
- `AGENTS.md` says `packages/spec (markdown files in packages/)`; the parenthetical should now say `packages/spec`.
- `docs/repo-boundaries.md` says `packages/shared` is "under audit." If the intent is now confirmed foundation membership, that wording should be retired or narrowed to the specific pending shared types.
- `FOUNDATION_REPO_AUDIT.md` predates the spec normalization and still contains historical findings about flat `packages/` spec files. It is useful as an audit snapshot, but readers should treat this final review as the newer source.

None of these documentation issues contradict the main README and architecture docs enough to block foundation readiness.

## 5. Standalone Foundation Readiness

### Standalone GitHub Foundation Repo

Ready with minor follow-up.

The repository is structurally standalone, validates cleanly, has no product-shell code, and has coherent package boundaries. The placeholder license prevents treating it as a finished public-release artifact, but it does not undermine the architecture.

### Local Development Foundation Repo

Ready.

`pnpm install`, `pnpm typecheck`, and `pnpm test` pass. The workspace detects all five projects: root plus four packages.

### Future Publish Candidate

Not publish-ready yet, by design.

Publish-readiness requires separate release work:

- replace the placeholder license
- decide whether packages should remain private until the release pipeline exists
- add build output and update exports away from raw `.ts` source paths
- define package consumption contracts for markdown specs and eval JSON fixtures
- define versioning and release strategy

These are release engineering tasks, not architecture blockers.

## 6. Risks

### Blockers

None for architecture coherence, local development, or standalone foundation-repo structure.

Release blockers, if the next step is public release or npm publishing:

| Risk | Scope | Why it matters |
| --- | --- | --- |
| Placeholder `LICENSE` | Public release | The repo explicitly does not declare an open-source license yet. |
| Package exports point at `.ts` source | npm publishing | Raw TypeScript exports are fine for this workspace, but not a complete npm consumer contract. |
| `@child-agent/spec` and `@child-agent/evals` lack explicit asset consumption contracts | npm publishing | Markdown and JSON packages need clear `exports` or `files` behavior before publishing. |

### Non-Blockers

| Risk | Scope | Assessment |
| --- | --- | --- |
| `CONTRIBUTING.md` still references `packages/` for specs | Documentation | Minor stale path after normalization; update to `packages/spec`. |
| `AGENTS.md` has stale parenthetical for spec markdown location | Documentation | Minor stale path; does not affect code or package behavior. |
| `packages/shared` still described as "under audit" | Documentation/API stewardship | Fine if intentional, but stale if shared is now accepted as foundation. |
| `@child-agent/core` ROOT_API includes deterministic helper functions | API breadth | Acceptable now because deterministic baseline behavior is part of the foundation, but future exports should stay conservative. |
| `packages/spec/mvp-scope.md` had historical surface-specific wording | Spec wording | Historical wording, not implementation leakage. Tighten when updating spec docs. |
| Vitest emits Vite CJS deprecation warning | Tooling | Test suite passes; warning is non-fatal. |

### Future Improvements

| Improvement | Why it can wait |
| --- | --- |
| Build pipeline and `dist/` exports | Needed for npm publishing, not for local foundation development. |
| Versioning/release workflow | Needed before release automation, not for architecture readiness. |
| Eval runner package or script | Consumers can use fixtures today; a runner can be added when evaluation requirements harden. |
| More explicit `@child-agent/spec` package README or exports | Useful before external package consumption; not needed for workspace recognition. |

## 7. Final Verdict

READY_WITH_MINOR_FOLLOW_UP

The repository is coherent and clean as a standalone foundation repo after the spec normalization. `@child-agent/spec` is now a real workspace package, the package model matches the documentation, core/shared/evals boundaries are clean, and validation passes.

The remaining work is small and mostly documentation/release readiness. There are no architecture blockers.

## 8. Top 3 Next Steps

1. Update stale documentation references in `CONTRIBUTING.md` and `AGENTS.md` from flat `packages/` spec wording to `packages/spec`.
2. Resolve the license before any public release or external contribution flow.
3. Decide the future publish contract for `@child-agent/spec` and `@child-agent/evals` assets, without adding publish tooling until release is actually planned.

## 9. Validation

Commands run on 2026-04-24:

| Command | Result | Notes |
| --- | --- | --- |
| `env CI=true pnpm install --frozen-lockfile` | Passed | Scope: all 5 workspace projects. Dependencies restored after sandboxed DNS failure. |
| `pnpm typecheck` | Passed | Typechecked `packages/shared` and `packages/core`. |
| `pnpm test` | Passed | 15 test files, 148 tests passed. Vitest emitted a non-fatal Vite CJS deprecation warning. |
