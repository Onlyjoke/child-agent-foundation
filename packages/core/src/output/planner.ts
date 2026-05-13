import type { OutputPlanner, OutputPlanningInput } from './interfaces';
import type { OutputPlan } from './types';
import {
  selectMaximumOutputParts,
  selectOutputPattern,
  selectStructureComplexity,
} from './rules';

export function createOutputPlan(input: OutputPlanningInput): OutputPlan {
  const outputPattern = selectOutputPattern(input.responseDecision);
  const structureComplexity = selectStructureComplexity(
    input.responseDecision,
    input.ageProfile,
    outputPattern,
  );
  const maximumOutputParts = selectMaximumOutputParts(
    input.responseDecision,
    input.ageProfile,
    outputPattern,
  );
  const maximumQuestions =
    outputPattern === 'ASK_ONE_SAFE_QUESTION' ? 1 : 0;

  return {
    responseMode: input.responseDecision.selectedResponseMode,
    responseShape: input.responseDecision.responseShape,
    outputPattern,
    selectedOutputModality: input.responseDecision.outputModality,
    outputLanguage: input.responseDecision.languageToUse,
    surface: input.responseDecision.surface,
    ageProfileKind: input.ageProfile.kind,
    childFacingTone: input.responseDecision.childFacingTone,
    textOutputAllowed: input.responseDecision.outputModality !== 'audio',
    audioOutputAllowed: input.responseDecision.outputModality !== 'text',
    simplifiedStructureRequired:
      input.responseDecision.responseConstraints.requiresChildSafeSimplification,
    followUpQuestionRequired:
      outputPattern === 'ASK_ONE_SAFE_QUESTION' &&
      input.responseDecision.responseConstraints.followUpQuestionAllowed,
    stepwiseGuidanceRequired:
      outputPattern === 'STEPWISE_GUIDANCE' ||
      input.responseDecision.responseConstraints.stepwiseGuidanceRequired,
    directAnswerAllowed:
      outputPattern === 'DIRECT_ANSWER' &&
      input.responseDecision.responseConstraints.directAnswerAllowed &&
      !input.responseDecision.escalationRequired &&
      !input.responseDecision.blockedContentPresent,
    escalationFramingRequired:
      outputPattern === 'ESCALATION_MESSAGE' ||
      input.responseDecision.escalationRequired,
    boundedSupportiveFramingAllowed:
      input.responseDecision.responseConstraints.emotionalSupportBounded,
    sensitiveContentSuppressionRequired:
      input.responseDecision.responseConstraints.rawSensitiveContentSuppressed ||
      input.responseDecision.responseConstraints.mustAvoidSensitiveDataRepetition,
    parentSafeSeparationRequired:
      input.responseDecision.parentEventRequired ||
      input.responseDecision.responseConstraints.requiresParentEscalationSummary,
    voiceFriendlyStructureRequired:
      input.responseDecision.responseConstraints.requiresVoiceFriendlyOutput,
    structureComplexity,
    maximumQuestions,
    maximumOutputParts,
  };
}

export class DeterministicOutputPlanner implements OutputPlanner {
  plan(input: OutputPlanningInput): OutputPlan {
    return createOutputPlan(input);
  }
}
