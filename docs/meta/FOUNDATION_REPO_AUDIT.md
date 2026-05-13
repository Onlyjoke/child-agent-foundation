# Foundation Repo Audit

**Repo:** child-agent-foundation  
**Date:** 2026-04-21  
**Auditor:** automated post-extraction audit  
**Verdict:** HEALTHY_WITH_MINOR_FIXES

---

## 1. Repository Identity

The repo reads clearly as a public foundation. README.md opens with:

> "This repository contains the reusable foundation layer only."

The description in `package.json` is appropriate:

> "Public foundation packages for a child-safe AI agent system."

`AGENTS.md`, `CONTRIBUTING.md`, `docs/architecture.md`, and `docs/repo-boundaries.md` are all consistent in scoping this repo as foundation-only.

**No wording was found that reads as a mixed implementation monorepo.**

The only caveat: `AGENTS.md` lists `packages/shared (after audit)` as a "Public foundation candidate" rather than a confirmed member. This is a minor notation inconsistency — `packages/shared` is already present, actively exported, and consumed by `packages/core`. The parenthetical should be resolved or removed.

---

## 2. Package Boundary Health

### `packages/` (spec)

| Criterion | Assessment |
|---|---|
| Belongs in public foundation | Yes. Policy documents are the authoritative behavioral source of truth. |
| Self-contained | Yes. Pure markdown; no code dependencies. |
| Product-shaped assumptions | None found. Documents correctly describe foundation behavior and defer non-foundation concerns to downstream consumers. |
| Docs/exports coherent | Yes. `docs/spec-overview.md` maps each document to the module that enforces it. |

No issues found.

### `packages/core`

| Criterion | Assessment |
|---|---|
| Belongs in public foundation | Yes. Governed runtime contracts are the core foundation artifact. |
| Self-contained | Yes. Only dependency is `@child-agent/shared` (workspace). No external product dependencies. |
| Product-shaped assumptions | None found. All platform-specific concerns (LLM, voice provider, persistence) are interfaces only — never implemented. |
| Docs/exports coherent | Yes. `contracts.md`, `README.md`, root barrel, and subpath exports are all consistent with `docs/public-api.md`. |

**Minor finding:** `createDefaultOrchestrationDependencies` is documented as INTERNAL_ONLY in `docs/public-api.md` and `contracts.md`. Confirmed it does not appear in the root barrel or any subpath export. No action needed, but worth verifying it remains unexported as the module grows.

### `packages/evals`

| Criterion | Assessment |
|---|---|
| Belongs in public foundation | Yes. Scenario fixtures are directly tied to spec behavior. |
| Self-contained | Yes. JSON only; no implementation code. |
| Product-shaped assumptions | None found. |
| Docs/exports coherent | Partial. `package.json` declares no `exports` field and no `scripts`. This is acceptable for a data-only package but should be documented explicitly. `README.md` is minimal but sufficient. |

**Minor finding:** `packages/evals` `package.json` has no `exports`, `scripts`, or `peerDependencies`. This is coherent for a fixture-only package but external eval runners have no declared contract for how to consume these fixtures. This is acceptable for now; it becomes a blocker only before npm publishing.

### `packages/shared`

| Criterion | Assessment |
|---|---|
| Belongs in public foundation | Yes. Neutral vocabulary is foundational. |
| Self-contained | Yes. No dependencies. |
| Product-shaped assumptions | Partial — see findings below. |
| Docs/exports coherent | Partial — see findings below. |

**Findings:**

1. `REFERENCE_SURFACE_CAPABILITIES` and `REFERENCE_VOICE_INTERACTION_SUPPORT` are exported from `constants.ts` but **not re-exported from `index.ts`**. They are silently accessible via internal paths. This is intentional (the comment says "omitted from the package root public API") but they are not classified in `docs/public-api.md`. They need to be classified as INTERNAL_ONLY or given a documented reason for existing in `shared` rather than `core`.

2. `GOVERNANCE_CHANNELS`, `ChildProfile`, `ParentGovernanceSettings` exist in the package but are explicitly excluded from the root barrel with a comment marking them as "pending decision." This is correctly handled but the pending state has been open-ended. These are not blockers but need a resolution decision before npm publishing.

3. `GovernanceChannel` mirrors `InteractionSurface`. If they represent the same concept, this is a redundancy. If they represent different domain concepts, the distinction should be documented.

---

## 3. Public API Surface

The API classification system (ROOT_API / SUBPATH_API / INTERNAL_ONLY) is used consistently across:

- `docs/public-api.md`
- `packages/core/contracts.md`
- `packages/core/README.md`
- `packages/core/src/index.ts` (comments)
- `packages/shared/src/index.ts` (comments)

**Root barrel check (`@child-agent/core`):**

`src/index.ts` exports nine ROOT_API modules via `export *` from each:
- `policy`, `profiles`, `session`, `safety`, `events`, `voice`, `response`, `orchestration`, `output`

These match `docs/public-api.md` exactly. No SUBPATH_API or INTERNAL_ONLY symbols are re-exported through the root.

