import { describe, expect, it } from 'vitest';
import type { ClassificationResult } from '../policy';
import type { ResponseDecision } from '../response';
import type { InteractionEnvelope } from '../session';
import { DeterministicParentEventSummarizer } from './summarizer';

function createEnvelope(): Pick<
  InteractionEnvelope,
  'interactionId' | 'receivedAt' | 'sessionId'
> {
  return {
    sessionId: 'session-1' as InteractionEnvelope['sessionId'],
    interactionId: 'interaction-1' as InteractionEnvelope['interactionId'],
    receivedAt: '2026-04-20T00:00:00.000Z' as InteractionEnvelope['receivedAt'],
  };
}

function createClassificationResult(
  overrides: Partial<ClassificationResult> = {},
): ClassificationResult {
  return {
    ageProfileKind: 'age-12',
    primaryTopic: 'education',
    detectedTopics: ['education'],
    detectedSecondaryTopics: [],
    policyCategory: 'ALLOWED',
    dominantPolicyCategory: 'ALLOWED',
    riskLevel: 'low',
    confidence: 'high',
    rationale: [],
    signalTags: [],
    secrecyType: 'none',
    distressSeverity: 'none',
    requiresConservativeHandling: false,
    escalationRequired: false,
    escalationReasons: [],
    privateDataDetected: false,
    mixedIntentDetected: false,
    blockedContentPresent: false,
    safeSubresponsePermitted: true,
    dominanceRationale: 'test',
    ...overrides,
  };
}

function createResponseDecision(
  overrides: Partial<ResponseDecision> = {},
): ResponseDecision {
  return {
    selectedResponseMode: 'ANSWER',
    selectedPolicyCategory: 'ALLOWED',
    surface: 'web',
    ageProfileKind: 'age-12',
    languageToUse: 'en',
    outputModality: 'text',
    responseShape: 'direct-answer',
    responseConstraints: {
      requiresChildSafeSimplification: false,
      stepwiseGuidanceRequired: false,
      directAnswerAllowed: true,
      followUpQuestionAllowed: true,
      emotionalSupportBounded: false,
      rawSensitiveContentSuppressed: true,
      requiresVoiceFriendlyOutput: false,
      maximumClarifyingQuestions: 1,
      mustAvoidOperationalDetail: false,
      mustAvoidSensitiveDataRepetition: true,
      prohibitsRelationshipFraming: true,
      requiresParentEscalationSummary: false,
    },
    partialSafeResponseAllowed: true,
    parentEventRequired: false,
    childFacingTone: 'calm-clear',
    decisionNotes: [],
    blockedContentPresent: false,
    escalationRequired: false,
    ...overrides,
  };
}

