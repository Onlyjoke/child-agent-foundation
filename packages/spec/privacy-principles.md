# Privacy Principles

## Baseline Position

Children's data should be treated as highly sensitive. The default system behavior must minimise collection, minimise retention, and make adult governance visible without turning the product into covert surveillance.

## Core Rules

1. Collect only what is needed for the immediate session.
2. Do not retain raw audio by default.
3. Do not persist sensitive child disclosures unless an explicit policy path requires it.
4. Separate operational metadata from interaction content where possible.
5. Make retention settings parent-governed, not child-negotiated.
6. Do not create hidden behavioral profiles.
7. Do not enable location tracking by default.

## Data That Is Never Collected By Default

- always-on microphone audio
- background room audio outside an active push-to-talk event
- precise location
- continuous device tracking
- contact lists
- photo library contents
- biometric identifiers beyond what a chosen voice provider may temporarily require in-session
- advertising identifiers
- inferred emotional profiles for engagement optimization

## Temporary Data

Temporary data may exist only for the current interaction and should be discarded after the stage that requires it.

Examples:

- active push-to-talk audio buffer
- unsanitized transcript candidate before redaction
- short-lived runtime state needed to complete the current response
- transient provider metadata needed to complete speech processing

Rules:

- temporary data should have a clear deletion point
- temporary data should not silently become stored memory
- raw audio should be deleted after transcription unless an explicitly approved diagnostic path exists

## Stored Data

Stored data should be minimal and deliberate.

Acceptable minimal storage examples:

- policy outcome labels
- timestamped escalation events
- configured parent governance settings
- minimal session metadata required for continuity or review
- sanitized transcript summaries only if retention is enabled

Storage constraints:

- do not store raw audio by default
- do not store full private data strings when a category label is sufficient
- prefer summaries or tags over raw content
- store the smallest unit that still supports governance and debugging

## Logging Rules

- logs must not contain raw audio
- logs should avoid full child utterances when policy summaries are enough
- logs should separate system events from child content
- sensitive events should prefer labels such as `private_data_detected` over full text reproduction
- debug logging must not be more permissive than product logging

## Hidden Profiling Prohibition

The system must not build covert child profiles for engagement, persuasion, or behavioral targeting.

This means:

- no hidden scoring of vulnerability
- no personalization aimed at increasing emotional reliance
- no inference pipelines for retention loops
- no undisclosed enrichment from external data sources

## Location and Device Rules

- no precise location tracking by default
- no background device telemetry beyond what is required for operation and security
- no silent access to sensors unrelated to the current interaction

## Parent Governance and Visibility

- retention settings should be set by a parent or guardian
- visibility should prioritize policy outcomes and escalation summaries over raw content
- governance should not become covert monitoring of every child utterance

## Operational Consequences

- push-to-talk only
- transcript sanitization before downstream processing
- configurable fallback language without hidden language profiling
- minimal session memory
- clear distinction between temporary session context and any retained record

## Open Design Questions

- What retention window, if any, is acceptable for sanitized transcripts?
- Which escalation events should preserve a short summary versus only a category label?
- Which operational metrics can be collected without weakening the privacy posture?
