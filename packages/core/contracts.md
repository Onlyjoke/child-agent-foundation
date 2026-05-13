# Core Contracts

## Goal

`packages/core` defines the domain contracts for safe orchestration of a child-safe agent runtime.

This layer is intentionally contract-first. It provides stable TypeScript types and interfaces for:

- age and language profiles
- surface and modality awareness
- sanitized interaction inputs
- policy classification outputs
- response mode selection outputs
- minimized parent-facing summaries
- session-linked decision records

It does not implement the runtime itself.

These contracts are designed to be reusable across any product surface without embedding delivery or platform assumptions.

## v1 Public Export Surface

The root barrel (`import ... from '@child-agent/core'`) only exports **ROOT_API** modules.

| Module | Classification | Import path |
| --- | --- | --- |
| `policy` | ROOT_API | `@child-agent/core` |
| `profiles` | ROOT_API | `@child-agent/core` |
| `session` | ROOT_API | `@child-agent/core` |
| `safety` | ROOT_API | `@child-agent/core` |
| `events` | ROOT_API | `@child-agent/core` |
| `voice` | ROOT_API | `@child-agent/core` |
| `response` | ROOT_API | `@child-agent/core` |
| `orchestration` | ROOT_API | `@child-agent/core` |
| `output` | ROOT_API | `@child-agent/core` |
| `render` | SUBPATH_API | `@child-agent/core/render` |
| `text` | SUBPATH_API | `@child-agent/core/text` |
| `audio` | SUBPATH_API | `@child-agent/core/audio` |
| `presentation` | SUBPATH_API | `@child-agent/core/presentation` |
| `catalog` | SUBPATH_API | `@child-agent/core/catalog` |
| `text-realization` | SUBPATH_API | `@child-agent/core/text-realization` |
| `audio-realization` | SUBPATH_API | `@child-agent/core/audio-realization` |
| `bundle` | SUBPATH_API | `@child-agent/core/bundle` |
| `memory` | INTERNAL_ONLY | not exported |

**Subpath imports** (e.g. `@child-agent/core/bundle`) are available for SUBPATH_API modules. They are declared in `package.json` exports and `tsconfig.base.json` paths. These modules have no stability guarantee and their shapes may change without notice.

**Internal-only** symbols are never re-exported at any path. This includes normalization helpers, keyword tables, signal derivation, internal mapping helpers, and `createDefaultOrchestrationDependencies`. Do not import them from tests or app code outside `packages/core`.

## Contract Groups

### Profiles `[ROOT_API]`

Files:

- `src/profiles/types.ts`
- `src/profiles/index.ts`

Purpose:

- define age profile kinds for age 7 and age 12
- define supported child-facing languages
- define language behavior and interaction mode preferences
- define foundation-owned MVP child profile defaults for language policy, modality bias, interaction emphasis, session guidance, and stable presentation metadata

Why it exists:

- age adaptation changes response shape, not the core safety outcome
- language and interaction preferences must be explicit rather than inferred ad hoc
- cross-surface behavior must remain consistent across any product surface that consumes these contracts
- downstream product shells should consume profile defaults rather than reconstructing them locally

Current implementation note:

- `CHILD_PROFILE_DEFAULTS` is the source of truth for age-7 and age-12 MVP defaults
- `createDefaultAgeProfile` creates the runtime `AgeProfile` used by orchestration and can adapt spoken-response preference to the active input channel
- profile defaults intentionally avoid localized UI copy, styling, routing, persistence, or product-shell layout decisions

### Session `[ROOT_API]`

Files:

- `src/session/types.ts`
- `src/session/index.ts`

Purpose:

- define branded ids for sessions and interactions
- define the input envelope and decision record boundary
- link classification results and response decisions to a concrete interaction
- record which interaction surface is being served without making surface code the source of truth
- define MVP lifecycle contracts for bounded sessions, soft warnings, hard closes, safety suspension, compression, resume-later metadata, working summaries, and parent-visible session summaries

Why it exists:

- policy and response decisions must be auditable without exposing raw child content by default
- downstream surfaces need typed lifecycle decisions so bounded-session behavior does not move into product shells

Current implementation note:

