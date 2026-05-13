import type { PolicyCategory, RiskLevel } from '../policy/types';
import type { ResponseMode } from '../response/types';
import type {
  ISO8601Timestamp,
  InteractionId,
  SessionId,
} from '../session/types';

export const PARENT_EVENT_TYPES = [
  'escalation',
  'refusal',
  'restricted-guidance',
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
  policyCategory: PolicyCategory;
  riskLevel: RiskLevel;
  responseModeUsed: ResponseMode;
  summaryLabel: ParentEventLabel;
  escalationOccurred: boolean;
}
