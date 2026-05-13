# Spec Overview

The spec is the authoritative source of behavioral rules for the agent. It lives in `packages/spec` as a set of markdown documents. Runtime packages enforce what is written here — they do not define behavior independently.

## Documents

| File | Topic |
|---|---|
| `constitution-v1.md` | Core behavioral commitments: child safety, honesty, privacy, refusal, escalation |
| `policy-taxonomy.md` | Topic classification: allowed, restricted, blocked, escalation-required |
| `age-profiles.md` | Behavioral profiles for age-7 and age-12 bands |
| `response-modes.md` | Six response modes: answer, simplify, ask-back, step-by-step guidance, refuse, escalate to adult |
| `escalation-logic.md` | When and how adult escalation is triggered |
| `threat-model.md` | Known misuse vectors and mitigations |
| `privacy-principles.md` | Data minimization, no PII retention, session boundary rules |
| `data-retention-and-logging.md` | Retention policy, what may and may not be logged |
| `voice-policy.md` | Push-to-talk requirement, no passive capture, raw audio handling |
| `parent-governance.md` | Parent review model, governance channels, summary delivery |
| `legal-compliance-eu-de.md` | GDPR and German-specific legal requirements |
| `mvp-scope.md` | What is and is not in scope for the initial release |

## How Spec Relates to Code

- `packages/core/src/policy/` — enforces `policy-taxonomy.md`
- `packages/core/src/profiles/` — enforces `age-profiles.md`
- `packages/core/src/safety/` — enforces `threat-model.md` and `privacy-principles.md`
- `packages/core/src/voice/` — enforces `voice-policy.md`
- `packages/core/src/events/` — enforces `parent-governance.md` (event derivation)
- `packages/core/src/response/` — enforces `response-modes.md`
- `packages/core/src/orchestration/` — connects all of the above into the decision pipeline

## Rules

- Do not add behavior to `packages/core` that contradicts a spec document.
- If spec and implementation diverge, the spec wins. Fix the implementation.
- If a spec document needs changing, change the document and the implementation together in the same pull request.
- Eval scenarios in `packages/evals/scenarios/` should cover the key behaviors described in the spec.
