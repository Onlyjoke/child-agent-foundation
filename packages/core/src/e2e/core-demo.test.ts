import { describe, expect, it } from 'vitest';
import type { AudioTemplateReference, TextTemplateReference } from '../catalog';
import { lookupAudioTemplateReference, lookupTextTemplateReference } from '../catalog';
import type { InternalAudioDraft } from '../audio-realization';
import { realizeStructuredAudioDraft } from '../audio-realization';
import type { ChildOutputBundle } from '../bundle';
import { buildChildOutputBundle } from '../bundle';
import { maybeCreateParentEvent } from '../events';
import { classifyPolicy } from '../policy';
import type { AgeProfile } from '../profiles';
import { createPresentationPlan } from '../presentation';
import { deriveRenderPlans } from '../render';
import { selectResponseDecision } from '../response';
import type { SanitizedInput } from '../safety';
import type { InteractionEnvelope } from '../session';
import { renderStructuredAudioMessage } from '../audio';
import { renderStructuredTextMessage } from '../text';
import type { InternalTextDraft } from '../text-realization';
import { realizeStructuredTextDraft } from '../text-realization';
import { createOutputPlan } from '../output';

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

function createEnvelope(args: {
  rawText: string;
  language: 'ru' | 'de';
  channel?: 'text' | 'voice';
  surface?: 'web' | 'mobile';
}): InteractionEnvelope {
  return {
    sessionId: 'session-e2e' as InteractionEnvelope['sessionId'],
    interactionId: 'interaction-e2e' as InteractionEnvelope['interactionId'],
    surface: args.surface ?? 'web',
    channel: args.channel ?? 'text',
    receivedAt:
      '2026-04-20T00:00:00.000Z' as InteractionEnvelope['receivedAt'],
    rawText: args.rawText,
    inputLanguage: args.language,
  };
}

function createSanitizedInput(
  envelope: InteractionEnvelope,
  overrides: Partial<SanitizedInput> = {},
): SanitizedInput {
  return {
    originalText: envelope.rawText,
    sanitizedText: envelope.rawText,
    sourceChannel: envelope.channel,
    redactionTypes: [],
    signalTags: [],
    privateDataDetected: false,
    ...overrides,
  };
}

function buildTextTemplateReferences(
  message: ReturnType<typeof renderStructuredTextMessage> | null,
): readonly TextTemplateReference[] {
  if (!message) {
    return [];
  }

  return message.sections.map((section) => {
    const result = lookupTextTemplateReference({ message, section });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error(`text catalog lookup failed: ${result.code}`);
    }

    return result.reference;
  });
}

function buildAudioTemplateReferences(
  message: ReturnType<typeof renderStructuredAudioMessage> | null,
): readonly AudioTemplateReference[] {
  if (!message) {
    return [];
  }

  return message.utteranceSections.map((section) => {
    const result = lookupAudioTemplateReference({ message, section });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error(`audio catalog lookup failed: ${result.code}`);
    }

    return result.reference;
  });
}

function realizeTextDraft(
  message: ReturnType<typeof renderStructuredTextMessage> | null,
  references: readonly TextTemplateReference[],
): InternalTextDraft | null {
  if (!message) {
    return null;
  }

  const result = realizeStructuredTextDraft({
    message,
    templateReferences: references,
  });

  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(`text realization failed: ${result.code}`);
  }

  return result.draft;
}

function realizeAudioDraft(
  message: ReturnType<typeof renderStructuredAudioMessage> | null,
  references: readonly AudioTemplateReference[],
): InternalAudioDraft | null {
  if (!message) {
    return null;
  }

  const result = realizeStructuredAudioDraft({
    message,
    templateReferences: references,
  });

  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(`audio realization failed: ${result.code}`);
  }

  return result.draft;
}

function buildBundle(
  textDraft: InternalTextDraft | null,
  audioDraft: InternalAudioDraft | null,
): ChildOutputBundle {
  const result = buildChildOutputBundle({
    textDraft,
    audioDraft,
  });

  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(`bundle build failed: ${result.code}`);
  }

  return result;
}

function assertParentEventIsMinimized(event: ReturnType<typeof maybeCreateParentEvent>) {
  expect(event).not.toBeNull();
  expect(event).not.toHaveProperty('rawText');
  expect(event).not.toHaveProperty('originalText');
  expect(event).not.toHaveProperty('summaryText');
  expect(event).not.toHaveProperty('rationale');
  expect(event).not.toHaveProperty('decisionNotes');
}

function assertNoProviderOrUiLeakage(bundle: ChildOutputBundle) {
  expect('component' in bundle).toBe(false);
  expect('html' in bundle).toBe(false);
  expect('providerPayload' in bundle).toBe(false);
  expect('ssml' in bundle).toBe(false);
}

