# child-agent-foundation

Provider-independent foundation packages for child-safe learning and chat apps.

This repository contains reusable safety, runtime, and shared contract packages for products that need deterministic child-safety behavior. It is designed to be consumed by web, mobile, backend, test, and future product shells without depending on any specific app, framework, storage layer, authentication system, deployment platform, or LLM provider.

---

## What this repository contains

| Package | Role |
|---|---|
| `packages/spec` | Source of truth for rules, policies, and behavioral contracts |
| `packages/core` | Governed runtime that enforces spec-defined behavior |
| `packages/evals` | Evaluation scenarios and scoring definitions |
| `packages/shared` | Neutral shared vocabulary (types, constants) used across packages |

The foundation focuses on:

- deterministic safety and runtime contracts
- provider-independent policy classification and response decisions
- minimized parent-event contracts
- shared vocabulary that can be reused across app surfaces

## What this repository is not

This repository is not:

- a hosted service
- a dashboard UI
- an auth, account, storage, notification, billing, or deployment layer
- an LLM provider adapter
- medical, legal, or compliance advice
- a replacement for emergency services or qualified adult intervention

Product shells remain responsible for authentication, storage, dashboard UI, notifications, LLM adapters, deployment, and jurisdiction-specific legal/compliance review.

## Installation

```sh
pnpm add @child-agent/core @child-agent/shared
```

## Usage

```ts
import { RuleBasedPolicyClassifier } from '@child-agent/core';
import { DEFAULT_RESPONSE_MODES } from '@child-agent/shared';
```

Subpath APIs are available for late-pipeline contracts where documented, for example:

```ts
import { DeterministicChildFacingTextRenderer } from '@child-agent/core/text';
```

## Privacy Principles

- Parent events are minimized by default.
- Public parent-event contracts do not include raw child transcripts by default.
- Public parent-event contracts do not expose provider, model, token, cost, or debug fields.
- Product shells must avoid storing provider logs or raw child data unless a separate reviewed retention policy explicitly allows it.

## Architecture

```
packages/spec       ← policy source of truth
       ↓
packages/core       ← runtime that enforces spec
       ↓
packages/shared     ← shared types and constants (no domain logic)

packages/evals      ← evaluation scenarios (consumes spec + core)
```

**Design principles**

- **Child-safe by default** — all behavior is governed by spec before any response is produced.
- **Policy-first** — policies live in `packages/spec` and are the single authority; runtime packages enforce them, not define them.
- **Privacy-by-default** — no personally identifiable data flows through foundation packages.
- **Platform-agnostic** — foundation packages have no dependency on any web framework, mobile SDK, or deployment platform.
- **Product shells consume the foundation** — they must not redefine or override foundational rules.

---

## Getting started

**Prerequisites:** Node.js 20+, pnpm 9+

```sh
pnpm install
pnpm build
pnpm typecheck
pnpm test
pnpm lint
pnpm pack:dry-run
```

---

## Development

This repository is the foundation layer. All changes here affect every product shell that consumes it, so:

- Changes to `packages/spec` change the authoritative policy surface.
- Changes to `packages/core` change governed runtime behavior.
- Run `pnpm build`, `pnpm typecheck`, `pnpm test`, and `pnpm pack:dry-run` before opening a pull request.

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

---

## Documentation

| Doc | Purpose |
|---|---|
| [docs/architecture.md](docs/architecture.md) | Package layers, dependency direction, design principles |
| [docs/public-api.md](docs/public-api.md) | ROOT_API, SUBPATH_API, and INTERNAL_ONLY surfaces |
| [docs/spec-overview.md](docs/spec-overview.md) | What the spec documents cover and where they live |
| [docs/repo-boundaries.md](docs/repo-boundaries.md) | What belongs here vs. in product shells |
| [docs/testing.md](docs/testing.md) | Test structure, eval scenarios, commands |
| [docs/release.md](docs/release.md) | Versioning, release checks, package contents, and publish checklist |
| [docs/ai-workflow.md](docs/ai-workflow.md) | Repo-local AI, Graphify, Obsidian, skill, and prompt workflow |

---

## License

MIT License. See [LICENSE](LICENSE).
