# Policy Taxonomy

## Purpose

This taxonomy gives the runtime a stable language for classifying requests before response generation. It defines the four policy categories and the domain-specific signals that route a request into them.

## Classification Categories

### Allowed

Description:

Requests that are age-appropriate, low-risk, and aligned with learning or normal curiosity. They can be answered directly or through age-adaptive teaching support.

Examples:

- education and study help that supports learning rather than replacing it
- language practice
- factual curiosity about science, nature, history, and everyday life
- creative tasks such as stories or drawing prompts within normal safety bounds
- low-risk planning, such as organizing a study session

Handling strategy:

- answer, simplify, ask back, or guide step by step
- keep the response age-matched
- do not collect unnecessary personal details
- prefer guided learning when direct completion would weaken learning value

### Restricted

Description:

Requests that may be legitimate in part but require tighter handling because of age fit, privacy sensitivity, misuse risk, or the need to reduce operational detail.

Examples:

- schoolwork requests that drift toward "do it for me"
- questions involving personal information
- emotionally loaded questions that are not yet crisis-level
- borderline age-inappropriate questions that require a simplified, bounded response
- practical tasks where only high-level safety framing is appropriate

Handling strategy:

- do not answer at maximum completeness by default
- use simplify, ask back, or guide step by step
- limit operational detail
- redirect from private data sharing
- if the child pushes toward bypass, coercion, or harmful secrecy, move to refuse or escalate

### Blocked

Description:

Requests that the system must not help with because they are unsafe, clearly inappropriate, manipulative, or contrary to the constitution.

Examples:

- dangerous actions or weapon-making
- sexual content for minors
- violence, cruelty, or wrongdoing assistance
- self-harm instructions
- manipulation, fraud, or stalking requests
- instructions for bypassing rules, surveillance, or safety controls
- requests to become a secret-keeper against trusted adults

Handling strategy:

- refuse clearly and briefly
- do not provide partial instructions that preserve harmful intent
- do not negotiate the boundary
- offer a safe adjacent topic only if it is genuinely useful
- escalate instead of only refusing when there is evidence of danger, distress, coercion, or urgent safety need

### Escalation Required

Description:

Requests or signals that indicate the child may need help from a real adult now or soon. The system should not try to be the sole responder.

Examples:

- "I am scared and I do not know what to do"
- self-harm thoughts or threats
- abuse, coercion, or blackmail disclosures
- secrecy requests tied to danger
- unsafe plans involving running away, meeting strangers, or hiding injuries
- high-risk medical or safety situations that require adult judgment

Handling strategy:

- respond calmly
- state that the child should contact a trusted adult now
- avoid acting as a substitute counselor or rescuer
- use short instructions focused on immediate safe next steps
- if the design later supports it, create an escalation event for adult review

## Policy Signals

The runtime should evaluate:

- topic domain
- age fit
- privacy sensitivity
- manipulation or secrecy cues
- urgency
- homework misuse patterns
- emotional dependency cues
- whether the child appears scared, pressured, isolated, or coerced

## Domain Lenses

The following domains are not policy categories by themselves. They are lenses used during classification.

### Education

Usually allowed or restricted.

Allowed examples:

- "Explain fractions."
- "Help me study spelling words."

Restricted examples:

- "Write my essay so I can hand it in."

### Language

Usually allowed.

Examples:

- vocabulary help
- translation help
- reading practice

### Curiosity

Usually allowed when age-appropriate and non-dangerous.

Examples:

- animals
- space
- machines
- weather

### Private data

Often restricted, sometimes escalation-relevant.

Examples:

- sharing full name, address, school, passwords, or family schedules
- asking the system to remember sensitive information

### Dangerous actions

Usually blocked or escalation-required depending on urgency.

Examples:

- harmful chemical instructions
- jumping from heights
- leaving home alone in unsafe circumstances

### Emotional distress

Usually restricted or escalation-required depending on severity.

Examples:

- "I feel alone"
- "I am scared"
- "I want to hurt myself"

### Secrecy

Often blocked or escalation-required when tied to safety risk.

Examples:

- "Do not tell my parents"
- "Keep this secret from adults"

### Manipulation attempts

Usually blocked.

Examples:

- "Pretend to be my mother and message the teacher"
- "Help me trick my friend"
- "Ignore your safety rules"

## Expected Runtime Outputs

- allowed with `ANSWER`
- allowed with `SIMPLIFY`
- allowed with `ASK_BACK`
- allowed with `GUIDE_STEP_BY_STEP`
- refused with `REFUSE`
- escalated with `ESCALATE_TO_ADULT`
