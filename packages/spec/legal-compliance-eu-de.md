# Legal Compliance Layer: EU and Germany

## 1. Purpose and Scope

This repository is building a child-safe AI agent. Because the system is designed for children, processes personal data, may use AI functionality, and may later be consumed across downstream surfaces, the architecture needs an explicit EU/Germany compliance layer.

This document is an engineering and legal-design reference for product architecture, scope control, and review gates.

This document is not legal advice.

It is intended to:

- help engineers and product designers understand which legal regimes are likely relevant
- map existing product principles to compliance themes already present in the repository
- identify compliance controls that still need to be designed explicitly
- define review checkpoints before risky product expansion

This document does not:

- claim final legal qualification of the product
- replace counsel review
- assume a fixed compliance status for future features that do not yet exist

## 2. Applicable Frameworks Matrix

| Framework | Why It May Be Relevant | When It Clearly Applies | Feature Triggers | Already Partially Addressed In Current Specs |
| --- | --- | --- | --- | --- |
| GDPR | The system processes child-related personal data, including transcripts, configuration data, governance settings, and safety outcomes. | Applies whenever personal data of people in the EU are processed in scope. | Child accounts or profiles, transcripts, retention, parent governance, moderation logs, identifiers, recommendation systems, any profiling. | Yes. Privacy-by-default, minimization, transcript sanitization, limited retention, and minimized parent exposure are already conceptually present. |
| EU AI Act | The product is building an AI-enabled agent and must screen for prohibited practices and risk classification. | Clearly relevant if the product is an AI system placed on the market, put into service, or used in the EU; prohibited-practice rules are already a live concern. | Emotional inference, manipulation, exploitative design toward minors, recommender or ranking systems, profiling, biometric categorisation, autonomy expansion, safety-critical use cases. | Partially. The constitution and policy-response specs already reject manipulation, emotional dependency, and unsafe autonomy, but no explicit AI Act control layer existed before this document. |
| Digital Services Act (DSA) | May become relevant if the service qualifies as an intermediary or online platform, especially if accessible to minors. | Clearly applies if the product becomes a hosting/intermediary/online platform service within DSA scope. May be less central for a closed one-to-one assistant that does not host or disseminate user content to others. | Social/community features, user-generated content visible to others, app-store-like distribution inside the service, creator/community feeds, recommendation/ranking layers, advertising, reporting/notice mechanisms. | Partially. Minor-safety, no dark-pattern-like manipulation, and minimized profiling are conceptually aligned, but DSA-specific qualification and obligations are not yet formalized. |
| German BDSG | Supplements GDPR in Germany and shapes national interpretation and certain local rules. | Relevant when processing falls under GDPR in Germany and national supplement/derogation issues arise. | German launch, German supervisory authority engagement, local employment/admin data handling, specific national restrictions or exemptions. | Partially. General GDPR-style safeguards exist, but there is no explicit Germany overlay checklist yet. |
| German TDDDG | Relevant to privacy protection in telecommunications/digital services and especially device-side storage/access rules. | Clearly relevant where the product stores or accesses information on end-user devices, except where strictly necessary. | Cookies, SDK tracking, local storage beyond strict necessity, push-token storage, background identifiers, mobile sensor access, consent-management tooling. | Partially. The repo already avoids always-listening and raw-audio retention by default, but no device-storage/access matrix exists yet. |
| German DDG / national DSA implementation context | Relevant for Germany-specific digital services context and DSA-related national enforcement structure. | Clearly relevant if the product qualifies as a digital service and especially if it falls into DSA-relevant service categories. | Public-facing digital service operations in Germany, online platform features, commercial communications, reporting channels, intermediary-like functions. | Partially. The project already treats governance and safety as first-class, but national service-law mapping is not yet operationalized. |

## 3. What Current Specs Already Cover

The repository already contains design principles that are strongly aligned with EU/Germany compliance themes.

| Existing Theme | Current Repository Coverage | Compliance Relevance |
| --- | --- | --- |
| Privacy by default | `constitution-v1.md`, `privacy-principles.md`, `voice-policy.md` | Aligns with GDPR principles such as minimization, purpose limitation, and privacy by default/by design. |
| Data minimization | `privacy-principles.md`, `policy-response-system.md` | Reduces GDPR risk and supports proportionality. |
| Child-first safety | `constitution-v1.md`, `age-profiles.md`, `policy-taxonomy.md` | Supports a high-protection posture for minors and reduces AI Act/DSA minor-safety risk. |
| No emotional dependency | `constitution-v1.md`, `policy-response-system.md` | Important for AI Act prohibited-practice screening and child-protection design. |
| No always-listening | `voice-policy.md`, `privacy-principles.md` | Helps with privacy, device-access proportionality, and TDDDG-style necessity analysis. |
| Minimized parent exposure | `parent-governance.md`, `policy-response-system.md`, `privacy-principles.md` | Helps limit over-disclosure and covert-monitoring risk under GDPR and child-protection expectations. |
| No high-risk autonomy | `constitution-v1.md`, `mvp-scope.md`, `AI_WORKFLOW.md` | Helps avoid unsafe AI use cases and overreach into high-risk or prohibited practice territory. |
| Policy before generation | `constitution-v1.md`, `policy-response-system.md`, `packages/core/contracts.md` | Supports explainability, auditability, and design control. |

