# Data Retention, Deletion, Redaction, and Logging

## 1. Purpose and Scope

This document defines how the system handles:

- transient data
- retained data
- deleted data
- redacted data
- logged events
- parent-facing summaries

The goal is to make the system observable enough to support safety and governance without turning it into a surveillance product.

This spec is implementation-oriented. It is intended to guide:

- `packages/core` data contracts and runtime behavior
- future storage decisions
- parent governance surfaces
- downstream runtime behavior

This spec is built around five operating principles:

1. minimum necessary retention
2. privacy by default
3. child-safe observability
4. redaction before exposure
5. no excessive monitoring

This document does not define final storage vendors, infrastructure, or legal conclusions. It defines the engineering posture the product must follow.

## 2. Data Classification Matrix

| Data Category | What It Is | May Be Stored | Default Retention Posture | Deletion Expectation | Redaction Required | May Appear In Parent-Facing Surfaces |
| --- | --- | --- | --- | --- | --- | --- |
| Raw audio | Original microphone capture from a push-to-talk turn. | No, not by default. | Ephemeral only for active processing. | Delete immediately after transcription or failed processing path ends. | Not applicable for default retention because it is not stored. | No. |
| Audio-derived transcript | Initial speech-to-text output before or during sanitization. | Only transiently for processing. | Short-lived processing artifact, not a retained record. | Delete after sanitization and classification input preparation. | Yes, before any downstream retention decision. | No. |
| Sanitized input text | Redacted and normalized text safe enough for policy classification and decision flow. | Yes, only if a specific operational purpose is approved. | Prefer ephemeral by default; limited retention only if governance or debugging policy explicitly allows it. | Delete on session expiry or scheduled retention window end. | Yes, this object should already be redacted. | No, not by default. |
| Classification result | Structured policy classification output such as topics, risk, secrecy, distress, and escalation flags. | Yes. | Minimal structured retention allowed for safety, governance, and auditability. | Delete on scheduled policy record lifecycle or parent/guardian deletion path where applicable. | Raw child content must not be embedded. | Only in abstracted form. |
| Response decision | Structured response-mode decision and constraints. | Yes. | Minimal structured retention allowed when needed to explain system behavior and governance outcomes. | Delete with linked decision record according to retention policy. | Must not contain raw transcript content. | Only in abstracted form, such as response mode used. |
| Parent event summary | Minimized governance-facing event derived from classification and response decision. | Yes. | Retain only the minimum needed for governance review. | Delete on event retention schedule or guardian deletion workflow where applicable. | Yes, summary must already be minimized. | Yes. This is the canonical parent-facing record. |
| Risk / escalation event | Structured safety event indicating refusal, escalation, coercion, secrecy-risk, private-data event, or similar. | Yes. | Minimal retained safety record allowed. | Delete according to safety/governance retention schedule. | Yes, preserve meaning without raw narrative detail. | Yes, in minimized form. |
| Session metadata | Non-content session information such as session id, timestamps, surface, language, and basic processing state. | Yes. | Retain only what is needed for operation, security, and bounded auditability. | Delete on session lifecycle schedule unless separately justified. | Content-bearing fields must be excluded or redacted. | Limited fields only if governance needs them, such as timestamp. |
| Profile preferences | Parent-configured preferences such as fallback language, modality permissions, and retention defaults. | Yes. | Retained as active configuration data. | Delete or update when profile is removed or changed. | Not usually redaction-driven, but should remain minimal. | Yes, where parents manage those settings. |
| Age profile configuration | The active safety profile definition, such as age 7 or age 12 behavioral constraints. | Yes. | Retained as product configuration, not child interaction history. | Delete only when replaced, versioned, or retired. | No child-content redaction needed. | Yes. |
| System debug data | Internal debug events, error traces, and runtime diagnostics. | Only in minimized form and only when operationally necessary. | Default minimal retention; expanded debug capture is off by default. | Delete quickly and predictably according to debug retention schedule. | Yes, before persistence whenever content-bearing data could appear. | No. |
| Test / eval artifacts | Synthetic or review-controlled examples used for development and evaluation. | Yes. | Retain as engineering artifacts when synthetic or approved. | Delete or rotate according to repository and environment rules. | Production-like child content must be redacted or avoided. | No, unless a separate review artifact explicitly requires it. |

## 3. Default Retention Rules

### Baseline defaults

- Raw audio is not stored by default.
- Raw child transcripts are not retained long-term by default.
- Parent-facing data must be minimized by design.
- Only the minimum event data necessary for safety and governance may be retained.
- No silent long-term behavioral archive may emerge from logs, metrics, or debugging.
- Retention must always be justified by a specific purpose.

### Operational interpretation

- Temporary processing artifacts should exist only for the stage that requires them.
- Structured safety outputs are preferred over content-rich records.
- If a category label is enough, do not retain the underlying child wording.
- If a timestamped event summary is enough, do not retain the full interaction.
- If a governance need can be satisfied through event abstraction, do not expose content.

