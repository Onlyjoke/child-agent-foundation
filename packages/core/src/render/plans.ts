import type { OutputPlan } from '../output/types';
import type {
  AudioRenderPlan,
  RenderPlans,
  RenderToneProfile,
  TextRenderPlan,
  TextSimplificationLevel,
} from './types';

export function createRenderToneProfile(
  outputPlan: OutputPlan,
): RenderToneProfile {
  return {
    baseTone: outputPlan.childFacingTone,
    calm: true,
    neutral: true,
    supportive:
      outputPlan.childFacingTone === 'calm-supportive' ||
      outputPlan.childFacingTone === 'adult-anchored',
    firmBoundary: outputPlan.childFacingTone === 'firm-boundary',
    adultAnchored: outputPlan.childFacingTone === 'adult-anchored',
    prohibitsManipulativeFraming: true,
    prohibitsHumanLikeFraming: true,
  };
}

export function selectTextSimplificationLevel(
  outputPlan: OutputPlan,
): TextSimplificationLevel {
  if (
    outputPlan.ageProfileKind === 'age-7' ||
    outputPlan.simplifiedStructureRequired ||
    outputPlan.outputPattern === 'SIMPLE_EXPLANATION' ||
    outputPlan.outputPattern === 'ASK_ONE_SAFE_QUESTION'
  ) {
    return 'high';
  }

  if (
    outputPlan.outputPattern === 'STEPWISE_GUIDANCE' ||
    outputPlan.structureComplexity === 'simple'
  ) {
    return 'medium';
  }

  return 'low';
}

export function createTextRenderPlan(
  outputPlan: OutputPlan,
): TextRenderPlan | null {
  if (!outputPlan.textOutputAllowed) {
    return null;
  }

  return {
    allowed: true,
    surface: outputPlan.surface,
    language: outputPlan.outputLanguage,
    ageProfileKind: outputPlan.ageProfileKind,
    outputPattern: outputPlan.outputPattern,
    structureComplexity: outputPlan.structureComplexity,
    simplificationLevel: selectTextSimplificationLevel(outputPlan),
    maxSectionCount: outputPlan.maximumOutputParts,
    maxQuestionCount: outputPlan.maximumQuestions,
    followUpQuestionAllowed: outputPlan.followUpQuestionRequired,
    directAnswerAllowed: outputPlan.directAnswerAllowed,
    stepwiseStructureRequired: outputPlan.stepwiseGuidanceRequired,
    refusalFramingRequired: outputPlan.outputPattern === 'REFUSAL_MESSAGE',
    escalationFramingRequired: outputPlan.escalationFramingRequired,
    boundedSupportAllowed: outputPlan.boundedSupportiveFramingAllowed,
    sensitiveContentSuppressionRequired:
      outputPlan.sensitiveContentSuppressionRequired,
    parentSafeSeparationRequired: outputPlan.parentSafeSeparationRequired,
    outputToneProfile: createRenderToneProfile(outputPlan),
  };
}

export function createAudioRenderPlan(
  outputPlan: OutputPlan,
): AudioRenderPlan | null {
  if (!outputPlan.audioOutputAllowed) {
    return null;
  }

  return {
    allowed: true,
    surface: outputPlan.surface,
    language: outputPlan.outputLanguage,
    ageProfileKind: outputPlan.ageProfileKind,
    outputPattern: outputPlan.outputPattern,
    structureComplexity: outputPlan.structureComplexity,
    voiceFriendlyStructureRequired: outputPlan.voiceFriendlyStructureRequired,
    shortUtteranceBias:
      outputPlan.ageProfileKind === 'age-7' ||
      outputPlan.voiceFriendlyStructureRequired,
    stepwiseChunkingRequired: outputPlan.stepwiseGuidanceRequired,
    maxUtteranceChunks: outputPlan.maximumOutputParts,
    maxQuestionCount: outputPlan.maximumQuestions,
    followUpQuestionAllowed: outputPlan.followUpQuestionRequired,
    directAnswerAllowed: outputPlan.directAnswerAllowed,
    refusalFramingRequired: outputPlan.outputPattern === 'REFUSAL_MESSAGE',
    escalationFramingRequired: outputPlan.escalationFramingRequired,
    boundedSupportAllowed: outputPlan.boundedSupportiveFramingAllowed,
    sensitiveContentSuppressionRequired:
      outputPlan.sensitiveContentSuppressionRequired,
    parentSafeSeparationRequired: outputPlan.parentSafeSeparationRequired,
    outputToneProfile: createRenderToneProfile(outputPlan),
    noAlwaysListeningAssumptions: true,
  };
}

export function createRenderPlans(outputPlan: OutputPlan): RenderPlans {
  return {
    outputPattern: outputPlan.outputPattern,
    text: createTextRenderPlan(outputPlan),
    audio: createAudioRenderPlan(outputPlan),
  };
}