**INTERNAL_ONLY symbols check:**

The `memory` module is not re-exported at any path. The `types.ts` file (which contains `Brand`, `MaybePromise`, `MemoryWriteDecision`) is also not re-exported directly. Confirmed clean.

**`@child-agent/shared` root barrel:**

Correctly exports only classified ROOT_API symbols. The `ChildProfile`, `ParentGovernanceSettings`, `GovernanceChannel`, and `GOVERNANCE_CHANNELS` exclusion is documented in the index file.

**`REFERENCE_SURFACE_CAPABILITIES` and `REFERENCE_VOICE_INTERACTION_SUPPORT`** in `constants.ts` are not exported from the root barrel but are not classified in the public API docs. This is a documentation gap, not an export leak.

---

## 4. Dependency Cleanliness

| Check | Result |
|---|---|
| No downstream app dependencies | PASS — no such directories or imports found |
| No non-foundation imports | PASS — no telemetry, business, or experiment imports found |
| No stale paths to old private source | PASS — no references to a parent monorepo path found |
| `packages/core` dependencies | `@child-agent/shared: workspace:*` only — clean |
| `packages/shared` dependencies | None — clean |
| `packages/evals` dependencies | None declared — clean for a data-only package |
| `pnpm-workspace.yaml` | `packages: ["packages/*"]` — correct; includes foundation packages only |
| Root `package.json` | `"private": true` — correct for a monorepo root |
| `tsconfig.base.json` paths | Only maps `@child-agent/core` and `@child-agent/shared` — no product package paths |

**No dependency contamination found.**

One note: the workspace glob `packages/*` will also pick up the spec markdown directory (which is the `packages/` root itself, not a subdirectory). The spec documents sit directly in `packages/` while the actual packages (`core`, `shared`, `evals`) sit in `packages/core/`, etc. The workspace glob resolves correctly because pnpm only activates workspace members that have a `package.json`. The spec markdown files at `packages/*.md` are ignored. This is intentional and working correctly.

---

## 5. Documentation Health

| Doc | Present | Sufficient |
|---|---|---|
| `README.md` | Yes | Yes — clearly identifies the repo, its contents, non-contents, architecture, and getting started |
| `CONTRIBUTING.md` | Yes | Yes — covers priorities, working agreement, local commands, documentation expectations, and license note |
| `AGENTS.md` | Yes | Yes — internal agent workflow guide; appropriate for this repo |
| `docs/architecture.md` | Yes | Yes — covers layers, dependency direction, design principles |
| `docs/public-api.md` | Yes | Yes — ROOT_API / SUBPATH_API / INTERNAL_ONLY classifications are present and current |
| `docs/repo-boundaries.md` | Yes | Yes — clearly states what belongs and what does not |
| `docs/spec-overview.md` | Yes | Yes — maps spec documents to enforcing modules |
| `docs/testing.md` | Yes | Yes — covers commands, test structure, eval scenarios, coverage expectations |
| `packages/core/README.md` | Yes | Yes |
| `packages/core/contracts.md` | Yes | Yes |
| `packages/evals/README.md` | Yes | Minimal but sufficient for current state |

**Documentation gap:** `REFERENCE_SURFACE_CAPABILITIES`, `REFERENCE_VOICE_INTERACTION_SUPPORT`, `REFERENCE_CHILD_PROFILES`, and `GOVERNANCE_CHANNELS` are present in `packages/shared/src/constants.ts` but are not classified anywhere in `docs/public-api.md`. They need INTERNAL_ONLY classification or removal from `shared` into a more appropriate location.

**License gap (blocker for public release, not for standalone use):** `LICENSE` is a placeholder. `CONTRIBUTING.md` correctly calls this out. The repo is not ready for public release or external contributions until a real license is added.

---

## 6. Validation Health

All three validation commands executed against the current state of the repo.

| Command | Exit Code | Result |
|---|---|---|
| `pnpm install` | 0 | All 4 workspace projects resolved cleanly |
| `pnpm typecheck` | 0 | No type errors across `packages/core` and `packages/shared` |
| `pnpm test` | 0 | 148 tests across 15 test files — all passed |

One non-fatal deprecation warning was emitted by Vitest: `"The CJS build of Vite's Node API is deprecated"`. This is an upstream Vitest issue, not an extraction issue. It does not affect test results.

**No extraction fallout found in validation.**

---

## 7. Publish-Readiness vs Extract-Readiness

These are distinct states. This repo is in the second.

### Extract-readiness (standalone public GitHub repo)

**Status: READY**

The repo:
- has a coherent identity and purpose
- contains only the foundation packages
- has no product-shell contamination
- validates cleanly (`install`, `typecheck`, `test` all pass)
- is documented well enough for external readers to understand its purpose

The remaining issues (license placeholder, unclassified constants, `packages/shared` pending decisions) do not block it from being understood, cloned, and worked on by external contributors.

### npm publish-readiness

**Status: NOT READY**