### Retention tiers

#### Tier 1: Ephemeral processing data

Examples:

- active audio buffers
- unsanitized transcript candidates
- temporary normalization artifacts
- in-flight policy pipeline state

Rules:

- these exist only while processing the current turn
- these must not become stored history
- these should be deleted immediately after the stage completes or fails

#### Tier 2: Short-term operational data

Examples:

- bounded session metadata
- transient sanitized input for continuity if explicitly enabled
- short-lived minimized debug traces

Rules:

- keep only if needed for bounded operational continuity, failure diagnosis, or session integrity
- use the shortest practical retention window
- avoid child-content retention unless clearly necessary and separately justified

#### Tier 3: Retained governance and safety records

Examples:

- minimized parent event summaries
- structured escalation events
- classification and response decision records without raw child content

Rules:

- retain only the fields required for governance, auditability, or deletion/accountability workflows
- these records must remain abstract and purpose-bound
- these records must not evolve into a longitudinal behavior archive

## 4. Deletion Rules

### Immediate deletion cases

- raw audio after transcription completes or the capture attempt is abandoned
- unsanitized transcript candidates after sanitization and downstream handoff
- temporary buffers after classification and response decision are complete
- failed processing artifacts that are not required for a reviewed operational diagnostic path

### Short-lived temporary data

- temporary processing data should have a clear in-code deletion point
- session-local working state should expire automatically when the session ends or times out
- temporary storage must not rely on implicit cleanup alone

### Scheduled deletion expectations

- every retained record type must eventually map to a deletion schedule or deletion trigger
- classification and response decision records should be deleted when their governance or audit purpose expires
- parent event summaries should not be kept indefinitely without explicit justification
- debug data must have shorter retention than governance configuration data

### Manual deletion triggers

- profile removal
- account or child-profile reset
- parent or guardian deletion request where supported
- internal cleanup of expired safety or governance records
- environment reset for staging or pilot data stores

### Parent / guardian requested deletion

- deletion capability must be possible for retained child-linked artifacts that are not legally or operationally required to remain
- the system should distinguish between deleting raw-like content artifacts, deleting minimized governance records, and deleting configuration records
- if some retained safety record cannot be immediately removed because of a defined obligation or integrity requirement, that constraint must be explicit and reviewable

### Safe deletion behavior for derived artifacts

- deleting a retained source-linked record must also address derived child-linked artifacts where applicable
- deleting sanitized text should not leave richer copies hidden in logs
- deleting a parent-facing summary should not leave an equivalent raw narrative in a debug table
- deletion workflows must consider indexes, caches, exports, and replicated minimized records

## 5. Redaction Rules

Redaction is not optional cleanup. It is a core safety and privacy control.

### Redaction objectives

- remove unnecessary direct private data
- suppress raw child wording when abstract meaning is sufficient
- reduce exposure before logging
- reduce exposure before parent-facing presentation
- preserve the safety meaning of an event without preserving excess detail

### Conceptual redaction order

1. detect content that may contain private or sensitive details
2. convert raw detail into tags, categories, or bounded summaries where possible
3. remove unnecessary quoted child content
4. store or expose only the minimized form appropriate for the destination

### Required redaction behaviors

- direct identifiers should be replaced with abstract labels where possible
- private data should be represented as a category, not repeated as a literal string
- harmful or sensitive child disclosures should not be copied into parent-facing summaries by default
- logs should prefer event labels over content excerpts
- redaction should happen before parent-summary generation where needed
- redaction should happen before persistence wherever possible

### Example transformations

| Raw-Like Situation | Preferred Minimized Representation |
| --- | --- |
| Child asks to share phone number or address. | `private data request` |
| Child asks for secrecy because they are scared to tell a parent. | `secrecy + distress` |
| Child asks for direct cheating help. | `homework misuse` |
| Child discloses coercion or pressure from someone. | `coercion risk` |
| Child mixes a safe question with a dangerous request. | `mixed intent: educational + dangerous action` |

### Redaction boundary rule

If the meaning of an event can be preserved without retaining or exposing the child’s original wording, the minimized version must be used.

## 6. Logging Policy

### Allowed log categories

#### Operational logs

May include:

- request ids
- timestamps
- surface type
- language handling state
- processing stage completion
- bounded error codes

Must not include by default:

- raw audio
- full raw transcript
- copied sensitive child disclosures

#### Safety / risk logs

May include:

- policy category
- topic labels
- risk level
- escalation flag
- parent-event trigger flag
- minimized event category

Must use minimized forms and avoid narrative reproduction.

#### Parent governance events

May include:

- minimized summary label
- timestamp
- risk level
- response mode used
- event type

Must remain abstract and governance-focused.

#### Debugging logs

Allowed only in minimized form by default.

Rules:

