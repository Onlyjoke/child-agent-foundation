# Public API

This document describes the export classification for `@child-agent/core` and `@child-agent/shared`.

## Classification Levels

| Level | Meaning |
|---|---|
| **ROOT_API** | Stable. Exported from the root barrel. Consumed directly by downstream code. Breaking changes require a version bump. |
| **SUBPATH_API** | Available via explicit subpath imports. Shape may change without notice. Not available from the root barrel. |
| **INTERNAL_ONLY** | Never exported at any path. Must not be imported from outside `packages/core`. |

---

## `@child-agent/core`

### ROOT_API — `import { ... } from '@child-agent/core'`

| Module | Exports |
|---|---|
| `policy` | `PolicyClassification`, `PolicyClassifier`, `ClassifyInput`, `ClassifyResult`, policy interfaces |
| `profiles` | `AgeProfile`, `LanguageProfile`, `ChildProfileDefaults`, profile defaults and resolution interfaces |
| `session` | `AgentContext`, `InteractionEnvelope`, `SessionRecord`, `DecisionRecord`, session identity types, MVP lifecycle contracts |
| `safety` | `SanitizedInput`, `SafetySignal`, input sanitization interfaces |
| `events` | `ParentEventSummary`, `EventDerivationResult`, event interfaces |
| `voice` | `VoiceSessionBoundary`, `VoiceInputCapture`, voice interfaces (no implementation) |
| `response` | `ResponseModeDecision`, `ResponseModeSelector`, response selection interfaces |
| `conversation` | conversation language, thread, continuation, and constraint contracts |
| `orchestration` | `OrchestrationPipeline`, `OrchestrationDependencies`, decision-flow interfaces |
| `output` | `OutputPlan`, `OutputPlanner`, output planning interfaces |

### SUBPATH_API — `import { ... } from '@child-agent/core/<subpath>'`

These are declared in `package.json` exports and `tsconfig.base.json` paths. No stability guarantee.

| Subpath | Purpose |
|---|---|
| `@child-agent/core/render` | Rendering contracts |
| `@child-agent/core/text` | Text formatting contracts |
| `@child-agent/core/audio` | Audio chunking and rendering |
| `@child-agent/core/presentation` | Presentation layer contracts |
| `@child-agent/core/catalog` | Audio and text catalog types |
| `@child-agent/core/conversation` | Conversation language, thread, continuation, and constraint contracts |
| `@child-agent/core/text-realization` | Text realization contracts |
| `@child-agent/core/audio-realization` | Audio realization contracts |
| `@child-agent/core/bundle` | Bundle builder contracts |

### INTERNAL_ONLY

Never import these from outside `packages/core`:

- `memory` module
- `normalize` helpers
- `keywords` tables
- `signals` derivation
- `mapping` rules
- `createDefaultOrchestrationDependencies`

---

## `@child-agent/shared`

### ROOT_API — `import { ... } from '@child-agent/shared'`

All current exports are ROOT_API:

**Types:** `AgeBand`, `SupportedLanguage`, `InteractionSurface`, `InputModality`, `OutputModality`, `InputChannel`, `ResponseMode`, `TopicAccessLevel`, `RiskCategory`, `LanguageProfile`, `SurfaceCapabilities`, `VoiceCapturePolicy`, `VoiceInteractionSupport`, `VoiceOutputPreference`

**Constants:** `DEFAULT_RESPONSE_MODES`, `RISK_CATEGORIES`, `DEFAULT_VOICE_CAPTURE_POLICY`, `INTERACTION_SURFACES`

### Pending classification (not yet in root barrel)

`ChildProfile`, `ParentGovernanceSettings`, `GovernanceChannel`, `GOVERNANCE_CHANNELS` — pending decision on root inclusion. Import via internal paths only until resolved.

### INTERNAL_ONLY — `@child-agent/shared`

Never import these from outside `packages/shared`:

- `REFERENCE_SURFACE_CAPABILITIES` — reference surface capability defaults for local development and audits only
- `REFERENCE_VOICE_INTERACTION_SUPPORT` — reference voice interaction defaults for local development and audits only
- `REFERENCE_CHILD_PROFILES` — reference child profile defaults for local development and audits only

---

## Rules for New Exports

1. Any new export must be classified before it is merged.
2. ROOT_API additions must be reviewed for backward-compatibility risk.
3. Internal helpers must never be promoted to SUBPATH_API without a documented reason.
4. Do not re-export SUBPATH_API symbols through the root barrel.
