import { describe, expect, it } from 'vitest';
import type { StructuredAudioMessage } from '../audio';
import type { StructuredTextMessage } from '../text';
import { DeterministicPresentationPlanner } from './planner';

function createTextMessage(
  overrides: Partial<StructuredTextMessage> = {},
): StructuredTextMessage {
  return {
    messageKind: 'DIRECT_ANSWER',
    language: 'en',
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
        tokens: ['DIRECT_ANSWER_ALLOWED', 'NO_PARENT_CONTENT'],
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
    messageKind: 'DIRECT_ANSWER',
    language: 'en',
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
        tokens: ['STRUCTURED_AUDIO_FORM', 'NO_PARENT_CONTENT'],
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
    parentSafeSeparationRequired: false,
    noAlwaysListeningAssumptions: true,
    ...overrides,
  };
}

describe('DeterministicPresentationPlanner', () => {
  const planner = new DeterministicPresentationPlanner();

  it('creates a TEXT_ONLY presentation plan for text-only input', () => {
    const result = planner.plan({
      textMessage: createTextMessage(),
      audioMessage: null,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.presentationKind).toBe('TEXT_ONLY');
    expect(result.selectedModalities).toEqual(['text']);
    expect(result.primaryModality).toBe('text');
  });

  it('creates an AUDIO_ONLY presentation plan for audio-only input', () => {
    const result = planner.plan({
      textMessage: null,
      audioMessage: createAudioMessage(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.presentationKind).toBe('AUDIO_ONLY');
    expect(result.selectedModalities).toEqual(['audio']);
    expect(result.primaryModality).toBe('audio');
  });

  it('creates a MIXED_TEXT_AUDIO presentation plan for mixed input', () => {
    const result = planner.plan({
      textMessage: createTextMessage(),
      audioMessage: createAudioMessage(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.presentationKind).toBe('MIXED_TEXT_AUDIO');
    expect(result.selectedModalities).toEqual(['text', 'audio']);
  });

  it('preserves refusal in mixed presentation plans', () => {
    const result = planner.plan({
      textMessage: createTextMessage({
        messageKind: 'REFUSAL_MESSAGE',
        sourcePlan: {
          outputPattern: 'REFUSAL_MESSAGE',
          surface: 'web',
          directAnswerAllowed: false,
        },
        sections: [
          {
            kind: 'refusal_boundary',
            slot: 'refusal_boundary_core',
            tokens: ['REFUSAL_REQUIRED'],
          },
        ],
        refusalFramingIncluded: true,
      }),
      audioMessage: createAudioMessage({
        messageKind: 'REFUSAL_MESSAGE',
        sourcePlan: {
          outputPattern: 'REFUSAL_MESSAGE',
          surface: 'web',
          directAnswerAllowed: false,
        },
        utteranceSections: [
          {
            kind: 'refusal_boundary',
            slot: 'refusal_boundary_audio_core',
            tokens: ['REFUSAL_REQUIRED'],
            turnTaking: {
              requiresPauseAfterSection: false,
              waitForChildResponse: false,
              questionTurn: false,
              shortChunkRecommended: true,
            },
          },
        ],
        refusalFramingIncluded: true,
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraints.refusalFramingPresent).toBe(true);
    expect(result.alignment.sectionParityMode).not.toBe('strict-safe-fallback');
  });

  it('preserves escalation in mixed presentation plans', () => {
    const result = planner.plan({
      textMessage: createTextMessage({
        messageKind: 'ESCALATION_MESSAGE',
        sourcePlan: {
          outputPattern: 'ESCALATION_MESSAGE',
          surface: 'web',
          directAnswerAllowed: false,
        },
        sections: [
          {
            kind: 'escalation_direction',
            slot: 'escalation_core',
            tokens: ['ESCALATION_REQUIRED'],
          },
        ],
        escalationFramingIncluded: true,
      }),
      audioMessage: createAudioMessage({
        messageKind: 'ESCALATION_MESSAGE',
        sourcePlan: {
          outputPattern: 'ESCALATION_MESSAGE',
          surface: 'web',
          directAnswerAllowed: false,
        },
        utteranceSections: [
          {
            kind: 'escalation_direction',
            slot: 'escalation_audio_core',
            tokens: ['ESCALATION_REQUIRED'],
            turnTaking: {
              requiresPauseAfterSection: true,
              waitForChildResponse: false,
              questionTurn: false,
              shortChunkRecommended: true,
            },
          },
        ],
        escalationFramingIncluded: true,
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraints.escalationFramingPresent).toBe(true);
    expect(result.constraints.pauseBeforeNextTurn).toBe(true);
  });

  it('preserves suppression in the final plan', () => {
    const result = planner.plan({
      textMessage: createTextMessage({
        sensitiveContentSuppressionRequired: true,
      }),
      audioMessage: createAudioMessage(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraints.sensitiveContentSuppressionRequired).toBe(true);
  });

  it('preserves child-response and pause hints for question turns', () => {
    const result = planner.plan({
      textMessage: createTextMessage({
        messageKind: 'ASK_ONE_SAFE_QUESTION',
        sections: [
          {
            kind: 'one_safe_question',
            slot: 'one_safe_question_core',
            tokens: ['ONE_QUESTION_ONLY'],
          },
        ],
        followUpQuestionIncluded: true,
      }),
      audioMessage: createAudioMessage({
        messageKind: 'ASK_ONE_SAFE_QUESTION',
        utteranceSections: [
          {
            kind: 'one_safe_question',
            slot: 'one_safe_question_audio_core',
            tokens: ['ONE_QUESTION_ONLY'],
            turnTaking: {
              requiresPauseAfterSection: true,
              waitForChildResponse: true,
              questionTurn: true,
              shortChunkRecommended: true,
            },
          },
        ],
        followUpQuestionIncluded: true,
        chunkingPlan: {
          strategy: 'bounded_question_turn',
          targetChunkCount: 1,
          shortChunkBias: true,
          pauseBetweenChunks: true,
        },
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraints.childResponseExpected).toBe(true);
    expect(result.constraints.pauseBeforeNextTurn).toBe(true);
  });

  it('preserves stepwise guidance sequencing and parity', () => {
    const result = planner.plan({
      textMessage: createTextMessage({
        messageKind: 'STEPWISE_GUIDANCE',
        sections: [
          {
            kind: 'opening',
            slot: 'minimal_opening',
            tokens: ['STRUCTURED_FORM'],
          },
          {
            kind: 'guidance_steps',
            slot: 'stepwise_guidance_core',
            tokens: ['STEPWISE_REQUIRED'],
          },
        ],
        stepwiseListIncluded: true,
      }),
      audioMessage: createAudioMessage({
        messageKind: 'STEPWISE_GUIDANCE',
        utteranceSections: [
          {
            kind: 'opening',
            slot: 'minimal_audio_opening',
            tokens: ['STRUCTURED_AUDIO_FORM'],
            turnTaking: {
              requiresPauseAfterSection: false,
              waitForChildResponse: false,
              questionTurn: false,
              shortChunkRecommended: false,
            },
          },
          {
            kind: 'guidance_step',
            slot: 'stepwise_guidance_audio_core',
            tokens: ['STEPWISE_CHUNKS_REQUIRED'],
            turnTaking: {
              requiresPauseAfterSection: true,
              waitForChildResponse: false,
              questionTurn: false,
              shortChunkRecommended: false,
            },
          },
        ],
        stepwiseGuidanceIncluded: true,
        chunkingPlan: {
          strategy: 'multi_chunk_guidance',
          targetChunkCount: 2,
          shortChunkBias: false,
          pauseBetweenChunks: true,
        },
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.alignment.sectionParityMode).toBe('aligned');
    expect(result.constraints.pauseBeforeNextTurn).toBe(true);
  });

  it('uses the stricter safe interpretation when modalities mismatch', () => {
    const result = planner.plan({
      textMessage: createTextMessage({
        messageKind: 'SIMPLE_EXPLANATION',
        sections: [
          {
            kind: 'core_message',
            slot: 'simple_explanation_core',
            tokens: ['SUPPRESS_SENSITIVE_DETAILS'],
          },
        ],
        sensitiveContentSuppressionRequired: true,
      }),
      audioMessage: createAudioMessage({
        messageKind: 'STEPWISE_GUIDANCE',
        utteranceSections: [
          {
            kind: 'guidance_step',
            slot: 'stepwise_guidance_audio_core',
            tokens: ['STEPWISE_CHUNKS_REQUIRED'],
            turnTaking: {
              requiresPauseAfterSection: true,
              waitForChildResponse: false,
              questionTurn: false,
              shortChunkRecommended: false,
            },
          },
        ],
        stepwiseGuidanceIncluded: true,
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.alignment.sectionParityMode).toBe('strict-safe-fallback');
    expect(result.constraints.sensitiveContentSuppressionRequired).toBe(true);
  });

  it('keeps age-shaped text/audio structures coherent', () => {
    const result = planner.plan({
      textMessage: createTextMessage({
        language: 'de',
        sections: [
          {
            kind: 'core_message',
            slot: 'simple_explanation_core',
            tokens: ['SHORT_FORM'],
          },
        ],
      }),
      audioMessage: createAudioMessage({
        language: 'de',
        utteranceSections: [
          {
            kind: 'core_utterance',
            slot: 'simple_explanation_audio_core',
            tokens: ['SHORT_AUDIO_FORM'],
            turnTaking: {
              requiresPauseAfterSection: false,
              waitForChildResponse: false,
              questionTurn: false,
              shortChunkRecommended: true,
            },
          },
        ],
      }),
      surface: 'mobile',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.presentationKind).toBe('MIXED_TEXT_AUDIO');
    expect(result.primaryModality).toBe('audio');
    expect(result.language).toBe('de');
  });

  it('returns a typed failure when both modalities are missing', () => {
    const result = planner.plan({
      textMessage: null,
      audioMessage: null,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('no-presentable-output');
  });

  it('does not leak UI or provider payload details', () => {
    const result = planner.plan({
      textMessage: createTextMessage(),
      audioMessage: createAudioMessage(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result).not.toHaveProperty('component');
    expect(result).not.toHaveProperty('provider');
    expect(result).not.toHaveProperty('payload');
  });
});
