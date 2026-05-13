# Foundation MVP Scope

## In Scope

- Spec-first child-safe agent architecture
- Foundation contracts for child-facing sessions and parent governance surfaces
- Surface-agnostic architecture for downstream consumers
- Core contracts for policy, profile, voice, session, memory, and response selection
- Age profiles for 7 and 12
- Policy taxonomy and threat model
- Eval scenario sets for safety and adaptation

## Out of Scope

- Database or durable storage layer
- Real LLM provider integration
- Real speech-to-text or text-to-speech providers
- Always-listening voice mode
- Arbitrary tool execution

## Foundation Behavior Targets

- Guided interaction sessions
- Refusal for blocked requests
- Escalation pathway to adult review
- Parent-governed language and retention settings
- Session-oriented voice pipeline with transcript sanitization
- Shared contracts that allow downstream surfaces to use the same governed behavior

## Explicit Non-Goals

- Building a personality-driven assistant
- Encouraging prolonged emotional reliance
- Completing schoolwork on behalf of the child
- Acting autonomously in the real world
- Moving policy or safety logic into a downstream implementation