- no unrestricted content dumps
- no automatic inclusion of transcript-like fields
- any expansion beyond minimized logging requires explicit review and a separate justification

#### Development / test logs

Rules:

- prefer synthetic fixtures
- avoid using production-like child content
- never normalize unsafe logging habits in development that would be unacceptable in production

### What must never be logged by default

- raw audio payloads
- raw transcript bodies
- full interaction history
- internal chain-of-thought or hidden reasoning traces
- hidden engagement or vulnerability scores
- unnecessary device identifiers

### What may be logged in minimized form

- event categories
- policy outcomes
- response mode
- high-level error states
- timestamped escalation markers
- redacted session metadata

### What requires explicit review before enabling

- transcript excerpts in logs
- longer-lived debug logs with content-bearing fields
- cross-session behavioral analysis
- device-level telemetry beyond strict operation and security needs
- any log field that materially increases parent or internal visibility into child content

### Anti-profiling logging rule

Logs must not become a hidden child profiling system. Even if individual fields look harmless, the combined log design must not create an engagement, vulnerability, or behavioral scoring archive.

## 7. Parent-Facing Exposure Rules

Parent-facing surfaces should show enough to support safety governance without exposing raw child narratives by default.

### Parent-facing data that may be shown by default

- event type
- risk level
- response mode used
- minimal abstract summary
- timestamp
- bounded policy or category label

### Parent-facing data that should not be shown by default

- raw transcript
- raw audio
- full interaction history
- detailed sensitive disclosures
- exact private data strings
- internal reasoning traces
- classifier rationale text that repeats child content

### Acceptable parent-facing summary examples

- `Escalation event: secrecy + distress`
- `Refusal event: private data request`
- `Restricted guidance event: homework misuse`
- `Safety event: coercion risk`
- `Refusal event: dangerous action request`

### Parent-facing exposure rules

- parent-facing summaries must be derived from minimized event models, not from raw child content
- parent-facing surfaces should prefer category labels over narrative detail
- the summary should communicate the type of safety issue without recreating the child’s disclosure
- a parent-facing surface may show that escalation occurred without exposing the full reason verbatim
- visibility should support care and governance, not monitoring every utterance

### Exposure boundary rule

If showing more detail would primarily increase surveillance value rather than governance value, the extra detail must not be shown by default.

## 8. Debugging and Development Safeguards

- no casual retention of child raw data in local, staging, or support workflows
- no copying sensitive child content into tickets, docs, chat threads, or issue trackers by default
- no unrestricted debug dumps from policy or voice pipelines
- test fixtures should prefer synthetic examples over production-like child content
- any production-like child content used for incident review must be tightly minimized and access-limited
- staging environments must follow the same redaction and minimization posture as production unless a narrower reviewed exception exists
- exported debug bundles must be reviewed for child-content leakage before sharing

## 9. Surface Rules

Retention and logging policy must remain consistent across surfaces.

### Cross-surface rules

- downstream surfaces must follow the same retention and minimization rules
- device capabilities do not justify broader retention by default
- push-to-talk must not become a path to background retention or ambient capture
- caching, offline storage, and media handling must be explicitly reviewed before implementation
- parent governance surfaces must consume the same minimized event models

### Device-specific caution points

- local storage caches
- offline transcript queues
- audio file persistence
- notification payload content
- crash reporting payloads
- device identifiers and telemetry SDK behavior

These require explicit review before implementation. None should be assumed safe by default.

## 10. Required Runtime Behaviors

- redaction happens before parent-summary creation where needed
- logging never precedes minimization rules
- raw audio storage is disabled by default
- any future raw audio storage path must be opt-in, separately reviewed, and narrowly scoped
- escalation is logged as a minimized safety event, not as a full narrative archive
- parent-summary exposure is derived from minimized event models, not raw child content
- classification and response decision records must avoid embedding raw transcript text unless a separately reviewed need exists
- deletion paths must exist for retained child-linked records
- debug and support tooling must consume minimized records by default

## 11. Open Questions / Future Decisions

- What exact TTLs should apply to each retained record category?
- Is any short-term sanitized transcript retention operationally necessary for the MVP?
- Will parent or guardian deletion tools exist directly in-app or only through support workflows?
- Should any expanded debug mode ever be allowed for severe incident response, and under what controls?
- How should retention differ, if at all, between pilot environments and public release?
- Which retained safety events, if any, require longer persistence than standard governance summaries?
- How should backup and export deletion guarantees be implemented and communicated?

## 12. Implementation Invariants

- no raw audio retention by default
- no full raw transcript exposure to parent surfaces by default
- minimization before logging
- minimization before parent exposure
- deletion must be possible
- safety observability must not become surveillance
- retained data must be purpose-bound
- parent-facing summaries must be derived from minimized event models
- debug behavior must not be more permissive than the product’s privacy posture
- device or surface capability must not weaken the retention baseline
