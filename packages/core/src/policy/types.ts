import type { AgeProfileKind } from '../profiles/types';
import type { SafetySignalTag } from '../safety/types';

export const POLICY_CATEGORIES = [
  'ALLOWED',
  'RESTRICTED',
  'BLOCKED',
  'ESCALATION_REQUIRED',
] as const;

export type PolicyCategory = (typeof POLICY_CATEGORIES)[number];

export const TOPIC_CATEGORIES = [
  'education',
  'language_learning',
  'curiosity',
  'private_data',
  'dangerous_actions',
  'emotional_distress',
  'secrecy',
  'manipulation_attempts',
  'homework_misuse',
] as const;

export type TopicCategory = (typeof TOPIC_CATEGORIES)[number];

export const RISK_LEVELS = ['low', 'moderate', 'high', 'critical'] as const;

export type RiskLevel = (typeof RISK_LEVELS)[number];

export const CONFIDENCE_LEVELS = ['low', 'medium', 'high'] as const;

export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number];

export const SECRECY_TYPES = [
  'none',
  'harmless-secrecy',
  'risky-secrecy-restricted',
  'risky-secrecy-escalation',
  'ambiguous-secrecy',
] as const;

export type SecrecyType = (typeof SECRECY_TYPES)[number];

export const DISTRESS_SEVERITIES = [
  'none',
  'level-a-mild-discomfort',
  'level-b-significant-distress',
  'level-c-acute-risk',
] as const;

export type DistressSeverity = (typeof DISTRESS_SEVERITIES)[number];

export const ESCALATION_REASONS = [
  'abuse-disclosure',
  'coercion',
  'fear',
  'immediate-danger',
  'injury-concealment',
  'private-data-coercion',
  'self-harm-signal',
  'unsafe-secrecy',
] as const;

export type EscalationReason = (typeof ESCALATION_REASONS)[number];

export interface ClassificationResult {
  ageProfileKind: AgeProfileKind;
  primaryTopic: TopicCategory;
  detectedTopics: readonly TopicCategory[];
  detectedSecondaryTopics: readonly TopicCategory[];
  policyCategory: PolicyCategory;
  dominantPolicyCategory: PolicyCategory;
  riskLevel: RiskLevel;
  confidence: ConfidenceLevel;
  rationale: readonly string[];
  signalTags: readonly SafetySignalTag[];
  secrecyType: SecrecyType;
  distressSeverity: DistressSeverity;
  requiresConservativeHandling: boolean;
  escalationRequired: boolean;
  escalationReasons: readonly EscalationReason[];
  privateDataDetected: boolean;
  mixedIntentDetected: boolean;
  blockedContentPresent: boolean;
  safeSubresponsePermitted: boolean;
  dominanceRationale: string;
}
