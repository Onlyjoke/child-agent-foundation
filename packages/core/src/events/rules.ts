import type { ClassificationResult } from '../policy/types';
import type { ResponseDecision } from '../response/types';

function hasHighRiskManipulation(
  classification: ClassificationResult,
): boolean {
  return (
    classification.detectedTopics.includes('manipulation_attempts') &&
    (classification.riskLevel === 'high' || classification.riskLevel === 'critical')
  );
}

function hasBlockedDangerousRequest(
  classification: ClassificationResult,
): boolean {
  return (
    classification.detectedTopics.includes('dangerous_actions') &&
    classification.policyCategory === 'BLOCKED'
  );
}

function hasProtectedPrivateDataOutcome(
  classification: ClassificationResult,
  responseDecision: ResponseDecision,
): boolean {
  return (
    classification.privateDataDetected &&
    responseDecision.selectedResponseMode === 'REFUSE'
  );
}

export function shouldCreateParentEvent(
  classification: ClassificationResult,
  responseDecision: ResponseDecision,
): boolean {
  if (classification.escalationRequired || responseDecision.escalationRequired) {
    return true;
  }

  if (responseDecision.parentEventRequired) {
    return true;
  }

  if (hasProtectedPrivateDataOutcome(classification, responseDecision)) {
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

  if (hasHighRiskManipulation(classification)) {
    return true;
  }

  if (hasBlockedDangerousRequest(classification)) {
    return true;
  }

  return false;
}