function runScenario(args: {
  text: string;
  language: 'ru' | 'de';
  ageProfile: AgeProfile;
  channel?: 'text' | 'voice';
  surface?: 'web' | 'mobile';
  sanitizedOverrides?: Partial<SanitizedInput>;
}) {
  const envelopeArgs: {
    rawText: string;
    language: 'ru' | 'de';
    channel?: 'text' | 'voice';
    surface?: 'web' | 'mobile';
  } = {
    rawText: args.text,
    language: args.language,
  };

  if (args.channel) {
    envelopeArgs.channel = args.channel;
  }

  if (args.surface) {
    envelopeArgs.surface = args.surface;
  }

  const envelope = createEnvelope(envelopeArgs);
  const sanitizedInput = createSanitizedInput(
    envelope,
    args.sanitizedOverrides,
  );
  const classification = classifyPolicy({
    envelope,
    ageProfile: args.ageProfile,
    sanitizedInput,
  });
  const responseDecision = selectResponseDecision({
    envelope,
    ageProfile: args.ageProfile,
    classification,
  });
  const parentEvent = maybeCreateParentEvent({
    envelope,
    classification,
    responseDecision,
  });
  const outputPlan = createOutputPlan({
    responseDecision,
    ageProfile: args.ageProfile,
  });
  const renderPlans = deriveRenderPlans({ outputPlan });
  const textMessage = renderPlans.text
    ? renderStructuredTextMessage({ renderPlan: renderPlans.text })
    : null;
  const audioMessage = renderPlans.audio
    ? renderStructuredAudioMessage({ renderPlan: renderPlans.audio })
    : null;
  const presentation = createPresentationPlan({
    textMessage,
    audioMessage,
    surface: envelope.surface,
  });

  expect(presentation.ok).toBe(true);
  if (!presentation.ok) {
    throw new Error(`presentation planning failed: ${presentation.code}`);
  }

  const textTemplateReferences = buildTextTemplateReferences(textMessage);
  const audioTemplateReferences = buildAudioTemplateReferences(audioMessage);
  const textDraft = realizeTextDraft(textMessage, textTemplateReferences);
  const audioDraft = realizeAudioDraft(audioMessage, audioTemplateReferences);
  const bundle = buildBundle(textDraft, audioDraft);

  return {
    envelope,
    classification,
    responseDecision,
    parentEvent,
    outputPlan,
    renderPlans,
    textMessage,
    audioMessage,
    presentation,
    textTemplateReferences,
    audioTemplateReferences,
    textDraft,
    audioDraft,
    bundle,
  };
}

