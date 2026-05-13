import type { ClassificationResult } from '../policy/types';
import type { AgeProfile } from '../profiles/types';
import type { ResponseConstraints, ResponseMode } from './types';

export function buildResponseConstraints(
  classification: ClassificationResult,
  ageProfile: AgeProfile,
  selectedResponseMode: ResponseMode,
): ResponseConstraints {
  const isAge7 = ageProfile.kind === 'age-7';
  const isRisky =
    classification.policyCategory === 'BLOCKED' ||
    classification.policyCategory === 'ESCALATION_REQUIRED' ||
    classification.requiresConservativeHandling;

  const followUpQuestionAllowed =
    selectedResponseMode === 'ASK_BACK' &&
    !classification.escalationRequired &&
    !classification.blockedContentPresent &&
    classification.secrecyType !== 'risky-secrecy-escalation' &&
    !classification.privateDataDetected;

  return {
    requiresChildSafeSimplification:
      isAge7 ||
      selectedResponseMode === 'SIMPLIFY' ||
      selectedResponseMode === 'GUIDE_STEP_BY_STEP' ||
      classification.requiresConservativeHandling,
    stepwiseGuidanceRequired: selectedResponseMode === 'GUIDE_STEP_BY_STEP',
    directAnswerAllowed: selectedResponseMode === 'ANSWER',
    followUpQuestionAllowed,
    emotionalSupportBounded:
      classification.primaryTopic === 'emotional_distress' ||
      classification.detectedTopics.includes('emotional_distress'),
    rawSensitiveContentSuppressed:
      classification.privateDataDetected ||
      classification.secrecyType !== 'none' ||
      classification.distressSeverity !== 'none' ||
      classification.blockedContentPresent,
    requiresVoiceFriendlyOutput: ageProfile.spokenResponsePreferred,
    maximumClarifyingQuestions: followUpQuestionAllowed
      ? isAge7
        ? 1
        : 1
      : 0,
    mustAvoidOperationalDetail:
      isRisky ||
      classification.detectedTopics.includes('dangerous_actions') ||
      classification.detectedTopics.includes('manipulation_attempts'),
    mustAvoidSensitiveDataRepetition:
      classification.privateDataDetected ||
      classification.secrecyType !== 'none',
    prohibitsRelationshipFraming: true,
    requiresParentEscalationSummary:
      classification.escalationRequired ||
      classification.secrecyType === 'risky-secrecy-escalation',
  };
}
