---
name: foundation-workflow
description: Spec-first bounded engineering workflow for this repository.
---

# Foundation Workflow

Use this skill when implementing, reviewing, or planning changes in `child-agent-foundation`.

## Required Reading

Before changing files, read the smallest relevant set:

- `AGENTS.md`
- `docs/architecture.md`
- `docs/repo-boundaries.md`
- `docs/public-api.md` when exports are involved
- `packages/core/contracts.md` when core contracts are involved
- the relevant document in `packages/spec` when behavior changes

## Workflow

1. Identify the authoritative spec or contract.
2. State the narrow change scope.
3. Edit only the required docs, spec, evals, or package files.
4. Keep provider integrations, app-shell code, storage, dashboards, and runtime product behavior out of the repo.
5. Add or update tests when core behavior changes.
6. Add or update eval scenarios when policy behavior changes.
7. Run the narrowest useful verification command, then broaden if the change affects package contracts.

## Verification Defaults

Use these commands as appropriate:

```sh
pnpm typecheck
pnpm test
pnpm lint
pnpm pack:dry-run
```

## Response Format

After changes, answer with:

1. files created/updated
2. short explanation
3. known limitations / risks
4. recommended next task
