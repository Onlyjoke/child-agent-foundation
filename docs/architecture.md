# Architecture

## Package Layers

```
packages/spec      ← policy source of truth (markdown)
       ↓
packages/core      ← governed runtime that enforces spec
       ↓
packages/shared    ← neutral shared vocabulary (types, constants)

packages/evals     ← evaluation scenarios (consumes spec + core, no runtime deps)
```

Dependency direction is strict: lower layers do not depend on higher layers. `packages/core` may depend on `packages/shared`. Nothing in this repository depends on application code.

## Packages

### `packages/spec`

Authoritative markdown documents that define the behavioral contract of the agent. These are the source of truth for rules, policies, and behavioral expectations. Runtime packages enforce what is written here — they do not define it independently.

Contains: `constitution-v1.md`, `policy-taxonomy.md`, `age-profiles.md`, `escalation-logic.md`, `threat-model.md`, `privacy-principles.md`, and others.

### `packages/core`

TypeScript implementation of the governed agent contracts. Enforces policy at every stage of the interaction pipeline.

Layers within core (from outer to inner):

| Layer | Modules |
|---|---|
| Decision pipeline | `orchestration`, `response`, `output` |
| Policy enforcement | `policy`, `safety` |
| Identity and context | `profiles`, `session`, `voice`, `events` |
| Delivery (SUBPATH_API) | `render`, `text`, `audio`, `presentation`, `catalog`, `text-realization`, `audio-realization`, `bundle` |
| Internal helpers | `memory`, normalization, keywords, signal derivation |

The `profiles` module owns MVP age/profile defaults for age 7 and age 12, including language policy, modality bias, interaction emphasis, bounded-session guidance, and stable presentation metadata. Downstream apps may map these defaults into UI, but must not redefine them.

The `session` module includes the MVP contract vocabulary for bounded lifecycle state, limits, warnings, hard closes, safety suspension, compression, resume-later metadata, working summaries, and parent-visible session summaries. It is contract-only; timers, storage, and lifecycle execution remain future implementation work.

See [public-api.md](public-api.md) for export classification.

### `packages/shared`

Neutral shared vocabulary. Contains only TypeScript types and constants that are domain-stable and safe to export widely. Has no dependency on `packages/core`.

Exports: `AgeBand`, `SupportedLanguage`, `InteractionSurface`, `ResponseMode`, `RiskCategory`, surface capability types, voice policy types, and runtime constants.

### `packages/evals`

JSON scenario fixtures for evaluating policy behavior, refusal, escalation, and age-adaptation. Intended to be consumed by eval runners or CI pipelines. No implementation code.

## Design Principles

- **Policy-first** — spec documents define behavior; runtime enforces it.
- **Child-safe by default** — every interaction flows through policy classification before any response is produced.
- **Privacy-by-default** — no PII flows through foundation packages.
- **Platform-agnostic** — no dependency on any framework, SDK, or runtime platform.
- **Boundary-enforced** — downstream consumers must not redefine foundational rules.