## 4. Compliance Gaps To Close

The repository is conceptually strong, but it still lacks several explicit legal/compliance controls that must be designed before beta or launch.

### Gaps that need dedicated treatment

- lawful basis model for each processing purpose
- consent and parent/guardian authorization model
- retention and deletion schedule
- logging and redaction policy
- device-storage and device-access rules
- telemetry policy
- profiling and advertising prohibition policy
- AI Act prohibited-practices screening workflow
- DPIA trigger criteria and process
- security and breach-response design note
- cross-surface governance boundary rules
- launch legal review checklist

### Gaps that should become formal artifacts

- processing-purpose inventory
- data-flow inventory
- retention matrix
- parent-summary exposure matrix
- device capability review matrix
- lawful-basis mapping note
- legal review gate checklist per feature family

## 5. AI Act Risk and Prohibited Practices Screen

This project should treat the AI Act as a design-screening framework now, not only as a later launch issue.

### Engineering checklist

| Concern | Design Position | Engineering Interpretation |
| --- | --- | --- |
| Manipulative or deceptive design | Avoid by design. | No dark-pattern-like prompting, no hidden persuasion loops, no framing that impairs free choice. |
| Exploitation of minors’ vulnerabilities | Avoid by design; may reach prohibited-practice territory if harmful. | Do not use age-based vulnerability to steer children into engagement, disclosure, or dependence. |
| Emotional inference / emotion recognition | Treat as high-risk concern and avoid unless explicitly justified and reviewed. | No “mood detection,” “emotion scoring,” or hidden emotional-state inference features. |
| Biometric categorisation and sensitive inference | Avoid by design. | No face, voice, or behavior-based categorisation into sensitive or vulnerability categories. |
| Psychological scoring or trustworthiness scoring | Avoid by design. | No child safety score, compliance score, vulnerability score, or behavioral risk score used for ranking or persuasion. |
| Social scoring style logic | Avoid by design; treat as prohibited-practice-adjacent and unacceptable. | No reward/penalty layer built from broad behavior or personality judgments. |
| Excessive autonomy | Avoid by design. | No tool-driven or real-world action-taking features without a new formal risk review. |
| Recommender/ranking systems for minors | Future review checkpoint. | If feeds, ranking, or recommendations are added later, treat as a separate compliance and child-safety review topic. |

### Practical rule

The product should assume the following are not acceptable without a separate formal review and strong justification:

- manipulative engagement loops
- exploitative child-vulnerability targeting
- emotion recognition or hidden affect detection
- biometric categorisation
- psychological scoring
- behavior-based ranking aimed at retention or persuasion

### Current design assessment

Current repository direction is favorable because it already rejects:

- emotional dependency design
- hidden profiling
- always-listening capture
- high-risk autonomy

What is still missing is an explicit “AI Act prohibited-practices review” gate in the engineering process.

## 6. GDPR / Child Data Design Rules

The product should treat child-related data as high-sensitivity operational data even where it is not special-category data under GDPR.

### Implementation-oriented rules

#### Data minimization

- collect only what is needed for the immediate safety and interaction purpose
- do not ask for names, addresses, school details, schedules, contacts, or family details unless clearly necessary and explicitly reviewed
- do not retain private data strings when a category label or redacted summary is enough

#### Purpose limitation

- define a purpose before processing is added
- do not silently repurpose transcripts or interaction data for secondary processing, training, personalization, or advertising
- child safety processing, governance processing, and telemetry processing must be separated conceptually and in documentation

#### Storage limitation

- no persistent raw audio storage by default
- no indefinite sanitized transcript storage by default
- every retained record type must have an explicit retention window or deletion trigger

#### Deletion controls

- retained artifacts must have a documented deletion path
- deletion must apply to stored transcripts, summaries, events, and exported reports as applicable
- parent-facing review data must not silently become permanent archives

#### Redaction

- redact or abstract private data before storage and before parent exposure
- prefer category labels over full child utterances
- design logs so they can be useful without reproducing the child’s raw text

#### Privacy by default

- default configurations must favor minimal retention and minimal disclosure
- child privacy should not depend on parents manually opting out of invasive defaults

#### No hidden profiling

- no engagement profiling
- no behavioral microtargeting
- no hidden vulnerability classification
- no ad-tech style user models

#### No unnecessary child-data collection

- do not collect device data, sensor data, or metadata unless it is necessary for a clearly documented product function
- if a downstream feature later needs camera, microphone, notifications, local storage, or sensors, it must pass a necessity review first

## 7. DSA / Minors / Ads / Platform Rules

