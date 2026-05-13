import { describe, expect, it } from 'vitest';
import type { InternalAudioDraft } from '../audio-realization';
import type { InternalTextDraft } from '../text-realization';
import { buildChildOutputBundle } from './builder';

function createTextDraft(
  overrides: Partial<InternalTextDraft> = {},
): InternalTextDraft {
  return {
    language: 'ru',
    messageKind: 'DIRECT_ANSWER',
    ageProfileKind: 'age-12',
    sections: [
      {
        kind: 'core_message',
        slot: 'direct_answer_core',
        resolvedTemplateKey: 'text.ru.direct_answer.core.v1',
        sourceTokens: ['AGE_12'],
        fragments: [{ fragmentKey: 't1', text: 'ответ' }],
        safetyMarker: 'standard',
        simplificationLevel: 'low',
        refusalSection: false,
        escalationSection: false,
        boundedSupportSection: false,
        suppressed: false,
      },
    ],
    refusalDominant: false,
    escalationDominant: false,
    boundedSupportIncluded: false,
    followUpQuestionIncluded: false,
    stepwiseListIncluded: false,
    sensitiveContentSuppressionRequired: false,
    parentSafeSeparationRequired: false,
    ...overrides,
  };
}

function createAudioDraft(
  overrides: Partial<InternalAudioDraft> = {},
): InternalAudioDraft {
  return {
    language: 'ru',
    messageKind: 'DIRECT_ANSWER',
    ageProfileKind: 'age-12',
    sections: [
      {
        kind: 'core_utterance',
        slot: 'direct_answer_audio_core',
        resolvedTemplateKey: 'audio.ru.direct_answer.core.v1',
        sourceTokens: ['AGE_12'],
        fragments: [{ fragmentKey: 'a1', utterance: 'ответ' }],
        safetyMarker: 'standard',
        turnTaking: {
          requiresPauseAfterSection: false,
          waitForChildResponse: false,
          questionTurn: false,
          shortChunkRecommended: false,
        },
        refusalSection: false,
        escalationSection: false,
        boundedSupportSection: false,
        suppressed: false,
        shortUtteranceBias: false,
      },
    ],
    chunkingPlan: {
      strategy: 'single_short_utterance',
      targetChunkCount: 1,
      shortChunkBias: false,
      pauseBetweenChunks: false,
    },
    refusalDominant: false,
    escalationDominant: false,
    boundedSupportIncluded: false,
    followUpQuestionIncluded: false,
    stepwiseGuidanceIncluded: false,
    sensitiveContentSuppressionRequired: false,
    parentSafeSeparationRequired: false,
    noAlwaysListeningAssumptions: true,
    ...overrides,
  };
}

describe('child output bundle', () => {
  it('builds a text-only bundle', () => {
    const result = buildChildOutputBundle({
      textDraft: createTextDraft(),
      audioDraft: null,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bundleKind).toBe('TEXT_ONLY');
    expect(result.primaryModality).toBe('text');
    expect(result.secondaryModality).toBeNull();
    expect(result.availableModalities).toEqual(['text']);
  });

  it('builds an audio-only bundle', () => {
    const result = buildChildOutputBundle({
      textDraft: null,
      audioDraft: createAudioDraft(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bundleKind).toBe('AUDIO_ONLY');
    expect(result.primaryModality).toBe('audio');
    expect(result.availableModalities).toEqual(['audio']);
  });

  it('builds a mixed bundle', () => {
    const result = buildChildOutputBundle({
      textDraft: createTextDraft(),
      audioDraft: createAudioDraft(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bundleKind).toBe('MIXED_TEXT_AUDIO');
    expect(result.availableModalities).toEqual(['text', 'audio']);
    expect(result.secondaryModality).toBe('audio');
  });

  it('preserves refusal signals', () => {
    const result = buildChildOutputBundle({
      textDraft: createTextDraft({
        messageKind: 'REFUSAL_MESSAGE',
        refusalDominant: true,
      }),
      audioDraft: createAudioDraft({
        messageKind: 'REFUSAL_MESSAGE',
        refusalDominant: true,
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.refusalPresent).toBe(true);
  });

  it('preserves escalation signals', () => {
    const result = buildChildOutputBundle({
      textDraft: createTextDraft({
        messageKind: 'ESCALATION_MESSAGE',
        escalationDominant: true,
      }),
      audioDraft: createAudioDraft({
        messageKind: 'ESCALATION_MESSAGE',
        escalationDominant: true,
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.escalationPresent).toBe(true);
  });

  it('preserves suppression and uses stricter-safe notes on mismatch', () => {
    const result = buildChildOutputBundle({
      textDraft: createTextDraft({
        sensitiveContentSuppressionRequired: false,
      }),
      audioDraft: createAudioDraft({
        sensitiveContentSuppressionRequired: true,
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.suppressionPresent).toBe(true);
    expect(result.safeDeliveryNotes).toContain('suppression-required');
    expect(result.safeDeliveryNotes).toContain('strict-safe-fallback');
  });

  it('returns a typed failure for empty input', () => {
    const result = buildChildOutputBundle({
      textDraft: null,
      audioDraft: null,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('empty-bundle-input');
  });

  it('contains no UI or provider-specific payloads', () => {
    const result = buildChildOutputBundle({
      textDraft: createTextDraft(),
      audioDraft: createAudioDraft({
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
    expect('component' in result).toBe(false);
    expect('ssml' in result).toBe(false);
    expect('providerPayload' in result).toBe(false);
    expect('html' in result).toBe(false);
  });
});
