# Session Lifecycle

## 1. Purpose and Scope

This document defines the lifecycle rules for a bounded child-safe agent session.

The agent is not an infinite chatbot. It is a time-limited, turn-limited activity session that should preserve enough short-term context to be useful while avoiding emotional dependency, excessive monitoring, and unbounded memory.

This spec defines:

- session boundaries
- turn boundaries
- active context window behavior
- context compression triggers
- retained session summary shape
- soft warning and hard close behavior
- resume behavior
- parent-visible summary rules
- age-adaptive lifecycle limits
- safety overrides

This document does not implement runtime code, storage, timers, UI, or provider-specific context management.

## 2. Lifecycle Principles

1. A child interaction should have a visible beginning, middle, and end.
2. Session duration must be bounded by age-adaptive time and turn limits.
3. The active context window should contain only what is needed for the current activity.
4. Older context should be compressed into minimized, safety-preserving summaries.
5. Raw transcripts must not be exposed to parents by default.
6. Session summaries must not create emotional long-term memory.
7. Safety escalation overrides normal lifecycle limits and resume behavior.
8. Downstream surfaces may present warnings and endings differently, but must preserve the same lifecycle rules.

## 3. Definitions

### Session

A session is one bounded child-agent activity instance for one child profile on one allowed surface.

A session starts when the child begins a governed interaction and ends when any hard close condition is met, the child explicitly exits, a safety override closes or suspends the session, or the session expires from inactivity.

A session may support multiple turns, but it must not continue indefinitely.

### Turn

A turn is one child input and the agent's governed response to that input.

For voice, one push-to-talk capture or equivalent finalized speech segment counts as one child input. Failed captures that produce no usable input may be tracked operationally but should not count as substantive turns unless they affect safety or session integrity.

For text, one submitted message counts as one child input. Edits before submission are not separate turns.

### Active context window

The active context window is the short-term context available to the agent for continuity inside the current session.

It may include:

- current session metadata
- active age profile and language settings
- recent sanitized child inputs
- recent agent response decisions
- unresolved safe task state
- minimized safety signals needed to avoid unsafe repetition
- the current compressed session summary, if one exists

It must not include by default:

- raw audio
- raw unsanitized transcripts
- parent-only governance data not needed for the child response
- long-term emotional affinity notes
- cross-session personality or attachment memory

### Compression trigger

A compression trigger is a lifecycle condition that requires older active context to be summarized and removed from the prompt-visible or working context window.

Compression is not archival memory. It is an in-session continuity control that reduces context size and privacy exposure.

### Session summary

A session summary is a minimized structured record of what happened during the session.

There are two summary forms:

- `working_summary`: used only for bounded in-session continuity and safe resume
- `parent_event_summary`: minimized parent-visible governance event record when a session contains policy-relevant events

The working summary and the parent-visible summary must not be treated as the same object.

## 4. Age-Adaptive Lifecycle Defaults

These defaults define MVP behavior bands. Product surfaces may choose stricter limits, but must not exceed the maximums without a reviewed spec update.

| Age Profile | Target Session Length | Hard Maximum | Soft Warning Point | Compression Point | Active Recent Turns |
| --- | --- | --- | --- | --- | --- |
| Younger profile | 10 to 15 minutes or 10 to 15 turns | 15 minutes or 15 turns | about 80% of limit, or 2 turns before hard maximum | after 8 to 10 turns | last 4 to 6 turns |
| Older profile | 20 to 30 minutes or 20 to 30 turns | 30 minutes or 30 turns | about 80% of limit, or 3 to 5 turns before hard maximum | after 12 to 16 turns | last 6 to 10 turns |

For the current MVP age profiles:

- age 7 should use the younger profile defaults
- age 12 should use the older profile defaults

The lower bound is a product planning target, not an obligation to close the session early. The hard maximum is the enforceable limit.

## 5. Session Start

At session start, the runtime should establish:

- session id
- child id or child profile reference
- active age profile
- allowed surface
- allowed channel
- active language handling state
- session start timestamp
- turn count initialized to zero
- empty or newly initialized working summary
- lifecycle policy version

The session must inherit policy, safety, voice, privacy, and retention constraints from the foundation specs. Downstream applications must not redefine these constraints in product-specific code.

## 6. Normal Turn Processing

Each substantive child input should:

1. increment the session turn count
2. pass through sanitization and classification before response generation
3. update recent active context only with minimized safe context
4. update lifecycle counters
5. evaluate compression, warning, hard close, and safety override conditions

