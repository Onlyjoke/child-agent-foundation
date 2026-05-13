import { describe, expect, it } from 'vitest';
import type { AudioRenderPlan } from '../render';
import { DeterministicChildFacingAudioRenderer } from './renderer';

function createAudioRenderPlan(
  overrides: Partial<AudioRenderPlan> = {},
): AudioRenderPlan {
  return {
    allowed: true,
    surface: 'web',
    language: 'en',
    ageProfileKind: 'age-12',
    outputPattern: 'DIRECT_ANSWER',
    structureComplexity: 'structured',
    voiceFriendlyStructureRequired: false,
    shortUtteranceBias: false,
    stepwiseChunkingRequired: false,
    maxUtteranceChunks: 4,
    maxQuestionCount: 0,
    followUpQuestionAllowed: false,
    directAnswerAllowed: true,
    refusalFramingRequired: false,
    escalationFramingRequired: false,
    boundedSupportAllowed: false,
    sensitiveContentSuppressionRequired: false,
    parentSafeSeparationRequired: false,
    outputToneProfile: {
      baseTone: 'calm-clear',
      calm: true,
      neutral: true,
      supportive: false,
      firmBoundary: false,
      adultAnchored: false,
      prohibitsManipulativeFraming: true,
      prohibitsHumanLikeFraming: true,
    },
    noAlwaysListeningAssumptions: true,
    ...overrides,
  };
}

describe('DeterministicChildFacingAudioRenderer', () => {
  const renderer = new DeterministicChildFacingAudioRenderer();

  it('renders direct-answer spoken structure only', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'DIRECT_ANSWER',
      }),
    });

    expect(result.messageKind).toBe('DIRECT_ANSWER');
    expect(result.utteranceSections.map((section) => section.kind)).toEqual([
      'core_utterance',
    ]);
    expect(result.utteranceSections[0]?.slot).toBe('direct_answer_audio_core');
  });

  it('renders shorter simpler chunked audio structure for age 7-like explanations', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        language: 'ru',
        ageProfileKind: 'age-7',
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'very-simple',
        voiceFriendlyStructureRequired: true,
        shortUtteranceBias: true,
        maxUtteranceChunks: 2,
      }),
    });

    expect(result.utteranceSections.map((section) => section.kind)).toEqual([
      'core_utterance',
    ]);
    expect(result.chunkingPlan.shortChunkBias).toBe(true);
    expect(result.utteranceSections[0]?.tokens).toContain('SHORT_AUDIO_FORM');
  });

  it('renders richer but bounded audio explanation structure for age 12', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'structured',
        shortUtteranceBias: false,
        maxUtteranceChunks: 4,
      }),
    });

    expect(result.utteranceSections.map((section) => section.kind)).toEqual([
      'opening',
      'core_utterance',
      'closing',
    ]);
  });

  it('renders exactly one bounded spoken question with turn-taking hints', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'ASK_ONE_SAFE_QUESTION',
        followUpQuestionAllowed: true,
        maxQuestionCount: 1,
        directAnswerAllowed: false,
      }),
    });

    expect(result.utteranceSections.map((section) => section.kind)).toEqual([
      'one_safe_question',
    ]);
    expect(result.utteranceSections[0]?.turnTaking.waitForChildResponse).toBe(true);
    expect(result.chunkingPlan.strategy).toBe('bounded_question_turn');
  });

  it('includes spoken guidance steps and chunking instructions', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'STEPWISE_GUIDANCE',
        stepwiseChunkingRequired: true,
        maxUtteranceChunks: 4,
      }),
    });

    expect(result.stepwiseGuidanceIncluded).toBe(true);
    expect(result.chunkingPlan.strategy).toBe('multi_chunk_guidance');
    expect(result.utteranceSections.some((section) => section.kind === 'guidance_step')).toBe(
      true,
    );
  });

  it('renders refusal-only spoken structure', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'REFUSAL_MESSAGE',
        refusalFramingRequired: true,
        directAnswerAllowed: false,
      }),
    });

    expect(result.utteranceSections.map((section) => section.kind)).toEqual([
      'refusal_boundary',
    ]);
    expect(result.chunkingPlan.strategy).toBe('refusal_short_form');
  });

  it('renders escalation spoken structure only with bounded support when allowed', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'ESCALATION_MESSAGE',
        escalationFramingRequired: true,
        directAnswerAllowed: false,
        boundedSupportAllowed: true,
        shortUtteranceBias: true,
      }),
    });

    expect(result.utteranceSections.map((section) => section.kind)).toEqual([
      'supportive_bridge',
      'escalation_direction',
    ]);
    expect(result.chunkingPlan.strategy).toBe('escalation_short_form');
  });

  it('suppresses extra spoken detail when suppression is required', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'structured',
        sensitiveContentSuppressionRequired: true,
        maxUtteranceChunks: 4,
      }),
    });

    expect(result.utteranceSections.map((section) => section.kind)).toEqual([
      'core_utterance',
    ]);
    expect(result.utteranceSections[0]?.tokens).toContain('SUPPRESS_SENSITIVE_DETAILS');
  });

  it('preserves safety while allowing age-shaped audio differences', () => {
    const age7 = renderer.render({
      renderPlan: createAudioRenderPlan({
        language: 'de',
        ageProfileKind: 'age-7',
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'very-simple',
        shortUtteranceBias: true,
        maxUtteranceChunks: 2,
      }),
    });

    const age12 = renderer.render({
      renderPlan: createAudioRenderPlan({
        language: 'en',
        ageProfileKind: 'age-12',
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'structured',
        shortUtteranceBias: false,
        maxUtteranceChunks: 4,
      }),
    });

    expect(age7.messageKind).toBe('SIMPLE_EXPLANATION');
    expect(age12.messageKind).toBe('SIMPLE_EXPLANATION');
    expect(age7.utteranceSections.length).toBeLessThan(age12.utteranceSections.length);
  });

  it('returns structured utterance sections and chunk hints, not provider payloads', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan(),
    });

    expect(Array.isArray(result.utteranceSections)).toBe(true);
    expect(result.chunkingPlan).toHaveProperty('strategy');
    expect(result).not.toHaveProperty('ssml');
    expect(result).not.toHaveProperty('voiceId');
    expect(result).not.toHaveProperty('provider');
  });

  it('contains no parent-facing governance content', () => {
    const result = renderer.render({
      renderPlan: createAudioRenderPlan({
        parentSafeSeparationRequired: true,
      }),
    });

    expect(result.parentSafeSeparationRequired).toBe(true);
    expect(result).not.toHaveProperty('parentEventSummary');
  });

  it('blocked or escalated patterns cannot produce permissive answer-shaped audio structure', () => {
    const refusal = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'REFUSAL_MESSAGE',
        refusalFramingRequired: true,
        directAnswerAllowed: false,
      }),
    });

    const escalation = renderer.render({
      renderPlan: createAudioRenderPlan({
        outputPattern: 'ESCALATION_MESSAGE',
        escalationFramingRequired: true,
        directAnswerAllowed: false,
      }),
    });

    expect(refusal.utteranceSections.some((section) => section.slot === 'direct_answer_audio_core')).toBe(
      false,
    );
    expect(escalation.utteranceSections.some((section) => section.slot === 'direct_answer_audio_core')).toBe(
      false,
    );
  });
});
