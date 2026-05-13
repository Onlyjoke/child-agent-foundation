# Working model

Use a spec-first, bounded engineering workflow.

When implementing:
1. Read relevant files first.
2. Keep the task narrow.
3. Do not invent product behavior outside spec.
4. Do not broaden exports casually.
5. Do not shift source-of-truth from packages/spec or packages/core into apps.

Project boundaries:

Public foundation candidates:
- packages/spec (markdown spec package)
- packages/core
- packages/evals
- packages/shared

Key references:
- docs/architecture.md — package layers and dependency direction
- docs/public-api.md — ROOT_API / SUBPATH_API / INTERNAL_ONLY classification
- docs/repo-boundaries.md — what belongs here vs. in product shells
- packages/core/contracts.md — full contract-group breakdown

Preferred answer format after changes:
1. files created/updated
2. short explanation
3. known limitations / risks
4. recommended next task
