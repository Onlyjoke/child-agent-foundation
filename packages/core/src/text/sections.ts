import type { TextRenderPlan } from '../render/types';
import { buildTemplateTokens } from './templates';
import type {
  TextMessageSection,
  TextMessageSectionKind,
  TextTemplateSlot,
} from './types';

function createSection(
  kind: TextMessageSectionKind,
  slot: TextTemplateSlot,
  renderPlan: TextRenderPlan,
): TextMessageSection {
  return {
    kind,
    slot,
    tokens: buildTemplateTokens(renderPlan),
  };
}

function createEscalationSections(
  renderPlan: TextRenderPlan,
): readonly TextMessageSection[] {
  const sections: TextMessageSection[] = [];

  if (renderPlan.boundedSupportAllowed) {
    sections.push(
      createSection('supportive_bridge', 'bounded_support_bridge', renderPlan),
    );
  }

  sections.push(
    createSection('escalation_direction', 'escalation_core', renderPlan),
  );

  return sections;
}

function createRefusalSections(
  renderPlan: TextRenderPlan,
): readonly TextMessageSection[] {
  return [
    createSection('refusal_boundary', 'refusal_boundary_core', renderPlan),
  ];
}

function createDirectAnswerSections(
  renderPlan: TextRenderPlan,
): readonly TextMessageSection[] {
  const slot = renderPlan.directAnswerAllowed
    ? 'direct_answer_core'
    : 'simple_explanation_core';

  return [createSection('core_message', slot, renderPlan)];
}

function createSimpleExplanationSections(
  renderPlan: TextRenderPlan,
): readonly TextMessageSection[] {
  const sections: TextMessageSection[] = [];

  if (
    renderPlan.structureComplexity === 'structured' &&
    !renderPlan.sensitiveContentSuppressionRequired &&
    renderPlan.maxSectionCount > 1
  ) {
    sections.push(createSection('opening', 'minimal_opening', renderPlan));
  }

  sections.push(
    createSection('core_message', 'simple_explanation_core', renderPlan),
  );

  if (
    renderPlan.structureComplexity === 'structured' &&
    !renderPlan.sensitiveContentSuppressionRequired &&
    renderPlan.maxSectionCount > 2
  ) {
    sections.push(createSection('closing', 'minimal_closing', renderPlan));
  }

  return sections;
}

function createQuestionSections(
  renderPlan: TextRenderPlan,
): readonly TextMessageSection[] {
  if (!renderPlan.followUpQuestionAllowed) {
    return [
      createSection('core_message', 'simple_explanation_core', renderPlan),
    ];
  }

  return [
    createSection('one_safe_question', 'one_safe_question_core', renderPlan),
  ];
}

function createGuidanceSections(
  renderPlan: TextRenderPlan,
): readonly TextMessageSection[] {
  const sections: TextMessageSection[] = [];

  if (
    renderPlan.structureComplexity === 'structured' &&
    !renderPlan.sensitiveContentSuppressionRequired &&
    renderPlan.maxSectionCount > 1
  ) {
    sections.push(createSection('opening', 'minimal_opening', renderPlan));
  }

  sections.push(
    createSection('guidance_steps', 'stepwise_guidance_core', renderPlan),
  );

  return sections;
}

export function createTextSections(
  renderPlan: TextRenderPlan,
): readonly TextMessageSection[] {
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
