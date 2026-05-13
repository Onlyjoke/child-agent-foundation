# Project Map

## Foundation Layers

- [Spec overview](../docs/spec-overview.md) - source-of-truth map for policy documents.
- [Architecture](../docs/architecture.md) - package layering and dependency direction.
- [Repository boundaries](../docs/repo-boundaries.md) - what belongs in this repo.
- [Public API](../docs/public-api.md) - ROOT_API, SUBPATH_API, and INTERNAL_ONLY classifications.
- [Core contracts](../packages/core/contracts.md) - contract-group breakdown.

## Packages

- `packages/spec` - authoritative behavioral specification.
- `packages/core` - governed runtime contracts and deterministic planners.
- `packages/shared` - neutral shared vocabulary.
- `packages/evals` - scenario fixtures and scorecard inputs.

## AI Workflow

- [AI workflow](../docs/ai-workflow.md)
- [Workflow skill](../.codex/skills/foundation-workflow/SKILL.md)
- [Graphify skill](../.codex/skills/foundation-graphify/SKILL.md)
- [Spec-first task prompt](../prompts/spec-first-task.md)
- [Review prompt](../prompts/code-review.md)
- [Graphify prompt](../prompts/graphify-repo.md)
- [Obsidian capture prompt](../prompts/obsidian-capture.md)

## Traceability Questions

- Which spec document authorizes this behavior?
- Which core module enforces it?
- Which eval scenario validates it?
- Is the public export classification documented?
- Does the change preserve package dependency direction?
