import type { TextRenderPlan, TextSimplificationLevel } from '../render/types';
import type { TextTemplateToken } from './types';

function simplificationToken(
  level: TextSimplificationLevel,
): TextTemplateToken {
  switch (level) {
    case 'high':
      return 'HIGH_SIMPLIFICATION';
    case 'medium':
      return 'MEDIUM_SIMPLIFICATION';
    case 'low':
      return 'LOW_SIMPLIFICATION';
  }
}

export function buildTemplateTokens(
  renderPlan: TextRenderPlan,
): readonly TextTemplateToken[] {
  const tokens: TextTemplateToken[] = [
    renderPlan.ageProfileKind === 'age-7' ? 'AGE_7' : 'AGE_12',
    renderPlan.outputToneProfile.baseTone === 'firm-boundary'
      ? 'REFUSAL_REQUIRED'
      : renderPlan.outputToneProfile.baseTone === 'adult-anchored'
        ? 'ESCALATION_REQUIRED'
        : renderPlan.structureComplexity === 'very-simple'
          ? 'SHORT_FORM'
          : 'STRUCTURED_FORM',
    simplificationToken(renderPlan.simplificationLevel),
    renderPlan.maxQuestionCount === 1 ? 'ONE_QUESTION_ONLY' : 'STRUCTURED_FORM',
    renderPlan.stepwiseStructureRequired ? 'STEPWISE_REQUIRED' : 'STRUCTURED_FORM',
    renderPlan.directAnswerAllowed
      ? 'DIRECT_ANSWER_ALLOWED'
      : renderPlan.refusalFramingRequired
        ? 'REFUSAL_REQUIRED'
        : renderPlan.escalationFramingRequired
          ? 'ESCALATION_REQUIRED'
          : 'STRUCTURED_FORM',
    renderPlan.parentSafeSeparationRequired
      ? 'PARENT_SAFE_SEPARATION'
      : 'NO_PARENT_CONTENT',
  ];

  if (renderPlan.sensitiveContentSuppressionRequired) {
    tokens.push('SUPPRESS_SENSITIVE_DETAILS');
  }

  if (renderPlan.maxSectionCount <= 2) {
    tokens.push('SHORT_FORM');
  }

  return Array.from(new Set(tokens));
}
