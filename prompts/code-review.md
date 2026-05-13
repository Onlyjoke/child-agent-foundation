# Code Review Prompt

Use this prompt for review-only work in this repository.

```text
Review the current changes in child-agent-foundation.

Review stance:
- Prioritize bugs, behavioral regressions, boundary violations, missing tests, and public API drift.
- Check whether spec changes and implementation changes stay aligned.
- Check whether policy behavior changes have eval coverage.
- Check whether package dependency direction still matches docs/architecture.md.
- Do not suggest broad refactors unless they block correctness or maintainability.

Required references:
- AGENTS.md
- docs/architecture.md
- docs/repo-boundaries.md
- docs/public-api.md
- packages/core/contracts.md when core changes are present
- relevant packages/spec documents when behavior changes are present

Output:
- Findings first, ordered by severity, with file and line references.
- Open questions or assumptions.
- Brief change summary only after findings.
```
