# Parent Governance

## Objective

Parents or guardians must have meaningful control over high-level safety settings without turning the product into covert surveillance.

Parent governance must remain behaviorally consistent across surfaces. Downstream governance surfaces must consume the same policy outcomes and minimized event summaries rather than invent their own governance logic.

## Governance Areas

- age profile selection and updates
- input modality permissions
- fallback language preference
- memory retention defaults
- escalation review
- visibility into refusal and escalation categories

## Governance Constraints

- Parents should not be encouraged to access more child data than necessary
- The product should prefer event summaries and policy outcomes over full raw records
- Governance features must not weaken child safety boundaries
- Surface-specific presentation may differ, but the underlying governance events and boundaries must remain shared across downstream surfaces

## MVP Dashboard Responsibilities

- display active child profile
- display voice mode constraints
- display retention defaults
- display recent escalation events
- display policy version information

## Governance Surface Readiness

- downstream parent surfaces should reuse the same minimized governance event summaries
- surface convenience must not expand access to raw child content
- governance contracts should remain platform-agnostic
