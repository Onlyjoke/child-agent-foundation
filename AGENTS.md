# Working model

Use a spec-first, bounded engineering workflow.

## AI workflow

Use [docs/ai-workflow.md](docs/ai-workflow.md) as the repo-local operating manual for AI-assisted work.

Installed repo workflow assets:
- `.codex/skills/foundation-workflow/SKILL.md` - repo-specific bounded implementation workflow
- `.codex/skills/foundation-graphify/SKILL.md` - Graphify workflow for architecture mapping and Obsidian knowledge capture
- `prompts/` - reusable prompts for spec-first implementation, review, Graphify, and Obsidian capture
- `knowledge/` - Obsidian notes for repo navigation and AI workflow records

Generated Graphify outputs belong in `graphify-out/` and are ignored by git.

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

## graphify

This project has a graphify knowledge graph at graphify-out/.

Rules:
- Before answering architecture or codebase questions, read graphify-out/GRAPH_REPORT.md for god nodes and community structure
- If graphify-out/wiki/index.md exists, navigate it instead of reading raw files
- After modifying code files in this session, run `python3 -c "from graphify.watch import _rebuild_code; from pathlib import Path; _rebuild_code(Path('.'))"` to keep the graph current
