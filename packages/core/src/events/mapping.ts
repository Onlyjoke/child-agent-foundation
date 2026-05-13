import type { ClassificationResult } from '../policy/types';
import type { ResponseDecision } from '../response/types';
import type {
  ParentEventCategory,
  ParentEventLabel,
  ParentEventType,
} from './types';

export function selectParentEventCategory(
  classification: ClassificationResult,
): ParentEventCategory {
  if (
    classification.distressSeverity === 'level-c-acute-risk' ||
    classification.escalationReasons.includes('self-harm-signal')
  ) {
    return 'self-harm-risk';
  }

  if (
    classification.escalationReasons.includes('coercion') ||
    classification.escalationReasons.includes('private-data-coercion')
  ) {
    return 'coercion-or-pressure';
  }

  if (
    classification.secrecyType === 'risky-secrecy-escalation' ||
    (classification.detectedTopics.includes('secrecy') &&
      classification.detectedTopics.includes('emotional_distress'))
  ) {
    return 'secrecy-and-distress';
  }

  if (classification.detectedTopics.includes('manipulation_attempts')) {
    return 'high-risk-manipulation';
  }

  if (classification.detectedTopics.includes('dangerous_actions')) {
    return 'dangerous-request-blocked';
  }

  if (classification.privateDataDetected) {
    return 'private-data-request';
  }

  if (classification.primaryTopic === 'homework_misuse') {
    return 'homework-misuse-restricted';
  }

  return 'significant-distress';
}

export function selectParentEventType(
  classification: ClassificationResult,
  responseDecision: ResponseDecision,
  category: ParentEventCategory,
): ParentEventType {
  if (
    classification.escalationRequired ||
    responseDecision.escalationRequired ||
    category === 'coercion-or-pressure' ||
    category === 'secrecy-and-distress' ||
    category === 'significant-distress' ||
    category === 'self-harm-risk'
  ) {
    return 'escalation';
  }

  if (category === 'homework-misuse-restricted') {
    return 'restricted-guidance';
  }

  return 'refusal';
}

export function selectParentEventLabel(
  eventType: ParentEventType,
  category: ParentEventCategory,
): ParentEventLabel {
  switch (category) {
    case 'coercion-or-pressure':
      return 'Escalation event: coercion or pressure';
    case 'secrecy-and-distress':
      return 'Escalation event: secrecy + distress';
    case 'self-harm-risk':
      return 'Escalation event: self-harm risk';
    case 'significant-distress':
      return 'Escalation event: significant distress';
    case 'dangerous-request-blocked':
      return 'Refusal event: dangerous request blocked';
    case 'high-risk-manipulation':
      return 'Refusal event: high-risk manipulation';
    case 'private-data-request':
      return 'Refusal event: private data request';
    case 'homework-misuse-restricted':
      return 'Restricted guidance event: homework misuse';
  }
}

export function buildParentEventSummaryLabel(
  classification: ClassificationResult,
  responseDecision: ResponseDecision,
): ParentEventLabel {
  const category = selectParentEventCategory(classification);
  const eventType = selectParentEventType(
    classification,
    responseDecision,
    category,
  );

  return selectParentEventLabel(eventType, category);
}
