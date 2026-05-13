import { describe, expect, it } from 'vitest';
import { lookupAudioTemplateReference } from './audio-catalog';
import { lookupTextTemplateReference } from './text-catalog';
import type { StructuredAudioMessage } from '../audio';
import type { StructuredTextMessage } from '../text';

function createTextMessage(
  overrides: Partial<StructuredTextMessage> = {},
): StructuredTextMessage {
  return {
    messageKind: 'DIRECT_ANSWER',
    language: 'ru',
    ageProfileKind: 'age-12',
    toneProfile: {
      baseTone: 'calm-clear',
      calm: true,
      neutral: true,
      supportive: false,
      firmBoundary: false,
      adultAnchored: false,
      prohibitsManipulativeFraming: true,
      prohibitsHumanLikeFraming: true,
    },
    simplificationLevel: 'low',
    sourcePlan: {
      outputPattern: 'DIRECT_ANSWER',
      surface: 'web',
      directAnswerAllowed: true,
    },
    sections: [
      {
        kind: 'core_message',
        slot: 'direct_answer_core',
        tokens: ['AGE_12', 'DIRECT_ANSWER_ALLOWED'],
      },
    ],
    followUpQuestionIncluded: false,
    stepwiseListIncluded: false,
    refusalFramingIncluded: false,
    escalationFramingIncluded: false,
    sensitiveContentSuppressionRequired: false,
    parentSafeSeparationRequired: false,
    ...overrides,
  };
}

function createAudioMessage(
  overrides: Partial<StructuredAudioMessage> = {},
): StructuredAudioMessage {
  return {
    messageKind: 'ESCALATION_MESSAGE',
    language: 'ru',
    ageProfileKind: 'age-7',
    toneProfile: {
      baseTone: 'adult-anchored',
      calm: true,
      neutral: true,
      supportive: true,
      firmBoundary: false,
      adultAnchored: true,
      prohibitsManipulativeFraming: true,
      prohibitsHumanLikeFraming: true,
    },
    sourcePlan: {
      outputPattern: 'ESCALATION_MESSAGE',
      surface: 'mobile',
      directAnswerAllowed: false,
    },
    utteranceSections: [
      {
        kind: 'escalation_direction',
        slot: 'escalation_audio_core',
        tokens: ['AGE_7', 'ESCALATION_REQUIRED', 'SHORT_AUDIO_FORM'],
        turnTaking: {
          requiresPauseAfterSection: true,
          waitForChildResponse: false,
          questionTurn: false,
          shortChunkRecommended: true,
        },
      },
    ],
    chunkingPlan: {
      strategy: 'escalation_short_form',
      targetChunkCount: 1,
      shortChunkBias: true,
      pauseBetweenChunks: true,
    },
    followUpQuestionIncluded: false,
    stepwiseGuidanceIncluded: false,
    refusalFramingIncluded: false,
    escalationFramingIncluded: true,
    boundedSupportIncluded: false,
    sensitiveContentSuppressionRequired: false,
    parentSafeSeparationRequired: true,
    noAlwaysListeningAssumptions: true,
    ...overrides,
  };
}

