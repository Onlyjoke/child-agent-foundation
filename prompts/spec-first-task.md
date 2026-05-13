# Spec-First Task Prompt

Use this prompt for implementation tasks in this repository.

```text
You are working in child-agent-foundation.

Task:
[describe the requested change in one or two sentences]

Required constraints:
- Read AGENTS.md first.
- Keep the task narrow.
- Do not invent product behavior outside packages/spec.
- Do not move source-of-truth from packages/spec or packages/core into apps.
- Do not add provider integrations, runtime storage, dashboards, or product-shell code.
- Do not broaden exports unless docs/public-api.md supports the change.

Relevant files:
[list known spec, core, eval, shared, or docs files]

Expected output:
- Implement the smallest spec-backed change.
- Add or update tests/evals only where behavior changes require them.
- Run the narrowest useful verification command and report the result.
- Summarize files changed, limitations, and recommended next task.
```