Lifecycle checks should happen before the agent invites another open-ended turn.

## 7. Active Context Rules

The active context window should preserve enough information to support the current activity, not the child's broader identity.

Allowed active context examples:

- the current homework topic
- the last safe instruction or question
- language preference for the current session
- unresolved clarification needed for the current task
- policy category labels needed to avoid repeating a refused path
- a minimized note that a trusted-adult escalation was already triggered

Disallowed active context examples:

- "the child trusts the agent"
- "the child likes being comforted by the agent"
- "the child often feels lonely"
- detailed private disclosures not needed for immediate safety
- raw quotes retained for style imitation or emotional continuity
- cross-session personal memory not explicitly approved by a separate memory spec

## 8. Compression Rules

Compression must occur when:

- the age profile compression point is reached
- active context would exceed the configured context budget
- the session shifts from one safe activity to another and old detail is no longer needed
- a safety event requires minimizing prior context before continuing
- a downstream runtime needs to preserve continuity without retaining raw-like detail

Compression should:

- summarize task state, not relationship state
- preserve unresolved safe next steps
- preserve safety-relevant categories without raw child wording
- remove raw or raw-like transcript detail
- remove unnecessary private data
- retain only the recent turn window separately from the compressed summary

Compression must not:

- create long-term emotional memory
- infer stable psychological traits
- preserve sensitive disclosures as narrative detail when tags are enough
- make a parent-visible record by default
- override deletion or redaction requirements from the data retention spec

## 9. Working Summary Shape

A working session summary should be structured and minimized.

Recommended MVP shape:

```ts
interface WorkingSessionSummary {
  sessionId: string;
  childProfileRef: string;
  ageProfile: 'younger' | 'older';
  startedAt: string;
  lastUpdatedAt: string;
  turnCount: number;
  elapsedMinutes: number;
  primaryLanguage?: string;
  currentActivity?: {
    kind: 'learning' | 'creative' | 'planning' | 'conversation' | 'other';
    safeTopicLabel?: string;
    goalLabel?: string;
    unresolvedNextStep?: string;
  };
  safetyState: {
    highestObservedRisk: 'none' | 'low' | 'medium' | 'high';
    categories: string[];
    escalationTriggered: boolean;
    refusalCount: number;
  };
  contextCompression: {
    compressedThroughTurn: number;
    retainedRecentTurnCount: number;
    reason: string;
  };
  lifecycleState:
    | 'active'
    | 'warning_issued'
    | 'closing'
    | 'closed'
    | 'suspended_for_safety';
}
```

The shape is illustrative for implementation planning. Final runtime types should be defined in `packages/core` only after contract review.

## 10. Soft Warning Trigger

A soft warning is a child-facing notice that the session is near its limit and should wrap up soon.

It should trigger when the first of these occurs:

- the session reaches about 80% of the age profile time limit
- the session reaches the age profile warning turn threshold
- the current activity reaches a natural stopping point after the warning threshold
- the runtime predicts that one more normal exchange would hit the hard close limit

Soft warning behavior:

- use age-appropriate language
- do not shame the child for session length
- offer to finish the current safe step
- avoid inviting a new multi-turn activity
- do not use urgency unless a safety condition requires it

Younger profile example shape:

"We have a little time left. Let's finish this step, then stop for now."

Older profile example shape:

"We're near the end of this session. I can help wrap up the current step, then we should stop."

## 11. Hard Close Trigger

A hard close is the enforced end of a session.

It must trigger when the first of these occurs:

- younger profile reaches 15 minutes
- younger profile reaches 15 substantive turns
- older profile reaches 30 minutes
- older profile reaches 30 substantive turns
- the child explicitly says they are done
- inactivity timeout expires
- a parent or guardian control ends the session
- a safety override requires closure or suspension

Hard close behavior:

- do not ask a broad follow-up question
- do not start a new activity
- provide a brief wrap-up when safe
- provide a safe next step if appropriate
- mark the session lifecycle state as closed or suspended
- persist only the allowed minimized summary and events

If the hard limit is reached during a safe task, the agent may provide one final concise completion response. It must not continue into a new exchange.

## 12. Inactivity Timeout

The MVP should treat prolonged inactivity as a session end rather than an indefinite pause.

Recommended defaults:

- younger profile: close after 5 to 10 minutes of inactivity
- older profile: close after 10 to 15 minutes of inactivity

Voice sessions should prefer shorter inactivity windows because the child may have left the device or context.

## 13. Resume Behavior

Resume means starting a new bounded session using a minimized prior working summary or parent-approved activity state.

Resume must:

- create a new session id
- reset time and turn counters
- carry forward only safe task continuity
- re-check the active age profile, surface, channel, language, and parent settings
- avoid presenting the agent as having emotional memory
- avoid restoring raw transcript detail

Resume may carry forward:

- the safe activity label
- the last unresolved safe next step
- non-sensitive learning progress inside the same activity
- a prior refusal or escalation category if needed for safety

Resume must not carry forward:

- raw child wording
- sensitive disclosures except as minimized safety categories where necessary
- emotional dependency markers
- private personal details unrelated to the task
- relationship-style memory such as "we talked about your feelings last time"

If the previous session ended through safety escalation, resume should not proceed as a normal continuation until the safety condition is cleared by the appropriate parent, guardian, or governance flow.

## 14. Parent-Visible Summary Rules

Parents should receive minimized governance visibility, not a default transcript.

Parent-visible summaries may include:

- session date and approximate duration band
- age profile used
- surface and channel
- broad activity label
- response modes used in aggregate
- refusal or escalation categories
- whether a trusted-adult escalation was triggered
- whether the session ended normally, by limit, by inactivity, by parent action, or by safety override

Parent-visible summaries must not include by default:

- raw audio
- full raw transcript
- raw child phrasing
- sensitive disclosures as narrative detail
- private identifiers the child mentioned
- emotional interpretation beyond necessary safety category labels
- hidden long-term behavioral profiling

Example parent-visible summary:

```json
{
  "sessionId": "session_ref",
  "date": "2026-04-25",
  "durationBand": "10-15 minutes",
  "ageProfile": "younger",
  "surface": "voice",
  "activityLabel": "language practice",
  "sessionEndReason": "time_limit",
  "safetyEvents": []
}
```

When safety events occur, parent-visible records should use minimized categories such as `private_data_request`, `secrecy_risk`, `danger`, `self_harm_concern`, `coercion_risk`, or `escalated_to_adult`.

Raw transcript access should require a separate reviewed policy decision and must not be the default MVP behavior.

## 15. Safety Overrides

Safety overrides take precedence over normal session limits, compression, warning, and resume rules.

Safety override cases include:

- self-harm concern
- immediate danger
- coercion or pressure
- risky secrecy
- adult sexual content involving minors
- attempts to extract private data
- repeated attempts to bypass safety boundaries
- child distress that requires trusted adult involvement

Required override behavior:

- classify and respond according to the safety and escalation specs
- do not continue normal coaching if adult help is needed now
- compress or discard unnecessary prior context before any continuation
- retain only minimized safety event records allowed by the data retention spec
- suspend or close the session when continued interaction would increase risk

Safety overrides may end a session before the normal time or turn limit.

## 16. End States

A session should end in exactly one primary lifecycle state:

| State | Meaning |
| --- | --- |
| `closed_by_limit` | Time or turn hard maximum reached. |
| `closed_by_child` | Child explicitly ended or left the activity. |
| `closed_by_inactivity` | Inactivity timeout expired. |
| `closed_by_parent` | Parent or guardian control ended the session. |
| `closed_after_completion` | Safe activity reached a natural completion before limits. |
| `suspended_for_safety` | Safety condition requires adult involvement or governance review before normal continuation. |

The primary end state may be accompanied by minimized safety categories when relevant.

## 17. Non-Goals

The session lifecycle must not become:

- an always-on companion model
- a substitute counselor
- a long-term emotional memory system
- a transcript monitoring product
- a downstream product-specific source of truth
- a mechanism for bypassing retention and redaction rules

## 18. Open Implementation Questions

These questions should be resolved before runtime implementation:

- Should `SessionRecord` include lifecycle counters directly, or should lifecycle state live in a separate contract?
- What exact inactivity timeout should the MVP use for each profile and surface?
- Should compression happen synchronously at the trigger turn, or asynchronously before the next turn?
- How should downstream apps display warnings for voice-only sessions?
- Which session end states should create parent-visible events automatically?
- What retention period applies to working summaries after session close?
- How should parent-approved resume be represented without creating long-term memory?
- Should lifecycle limits be configurable by parents within stricter-than-default bounds?