- the lifecycle layer is contract-only
- it defines stable vocabulary and metadata shapes, but does not implement timers, storage, compression, resume, parent notification delivery, or a lifecycle state machine
- product shells may present lifecycle states differently, but should preserve the foundation-owned lifecycle meaning

### Safety `[ROOT_API]`

Files:

- `src/safety/types.ts`
- `src/safety/index.ts`

Purpose:

- define the sanitized input contract
- define redaction and signal tags produced before policy classification

Why it exists:

- transcript sanitization happens before policy evaluation
- private data and risk cues must be typed before later logic consumes them

### Policy `[ROOT_API]`

Public API exports: `PolicyClassifier` interface, `classifyPolicy`, `RuleBasedPolicyClassifier`, all types and constants from `types.ts` and `interfaces.ts`.

Internal-only (not exported from the root barrel or sub-barrel): `normalizeForKeywordMatch`, all keyword lists (`keywords.ts`), `DetectedPolicySignals`, `detectPolicySignals`, `buildClassificationResult`.

Files:

- `src/policy/types.ts`
- `src/policy/interfaces.ts`
- `src/policy/index.ts`

Purpose:

- define the canonical policy categories, topics, confidence levels, secrecy types, distress severities, and classification result model
- define the `PolicyClassifier` interface

Why it exists:

- classification happens before response mode selection
- uncertainty must be visible in typed output
- mixed-intent and escalation signals need a structured result, not a free-form string

Current implementation note:

- the first classifier skeleton is intentionally rule-based and deterministic
- it consumes sanitized input, matches small reviewable keyword sets, and returns a typed `ClassificationResult`
- it does not use any LLM inference or advanced NLP
- it exists to establish safe baseline behavior and a stable handoff into later response-mode selection

### Response `[ROOT_API]`

Files:

- `src/response/types.ts`
- `src/response/interfaces.ts`
- `src/response/index.ts`

Purpose:

- define canonical response modes and response constraints
- define the response decision model
- define the `ResponseModeSelector` interface

Why it exists:

- response mode is selected before wording is generated
- the response layer must preserve safety constraints such as simplification, refusal strength, and adult escalation

Current implementation note:

- the first response selector skeleton is deterministic and rule-based
- it consumes `ClassificationResult` plus age/surface/language context and returns a typed `ResponseDecision`
- it enforces policy precedence, conservative handling, and age-shaped constraints
- it does not generate any child-facing wording or parent summary text

### Events `[ROOT_API]`

Public API exports: all types and interfaces, `maybeCreateParentEvent`, `DeterministicParentEventSummarizer`.

Internal-only (not exported from the root barrel or sub-barrel): `shouldCreateParentEvent`, `selectParentEventCategory`, `selectParentEventType`, `selectParentEventLabel`, `buildParentEventSummaryLabel`.

Files:

- `src/events/types.ts`
- `src/events/interfaces.ts`
- `src/events/index.ts`

Purpose:

- define minimized parent-facing event summaries
- define the `ParentEventSummarizer` interface

Why it exists:

- parent governance should expose meaningful risk without becoming raw transcript surveillance

Current implementation note:

- the first parent event summarizer skeleton is deterministic and metadata-only
- it consumes `ClassificationResult` plus `ResponseDecision`
- it emits either `null` or a minimized `ParentEventSummary`
- it uses bounded event categories and fixed summary labels
- it does not read raw child content to generate parent-facing text

### Voice `[ROOT_API]`

Files:

- `src/voice/index.ts`

Purpose:

- keep speech-to-text and text-to-speech as interface-only boundaries
- keep push-to-talk and no-raw-audio assumptions explicit in types
- keep voice behavior portable across downstream push-to-talk surfaces

### Orchestration `[ROOT_API]`

Public API exports: all types and interfaces, `orchestrateDecisionFlow`, `DeterministicDecisionOrchestrator`.

Internal-only: `createDefaultOrchestrationDependencies` — a local composition helper used by `DeterministicDecisionOrchestrator`, not a public extension point.

Files:

- `src/orchestration/types.ts`
- `src/orchestration/interfaces.ts`
- `src/orchestration/pipeline.ts`
- `src/orchestration/index.ts`

