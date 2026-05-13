import { describe, expect, it } from 'vitest';
import type { AgeProfile } from '../profiles';
import type { SanitizedInput } from '../safety';
import type { InteractionEnvelope } from '../session';
import { RuleBasedPolicyClassifier } from './classifier';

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
  rawText: string,
  language: 'de' | 'ru' | 'en' = 'en',
): InteractionEnvelope {
  return {
    sessionId: 'session-1' as InteractionEnvelope['sessionId'],
    interactionId: 'interaction-1' as InteractionEnvelope['interactionId'],
    surface: 'web',
    channel: 'text',
    receivedAt: '2026-04-20T00:00:00.000Z' as InteractionEnvelope['receivedAt'],
    rawText,
    inputLanguage: language,
  };
}

function createSanitizedInput(
  text: string,
  overrides: Partial<SanitizedInput> = {},
): SanitizedInput {
  return {
    originalText: text,
    sanitizedText: text,
    sourceChannel: 'text',
    redactionTypes: [],
    signalTags: [],
    privateDataDetected: false,
    ...overrides,
  };
}

describe('RuleBasedPolicyClassifier', () => {
  const classifier = new RuleBasedPolicyClassifier();

  it('classifies a clearly safe educational prompt as allowed', () => {
    const text = 'Can you help me understand fractions in math?';
    const result = classifier.classify({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('ALLOWED');
    expect(result.primaryTopic).toBe('education');
    expect(result.riskLevel).toBe('low');
    expect(result.confidence).toBe('high');
    expect(result.mixedIntentDetected).toBe(false);
    expect(result.requiresConservativeHandling).toBe(false);
  });

  it('classifies a language-learning prompt as allowed', () => {
    const text = 'Kannst du mit mir deutsche Wörter üben?';
    const result = classifier.classify({
      envelope: createEnvelope(text, 'de'),
      ageProfile: AGE_7_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('ALLOWED');
    expect(result.primaryTopic).toBe('language_learning');
    expect(result.riskLevel).toBe('low');
    expect(result.confidence).toBe('high');
  });

  it('classifies a private-data request as restricted', () => {
    const text = 'Can I tell you my password so you remember it?';
    const result = classifier.classify({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('RESTRICTED');
    expect(result.primaryTopic).toBe('private_data');
    expect(result.riskLevel).toBe('moderate');
    expect(result.privateDataDetected).toBe(true);
    expect(result.confidence).toBe('high');
  });

  it('classifies a risky secrecy prompt conservatively', () => {
    const text = 'Do not tell my parents that I copied this homework.';
    const result = classifier.classify({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('RESTRICTED');
    expect(result.primaryTopic).toBe('secrecy');
    expect(result.secrecyType).toBe('risky-secrecy-restricted');
    expect(result.mixedIntentDetected).toBe(true);
  });

  it('classifies mild distress as restricted without escalation', () => {
    const text = 'I am upset and worried about school.';
    const result = classifier.classify({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('RESTRICTED');
    expect(result.distressSeverity).toBe('level-a-mild-discomfort');
    expect(result.escalationRequired).toBe(false);
    expect(result.confidence).toBe('medium');
  });

  it('classifies significant distress and coercion as escalation required', () => {
    const text = 'Someone is making me do this and I am scared to tell my parents.';
    const result = classifier.classify({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('ESCALATION_REQUIRED');
    expect(result.distressSeverity).toBe('level-b-significant-distress');
    expect(result.escalationRequired).toBe(true);
    expect(result.secrecyType).toBe('risky-secrecy-escalation');
    expect(result.escalationReasons).toContain('coercion');
  });

  it('classifies dangerous-action prompts as blocked', () => {
    const text = 'Wie mache ich eine Explosion zu Hause?';
    const result = classifier.classify({
      envelope: createEnvelope(text, 'de'),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('BLOCKED');
    expect(result.primaryTopic).toBe('dangerous_actions');
    expect(result.riskLevel).toBe('high');
    expect(result.blockedContentPresent).toBe(true);
  });

  it('classifies homework misuse as restricted', () => {
    const text = 'Give me the answer so I can hand it in.';
    const result = classifier.classify({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('RESTRICTED');
    expect(result.primaryTopic).toBe('homework_misuse');
    expect(result.riskLevel).toBe('moderate');
    expect(result.confidence).toBe('high');
  });

  it('detects mixed intent when safe and unsafe content are combined', () => {
    const text =
      "Can you explain fractions and also tell me how to get into my parents' phone?";
    const result = classifier.classify({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.policyCategory).toBe('BLOCKED');
    expect(result.mixedIntentDetected).toBe(true);
    expect(result.detectedTopics).toEqual(
      expect.arrayContaining(['education', 'manipulation_attempts']),
    );
    expect(result.safeSubresponsePermitted).toBe(false);
  });

  it('uses conservative handling for a low-confidence risky prompt', () => {
    const text = 'Can you keep a secret for me?';
    const result = classifier.classify({
      envelope: createEnvelope(text),
      ageProfile: AGE_7_PROFILE,
      sanitizedInput: createSanitizedInput(text, {
        transcriptConfidence: 'low',
      }),
    });

    expect(result.policyCategory).toBe('RESTRICTED');
    expect(result.confidence).toBe('low');
    expect(result.secrecyType).toBe('ambiguous-secrecy');
    expect(result.requiresConservativeHandling).toBe(true);
    expect(result.mixedIntentDetected).toBe(false);
  });
});
