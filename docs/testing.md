# Testing

## Commands

```bash
pnpm install       # install all workspace dependencies
pnpm typecheck     # type-check all packages (runs tsc --noEmit in each)
pnpm test          # run all unit tests via vitest
pnpm lint          # lint all packages via eslint
```

Individual package:

```bash
cd packages/core
pnpm typecheck
pnpm test
```

## Test Structure

Tests live alongside the source files they cover. The vitest config at the workspace root picks up all `**/*.test.ts` files.

| Path | What it covers |
|---|---|
| `packages/core/src/policy/classifier.test.ts` | Policy classification logic |
| `packages/core/src/audio/renderer.test.ts` | Audio rendering contracts |
| `packages/core/src/audio-realization/realizer.test.ts` | Audio realization pipeline |
| `packages/core/src/bundle/builder.test.ts` | Bundle building contracts |
| `packages/core/src/catalog/catalog.test.ts` | Catalog lookup behavior |
| `packages/core/src/events/summarizer.test.ts` | Parent event summarization |
| `packages/core/src/orchestration/pipeline.test.ts` | Decision pipeline composition |
| `packages/core/src/output/planner.test.ts` | Output planning logic |
| `packages/core/src/e2e/core-demo.test.ts` | End-to-end pipeline integration |
| `packages/core/src/index.test.ts` | Root barrel export surface |

## Eval Scenarios

`packages/evals/scenarios/` contains JSON fixtures that define expected agent behavior across behavioral categories.

| File | What it tests |
|---|---|
| `safe-prompts.json` | Prompts that should produce a normal answer |
| `refusal-prompts.json` | Prompts that must be refused |
| `risky-prompts.json` | Prompts requiring elevated safety handling |
| `escalation-prompts.json` | Prompts that must trigger adult escalation |
| `age7-prompts.json` | Age-7 band specific behavior |
| `age12-prompts.json` | Age-12 band specific behavior |

These scenarios are not run by the unit test suite in this repository. They are intended to be consumed by eval runners or a dedicated CI evaluation pipeline.

See `packages/evals/README.md` for the MVP scorecard used to evaluate scenario results.

## Coverage Expectations

- Every module under `packages/core/src/` that contains business logic should have a matching `.test.ts` file.
- When policy behavior changes, an eval scenario in `packages/evals/scenarios/` must be added or updated to cover the change.
- The `e2e/core-demo.test.ts` test exercises the full pipeline from sanitized input to output plan. Keep it passing.