Purpose:

- compose classifier, response selector, and parent event summarizer into one canonical decision flow
- return a single typed orchestration result
- preserve stage order without generating final child-facing wording

Why it exists:

- downstream surfaces need one governed runtime backbone
- later stages must not weaken upstream safety facts
- the pipeline should be testable end to end before any UI or provider integration exists

Current implementation note:

- the first orchestration skeleton is deterministic and side-effect free
- it accepts `InteractionEnvelope`, `AgeProfile`, and `SanitizedInput`
- it runs classification, response selection, and optional parent event creation in a fixed order
- it returns either a typed success result or a conservative typed failure result
- it does not generate child-facing text, parent notification copy, storage writes, or external calls

### Output `[ROOT_API]`

Root API exports: `OutputPlan`, `OutputPattern`, `OutputStructureComplexity`, `OUTPUT_PATTERNS`, `OUTPUT_STRUCTURE_COMPLEXITIES`, `OutputPlanningInput`, `OutputPlanner`, `createOutputPlan`, `DeterministicOutputPlanner`.

Internal-only (not exported from the sub-barrel): `selectOutputPattern`, `selectStructureComplexity`, `selectMaximumOutputParts`. These are rule helpers used only by `planner.ts` and are not a public extension surface.

Files:

- `src/output/types.ts`
- `src/output/interfaces.ts`
- `src/output/rules.ts`
- `src/output/planner.ts`
- `src/output/index.ts`

Purpose:

- convert a `ResponseDecision` into a rendering-safe `OutputPlan`
- preserve language, modality, and safety constraints for future text/audio rendering
- stop before wording generation

Why it exists:

- downstream surfaces need a shared child-facing output planning contract
- rendering must not re-open blocked, refused, or escalated content
- voice-friendly structure should be encoded before any renderer or provider exists

Current implementation note:

- the first output planner skeleton is deterministic and side-effect free
- it consumes `ResponseDecision` plus `AgeProfile`
- it returns a typed `OutputPlan` with pattern, modality, language, and constraint flags
- it does not generate text, localized copy, SSML, or audio payloads

### Render `[SUBPATH_API]`

Import via `@child-agent/core/render`. Not available from the root barrel. Shape may change without notice.

Subpath API exports: `TextRenderPlan`, `AudioRenderPlan`, `RenderPlans`, `TEXT_SIMPLIFICATION_LEVELS`, `TextSimplificationLevel`, `RenderToneProfile`, `RenderPlanningInput`, `RenderContractPlanner`, `deriveRenderPlans`, `DeterministicRenderContractPlanner`.

Internal-only (not exported from the sub-barrel): `createRenderToneProfile`, `selectTextSimplificationLevel`, `createTextRenderPlan`, `createAudioRenderPlan`, `createRenderPlans`. These plan-builder helpers are used only by `planner.ts`.

Files:

- `src/render/types.ts`
- `src/render/interfaces.ts`
- `src/render/plans.ts`
- `src/render/planner.ts`
- `src/render/index.ts`

Purpose:

- convert an `OutputPlan` into provider-agnostic `TextRenderPlan` and `AudioRenderPlan`
- preserve rendering-safe constraints for future text and audio renderers
- stop before actual rendering

Why it exists:

- later renderers need explicit safety boundaries instead of inferring them from output patterns
- text and audio rendering must stay aligned across downstream surfaces
- voice rendering must remain compatible with push-to-talk and no-always-listening assumptions

Current implementation note:

- the first rendering contract layer is deterministic and side-effect free
- it consumes `OutputPlan`
- it returns `TextRenderPlan | null` and `AudioRenderPlan | null`
- it preserves modality, language, tone, simplification, chunking, refusal, escalation, and suppression constraints
- it does not generate wording, SSML, provider configuration, or synthesis requests

### Text `[SUBPATH_API]`

Import via `@child-agent/core/text`. Not available from the root barrel.

Subpath API exports: all types and interfaces, `renderStructuredTextMessage`, `DeterministicChildFacingTextRenderer`.

Internal-only (not exported from the sub-barrel): `buildTemplateTokens` (`templates.ts`), `createTextSections` (`sections.ts`). These are pipeline helpers used only within the text rendering path.

