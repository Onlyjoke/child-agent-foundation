# AI Workflow

This repository uses AI tooling as a bounded engineering assistant. The repository remains a foundation package, so workflow assets must not introduce product behavior, provider integrations, runtime storage, dashboards, or application shell code.

## Operating Model

Use this loop for AI-assisted work:

1. **Orient** - read `AGENTS.md`, `docs/architecture.md`, `docs/repo-boundaries.md`, `docs/public-api.md`, and the relevant spec or contract files.
2. **Map** - run Graphify when the task needs cross-file architecture context or durable knowledge graph output.
3. **Specify** - identify the authoritative spec or contract before editing code.
4. **Implement narrowly** - change only the package and files required by the spec-backed task.
5. **Verify** - run the smallest relevant command first, then broaden to `pnpm typecheck`, `pnpm test`, `pnpm lint`, or `pnpm pack:dry-run` when the change affects package contracts.
6. **Capture** - add durable notes to `knowledge/` when a decision, dependency boundary, or workflow detail should survive the current session.

## Repo-Local Assets

| Path | Purpose |
|---|---|
| `.codex/skills/foundation-workflow/SKILL.md` | Repo-specific AI workflow for bounded implementation and review |
| `.codex/skills/foundation-graphify/SKILL.md` | Graphify workflow tuned for this foundation repo |
| `prompts/spec-first-task.md` | Implementation prompt template |
| `prompts/code-review.md` | Review prompt template |
| `prompts/graphify-repo.md` | Graphify prompt template |
| `prompts/obsidian-capture.md` | Knowledge capture prompt template |
| `.obsidian/` | Obsidian vault configuration for opening the repo root as a vault |
| `knowledge/` | Obsidian-friendly notes and task records |

## Graphify

Graphify turns the repository into a knowledge graph and writes generated outputs to `graphify-out/`. Those outputs are ignored by git because they are rebuildable and may include machine-specific cache data.

Recommended commands:

```sh
pnpm ai:graphify
pnpm ai:graphify:update
pnpm ai:graphify:query "How do spec documents map to core modules?"
graphify path "packages/spec" "packages/core"
```

If `graphify` is not installed locally, install the Python package that provides the executable:

```sh
python3 -m pip install graphifyy
```

Before relying on a graph for implementation, check whether the graph is current with the files being edited. Use `graphify . --update` after meaningful spec, docs, or core changes.

## Obsidian

Open the repository root as an Obsidian vault. The vault is intentionally lightweight:

- `knowledge/project-map.md` links the main package and docs entry points.
- `knowledge/ai-workflow-log.md` records durable AI-assisted decisions.
- `knowledge/templates/ai-task.md` is a reusable task note template.
- `knowledge/templates/spec-change.md` is a reusable spec change note template.

Do not store child data, real user transcripts, secrets, provider logs, or private product-shell details in Obsidian notes committed to this repository.

## Prompt Discipline

Prompts in `prompts/` are project prompts, not product behavior. They help a coding assistant follow repository boundaries. They must not become application runtime prompts, child-facing copy, or policy source-of-truth. Runtime behavior still belongs in `packages/spec` and `packages/core`.

Use prompt templates by replacing bracketed fields, then attach or mention the relevant files. Keep the task statement small and testable.

## Boundary Rules

- Do not add provider integrations to this repo.
- Do not move policy source-of-truth out of `packages/spec`.
- Do not add public exports unless `docs/public-api.md` classifies the surface.
- Do not add product-shell assumptions to `packages/shared`.
- Do not commit generated Graphify output unless a specific review asks for a fixed artifact.