Before publishing packages to npm, the following are required:

1. **Real license** — placeholder `LICENSE` must be replaced.
2. **Built outputs** — `package.json` exports currently point to `.ts` source files (`"./src/index.ts"`), not compiled `.js` outputs. A build step must be added and exports updated to point to `dist/`.
3. **Classification resolution** — `ChildProfile`, `ParentGovernanceSettings`, `GovernanceChannel`, `GOVERNANCE_CHANNELS`, `REFERENCE_SURFACE_CAPABILITIES`, `REFERENCE_VOICE_INTERACTION_SUPPORT`, `REFERENCE_CHILD_PROFILES` must be either classified and exported intentionally, or removed from `shared` before publishing.
4. **`packages/evals` exports** — if published, it needs an `exports` field declaring how its JSON fixtures are consumed.
5. **Version strategy** — all packages are `0.1.0`; a versioning strategy for coordinated releases must be decided.

---

## 8. Risk Register

### Real blockers (block npm publishing)

| Risk | Impact | Notes |
|---|---|---|
| Placeholder `LICENSE` | Cannot publish or accept external contributions legally | Must be resolved before public release |
| `package.json` exports point to `.ts` source | npm package consumers get raw TypeScript, not built JS | Needs a build step (`tsc` or a bundler) and `dist/` output before publishing |

### Non-blockers (acceptable for current standalone repo state)

| Risk | Impact | Notes |
|---|---|---|
| `packages/shared` has unclassified constants (`REFERENCE_*`, `GOVERNANCE_CHANNELS`) | Documentation gap; no export leak | Needs classification decision before publish |
| `ChildProfile`, `ParentGovernanceSettings`, `GovernanceChannel` pending | Potential API surface confusion | Currently excluded from root barrel; safe for now |
| `GovernanceChannel` and `InteractionSurface` are structurally identical | Conceptual redundancy | May indicate a naming decision deferred from extraction |
| `packages/evals` has no `exports` or `scripts` | No declared consumption contract | Acceptable for fixture-only package; needs attention before publishing |
| Vitest CJS deprecation warning | Noise; does not affect test results | Upstream issue; can be resolved by upgrading Vitest |
| `AGENTS.md` still marks `packages/shared` as "after audit" | Minor notation inconsistency | Update to reflect that shared is confirmed in-scope |

### Future work (can wait)

| Item | Notes |
|---|---|
| Build pipeline (`tsc` to `dist/`) | Not needed until npm publishing |
| Version strategy (changesets or manual) | Not needed until first release |
| Eval runner integration | Evals scenarios exist but no runner is wired up in this repo; consumers are expected to provide this |
| `memory` module public API decision | Currently INTERNAL_ONLY; the right state for now |
| Expand `packages/evals/README.md` | Minimal; acceptable for current state |

### Fragile temporary compromises

| Item | Notes |
|---|---|
| `package.json` exports pointing to `.ts` source files | Works inside the monorepo via `tsconfig.base.json` paths, but is not a valid npm publish configuration. This is an intentional temporary state. |
| `"private": true` at root | Prevents accidental npm publish of the root; correct. Individual package `package.json` files do not have `"private": true`, which means they could be accidentally published. Consider adding `"private": true` to each package `package.json` until a publish pipeline is ready. |

---

## 9. Readiness Verdict

**HEALTHY_WITH_MINOR_FIXES**

The extraction is structurally clean. The repo reads correctly as a public foundation. There is no product contamination. All validation passes. The public API surface is classified and coherent. The documentation is sufficient for external readers.

The fixes needed are:
1. Classification of unclassified constants in `packages/shared` (documentation gap)
2. Resolve `packages/shared (after audit)` notation in `AGENTS.md`
3. Add `"private": true` to each package `package.json` as a safety measure until the publish pipeline exists

None of these are extraction issues. They are post-extraction housekeeping.

The two real blockers (license, no build output) apply only to npm publishing, not to standalone repo use.

---

## 10. Recommended Next Steps

**Step 1 — Resolve the `packages/shared` pending decisions**

Classify `REFERENCE_SURFACE_CAPABILITIES`, `REFERENCE_VOICE_INTERACTION_SUPPORT`, `REFERENCE_CHILD_PROFILES`, `GOVERNANCE_CHANNELS`, `ChildProfile`, `ParentGovernanceSettings`, and `GovernanceChannel`. Either promote them to ROOT_API with documented rationale, move them to `packages/core`, or mark them explicitly as INTERNAL_ONLY in `docs/public-api.md`. This closes the only real documentation gap in the repo.

**Step 2 — Replace the placeholder LICENSE**

Choose and add the intended license before any external contributors are invited. This is the only item that blocks the repo from being treated as legitimately open.

**Step 3 — Add `"private": true` to each package `package.json`**

Until a build pipeline and publish workflow exist, guard against accidental `pnpm publish` runs on `packages/core`, `packages/shared`, and `packages/evals` by marking each as private. Remove the flag only when a deliberate publish pipeline is established.

---

*End of audit.*