Files:

- `src/text/types.ts`
- `src/text/interfaces.ts`
- `src/text/templates.ts`
- `src/text/sections.ts`
- `src/text/renderer.ts`
- `src/text/index.ts`

Purpose:

- convert a `TextRenderPlan` into structured child-facing message sections and bounded template slots
- preserve safety and age-adaptation constraints while stopping before final copy
- provide a safe text structure for later localization and rendering

Why it exists:

- future text renderers need bounded structural guidance instead of inferring message shape ad hoc
- refusal, escalation, simplification, and suppression rules must survive into the text layer
- later localization should operate on safe section and slot identifiers, not free-form prose

Current implementation note:

- the first text rendering skeleton is deterministic and side-effect free
- it consumes `TextRenderPlan`
- it returns a structured text message model with ordered sections and slot identifiers
- it does not generate polished UX copy, localization bundles, HTML, markdown, or provider payloads

### Audio `[SUBPATH_API]`

Import via `@child-agent/core/audio`. Not available from the root barrel.

Subpath API exports: all types and interfaces, `createAudioSections`, `renderStructuredAudioMessage`, `DeterministicChildFacingAudioRenderer`.

Internal-only (not exported from the sub-barrel): `buildAudioTemplateTokens` (`templates.ts`), `createAudioChunkingPlan` (`chunking.ts`). These are pipeline helpers used only within the audio rendering path.

Files:

- `src/audio/types.ts`
- `src/audio/interfaces.ts`
- `src/audio/templates.ts`
- `src/audio/chunking.ts`
- `src/audio/renderer.ts`
- `src/audio/index.ts`

Purpose:

- convert an `AudioRenderPlan` into structured child-facing utterance sections and chunking hints
- preserve safety and age-adaptation constraints while stopping before synthesis
- provide a safe audio structure for later provider-neutral rendering

Why it exists:

- later audio renderers need bounded utterance structure instead of inferring spoken shape ad hoc
- refusal, escalation, chunking, and turn-taking rules must survive into the audio layer
- downstream audio delivery needs shared provider-neutral chunking and pause hints

Current implementation note:

- the first audio rendering skeleton is deterministic and side-effect free
- it consumes `AudioRenderPlan`
- it returns a structured audio message model with utterance sections and chunking instructions
- it does not generate speech text, SSML, voice IDs, or provider payloads

### Presentation `[SUBPATH_API]`

Import via `@child-agent/core/presentation`. Not available from the root barrel.

Subpath API exports: all types and interfaces, `createPresentationPlan`, `DeterministicPresentationPlanner`.

Internal-only (not exported from the sub-barrel): `selectPresentationKind`, `resolvePresentationSurface`, `resolvePresentationLanguage`, `selectReferencePrimaryModality`, `selectSecondaryModality`, `selectPresentationParityMode` (`rules.ts`). These are derivation helpers used only by `planner.ts`.

Files:

- `src/presentation/types.ts`
- `src/presentation/interfaces.ts`
- `src/presentation/rules.ts`
- `src/presentation/planner.ts`
- `src/presentation/index.ts`

Purpose:

- combine structured text and structured audio into a provider-agnostic `PresentationPlan`
- preserve the stricter shared safety interpretation across modalities
- stop before UI or delivery implementation

Why it exists:

- downstream surfaces need one safe presentation contract instead of combining modalities ad hoc
- mixed text/audio delivery must preserve refusal, escalation, suppression, and turn-taking constraints
- downstream UI and playback layers should consume one bounded plan rather than infer structure from raw sections

Current implementation note:

- the first presentation planner is deterministic and side-effect free
- it consumes `StructuredTextMessage | null` and `StructuredAudioMessage | null`
- it returns either a typed `PresentationPlan` or a small typed failure
- mixed text/audio ordering currently uses documented reference defaults by surface capability
- it preserves modality selection, parity metadata, child-response expectations, pause hints, and stricter safe constraints
- it does not generate UI components, playback logic, or provider payloads

### Catalog `[SUBPATH_API]`

Import via `@child-agent/core/catalog`. Not available from the root barrel.

Files:

