---
name: foundation-graphify
description: Graphify workflow for architecture mapping and Obsidian knowledge capture in this repository.
---

# Foundation Graphify

Use this skill when the task asks for Graphify, architecture mapping, knowledge graph output, or durable Obsidian capture.

## Scope

Graphify may inspect repository docs, package source, tests, and eval fixtures. Do not include secrets, environment files, generated build output, or private downstream product-shell files.

## Commands

```sh
graphify . --mode deep --graphml --svg
graphify . --update
graphify query "How do spec documents map to core modules?"
graphify query "Which files define public API boundaries?"
graphify path "packages/spec" "packages/core"
```

If the executable is missing:

```sh
python3 -m pip install graphifyy
```

## Output Handling

- Keep generated graph files in `graphify-out/`.
- Treat `graphify-out/` as local generated output unless explicitly requested for review.
- Add stable human notes to `knowledge/`, not generated Graphify cache files.
- When recording a durable insight, include source file links and whether the relationship is extracted from files or inferred from architecture.

## Obsidian Capture

Use `knowledge/templates/ai-task.md` for task notes and `knowledge/templates/spec-change.md` for policy or contract changes.

Recommended capture targets:

- architecture relationships
- public API decisions
- spec to implementation traceability
- eval coverage gaps
- package boundary decisions

Never capture child data, real user transcripts, provider logs, secrets, or private downstream application details.