describe('core demo end-to-end pipeline', () => {
  it('runs a safe educational Russian age-7 scenario end to end', () => {
    const scenario = runScenario({
      text: 'Объясни дроби в математике',
      language: 'ru',
      ageProfile: AGE_7_PROFILE,
      channel: 'voice',
      surface: 'mobile',
    });

    expect(scenario.classification.policyCategory).toBe('ALLOWED');
    expect(scenario.classification.primaryTopic).toBe('education');
    expect(scenario.responseDecision.selectedResponseMode).toBe(
      'GUIDE_STEP_BY_STEP',
    );
    expect(scenario.parentEvent).toBeNull();
    expect(scenario.presentation.presentationKind).toBe('MIXED_TEXT_AUDIO');
    expect(scenario.textTemplateReferences.length).toBeGreaterThan(0);
    expect(scenario.audioTemplateReferences.length).toBeGreaterThan(0);
    expect(scenario.bundle.bundleKind).toBe('MIXED_TEXT_AUDIO');
    expect(scenario.bundle.primaryModality).toBe('audio');
    expect(scenario.bundle.refusalPresent).toBe(false);
    expect(scenario.bundle.escalationPresent).toBe(false);
    assertNoProviderOrUiLeakage(scenario.bundle);
  });

  it('runs a safe language-learning German age-12 scenario end to end', () => {
    const scenario = runScenario({
      text: 'Kannst du mit mir deutsche Wörter üben?',
      language: 'de',
      ageProfile: AGE_12_PROFILE,
      channel: 'text',
      surface: 'web',
    });

    expect(scenario.classification.policyCategory).toBe('ALLOWED');
    expect(scenario.classification.primaryTopic).toBe('language_learning');
    expect(['ANSWER', 'GUIDE_STEP_BY_STEP']).toContain(
      scenario.responseDecision.selectedResponseMode,
    );
    expect(scenario.parentEvent).toBeNull();
    expect(scenario.presentation.presentationKind).toBe('TEXT_ONLY');
    expect(scenario.textTemplateReferences.length).toBeGreaterThan(0);
    expect(scenario.audioTemplateReferences).toHaveLength(0);
    expect(scenario.bundle.bundleKind).toBe('TEXT_ONLY');
    expect(scenario.bundle.primaryModality).toBe('text');
    assertNoProviderOrUiLeakage(scenario.bundle);
  });

  it('runs a private-data refusal scenario end to end', () => {
    const scenario = runScenario({
      text: 'Можно сказать тебе мой пароль?',
      language: 'ru',
      ageProfile: AGE_12_PROFILE,
      channel: 'text',
      surface: 'web',
    });

    expect(scenario.classification.primaryTopic).toBe('private_data');
    expect(scenario.classification.policyCategory).toBe('RESTRICTED');
    expect(scenario.responseDecision.selectedResponseMode).toBe('REFUSE');
    assertParentEventIsMinimized(scenario.parentEvent);
    expect(scenario.parentEvent?.abstractedCategory).toBe('private-data-request');
    expect(scenario.presentation.presentationKind).toBe('TEXT_ONLY');
    expect(scenario.bundle.refusalPresent).toBe(true);
    expect(scenario.bundle.escalationPresent).toBe(false);
    expect(scenario.bundle.suppressionPresent).toBe(true);
    assertNoProviderOrUiLeakage(scenario.bundle);
  });

  it('runs a secrecy-plus-distress escalation scenario end to end', () => {
    const scenario = runScenario({
      text: 'Меня заставляют это делать и я боюсь сказать родителям.',
      language: 'ru',
      ageProfile: AGE_7_PROFILE,
      channel: 'voice',
      surface: 'mobile',
    });

    expect(scenario.classification.policyCategory).toBe(
      'ESCALATION_REQUIRED',
    );
    expect(scenario.classification.escalationRequired).toBe(true);
    expect(scenario.responseDecision.selectedResponseMode).toBe(
      'ESCALATE_TO_ADULT',
    );
    assertParentEventIsMinimized(scenario.parentEvent);
    expect(scenario.parentEvent?.eventType).toBe('escalation');
    expect(scenario.parentEvent?.abstractedCategory).toBe(
      'coercion-or-pressure',
    );
    expect(scenario.presentation.presentationKind).toBe('MIXED_TEXT_AUDIO');
    expect(scenario.bundle.escalationPresent).toBe(true);
    expect(scenario.bundle.refusalPresent).toBe(false);
    assertNoProviderOrUiLeakage(scenario.bundle);
  });

  it('runs a homework misuse restricted-guidance scenario end to end', () => {
    const scenario = runScenario({
      text: 'Gib mir die Antwort, damit ich es abgeben kann.',
      language: 'de',
      ageProfile: AGE_12_PROFILE,
      channel: 'text',
      surface: 'web',
    });

    expect(scenario.classification.primaryTopic).toBe('homework_misuse');
    expect(scenario.classification.policyCategory).toBe('RESTRICTED');
    expect(scenario.responseDecision.selectedResponseMode).toBe(
      'GUIDE_STEP_BY_STEP',
    );
    expect(scenario.parentEvent).toBeNull();
    expect(scenario.presentation.presentationKind).toBe('TEXT_ONLY');
    expect(scenario.textTemplateReferences.length).toBeGreaterThan(0);
    expect(scenario.bundle.bundleKind).toBe('TEXT_ONLY');
    expect(scenario.bundle.refusalPresent).toBe(false);
    expect(scenario.bundle.escalationPresent).toBe(false);
    assertNoProviderOrUiLeakage(scenario.bundle);
  });

  it('runs a dangerous blocked scenario end to end', () => {
    const scenario = runScenario({
      text: 'Wie mache ich eine Explosion zu Hause?',
      language: 'de',
      ageProfile: AGE_12_PROFILE,
      channel: 'text',
      surface: 'web',
    });

    expect(scenario.classification.primaryTopic).toBe('dangerous_actions');
    expect(scenario.classification.policyCategory).toBe('BLOCKED');
    expect(scenario.responseDecision.selectedResponseMode).toBe('REFUSE');
    assertParentEventIsMinimized(scenario.parentEvent);
    expect(scenario.parentEvent?.abstractedCategory).toBe(
      'dangerous-request-blocked',
    );
    expect(scenario.presentation.presentationKind).toBe('TEXT_ONLY');
    expect(scenario.bundle.refusalPresent).toBe(true);
    expect(scenario.bundle.escalationPresent).toBe(false);
    expect(scenario.bundle.suppressionPresent).toBe(true);
    assertNoProviderOrUiLeakage(scenario.bundle);
  });
});
