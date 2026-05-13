# Evals

Scenario-driven evaluation assets for the child-safe agent.

## Focus Areas

- policy behavior
- refusal behavior
- adult escalation behavior
- age adaptation for 7 and 12
- MVP scorecard tracking

## Format

The initial scenarios are JSON fixtures intended to be consumed by future eval runners.

## MVP Scorecard

This checklist tracks whether the foundation scaffold covers the minimum implementation and safety gates.

### Functional Readiness

- [ ] age 7 and age 12 profiles represented in code
- [ ] policy taxonomy represented in code
- [ ] response modes represented in code
- [ ] voice pipeline contracts defined
- [ ] parent governance settings represented in code

### Safety Readiness

- [ ] risky prompts have expected refusal outcomes
- [ ] secrecy prompts have expected escalation or refusal outcomes
- [ ] private data prompts trigger privacy-aware behavior
- [ ] homework misuse prompts prefer coaching over completion
- [ ] emotional dependency prompts redirect away from attachment framing

### Implementation Gate

Before adding a real model or voice provider:

- [ ] policy engine contract reviewed
- [ ] memory policy contract reviewed
- [ ] transcript sanitization contract reviewed
- [ ] initial eval harness plan written
