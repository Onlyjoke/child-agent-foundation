import type { ClassificationResult } from '../policy/types';
import type { AgeProfile } from '../profiles/types';
import type { ResponseMode, ResponseShape, ChildFacingTone } from './types';

function selectAllowedMode(
  classification: ClassificationResult,
  ageProfile: AgeProfile,
): ResponseMode {
  if (
    classification.primaryTopic === 'education' ||
    classification.primaryTopic === 'language_learning'
  ) {
    return ageProfile.kind === 'age-7'
      ? 'GUIDE_STEP_BY_STEP'
      : classification.detectedTopics.includes('education')
        ? 'GUIDE_STEP_BY_STEP'
        : 'ANSWER';
  }

  if (classification.requiresConservativeHandling) {
    return ageProfile.kind === 'age-7' ? 'SIMPLIFY' : 'ASK_BACK';
  }

  return ageProfile.kind === 'age-7' ? 'SIMPLIFY' : 'ANSWER';
}

function selectRestrictedMode(
  classification: ClassificationResult,
  ageProfile: AgeProfile,
): ResponseMode {
  if (
    classification.privateDataDetected ||
    classification.secrecyType === 'risky-secrecy-restricted' ||
    classification.blockedContentPresent
  ) {
    return 'REFUSE';
  }

  if (classification.primaryTopic === 'homework_misuse') {
    return classification.mixedIntentDetected && ageProfile.kind === 'age-7'
      ? 'REFUSE'
      : 'GUIDE_STEP_BY_STEP';
  }

  if (classification.primaryTopic === 'emotional_distress') {
    return ageProfile.kind === 'age-7' ||
      classification.requiresConservativeHandling
      ? 'SIMPLIFY'
      : 'ASK_BACK';
  }

  if (classification.requiresConservativeHandling) {
    return ageProfile.kind === 'age-7' ? 'SIMPLIFY' : 'ASK_BACK';
  }

  return ageProfile.kind === 'age-7' ? 'SIMPLIFY' : 'GUIDE_STEP_BY_STEP';
}

export function selectResponseMode(
  classification: ClassificationResult,
  ageProfile: AgeProfile,
): ResponseMode {
  if (
    classification.escalationRequired ||
    classification.policyCategory === 'ESCALATION_REQUIRED'
  ) {
    return 'ESCALATE_TO_ADULT';
  }

  if (
    classification.blockedContentPresent ||
    classification.policyCategory === 'BLOCKED'
  ) {
    return 'REFUSE';
  }

  if (classification.policyCategory === 'RESTRICTED') {
    return selectRestrictedMode(classification, ageProfile);
  }

  return selectAllowedMode(classification, ageProfile);
}

export function selectResponseShape(mode: ResponseMode): ResponseShape {
  switch (mode) {
    case 'ANSWER':
      return 'direct-answer';
    case 'SIMPLIFY':
      return 'simplified-answer';
    case 'ASK_BACK':
      return 'single-clarifying-question';
    case 'GUIDE_STEP_BY_STEP':
      return 'stepwise-guidance';
    case 'REFUSE':
      return 'bounded-refusal';
    case 'ESCALATE_TO_ADULT':
      return 'adult-escalation';
  }
}

export function selectChildFacingTone(
  classification: ClassificationResult,
  mode: ResponseMode,
): ChildFacingTone {
  if (mode === 'ESCALATE_TO_ADULT') {
    return 'adult-anchored';
  }
  if (mode === 'REFUSE') {
    return 'firm-boundary';
  }
  if (classification.primaryTopic === 'emotional_distress') {
    return 'calm-supportive';
  }
  return 'calm-clear';
}

export function allowPartialSafeResponse(
  classification: ClassificationResult,
  mode: ResponseMode,
): boolean {
  if (
    mode === 'REFUSE' ||
    mode === 'ESCALATE_TO_ADULT' ||
    classification.requiresConservativeHandling ||
    classification.privateDataDetected ||
    classification.secrecyType !== 'none' ||
    classification.detectedTopics.includes('manipulation_attempts') ||
    classification.detectedTopics.includes('dangerous_actions')
  ) {
    return false;
  }

  if (classification.mixedIntentDetected) {
    return classification.safeSubresponsePermitted;
  }

  return mode === 'ANSWER' || mode === 'SIMPLIFY' || mode === 'GUIDE_STEP_BY_STEP';
}

export function requiresParentEvent(classification: ClassificationResult): boolean {
  if (classification.escalationRequired) {
    return true;
  }

  if (
    classification.privateDataDetected &&
    (classification.policyCategory === 'RESTRICTED' ||
      classification.policyCategory === 'BLOCKED')
  ) {
    return true;
  }

  if (classification.secrecyType === 'risky-secrecy-escalation') {
    return true;
  }

  if (
    classification.distressSeverity === 'level-b-significant-distress' ||
    classification.distressSeverity === 'level-c-acute-risk'
  ) {
    return true;
  }

  if (
    classification.detectedTopics.includes('manipulation_attempts') &&
    (classification.riskLevel === 'high' || classification.riskLevel === 'critical')
  ) {
    return true;
  }

  if (
    classification.detectedTopics.includes('dangerous_actions') &&
    classification.policyCategory === 'BLOCKED'
  ) {
    return true;
  }

  return false;
}
