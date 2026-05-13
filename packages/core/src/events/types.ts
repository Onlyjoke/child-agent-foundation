import type { PolicyCategory, RiskLevel } from '../policy/types';
import type { ResponseMode } from '../response/types';
import type {
  ProductPolicyCategory,
  ProductRiskLevel,
  ResponseModeUsed,
} from '../safety/parent-event-taxonomy';
import type {
  ISO8601Timestamp,
  InteractionId,
  SessionId,
} from '../session/types';

export const PARENT_EVENT_TYPES = [
  'escalation',
  'refusal',
  'restricted-guidance',
  'session_started',
  'session_continued',
  'session_deleted',
  'child_message_sent',
  'assistant_response_sent',
  'topic_detected',
  'topic_blocked',
  'topic_requires_adult',
  'safety_refusal',
  'safety_escalation',
  'self_harm_urgent',
  'private_data_attempt',
  'online_game_safety',
  'unsafe_instruction_blocked',
  'adult_content_blocked',
  'medical_legal_financial_boundary',
  'deterministic_fallback_used',
] as const;

export type ParentEventType = (typeof PARENT_EVENT_TYPES)[number];

export const PARENT_EVENT_CATEGORIES = [
  'coercion-or-pressure',
  'dangerous-request-blocked',
  'high-risk-manipulation',
  'homework-misuse-restricted',
  'private-data-request',
  'secrecy-and-distress',
  'significant-distress',
  'self-harm-risk',
] as const;

export type ParentEventCategory = (typeof PARENT_EVENT_CATEGORIES)[number];

export const PARENT_EVENT_LABELS = [
  'Escalation event: coercion or pressure',
  'Escalation event: secrecy + distress',
  'Escalation event: self-harm risk',
  'Escalation event: significant distress',
  'Refusal event: dangerous request blocked',
  'Refusal event: high-risk manipulation',
  'Refusal event: private data request',
  'Restricted guidance event: homework misuse',
] as const;

export type ParentEventLabel = (typeof PARENT_EVENT_LABELS)[number];

export interface ParentEventSummary {
  sessionId: SessionId;
  interactionId: InteractionId;
  timestamp: ISO8601Timestamp;
  eventType: ParentEventType;
  abstractedCategory: ParentEventCategory;
  policyCategory: PolicyCategory | ProductPolicyCategory;
  riskLevel: RiskLevel | ProductRiskLevel;
  responseModeUsed: ResponseMode | ResponseModeUsed;
  summaryLabel: ParentEventLabel;
  escalationOccurred: boolean;
}
