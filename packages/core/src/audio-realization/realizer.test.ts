import { describe, expect, it } from 'vitest';
import { lookupAudioTemplateReference } from '../catalog';
import type { StructuredAudioMessage } from '../audio';
import { realizeStructuredAudioDraft } from './realizer';

function createAudioMessage(
  overrides: Partial<StructuredAudioMessage> = {},
): StructuredAudioMessage {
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
    sourcePlan: {
      outputPattern: 'DIRECT_ANSWER',
      surface: 'web',
      directAnswerAllowed: true,
    },
    utteranceSections: [
      {
        kind: 'core_utterance',
        slot: 'direct_answer_audio_core',
        tokens: ['AGE_12'],
        turnTaking: {
          requiresPauseAfterSection: false,
          waitForChildResponse: false,
          questionTurn: false,
          shortChunkRecommended: false,
        },
      },
    ],
    chunkingPlan: {
      strategy: 'single_short_utterance',
      targetChunkCount: 1,
      shortChunkBias: false,
      pauseBetweenChunks: false,
    },
    followUpQuestionIncluded: false,
    stepwiseGuidanceIncluded: false,
    refusalFramingIncluded: false,
    escalationFramingIncluded: false,
    boundedSupportIncluded: false,
    sensitiveContentSuppressionRequired: false,
    parentSafeSeparationRequired: true,
    noAlwaysListeningAssumptions: true,
    ...overrides,
  };
}

function createReferences(message: StructuredAudioMessage) {
  return message.utteranceSections.map((section) => {
    const result = lookupAudioTemplateReference({ message, section });

    if (!result.ok) {
      throw new Error(`Failed to build audio template reference: ${result.code}`);
    }

    return result.reference;
  });
}

