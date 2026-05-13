# Voice Policy

## Voice-First Goal

The MVP must support a 7-year-old who primarily uses voice. Voice support should be designed as a safe pipeline, not as ambient monitoring or passive capture.

The voice policy must be surface-agnostic. The same behavioral rules must apply across downstream push-to-talk surfaces.

## Required Constraints

- Push-to-talk only
- No always-listening mode
- Speech-to-text provider is an interface, not an integration
- Transcript sanitization occurs before policy evaluation
- Policy is checked before response generation
- Text-to-speech provider is an interface, not an integration
- No raw audio retention by default
- Surface-specific capture UI may differ, but policy behavior must remain identical across downstream surfaces

## Capture Rules

- voice capture starts only after an explicit child action
- the system must indicate when capture is active
- the system must stop capture when the child releases the control or the session times out
- the system must not continue listening between turns
- no wake word mode in the MVP
- these rules apply to downstream push-to-talk interactions equally

## Language Requirements

- Support Russian and German in the initial profile set
- Prefer responding in the language of the input
- Make fallback language configurable
- keep the same language-policy rules across surfaces

## Transcript Sanitization Rules

Before policy evaluation or storage decisions, the transcript pipeline should:

- redact direct private data when possible
- normalize obvious speech recognition artifacts that would distort policy classification
- tag risk cues such as secrecy, distress, threats, or private data disclosure
- avoid repeating sensitive child disclosures back to the child unless necessary for safety clarification

## Response Language Rules

- if the input is clearly Russian, answer in Russian
- if the input is clearly German, answer in German
- if the input is mixed, prefer the dominant language of the child's latest utterance
- if confidence is low, use the configured fallback language or ask a short clarifying question
- do not switch languages only for stylistic reasons

## Fallback Rules

- the fallback language must be configurable by parent governance settings
- the fallback should be one of the supported child-facing languages
- if the system cannot confidently transcribe the utterance, it should ask for repetition before answering
- if language detection and policy detection disagree because of transcript quality, prefer a short ask-back instead of guessing

## Voice Pipeline Stages

1. capture request starts with explicit child action
2. temporary audio buffer exists only for active capture
3. speech-to-text produces a transcript candidate
4. transcript sanitizer redacts or tags unsafe data
5. policy engine evaluates the sanitized transcript
6. response mode selector chooses the outcome
7. optional text-to-speech renders the final response

Surface notes:

- downstream UI differences must not change transcript sanitization, policy evaluation, response-mode selection, or escalation behavior

## Storage Rules

- raw audio: default disabled for retention
- transcript: sanitized form only
- policy outcome: retainable if required by governance settings

## Voice Behavior Requirements

- spoken responses must be easy to follow by ear
- refusal responses should be short and not repeat harmful phrasing
- escalation responses should clearly direct the child to a real adult
- the system must not pretend it heard or understood audio when confidence is low
- if a voice turn contains a direct plea for secrecy around danger, the response should move to escalation logic
