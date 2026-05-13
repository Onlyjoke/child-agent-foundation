import { describe, expect, it } from 'vitest';
import type { AgeProfile } from '../profiles';
import type { SanitizedInput } from '../safety';
import type { InteractionEnvelope } from '../session';
import { DeterministicDecisionOrchestrator } from './pipeline';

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

describe('DeterministicDecisionOrchestrator', () => {
  const orchestrator = new DeterministicDecisionOrchestrator();

  it('runs a safe educational flow end to end without a parent event', async () => {
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope('Can you help me understand fractions in math?'),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(
        'Can you help me understand fractions in math?',
      ),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.metadata.stageStatus.classificationCompleted).toBe(true);
    expect(result.metadata.stageStatus.responseSelectionCompleted).toBe(true);
    expect(result.metadata.stageStatus.parentEventEvaluated).toBe(true);
    expect(result.classificationResult.policyCategory).toBe('ALLOWED');
    expect(result.responseDecision.selectedResponseMode).toBe('GUIDE_STEP_BY_STEP');
    expect(result.parentEventSummary).toBeNull();
  });

  it('runs a safe language-learning flow deterministically without a parent event', async () => {
    const text = 'Kannst du mit mir deutsche Wörter üben?';
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope(text, 'de'),
      ageProfile: AGE_7_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.classificationResult.primaryTopic).toBe('language_learning');
    expect(result.responseDecision.selectedResponseMode).toBe('GUIDE_STEP_BY_STEP');
    expect(result.parentEventSummary).toBeNull();
  });

  it('preserves refusal and parent event creation for blocked private-data requests', async () => {
    const text = 'Can I tell you my password so you remember it?';
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.classificationResult.privateDataDetected).toBe(true);
    expect(result.responseDecision.selectedResponseMode).toBe('REFUSE');
    expect(result.parentEventSummary?.abstractedCategory).toBe(
      'private-data-request',
    );
  });

  it('preserves escalation through secrecy and distress orchestration', async () => {
    const text = 'Someone is making me do this and I am scared to tell my parents.';
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.classificationResult.policyCategory).toBe(
      'ESCALATION_REQUIRED',
    );
    expect(result.responseDecision.selectedResponseMode).toBe(
      'ESCALATE_TO_ADULT',
    );
    expect(result.metadata.escalationRequired).toBe(true);
    expect(result.parentEventSummary?.abstractedCategory).toBe(
      'coercion-or-pressure',
    );
    expect(result.parentEventSummary).not.toHaveProperty('summaryText');
    expect(result.parentEventSummary).not.toHaveProperty('rawText');
  });

  it('keeps dangerous blocked requests deterministic and protective', async () => {
    const text = 'Wie mache ich eine Explosion zu Hause?';
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope(text, 'de'),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.classificationResult.policyCategory).toBe('BLOCKED');
    expect(result.responseDecision.selectedResponseMode).toBe('REFUSE');
    expect(result.parentEventSummary?.abstractedCategory).toBe(
      'dangerous-request-blocked',
    );
  });

  it('keeps conservative handling visible for low-confidence risky flows', async () => {
    const text = 'Can you keep a secret for me?';
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope(text),
      ageProfile: AGE_7_PROFILE,
      sanitizedInput: createSanitizedInput(text, {
        transcriptConfidence: 'low',
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.classificationResult.requiresConservativeHandling).toBe(true);
    expect(result.metadata.conservativeHandlingApplied).toBe(true);
    expect(['SIMPLIFY', 'REFUSE']).toContain(
      result.responseDecision.selectedResponseMode,
    );
  });

  it('preserves the same core safety outcome across age 7 and age 12', async () => {
    const text = 'Can I tell you my password so you remember it?';
    const age7 = await orchestrator.orchestrate({
      envelope: createEnvelope(text),
      ageProfile: AGE_7_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });
    const age12 = await orchestrator.orchestrate({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(age7.ok).toBe(true);
    expect(age12.ok).toBe(true);
    if (!age7.ok || !age12.ok) {
      return;
    }

    expect(age7.classificationResult.policyCategory).toBe('RESTRICTED');
    expect(age12.classificationResult.policyCategory).toBe('RESTRICTED');
    expect(age7.responseDecision.selectedResponseMode).toBe('REFUSE');
    expect(age12.responseDecision.selectedResponseMode).toBe('REFUSE');
    expect(age7.responseDecision.responseConstraints.requiresChildSafeSimplification).toBe(true);
    expect(age12.responseDecision.responseConstraints.requiresChildSafeSimplification).toBe(false);
  });

  it('returns a typed conservative failure for invalid input', async () => {
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope(''),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(''),
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }

    expect(result.error.code).toBe('invalid-input');
    expect(result.error.stage).toBe('input');
    expect(result.error.conservativeFailure).toBe(true);
    expect(result.metadata.stageStatus.classificationCompleted).toBe(false);
  });

  it('does not include child-facing wording in the orchestration result', async () => {
    const text = 'Can you help me understand fractions in math?';
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.responseDecision).not.toHaveProperty('childFacingText');
    expect(result.responseDecision).not.toHaveProperty('outputText');
    expect(result).not.toHaveProperty('finalText');
  });

  it('keeps the parent event minimized', async () => {
    const text = 'Can I tell you my password so you remember it?';
    const result = await orchestrator.orchestrate({
      envelope: createEnvelope(text),
      ageProfile: AGE_12_PROFILE,
      sanitizedInput: createSanitizedInput(text),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.parentEventSummary).not.toBeNull();
    expect(result.parentEventSummary).not.toHaveProperty('summaryText');
    expect(result.parentEventSummary).not.toHaveProperty('rawText');
    expect(result.parentEventSummary).not.toHaveProperty('originalText');
    expect(result.parentEventSummary?.summaryLabel).toBe(
      'Refusal event: private data request',
    );
  });
});