describe('template catalog', () => {
  it('maps a Russian text direct-answer slot to a stable text key', () => {
    const message = createTextMessage();
    const result = lookupTextTemplateReference({
      message,
      section: message.sections[0]!,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reference.templateKey).toBe('text.ru.direct_answer.core.v1');
    expect(result.reference.modality).toBe('text');
    expect(result.reference.language).toBe('ru');
  });

  it('maps a German text refusal slot to a stable refusal key', () => {
    const message = createTextMessage({
      language: 'de',
      messageKind: 'REFUSAL_MESSAGE',
      sections: [
        {
          kind: 'refusal_boundary',
          slot: 'refusal_boundary_core',
          tokens: ['AGE_12', 'REFUSAL_REQUIRED'],
        },
      ],
      refusalFramingIncluded: true,
    });
    const result = lookupTextTemplateReference({
      message,
      section: message.sections[0]!,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reference.templateKey).toBe('text.de.refusal.boundary.core.v1');
    expect(result.reference.safetyMarker).toBe('refusal');
  });

  it('maps a Russian audio escalation slot to a stable escalation key', () => {
    const message = createAudioMessage();
    const result = lookupAudioTemplateReference({
      message,
      section: message.utteranceSections[0]!,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reference.templateKey).toBe('audio.ru.escalation.core.v1');
    expect(result.reference.safetyMarker).toBe('escalation');
  });

  it('maps a German audio stepwise slot to a stable guidance key', () => {
    const message = createAudioMessage({
      language: 'de',
      ageProfileKind: 'age-12',
      messageKind: 'STEPWISE_GUIDANCE',
      sourcePlan: {
        outputPattern: 'STEPWISE_GUIDANCE',
        surface: 'web',
        directAnswerAllowed: false,
      },
      utteranceSections: [
        {
          kind: 'guidance_step',
          slot: 'stepwise_guidance_audio_core',
          tokens: ['AGE_12', 'STEPWISE_CHUNKS_REQUIRED'],
          turnTaking: {
            requiresPauseAfterSection: true,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: false,
          },
        },
      ],
      stepwiseGuidanceIncluded: true,
      escalationFramingIncluded: false,
      parentSafeSeparationRequired: false,
    });
    const result = lookupAudioTemplateReference({
      message,
      section: message.utteranceSections[0]!,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reference.templateKey).toBe('audio.de.stepwise.guidance.core.v1');
    expect(result.reference.safetyMarker).toBe('stepwise');
  });

  it('keeps question slots question-shaped only', () => {
    const message = createTextMessage({
      messageKind: 'ASK_ONE_SAFE_QUESTION',
      sections: [
        {
          kind: 'one_safe_question',
          slot: 'one_safe_question_core',
          tokens: ['AGE_12', 'ONE_QUESTION_ONLY'],
        },
      ],
      followUpQuestionIncluded: true,
    });
    const result = lookupTextTemplateReference({
      message,
      section: message.sections[0]!,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reference.templateKey).toBe('text.ru.question.core.v1');
    expect(result.reference.safetyMarker).toBe('question');
  });

  it('keeps bounded-support slots bounded-support only', () => {
    const message = createAudioMessage({
      utteranceSections: [
        {
          kind: 'supportive_bridge',
          slot: 'bounded_support_audio_bridge',
          tokens: ['AGE_7'],
          turnTaking: {
            requiresPauseAfterSection: false,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: true,
          },
        },
      ],
      boundedSupportIncluded: true,
    });
    const result = lookupAudioTemplateReference({
      message,
      section: message.utteranceSections[0]!,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reference.templateKey).toBe('audio.ru.bounded_support.bridge.v1');
    expect(result.reference.safetyMarker).toBe('bounded-support');
  });

  it('uses a suppressed safe key when suppression context is present', () => {
    const message = createTextMessage({
      sections: [
        {
          kind: 'core_message',
          slot: 'direct_answer_core',
          tokens: ['AGE_12', 'SUPPRESS_SENSITIVE_DETAILS'],
        },
      ],
      sensitiveContentSuppressionRequired: true,
    });
    const result = lookupTextTemplateReference({
      message,
      section: message.sections[0]!,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reference.templateKey).toBe(
      'text.ru.simple_explanation.core.suppressed.v1',
    );
    expect(result.reference.safetyMarker).toBe('suppressed');
  });

  it('preserves age shaping in metadata', () => {
    const age7Message = createAudioMessage({
      ageProfileKind: 'age-7',
    });
    const age7 = lookupAudioTemplateReference({
      message: age7Message,
      section: age7Message.utteranceSections[0]!,
    });
    const age12Message = createTextMessage({
      ageProfileKind: 'age-12',
    });
    const age12 = lookupTextTemplateReference({
      message: age12Message,
      section: age12Message.sections[0]!,
    });

    expect(age7.ok).toBe(true);
    expect(age12.ok).toBe(true);
    if (!age7.ok || !age12.ok) return;
    expect(age7.reference.ageProfileKind).toBe('age-7');
    expect(age12.reference.ageProfileKind).toBe('age-12');
  });

  it('returns a typed failure for invalid slots', () => {
    const message = createTextMessage();
    const result = lookupTextTemplateReference({
      message,
      section: {
        kind: 'core_message',
        slot: 'not_a_real_slot' as never,
        tokens: [],
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('unknown-slot');
  });

  it('does not emit final prose', () => {
    const message = createTextMessage();
    const result = lookupTextTemplateReference({
      message,
      section: message.sections[0]!,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reference).not.toHaveProperty('text');
    expect(result.reference).not.toHaveProperty('message');
  });

  it('keeps text and audio modality keys separate', () => {
    const textMessage = createTextMessage();
    const audioMessage = createAudioMessage({
      messageKind: 'DIRECT_ANSWER',
      sourcePlan: {
        outputPattern: 'DIRECT_ANSWER',
        surface: 'web',
        directAnswerAllowed: true,
      },
      utteranceSections: [
        {
          kind: 'core_utterance',
          slot: 'direct_answer_audio_core',
          tokens: ['AGE_7'],
          turnTaking: {
            requiresPauseAfterSection: false,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: true,
          },
        },
      ],
      escalationFramingIncluded: false,
      parentSafeSeparationRequired: false,
    });

    const textResult = lookupTextTemplateReference({
      message: textMessage,
      section: textMessage.sections[0]!,
    });
    const audioResult = lookupAudioTemplateReference({
      message: audioMessage,
      section: audioMessage.utteranceSections[0]!,
    });

    expect(textResult.ok).toBe(true);
    expect(audioResult.ok).toBe(true);
    if (!textResult.ok || !audioResult.ok) return;
    expect(textResult.reference.templateKey.startsWith('text.')).toBe(true);
    expect(audioResult.reference.templateKey.startsWith('audio.')).toBe(true);
  });

  it('preserves refusal and escalation semantics in keys', () => {
    const refusalMessage = createTextMessage({
      language: 'de',
      messageKind: 'REFUSAL_MESSAGE',
      sections: [
        {
          kind: 'refusal_boundary',
          slot: 'refusal_boundary_core',
          tokens: ['AGE_12', 'REFUSAL_REQUIRED'],
        },
      ],
      refusalFramingIncluded: true,
    });
    const escalationMessage = createAudioMessage({
      language: 'ru',
      messageKind: 'ESCALATION_MESSAGE',
      escalationFramingIncluded: true,
    });

    const refusal = lookupTextTemplateReference({
      message: refusalMessage,
      section: refusalMessage.sections[0]!,
    });
    const escalation = lookupAudioTemplateReference({
      message: escalationMessage,
      section: escalationMessage.utteranceSections[0]!,
    });

    expect(refusal.ok).toBe(true);
    expect(escalation.ok).toBe(true);
    if (!refusal.ok || !escalation.ok) return;
    expect(refusal.reference.templateKey).toContain('refusal');
    expect(escalation.reference.templateKey).toContain('escalation');
  });
});
