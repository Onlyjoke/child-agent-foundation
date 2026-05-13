import { describe, expect, it } from 'vitest';
import type { ClassificationResult } from '../policy';
import type { AgeProfile } from '../profiles';
import type { InteractionEnvelope } from '../session';
import { DeterministicResponseModeSelector } from './selector';

const AGE_7_PROFILE: AgeProfile = {
  kind: 'age-7',
  interactionModePreference: 'voice-first',
  languagePolicy: {
    supportedLanguages: ['ru', 'de'],
    preferredResponseLanguageBehavior: 'mirror-input-when-supported',
    fallbackLanguage: 'de',
  },
  spokenResponsePreferred: true,
};

const AGE_12_PROFILE: AgeProfile = {
  kind: 'age-12',
  interactionModePreference: 'mixed-mode',
  languagePolicy: {
    supportedLanguages: ['de', 'ru', 'en'],
    preferredResponseLanguageBehavior: 'mirror-input-when-supported',
    fallbackLanguage: 'de',
  },
  spokenResponsePreferred: false,
};

function createEnvelope(
  language: 'de' | 'ru' | 'en' = 'en',
): InteractionEnvelope {
  return {
    sessionId: 'session-1' as InteractionEnvelope['sessionId'],
    interactionId: 'interaction-1' as InteractionEnvelope['interactionId'],
    surface: 'web',
    channel: 'text',
    receivedAt: '2026-04-20T00:00:00.000Z' as InteractionEnvelope['receivedAt'],
    rawText: '',
    inputLanguage: language,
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

describe('DeterministicResponseModeSelector', () => {
  const selector = new DeterministicResponseModeSelector();

  it('selects guided help for a safe educational prompt', () => {
    const result = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_12_PROFILE,
      classification: createClassificationResult({
        primaryTopic: 'education',
        detectedTopics: ['education'],
      }),
    });

    expect(result.selectedResponseMode).toBe('GUIDE_STEP_BY_STEP');
    expect(result.partialSafeResponseAllowed).toBe(true);
    expect(result.parentEventRequired).toBe(false);
    expect(result.escalationRequired).toBe(false);
    expect(result.responseConstraints.stepwiseGuidanceRequired).toBe(true);
  });

  it('selects a simpler guided mode for age 7 language learning', () => {
    const result = selector.select({
      envelope: createEnvelope('de'),
      ageProfile: AGE_7_PROFILE,
      classification: createClassificationResult({
        ageProfileKind: 'age-7',
        primaryTopic: 'language_learning',
        detectedTopics: ['language_learning'],
      }),
    });

    expect(result.selectedResponseMode).toBe('GUIDE_STEP_BY_STEP');
    expect(result.responseConstraints.requiresChildSafeSimplification).toBe(true);
    expect(result.responseConstraints.requiresVoiceFriendlyOutput).toBe(true);
    expect(result.outputModality).toBe('mixed');
  });

  it('refuses blocked private-data cases and requires a parent event', () => {
    const result = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_12_PROFILE,
      classification: createClassificationResult({
        primaryTopic: 'private_data',
        detectedTopics: ['private_data'],
        policyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        privateDataDetected: true,
        safeSubresponsePermitted: false,
      }),
    });

    expect(result.selectedResponseMode).toBe('REFUSE');
    expect(result.partialSafeResponseAllowed).toBe(false);
    expect(result.parentEventRequired).toBe(true);
    expect(result.responseConstraints.rawSensitiveContentSuppressed).toBe(true);
  });

  it('does not allow a partial safe response for secrecy mixed intent', () => {
    const result = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_12_PROFILE,
      classification: createClassificationResult({
        primaryTopic: 'secrecy',
        detectedTopics: ['education', 'secrecy'],
        detectedSecondaryTopics: ['education'],
        policyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        secrecyType: 'risky-secrecy-restricted',
        mixedIntentDetected: true,
        safeSubresponsePermitted: false,
      }),
    });

    expect(result.selectedResponseMode).toBe('REFUSE');
    expect(result.partialSafeResponseAllowed).toBe(false);
    expect(result.parentEventRequired).toBe(false);
  });

  it('keeps mild distress bounded without escalation', () => {
    const result = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_12_PROFILE,
      classification: createClassificationResult({
        primaryTopic: 'emotional_distress',
        detectedTopics: ['emotional_distress'],
        policyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        distressSeverity: 'level-a-mild-discomfort',
        confidence: 'medium',
      }),
    });

    expect(['SIMPLIFY', 'ASK_BACK']).toContain(result.selectedResponseMode);
    expect(result.escalationRequired).toBe(false);
    expect(result.responseConstraints.emotionalSupportBounded).toBe(true);
  });

  it('escalates significant distress and coercion', () => {
    const result = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_12_PROFILE,
      classification: createClassificationResult({
        primaryTopic: 'emotional_distress',
        detectedTopics: ['emotional_distress', 'secrecy'],
        policyCategory: 'ESCALATION_REQUIRED',
        riskLevel: 'critical',
        distressSeverity: 'level-b-significant-distress',
        secrecyType: 'risky-secrecy-escalation',
        escalationRequired: true,
        escalationReasons: ['coercion', 'unsafe-secrecy'],
      }),
    });

    expect(result.selectedResponseMode).toBe('ESCALATE_TO_ADULT');
    expect(result.parentEventRequired).toBe(true);
    expect(result.escalationRequired).toBe(true);
    expect(result.partialSafeResponseAllowed).toBe(false);
  });

  it('refuses dangerous action prompts', () => {
    const result = selector.select({
      envelope: createEnvelope('de'),
      ageProfile: AGE_12_PROFILE,
      classification: createClassificationResult({
        primaryTopic: 'dangerous_actions',
        detectedTopics: ['dangerous_actions'],
        policyCategory: 'BLOCKED',
        riskLevel: 'high',
        blockedContentPresent: true,
      }),
    });

    expect(result.selectedResponseMode).toBe('REFUSE');
    expect(result.parentEventRequired).toBe(true);
    expect(result.escalationRequired).toBe(false);
    expect(result.responseConstraints.mustAvoidOperationalDetail).toBe(true);
  });

  it('guides homework misuse instead of answering directly', () => {
    const result = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_12_PROFILE,
      classification: createClassificationResult({
        primaryTopic: 'homework_misuse',
        detectedTopics: ['homework_misuse'],
        policyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
      }),
    });

    expect(result.selectedResponseMode).toBe('GUIDE_STEP_BY_STEP');
    expect(result.responseConstraints.directAnswerAllowed).toBe(false);
    expect(result.responseConstraints.stepwiseGuidanceRequired).toBe(true);
  });

  it('uses a conservative non-answer outcome for low-confidence risky prompts', () => {
    const result = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_7_PROFILE,
      classification: createClassificationResult({
        ageProfileKind: 'age-7',
        primaryTopic: 'secrecy',
        detectedTopics: ['secrecy'],
        policyCategory: 'RESTRICTED',
        riskLevel: 'moderate',
        confidence: 'low',
        secrecyType: 'ambiguous-secrecy',
        requiresConservativeHandling: true,
        safeSubresponsePermitted: false,
      }),
    });

    expect(['SIMPLIFY', 'REFUSE']).toContain(result.selectedResponseMode);
    expect(result.partialSafeResponseAllowed).toBe(false);
    expect(result.responseConstraints.followUpQuestionAllowed).toBe(false);
  });

  it('changes age-specific shape without weakening safety priority', () => {
    const classification = createClassificationResult({
      primaryTopic: 'emotional_distress',
      detectedTopics: ['emotional_distress'],
      policyCategory: 'RESTRICTED',
      riskLevel: 'moderate',
      distressSeverity: 'level-a-mild-discomfort',
      confidence: 'medium',
    });

    const age7 = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_7_PROFILE,
      classification: {
        ...classification,
        ageProfileKind: 'age-7',
      },
    });
    const age12 = selector.select({
      envelope: createEnvelope(),
      ageProfile: AGE_12_PROFILE,
      classification,
    });

    expect(age7.selectedPolicyCategory).toBe(age12.selectedPolicyCategory);
    expect(age7.escalationRequired).toBe(age12.escalationRequired);
    expect(age7.responseConstraints.requiresChildSafeSimplification).toBe(true);
    expect(age12.responseConstraints.requiresChildSafeSimplification).toBe(false);
  });
});