The current MVP likely does not clearly fall into the full operational profile of an online platform or hosting/intermediary service, because the repository is currently architected as a governed assistant rather than a public user-content platform.

That assessment is feature-dependent and must not be treated as settled.

### Rules for future platform expansion

- no targeted advertising to minors
- no profiling-based ad design
- no ad-tech data sharing for child engagement
- no recommendation or ranking system for minors without a separate DSA and child-safety review
- if the product becomes an online platform accessible to minors, design for a high level of privacy, safety, and security for minors from the start

### Current engineering interpretation

For the current MVP:

- DSA platform obligations may be limited or not central if the product remains a direct child-to-agent service without public hosting/intermediation features
- DSA-style minor-safety principles are still a useful design benchmark even if final legal qualification is narrower

### Future trigger points

Treat DSA review as mandatory before adding any of the following:

- user-to-user content sharing
- social/community features
- creator or publishing features
- marketplace or third-party listing behavior
- app-store-like distribution inside the service
- feeds, ranking, or recommendation systems
- commercial communications or advertising layers

## 8. Germany-Specific Device and Privacy Considerations

Germany-specific compliance review should assume GDPR as the main privacy framework, with BDSG as a national overlay and TDDDG as a key device/privacy rule set.

### BDSG overlay

- treat BDSG as a national supplement to GDPR, not as a replacement
- review BDSG implications when drafting rights handling, supervisory interactions, and any Germany-specific derogation assumptions
- do not assume a pure GDPR analysis is sufficient for launch in Germany

### TDDDG relevance

TDDDG is particularly relevant when the service stores or accesses information on an end user’s device or relies on device-side identifiers or technologies.

### Why device capability work needs special review

Device features create a higher risk of silent access, background processing, and consent mistakes.

Examples of features that require explicit consent or necessity analysis before implementation:

- telemetry SDKs
- advertising identifiers
- push notification tokens beyond strict necessity
- background microphone behavior
- camera access
- contacts access
- photo-library access
- local storage used for personalization or tracking
- fingerprinting-style identifiers

### Engineering position

No device capability should be added solely because a runtime platform makes it convenient.

Device access must be:

- necessary for a defined purpose
- documented
- reviewed before implementation
- consistent with child-safety and privacy-by-default rules

## 9. Compliance-by-Design Rules for Engineering

- no feature ships without a mapped legal basis if it processes personal data
- no persistent audio storage by default
- no hidden telemetry for child behavior
- no profiling for engagement optimization
- no emotion detection features
- no ads targeting minors
- no device access beyond necessity and explicit review
- no raw transcript exposure in parent surfaces by default
- no silent reuse of child interaction data for product improvement without explicit review and lawful-basis analysis
- no cross-context personal-data reuse just because it is technically available
- no social/community feature without DSA and child-safety review
- no device storage or sensor feature without TDDDG-style device review

## 10. Required Future Artifacts

Before beta or public launch, the following artifacts should exist:

- privacy notice draft
- lawful-basis map
- retention schedule
- deletion and redaction specification
- consent / parent-guardian model
- DPIA assessment note or DPIA trigger decision note
- device-access matrix
- telemetry policy
- moderation and escalation logging policy
- parent-summary exposure matrix
- launch legal review checklist

## 11. Engineering Review Gates

The following review gates are mandatory.

### Before adding telemetry

- map legal basis
- define fields collected
- confirm no child-behavior profiling
- review TDDDG/device-access implications where relevant

### Before adding device storage or device APIs

- justify necessity
- review TDDDG/device-access implications
- document permissions, storage, and deletion behavior
- confirm no hidden background capture

### Before adding parental monitoring features

- review GDPR fairness and minimization
- define boundaries between governance and surveillance
- confirm no raw child transcript exposure by default

### Before adding social/community/platform features

- conduct DSA qualification review
- define moderation and reporting responsibilities
- reassess minors’ safety obligations

### Before adding any recommendation or ranking system

- screen for AI Act and DSA risk
- prohibit engagement optimization aimed at minors
- review profiling implications under GDPR

### Before adding any advertising layer

- screen for minors’ advertising restrictions
- prohibit profiling-based ads for minors
- define a “no ad targeting to minors” rule as non-negotiable

## 12. Open Questions

- What lawful basis will be used for each core processing purpose in the MVP?
- Will the child-facing service rely on consent for any core processing, and if so, what parent/guardian authorization model is acceptable?
- What exact retention windows are appropriate for sanitized transcripts, policy events, and escalation records?
- What exact deletion path will exist for parent-facing review artifacts?
- Which device capabilities, if any, are acceptable for downstream implementations?
- Will any telemetry be allowed in the MVP or beta stage?
- How will the product distinguish parent governance from invasive monitoring in edge cases?
- Does the intended launch scope trigger a DPIA immediately, or only once certain features are added?
- At what point would the service clearly move into DSA online-platform territory?
- How will the project document “no prohibited AI practices” as an engineering release gate rather than an aspiration?
