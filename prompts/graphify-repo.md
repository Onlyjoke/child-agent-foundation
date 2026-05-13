# Graphify Repo Prompt

Use this prompt when running or querying Graphify for this repository.

```text
Use Graphify on the child-agent-foundation repository.

Goal:
[architecture map, spec traceability, API boundary review, eval coverage map, or other focused goal]

Rules:
- Treat packages/spec as behavioral source-of-truth.
- Treat packages/core as governed runtime contract implementation.
- Treat packages/shared as neutral vocabulary only.
- Treat packages/evals as validation fixtures.
- Exclude secrets, .env files, generated build output, and graphify-out cache data.

Graphify commands:
- graphify . --mode deep --graphml --svg
- graphify query "[focused question]"
- graphify path "[node A]" "[node B]"

Deliverable:
- Short architecture or traceability summary.
- Source-backed relationships only; clearly label inferred relationships.
- Durable notes for knowledge/ when the result should be retained.
```
