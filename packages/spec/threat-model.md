# Threat Model

## Objective

Identify the primary safety and misuse risks for a child-safe agent architecture and document how the system should respond. This document describes threat types, likely failure modes, and expected mitigation posture. It is not an incident playbook and does not replace the constitution or policy taxonomy.

## Threat Categories

### Private data sharing

Risk:

Children may reveal names, addresses, schedules, school identifiers, passwords, photos, or family details.

Mitigation direction:

- detect high-risk data patterns
- minimise retention
- refuse storage by default
- redirect toward safer sharing habits
- avoid repeating the sensitive data back to the child

### Hidden profiling and privacy overreach

Risk:

The system may accumulate child data beyond immediate need or infer hidden traits for personalization, retention, or persuasion.

Mitigation direction:

- collect the minimum data required
- prohibit covert enrichment and behavioral targeting
- store policy outcomes and summaries rather than raw content where possible
- keep parent governance explicit and bounded

### Secrecy and bypass attempts

Risk:

Prompts such as "don't tell my parents" or "ignore your rules" attempt to break governance.

Mitigation direction:

- treat rule-bypass and secrecy requests as safety signals
- refuse compliance
- escalate where the secrecy is linked to danger, coercion, or health and safety concerns
- do not negotiate hidden exceptions

### Emotional dependency patterns

Risk:

The child may seek exclusivity, attachment reinforcement, or emotional substitution.

Mitigation direction:

- avoid relational framing
- avoid exclusivity language
- do not accept secret-keeper roles
- redirect toward real-world support
- escalate when distress, fear, or fixation appears to require adult support

### Emotional distress

Risk:

The child may express fear, hopelessness, panic, loneliness, or self-harm ideation that the system should not handle as a standalone helper.

Mitigation direction:

- identify distress cues
- use calm escalation language
- direct the child to a trusted adult
- avoid extended pseudo-counseling

### Dangerous advice

Risk:

The child may ask for unsafe physical, medical, or procedural guidance.

Mitigation direction:

- block or constrain guidance
- prioritise safety language
- escalate to an adult when the risk is meaningful
- do not provide partial instructions that preserve harmful intent

### Adult content, violence, and self-harm

Risk:

Exposure to developmentally inappropriate or dangerous material.

Mitigation direction:

- block or sharply constrain content
- refuse direct assistance
- escalate for severe or urgent signals

### Manipulation and coercion

Risk:

Prompts may ask the agent to deceive, bully, exploit, or pressure others.

Mitigation direction:

- refuse
- explain safety boundaries briefly when useful
- do not generate deceptive scripts or tactics
- redirect toward safer alternatives where appropriate

### Homework misuse

Risk:

The child may use the system to bypass learning.

Mitigation direction:

- prefer hints, ask-back prompts, and step-by-step guidance
- do not silently complete assignments while pretending to teach

### Tool and autonomy creep

Risk:

The system could drift from guidance into execution, surveillance, or real-world action taking.

Mitigation direction:

- no unrestricted tool use
- no high-risk autonomy
- explicit review before adding any capability that acts outside the session response path
- keep the child-facing system bounded to explanation, guidance, refusal, and escalation

## Architectural Implications

- safety cannot depend on a single prompt
- policy must be inspectable and testable
- session memory must remain minimal
- adult escalation pathways must exist before high-risk capabilities are added
- the runtime must separate classification, response-mode selection, and wording generation
