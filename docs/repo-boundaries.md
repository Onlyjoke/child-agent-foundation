# Repository Boundaries

## What Belongs Here

This repository contains the public foundation layer only.

| Belongs here | Reason |
|---|---|
| `packages/spec` | Authoritative behavioral policy source of truth |
| `packages/core` | Governed runtime contracts that enforce spec |
| `packages/shared` | Neutral domain vocabulary consumed by foundation packages and downstream code |
| `packages/evals` | Scenario fixtures for validating policy behavior |

## What Does Not Belong Here

| Does not belong | Reason |
|---|---|
| Runtime implementations | Outside the foundation layer |
| LLM provider integrations | Platform-specific; belongs outside the foundation layer |
| Voice provider integrations | Platform-specific; boundary defined in `packages/core/src/voice/` (interface only) |
| Real audio or speech synthesis | Platform-specific realization; belongs outside the foundation layer |

## How Downstream Code Consumes the Foundation

Downstream code consumes this repository by:

1. Installing `@child-agent/core` and `@child-agent/shared` as dependencies.
2. Importing only ROOT_API symbols from `@child-agent/core` for the stable integration surface.
3. Providing its own implementations of `OrchestrationDependencies` (LLM, voice, persistence).
4. Not overriding, reimplementing, or bypassing policies defined in spec or core.
5. Running the eval scenarios from `@child-agent/evals` in its own CI pipeline.

## Boundaries for `packages/shared`

`packages/shared` contains neutral types and constants that are safe for root-level export when they remain domain-stable and product-agnostic. However:

- Do not add types that encode application-specific configuration.
- Do not add constants that embed platform or locale assumptions beyond the declared `SupportedLanguage` set.
- Types that are too close to reference-configuration concerns (e.g. `ChildProfile`) are pending a decision on whether they belong in `shared` or `core`.

## Decision Checklist for New Code

Before adding something to this repository, confirm:

- [ ] It is reusable by downstream code without modification.
- [ ] It has no dependency on a framework, SDK, or runtime platform.
- [ ] It does not embed PII handling or operational business logic.
- [ ] It has a test or eval scenario that validates its behavior.
- [ ] If it changes policy behavior, the matching spec document is updated.