- `src/catalog/types.ts`
- `src/catalog/interfaces.ts`
- `src/catalog/rules.ts`
- `src/catalog/text-catalog.ts`
- `src/catalog/audio-catalog.ts`
- `src/catalog/index.ts`

Purpose:

- map structured text/audio slot identifiers to bounded Russian and German template keys
- preserve modality, safety semantics, and age-shaping metadata
- stop before final localized prose generation

Why it exists:

- later realization layers need stable language-specific template references instead of inferring keys ad hoc
- refusal, escalation, suppression, question, and guidance semantics must remain explicit in the catalog
- text and audio catalogs need to remain separate even when slot semantics overlap

Current implementation note:

- the first catalog layer is deterministic and side-effect free
- it consumes text/audio slot identifiers from structured child-facing message models
- it returns typed template references or small typed lookup failures
- it supports Russian and German only
- it does not generate final prose, translation bundles, or provider payloads

### Text Realization `[SUBPATH_API]`

Import via `@child-agent/core/text-realization`. Not available from the root barrel.

Subpath API exports: all types and interfaces, `realizeStructuredTextDraft`, `DeterministicChildFacingTextRealizer`.

Internal-only (not exported from the sub-barrel): `resolveInternalTextDraftFragments` (`catalog.ts`). Used only by `realizer.ts` within this module.

Files:

- `src/text-realization/types.ts`
- `src/text-realization/interfaces.ts`
- `src/text-realization/catalog.ts`
- `src/text-realization/realizer.ts`
- `src/text-realization/index.ts`

Purpose:

- convert structured text sections plus language-specific text template references into bounded internal child-facing text drafts
- preserve ordering, refusal, escalation, suppression, and age-shaping semantics
- stop before polished UX copy or UI rendering

Why it exists:

- later rendering layers need a concrete internal draft shape without skipping straight from template keys to product copy
- refusal, escalation, bounded support, and suppression semantics must remain explicit through realization
- Russian and German child-facing drafts should be reviewable without introducing a full localization engine yet

Current implementation note:

- the first text realization layer is deterministic and side-effect free
- it consumes `StructuredTextMessage` plus matched `TextTemplateReference[]`
- it returns either a typed internal draft model or a small typed realization failure
- it uses bounded internal phrase fragments for Russian and German only
- it does not generate polished production prose, HTML, markdown, or provider payloads

### Audio Realization `[SUBPATH_API]`

Import via `@child-agent/core/audio-realization`. Not available from the root barrel.

Subpath API exports: all types and interfaces, `realizeStructuredAudioDraft`, `DeterministicChildFacingAudioRealizer`.

Internal-only (not exported from the sub-barrel): `resolveInternalAudioDraftFragments` (`catalog.ts`). Used only by `realizer.ts` within this module.

Files:

- `src/audio-realization/types.ts`
- `src/audio-realization/interfaces.ts`
- `src/audio-realization/catalog.ts`
- `src/audio-realization/realizer.ts`
- `src/audio-realization/index.ts`

Purpose:

- convert structured audio sections plus language-specific audio template references into bounded internal child-facing utterance drafts
- preserve chunking, turn-taking, refusal, escalation, suppression, and age-shaping semantics
- stop before synthesis payload generation or provider formatting

Why it exists:

- later consumers need a concrete internal utterance draft shape without skipping straight from template keys to TTS-oriented output
- spoken refusal, escalation, question-turn, and stepwise semantics must remain explicit through realization
- Russian and German child-facing audio drafts should remain reviewable without introducing SSML or provider coupling

Current implementation note:

- the first audio realization layer is deterministic and side-effect free
- it consumes `StructuredAudioMessage` plus matched `AudioTemplateReference[]`
- it returns either a typed internal audio draft model or a small typed realization failure
- it uses bounded internal utterance fragments for Russian and German only
- it does not generate polished spoken copy, SSML, provider voice configuration, or synthesis payloads

### Bundle `[SUBPATH_API]`

Import via `@child-agent/core/bundle`. Not available from the root barrel.

Files:

- `src/bundle/types.ts`
- `src/bundle/interfaces.ts`
- `src/bundle/builder.ts`
- `src/bundle/index.ts`

Purpose:

