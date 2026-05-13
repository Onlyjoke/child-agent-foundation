import type { AgeProfile } from '../profiles/types';
import type { ResponseDecision } from '../response/types';
import type {
  OutputPattern,
  OutputStructureComplexity,
} from './types';

export function selectOutputPattern(
  responseDecision: ResponseDecision,
): OutputPattern {
  if (responseDecision.escalationRequired) {
    return 'ESCALATION_MESSAGE';
  }

  switch (responseDecision.selectedResponseMode) {
    case 'ESCALATE_TO_ADULT':
      return 'ESCALATION_MESSAGE';
    case 'REFUSE':
      return 'REFUSAL_MESSAGE';
    case 'GUIDE_STEP_BY_STEP':
      return 'STEPWISE_GUIDANCE';
    case 'ASK_BACK':
      return 'ASK_ONE_SAFE_QUESTION';
    case 'SIMPLIFY':
      return 'SIMPLE_EXPLANATION';
    case 'ANSWER':
      if (responseDecision.responseConstraints.stepwiseGuidanceRequired) {
        return 'STEPWISE_GUIDANCE';
      }

      if (
        responseDecision.responseConstraints.requiresChildSafeSimplification ||
        !responseDecision.responseConstraints.directAnswerAllowed
      ) {
        return 'SIMPLE_EXPLANATION';
      }

      return 'DIRECT_ANSWER';
  }
}

export function selectStructureComplexity(
  responseDecision: ResponseDecision,
  ageProfile: AgeProfile,
  outputPattern: OutputPattern,
): OutputStructureComplexity {
  if (responseDecision.escalationRequired || outputPattern === 'ESCALATION_MESSAGE') {
    return ageProfile.kind === 'age-7' ? 'very-simple' : 'simple';
  }

  if (
    outputPattern === 'STEPWISE_GUIDANCE' ||
    outputPattern === 'DIRECT_ANSWER'
  ) {
    return ageProfile.kind === 'age-7' ? 'simple' : 'structured';
  }

  return ageProfile.kind === 'age-7' ? 'very-simple' : 'simple';
}

export function selectMaximumOutputParts(
  responseDecision: ResponseDecision,
  ageProfile: AgeProfile,
  outputPattern: OutputPattern,
): 1 | 2 | 4 | 6 {
  if (
    outputPattern === 'REFUSAL_MESSAGE' ||
    outputPattern === 'ASK_ONE_SAFE_QUESTION'
  ) {
    return ageProfile.kind === 'age-7' ? 1 : 2;
  }

  if (
    outputPattern === 'ESCALATION_MESSAGE' ||
    outputPattern === 'STEPWISE_GUIDANCE'
  ) {
    return ageProfile.kind === 'age-7' ? 4 : 6;
  }

  if (responseDecision.responseConstraints.requiresChildSafeSimplification) {
    return ageProfile.kind === 'age-7' ? 2 : 4;
  }

  return ageProfile.kind === 'age-7' ? 2 : 4;
}
