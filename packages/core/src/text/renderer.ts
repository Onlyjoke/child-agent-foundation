import type { ChildFacingTextRenderer, TextRenderingInput } from './interfaces';
import type { StructuredTextMessage } from './types';
import { createTextSections } from './sections';

export function renderStructuredTextMessage(
  input: TextRenderingInput,
): StructuredTextMessage {
  const sections = createTextSections(input.renderPlan);

  return {
    messageKind: input.renderPlan.outputPattern,
    language: input.renderPlan.language,
    ageProfileKind: input.renderPlan.ageProfileKind,
    toneProfile: input.renderPlan.outputToneProfile,
    simplificationLevel: input.renderPlan.simplificationLevel,
    sourcePlan: {
      outputPattern: input.renderPlan.outputPattern,
      surface: input.renderPlan.surface,
      directAnswerAllowed: input.renderPlan.directAnswerAllowed,
    },
    sections,
    followUpQuestionIncluded: sections.some(
      (section) => section.kind === 'one_safe_question',
    ),
    stepwiseListIncluded: sections.some(
      (section) => section.kind === 'guidance_steps',
    ),
    refusalFramingIncluded: sections.some(
      (section) => section.kind === 'refusal_boundary',
    ),
    escalationFramingIncluded: sections.some(
      (section) => section.kind === 'escalation_direction',
    ),
    sensitiveContentSuppressionRequired:
      input.renderPlan.sensitiveContentSuppressionRequired,
    parentSafeSeparationRequired:
      input.renderPlan.parentSafeSeparationRequired,
  };
}

export class DeterministicChildFacingTextRenderer
  implements ChildFacingTextRenderer
{
  render(input: TextRenderingInput): StructuredTextMessage {
    return renderStructuredTextMessage(input);
  }
}
