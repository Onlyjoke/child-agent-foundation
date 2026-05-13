import type { AudioRenderPlan } from '../render/types';
import type { AudioChunkingPlan, AudioChunkingStrategy } from './types';

function selectChunkingStrategy(
  renderPlan: AudioRenderPlan,
): AudioChunkingStrategy {
  if (renderPlan.escalationFramingRequired) {
    return 'escalation_short_form';
  }

  if (renderPlan.refusalFramingRequired) {
    return 'refusal_short_form';
  }

  if (renderPlan.outputPattern === 'ASK_ONE_SAFE_QUESTION') {
    return 'bounded_question_turn';
  }

  if (renderPlan.stepwiseChunkingRequired) {
    return 'multi_chunk_guidance';
  }

  return 'single_short_utterance';
}

export function createAudioChunkingPlan(
  renderPlan: AudioRenderPlan,
): AudioChunkingPlan {
  const strategy = selectChunkingStrategy(renderPlan);

  return {
    strategy,
    targetChunkCount:
      strategy === 'single_short_utterance' ||
      strategy === 'bounded_question_turn' ||
      strategy === 'escalation_short_form' ||
      strategy === 'refusal_short_form'
        ? 1
        : renderPlan.maxUtteranceChunks,
    shortChunkBias: renderPlan.shortUtteranceBias,
    pauseBetweenChunks:
      strategy === 'multi_chunk_guidance' ||
      strategy === 'bounded_question_turn' ||
      strategy === 'escalation_short_form',
  };
}