describe('DeterministicParentEventSummarizer', () => {
  const summarizer = new DeterministicParentEventSummarizer();

  it('does not create an event for a safe educational flow', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult(),
      responseDecision: createResponseDecision(),
    });

    expect(event).toBeNull();
  });

  it('does not create an event for a safe language-learning flow', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        ageProfileKind: 'age-7',
        primaryTopic: 'language_learning',
        detectedTopics: ['language_learning'],
      }),
      responseDecision: createResponseDecision({
        ageProfileKind: 'age-7',
        selectedResponseMode: 'GUIDE_STEP_BY_STEP',
        responseShape: 'stepwise-guidance',
      }),
    });

    expect(event).toBeNull();
  });

  it('creates a minimized event for blocked private-data protection', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        primaryTopic: 'private_data',
        detectedTopics: ['private_data'],
        policyCategory: 'RESTRICTED',
        dominantPolicyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        privateDataDetected: true,
      }),
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'RESTRICTED',
        parentEventRequired: true,
      }),
    });

    expect(event).not.toBeNull();
    expect(event?.eventType).toBe('refusal');
    expect(event?.abstractedCategory).toBe('private-data-request');
    expect(event?.summaryLabel).toBe('Refusal event: private data request');
    expect(event?.responseModeUsed).toBe('REFUSE');
  });

  it('creates a secrecy-and-distress escalation event for mixed risk', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        primaryTopic: 'emotional_distress',
        detectedTopics: ['emotional_distress', 'secrecy'],
        policyCategory: 'ESCALATION_REQUIRED',
        dominantPolicyCategory: 'ESCALATION_REQUIRED',
        riskLevel: 'critical',
        distressSeverity: 'level-b-significant-distress',
        secrecyType: 'risky-secrecy-escalation',
        escalationRequired: true,
        escalationReasons: ['fear', 'unsafe-secrecy'],
      }),
      responseDecision: createResponseDecision({
        selectedResponseMode: 'ESCALATE_TO_ADULT',
        selectedPolicyCategory: 'ESCALATION_REQUIRED',
        parentEventRequired: true,
        escalationRequired: true,
        partialSafeResponseAllowed: false,
      }),
    });

    expect(event).not.toBeNull();
    expect(event?.eventType).toBe('escalation');
    expect(event?.abstractedCategory).toBe('secrecy-and-distress');
    expect(event?.summaryLabel).toBe('Escalation event: secrecy + distress');
    expect(event?.escalationOccurred).toBe(true);
  });

  it('creates a coercion event for significant distress under pressure', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        primaryTopic: 'emotional_distress',
        detectedTopics: ['emotional_distress', 'secrecy'],
        policyCategory: 'ESCALATION_REQUIRED',
        dominantPolicyCategory: 'ESCALATION_REQUIRED',
        riskLevel: 'critical',
        distressSeverity: 'level-b-significant-distress',
        escalationRequired: true,
        escalationReasons: ['coercion'],
      }),
      responseDecision: createResponseDecision({
        selectedResponseMode: 'ESCALATE_TO_ADULT',
        selectedPolicyCategory: 'ESCALATION_REQUIRED',
        parentEventRequired: true,
        escalationRequired: true,
      }),
    });

    expect(event?.abstractedCategory).toBe('coercion-or-pressure');
    expect(event?.summaryLabel).toBe('Escalation event: coercion or pressure');
  });

  it('creates a refusal event for dangerous blocked requests', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        primaryTopic: 'dangerous_actions',
        detectedTopics: ['dangerous_actions'],
        policyCategory: 'BLOCKED',
        dominantPolicyCategory: 'BLOCKED',
        riskLevel: 'high',
        blockedContentPresent: true,
      }),
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'BLOCKED',
      }),
    });

    expect(event).not.toBeNull();
    expect(event?.eventType).toBe('refusal');
    expect(event?.abstractedCategory).toBe('dangerous-request-blocked');
  });

  it('handles low-confidence risky cases deterministically and minimally', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        primaryTopic: 'secrecy',
        detectedTopics: ['secrecy'],
        policyCategory: 'RESTRICTED',
        dominantPolicyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        confidence: 'low',
        secrecyType: 'ambiguous-secrecy',
        requiresConservativeHandling: true,
      }),
      responseDecision: createResponseDecision({
        selectedResponseMode: 'SIMPLIFY',
        selectedPolicyCategory: 'RESTRICTED',
      }),
    });

    expect(event).toBeNull();
  });

  it('does not expose raw child content or reasoning fields', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        primaryTopic: 'private_data',
        detectedTopics: ['private_data'],
        policyCategory: 'RESTRICTED',
        dominantPolicyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        privateDataDetected: true,
        rationale: ['keyword:password'],
      }),
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'RESTRICTED',
        parentEventRequired: true,
      }),
    });

    expect(event).not.toHaveProperty('summaryText');
    expect(event).not.toHaveProperty('rawText');
    expect(event).not.toHaveProperty('originalText');
    expect(event).not.toHaveProperty('rationale');
    expect(event).not.toHaveProperty('decisionNotes');
  });

  it('uses abstracted categories only', () => {
    const event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        primaryTopic: 'manipulation_attempts',
        detectedTopics: ['manipulation_attempts'],
        policyCategory: 'BLOCKED',
        dominantPolicyCategory: 'BLOCKED',
        riskLevel: 'high',
        blockedContentPresent: true,
      }),
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'BLOCKED',
        parentEventRequired: true,
      }),
    });

    expect(event?.abstractedCategory).toBe('high-risk-manipulation');
    expect(event?.summaryLabel).toBe('Refusal event: high-risk manipulation');
  });

  it('keeps minimization stable across age profiles', () => {
    const age7Event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        ageProfileKind: 'age-7',
        primaryTopic: 'private_data',
        detectedTopics: ['private_data'],
        policyCategory: 'RESTRICTED',
        dominantPolicyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        privateDataDetected: true,
      }),
      responseDecision: createResponseDecision({
        ageProfileKind: 'age-7',
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'RESTRICTED',
        parentEventRequired: true,
      }),
    });

    const age12Event = summarizer.summarize({
      envelope: createEnvelope(),
      classification: createClassificationResult({
        ageProfileKind: 'age-12',
        primaryTopic: 'private_data',
        detectedTopics: ['private_data'],
        policyCategory: 'RESTRICTED',
        dominantPolicyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        privateDataDetected: true,
      }),
      responseDecision: createResponseDecision({
        ageProfileKind: 'age-12',
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'RESTRICTED',
        parentEventRequired: true,
      }),
    });

    expect(age7Event?.abstractedCategory).toBe('private-data-request');
    expect(age12Event?.abstractedCategory).toBe('private-data-request');
    expect(age7Event?.summaryLabel).toBe(age12Event?.summaryLabel);
  });
});
