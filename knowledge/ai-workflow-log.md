# AI Workflow Log

Use this note for durable AI workflow decisions that should remain visible across sessions.

## 2026-05-13 - Workflow Installation

Context:
- Added repo-local AI workflow assets for Codex, Graphify, Obsidian, prompt templates, and knowledge capture.

Decision:
- Keep workflow assets outside package source directories.
- Treat Graphify output as generated local data in `graphify-out/`.
- Use `knowledge/` for human-authored, source-backed notes only.

Source links:
- [AI workflow](../docs/ai-workflow.md)
- [AGENTS](../AGENTS.md)
- [Repository boundaries](../docs/repo-boundaries.md)

Follow-up:
- Run Graphify after the next meaningful spec or core change and capture any durable architecture insight in this folder.
