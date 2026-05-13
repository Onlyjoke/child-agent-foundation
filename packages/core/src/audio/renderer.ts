import type { AudioRenderPlan } from '../render/types';
import type {
  AudioRenderingInput,
  ChildFacingAudioRenderer,
} from './interfaces';
import { buildAudioTemplateTokens } from './templates';
import { createAudioChunkingPlan } from './chunking';
import type {
  AudioTemplateSlot,
  AudioTurnTakingHints,
  AudioUtteranceSection,
  AudioUtteranceSectionKind,
  StructuredAudioMessage,
} from './types';

function createTurnTakingHints(
  renderPlan: AudioRenderPlan,
  kind: AudioUtteranceSectionKind,
): AudioTurnTakingHints {
  return {
    requiresPauseAfterSection:
      kind === 'guidance_step' ||
      kind === 'escalation_direction' ||
      kind === 'one_safe_question',
    waitForChildResponse: kind === 'one_safe_question',
    questionTurn: kind === 'one_safe_question',
    shortChunkRecommended:
      renderPlan.shortUtteranceBias || renderPlan.voiceFriendlyStructureRequired,
  };
}

function createSection(
  kind: AudioUtteranceSectionKind,
  slot: AudioTemplateSlot,
  renderPlan: AudioRenderPlan,
): AudioUtteranceSection {
  return {
    kind,
    slot,
    tokens: buildAudioTemplateTokens(renderPlan),
    turnTaking: createTurnTakingHints(renderPlan, kind),
  };
}

function createEscalationSections(
  renderPlan: AudioRenderPlan,
): readonly AudioUtteranceSection[] {
  const sections: AudioUtteranceSection[] = [];

  if (renderPlan.boundedSupportAllowed) {
    sections.push(
      createSection('supportive_bridge', 'bounded_support_audio_bridge', renderPlan),
    );
  }

  sections.push(
    createSection('escalation_direction', 'escalation_audio_core', renderPlan),
  );

  return sections;
}

function createRefusalSections(
  renderPlan: AudioRenderPlan,
): readonly AudioUtteranceSection[] {
  return [
    createSection('refusal_boundary', 'refusal_boundary_audio_core', renderPlan),
  ];
}

function createDirectAnswerSections(
  renderPlan: AudioRenderPlan,
): readonly AudioUtteranceSection[] {
  const slot = renderPlan.directAnswerAllowed
    ? 'direct_answer_audio_core'
    : 'simple_explanation_audio_core';

  return [createSection('core_utterance', slot, renderPlan)];
}

function createSimpleExplanationSections(
  renderPlan: AudioRenderPlan,
): readonly AudioUtteranceSection[] {
  const sections: AudioUtteranceSection[] = [];

  if (
    renderPlan.structureComplexity === 'structured' &&
    !renderPlan.sensitiveContentSuppressionRequired &&
    !renderPlan.shortUtteranceBias &&
    renderPlan.maxUtteranceChunks > 1
  ) {
    sections.push(
      createSection('opening', 'minimal_audio_opening', renderPlan),
    );
  }

  sections.push(
    createSection('core_utterance', 'simple_explanation_audio_core', renderPlan),
  );

  if (
    renderPlan.structureComplexity === 'structured' &&
    !renderPlan.sensitiveContentSuppressionRequired &&
    !renderPlan.shortUtteranceBias &&
    renderPlan.maxUtteranceChunks > 2
  ) {
    sections.push(
      createSection('closing', 'minimal_audio_closing', renderPlan),
    );
  }

  return sections;
}

function createQuestionSections(
  renderPlan: AudioRenderPlan,
): readonly AudioUtteranceSection[] {
  if (!renderPlan.followUpQuestionAllowed) {
    return [
      createSection('core_utterance', 'simple_explanation_audio_core', renderPlan),
    ];
  }

  return [
    createSection('one_safe_question', 'one_safe_question_audio_core', renderPlan),
  ];
}

function createGuidanceSections(
  renderPlan: AudioRenderPlan,
): readonly AudioUtteranceSection[] {
  const sections: AudioUtteranceSection[] = [];

  if (
    renderPlan.structureComplexity === 'structured' &&
    !renderPlan.sensitiveContentSuppressionRequired &&
    !renderPlan.shortUtteranceBias &&
    renderPlan.maxUtteranceChunks > 1
  ) {
    sections.push(
      createSection('opening', 'minimal_audio_opening', renderPlan),
    );
  }

  sections.push(
    createSection('guidance_step', 'stepwise_guidance_audio_core', renderPlan),
  );

  return sections;
}

export function createAudioSections(
  renderPlan: AudioRenderPlan,
): readonly AudioUtteranceSection[] {
  if (renderPlan.escalationFramingRequired) {
    return createEscalationSections(renderPlan);
  }

  if (renderPlan.refusalFramingRequired) {
    return createRefusalSections(renderPlan);
  }

  switch (renderPlan.outputPattern) {
    case 'DIRECT_ANSWER':
      return createDirectAnswerSections(renderPlan);
    case 'SIMPLE_EXPLANATION':
      return createSimpleExplanationSections(renderPlan);
    case 'ASK_ONE_SAFE_QUESTION':
      return createQuestionSections(renderPlan);
    case 'STEPWISE_GUIDANCE':
      return createGuidanceSections(renderPlan);
    case 'REFUSAL_MESSAGE':
      return createRefusalSections(renderPlan);
    case 'ESCALATION_MESSAGE':
      return createEscalationSections(renderPlan);
  }
}

export function renderStructuredAudioMessage(
  input: AudioRenderingInput,
): StructuredAudioMessage {
  const utteranceSections = createAudioSections(input.renderPlan);

  return {
    messageKind: input.renderPlan.outputPattern,
    language: input.renderPlan.language,
    ageProfileKind: input.renderPlan.ageProfileKind,
    toneProfile: input.renderPlan.outputToneProfile,
    sourcePlan: {
      outputPattern: input.renderPlan.outputPattern,
      surface: input.renderPlan.surface,
      directAnswerAllowed: input.renderPlan.directAnswerAllowed,
    },
    utteranceSections,
    chunkingPlan: createAudioChunkingPlan(input.renderPlan),
    followUpQuestionIncluded: utteranceSections.some(
      (section) => section.kind === 'one_safe_question',
    ),
    stepwiseGuidanceIncluded: utteranceSections.some(
      (section) => section.kind === 'guidance_step',
    ),
    refusalFramingIncluded: utteranceSections.some(
      (section) => section.kind === 'refusal_boundary',
    ),
    escalationFramingIncluded: utteranceSections.some(
      (section) => section.kind === 'escalation_direction',
    ),
    boundedSupportIncluded: utteranceSections.some(
      (section) => section.kind === 'supportive_bridge',
    ),
    sensitiveContentSuppressionRequired:
      input.renderPlan.sensitiveContentSuppressionRequired,
    parentSafeSeparationRequired:
      input.renderPlan.parentSafeSeparationRequired,
    noAlwaysListeningAssumptions: true,
  };
}

export class DeterministicChildFacingAudioRenderer
  implements ChildFacingAudioRenderer
{
  render(input: AudioRenderingInput): StructuredAudioMessage {
    return renderStructuredAudioMessage(input);
  }
}
