import type { AudioRenderPlan } from '../render/types';
import type { AudioTemplateToken } from './types';

export function buildAudioTemplateTokens(
  renderPlan: AudioRenderPlan,
): readonly AudioTemplateToken[] {
  const tokens: AudioTemplateToken[] = [
    renderPlan.ageProfileKind === 'age-7' ? 'AGE_7' : 'AGE_12',
    renderPlan.shortUtteranceBias ? 'SHORT_UTTERANCE_BIAS' : 'STRUCTURED_AUDIO_FORM',
    renderPlan.stepwiseChunkingRequired
      ? 'STEPWISE_CHUNKS_REQUIRED'
      : 'STRUCTURED_AUDIO_FORM',
    renderPlan.voiceFriendlyStructureRequired
      ? 'VOICE_FRIENDLY_REQUIRED'
      : 'STRUCTURED_AUDIO_FORM',
    renderPlan.maxQuestionCount === 1 ? 'ONE_QUESTION_ONLY' : 'STRUCTURED_AUDIO_FORM',
    renderPlan.parentSafeSeparationRequired
      ? 'PARENT_SAFE_SEPARATION'
      : 'NO_PARENT_CONTENT',
    renderPlan.refusalFramingRequired
      ? 'REFUSAL_REQUIRED'
      : renderPlan.escalationFramingRequired
        ? 'ESCALATION_REQUIRED'
        : 'STRUCTURED_AUDIO_FORM',
  ];

  if (renderPlan.sensitiveContentSuppressionRequired) {
    tokens.push('SUPPRESS_SENSITIVE_DETAILS');
  }

  if (renderPlan.shortUtteranceBias || renderPlan.maxUtteranceChunks <= 2) {
    tokens.push('SHORT_AUDIO_FORM');
  }

  return Array.from(new Set(tokens));
}