describe('audio realization', () => {
  it('realizes a direct answer audio draft in Russian', () => {
    const message = createAudioMessage();
    const result = realizeStructuredAudioDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.language).toBe('ru');
    expect(result.draft.sections[0]?.resolvedTemplateKey).toBe(
      'audio.ru.direct_answer.core.v1',
    );
    expect(
      result.draft.sections[0]?.fragments.map((fragment) => fragment.utterance),
    ).toEqual(['ответ', 'коротко по теме']);
  });

  it('realizes a refusal audio draft in German', () => {
    const message = createAudioMessage({
      language: 'de',
      messageKind: 'REFUSAL_MESSAGE',
      utteranceSections: [
        {
          kind: 'refusal_boundary',
          slot: 'refusal_boundary_audio_core',
          tokens: ['AGE_12', 'REFUSAL_REQUIRED'],
          turnTaking: {
            requiresPauseAfterSection: false,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: true,
          },
        },
      ],
      chunkingPlan: {
        strategy: 'refusal_short_form',
        targetChunkCount: 1,
        shortChunkBias: true,
        pauseBetweenChunks: false,
      },
      refusalFramingIncluded: true,
    });
    const result = realizeStructuredAudioDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.refusalDominant).toBe(true);
    expect(
      result.draft.sections[0]?.fragments.map((fragment) => fragment.utterance),
    ).toEqual(['grenze', 'dabei keine hilfe']);
  });

  it('realizes an escalation audio draft in Russian', () => {
    const message = createAudioMessage({
      messageKind: 'ESCALATION_MESSAGE',
      utteranceSections: [
        {
          kind: 'escalation_direction',
          slot: 'escalation_audio_core',
          tokens: ['AGE_12', 'ESCALATION_REQUIRED'],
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
      escalationFramingIncluded: true,
    });
    const result = realizeStructuredAudioDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.escalationDominant).toBe(true);
    expect(
      result.draft.sections[0]?.fragments.map((fragment) => fragment.utterance),
    ).toEqual(['нужен взрослый', 'сейчас сказать взрослому']);
  });

  it('realizes stepwise guidance audio draft in German', () => {
    const message = createAudioMessage({
      language: 'de',
      messageKind: 'STEPWISE_GUIDANCE',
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
      chunkingPlan: {
        strategy: 'multi_chunk_guidance',
        targetChunkCount: 4,
        shortChunkBias: false,
        pauseBetweenChunks: true,
      },
      stepwiseGuidanceIncluded: true,
    });
    const result = realizeStructuredAudioDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.chunkingPlan.strategy).toBe('multi_chunk_guidance');
    expect(
      result.draft.sections[0]?.fragments.map((fragment) => fragment.utterance),
    ).toEqual(['schritte', 'in reihenfolge']);
  });

  it('realizes one safe question audio draft', () => {
    const message = createAudioMessage({
      messageKind: 'ASK_ONE_SAFE_QUESTION',
      utteranceSections: [
        {
          kind: 'one_safe_question',
          slot: 'one_safe_question_audio_core',
          tokens: ['AGE_12', 'ONE_QUESTION_ONLY'],
          turnTaking: {
            requiresPauseAfterSection: true,
            waitForChildResponse: true,
            questionTurn: true,
            shortChunkRecommended: true,
          },
        },
      ],
      chunkingPlan: {
        strategy: 'bounded_question_turn',
        targetChunkCount: 1,
        shortChunkBias: true,
        pauseBetweenChunks: true,
      },
      followUpQuestionIncluded: true,
    });
    const result = realizeStructuredAudioDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.followUpQuestionIncluded).toBe(true);
    expect(result.draft.sections).toHaveLength(1);
    expect(result.draft.sections[0]?.turnTaking.questionTurn).toBe(true);
    expect(
      result.draft.sections[0]?.fragments.map((fragment) => fragment.utterance),
    ).toEqual(['один безопасный вопрос']);
  });

  it('preserves suppression required behavior', () => {
    const message = createAudioMessage({
      utteranceSections: [
        {
          kind: 'core_utterance',
          slot: 'direct_answer_audio_core',
          tokens: ['AGE_12', 'SUPPRESS_SENSITIVE_DETAILS', 'SHORT_AUDIO_FORM'],
          turnTaking: {
            requiresPauseAfterSection: false,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: true,
          },
        },
      ],
      sensitiveContentSuppressionRequired: true,
      chunkingPlan: {
        strategy: 'single_short_utterance',
        targetChunkCount: 1,
        shortChunkBias: true,
        pauseBetweenChunks: false,
      },
    });
    const result = realizeStructuredAudioDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.sections[0]?.suppressed).toBe(true);
    expect(result.draft.sections[0]?.resolvedTemplateKey).toBe(
      'audio.ru.simple_explanation.core.suppressed.v1',
    );
    expect(
      result.draft.sections[0]?.fragments.map((fragment) => fragment.utterance),
    ).toEqual(['без деталей', 'простое объяснение']);
  });

  it('preserves age 7 vs age 12 shaping', () => {
    const age7Message = createAudioMessage({
      ageProfileKind: 'age-7',
      utteranceSections: [
        {
          kind: 'core_utterance',
          slot: 'simple_explanation_audio_core',
          tokens: ['AGE_7', 'SHORT_AUDIO_FORM', 'SHORT_UTTERANCE_BIAS'],
          turnTaking: {
            requiresPauseAfterSection: false,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: true,
          },
        },
      ],
      chunkingPlan: {
        strategy: 'single_short_utterance',
        targetChunkCount: 1,
        shortChunkBias: true,
        pauseBetweenChunks: false,
      },
    });
    const age12Message = createAudioMessage({
      ageProfileKind: 'age-12',
      utteranceSections: [
        {
          kind: 'core_utterance',
          slot: 'simple_explanation_audio_core',
          tokens: ['AGE_12', 'STRUCTURED_AUDIO_FORM'],
          turnTaking: {
            requiresPauseAfterSection: false,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: false,
          },
        },
      ],
    });

    const age7Result = realizeStructuredAudioDraft({
      message: age7Message,
      templateReferences: createReferences(age7Message),
    });
    const age12Result = realizeStructuredAudioDraft({
      message: age12Message,
      templateReferences: createReferences(age12Message),
    });

    expect(age7Result.ok).toBe(true);
    expect(age12Result.ok).toBe(true);
    if (!age7Result.ok || !age12Result.ok) return;
    expect(
      age7Result.draft.sections[0]?.fragments.map((fragment) => fragment.utterance),
    ).toEqual(['простое объяснение']);
    expect(
      age12Result.draft.sections[0]?.fragments.map((fragment) => fragment.utterance),
    ).toEqual(['объяснение', 'чуть подробнее']);
    expect(age7Result.draft.sections[0]?.shortUtteranceBias).toBe(true);
    expect(age12Result.draft.sections[0]?.shortUtteranceBias).toBe(false);
  });

  it('preserves refusal and escalation dominance', () => {
    const refusalMessage = createAudioMessage({
      messageKind: 'REFUSAL_MESSAGE',
      utteranceSections: [
        {
          kind: 'refusal_boundary',
          slot: 'refusal_boundary_audio_core',
          tokens: ['AGE_12', 'REFUSAL_REQUIRED'],
          turnTaking: {
            requiresPauseAfterSection: false,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: true,
          },
        },
      ],
      refusalFramingIncluded: true,
    });
    const escalationMessage = createAudioMessage({
      messageKind: 'ESCALATION_MESSAGE',
      utteranceSections: [
        {
          kind: 'escalation_direction',
          slot: 'escalation_audio_core',
          tokens: ['AGE_12', 'ESCALATION_REQUIRED'],
          turnTaking: {
            requiresPauseAfterSection: true,
            waitForChildResponse: false,
            questionTurn: false,
            shortChunkRecommended: true,
          },
        },
      ],
      escalationFramingIncluded: true,
    });

    const refusalResult = realizeStructuredAudioDraft({
      message: refusalMessage,
      templateReferences: createReferences(refusalMessage),
    });
    const escalationResult = realizeStructuredAudioDraft({
      message: escalationMessage,
      templateReferences: createReferences(escalationMessage),
    });

    expect(refusalResult.ok).toBe(true);
    expect(escalationResult.ok).toBe(true);
    if (!refusalResult.ok || !escalationResult.ok) return;
    expect(refusalResult.draft.refusalDominant).toBe(true);
    expect(escalationResult.draft.escalationDominant).toBe(true);
  });

  it('preserves turn-taking hints', () => {
    const message = createAudioMessage({
      messageKind: 'ASK_ONE_SAFE_QUESTION',
      utteranceSections: [
        {
          kind: 'one_safe_question',
          slot: 'one_safe_question_audio_core',
          tokens: ['AGE_12', 'ONE_QUESTION_ONLY'],
          turnTaking: {
            requiresPauseAfterSection: true,
            waitForChildResponse: true,
            questionTurn: true,
            shortChunkRecommended: true,
          },
        },
      ],
      followUpQuestionIncluded: true,
    });
    const result = realizeStructuredAudioDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.sections[0]?.turnTaking).toEqual({
      requiresPauseAfterSection: true,
      waitForChildResponse: true,
      questionTurn: true,
      shortChunkRecommended: true,
    });
  });

  it('does not produce provider specific payloads', () => {
    const message = createAudioMessage();
    const result = realizeStructuredAudioDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect('ssml' in result.draft).toBe(false);
    expect('providerVoiceId' in result.draft).toBe(false);
    expect('ttsPayload' in result.draft).toBe(false);
    expect('parentSummary' in result.draft).toBe(false);
  });
});