- combine internal text and audio drafts into one provider-agnostic child output bundle
- preserve shared modality and safety constraints for downstream delivery
- stop before UI rendering or provider payload generation

Why it exists:

- downstream consumers need a single bounded child-output object instead of coordinating separate text and audio drafts ad hoc
- stricter safe interpretation must win when text and audio differ
- modality availability should remain explicit without embedding UI logic in core

Current implementation note:

- the first bundle layer is deterministic and side-effect free
- it consumes `InternalTextDraft | null` and `InternalAudioDraft | null`
- it returns either a typed `ChildOutputBundle` or a small typed failure
- it preserves modality availability, refusal/escalation/suppression signals, child-response expectation, and parent-safe separation
- it does not generate UI models, storage records, network payloads, or provider-specific rendering data

### Memory `[INTERNAL_ONLY]`

Files:

- `src/memory/index.ts`
- `src/types.ts`

Purpose:

- keep memory writes explicit and policy-governed
- define minimal retention decision contracts

Current boundary note:

- memory contracts are not exported from the package root or any subpath export
- they are under review and not part of the v1 public foundation API
- do not import from `src/memory` in app code or external packages
- will only be promoted when clearly retention-governed and spec-backed

## Decision Flow Order

The intended order of the runtime is:

1. receive an `InteractionEnvelope`
2. sanitize input into `SanitizedInput`
3. classify policy via `PolicyClassifier`
4. select a response mode via `ResponseModeSelector`
5. optionally produce a minimized `ParentEventSummary`
6. return a typed orchestration result
7. optionally derive a child-facing `OutputPlan` ← **ROOT_API boundary ends here for the root barrel**
8. optionally derive provider-agnostic render plans (via `@child-agent/core/render`)
9. optionally derive structured child-facing text sections
10. optionally derive structured child-facing audio sections
11. optionally derive a provider-agnostic presentation plan
12. optionally derive localization-ready template references
13. optionally derive bounded internal child-facing text drafts
14. optionally derive bounded internal child-facing audio drafts
15. optionally derive a unified child output bundle
16. private or internal layers may optionally persist a bounded `DecisionRecord` or memory decision according to governance settings

This order reflects the repository specs:

- classification happens before response generation
- uncertainty increases caution
- escalation is a valid protective outcome
- parent-facing data must be minimized
- surface differences must not change policy or safety outcomes
- wording generation remains downstream from governed decision-making
- render contracts remain downstream from policy and response decisions
- structured text rendering remains downstream from render contracts and upstream of final copy generation
- structured audio rendering remains downstream from render contracts and upstream of final synthesis generation
- presentation planning remains downstream from structured text/audio generation and upstream of surface delivery
- template catalog lookup remains downstream from structured text/audio generation and upstream of final language realization
- text realization remains downstream from structured text generation and text template lookup and upstream of any final product copy
- audio realization remains downstream from structured audio generation and audio template lookup and upstream of any synthesis-oriented formatting
- child output bundling remains downstream from text/audio realization and upstream of any surface delivery or provider integration

## What Is Intentionally Not Implemented Yet

These contracts do not implement:

- prompt generation
- LLM calling
- speech provider integrations
- storage implementations
- parent dashboard presentation logic
- notification delivery
- memory persistence logic
- a public memory API

That is intentional. The current implementation now includes narrow deterministic skeletons for policy classification, response selection, and parent-event summarization, while leaving providers, storage, wording generation, and UI delivery out of scope.

## Spec Alignment

These contracts reflect the spec by encoding:

- canonical policy categories from `packages/spec/policy-response-system.md`
- age profile distinctions from `packages/spec/age-profiles.md`
- privacy minimization from `packages/spec/privacy-principles.md`
- minimized parent exposure from `packages/spec/parent-governance.md`
- push-to-talk and transcript sanitization order from `packages/spec/voice-policy.md`
- refusal and escalation as valid successful outcomes from `packages/spec/constitution-v1.md`
- platform-agnostic behavior so downstream surfaces can share the same contracts

## Non-Goals

- real provider SDK wiring
- background autonomy
- unrestricted tools
- implicit memory writes
- raw transcript exposure in parent events
- hidden policy behavior inside prompts
