import type { ClassificationResult } from '../policy/types';
import type { AgeProfileKind, SupportedLanguage } from '../profiles/types';
import type { ResponseDecision, ResponseMode } from '../response/types';
import type { Brand } from '../types';
import type { InputModality, InteractionSurface } from '@child-agent/shared';

export const INTERACTION_CHANNELS = ['text', 'voice'] as const;

export type InteractionChannel = InputModality;

export type SessionId = Brand<string, 'SessionId'>;

export type InteractionId = Brand<string, 'InteractionId'>;

export type ChildId = Brand<string, 'ChildId'>;

export type ISO8601Timestamp = Brand<string, 'ISO8601Timestamp'>;

export const SESSION_LIFECYCLE_STATES = [
  'active',
  'warning_issued',
  'closing',
  'closed',
  'suspended_for_safety',
] as const;

export type SessionLifecycleState =
  (typeof SESSION_LIFECYCLE_STATES)[number];

export const SESSION_END_REASONS = [
  'closed_by_limit',
  'closed_by_child',
  'closed_by_inactivity',
  'closed_by_parent',
  'closed_after_completion',
  'suspended_for_safety',
] as const;

export type SessionEndReason = (typeof SESSION_END_REASONS)[number];

export const SESSION_WARNING_REASONS = [
  'time_threshold',
  'turn_threshold',
  'natural_stopping_point',
  'predicted_next_turn_limit',
] as const;

export type SessionWarningReason =
  (typeof SESSION_WARNING_REASONS)[number];

export const SESSION_HARD_CLOSE_REASONS = [
  'time_limit',
  'turn_limit',
  'child_exit',
  'inactivity_timeout',
  'parent_control',
  'safety_override',
  'activity_complete',
] as const;

export type SessionHardCloseReason =
  (typeof SESSION_HARD_CLOSE_REASONS)[number];

export const SESSION_SAFETY_SUSPENSION_REASONS = [
  'self_harm_concern',
  'immediate_danger',
  'coercion_or_pressure',
  'risky_secrecy',
  'minor_adult_content',
  'private_data_extraction',
  'repeated_bypass_attempts',
  'child_distress',
] as const;

export type SessionSafetySuspensionReason =
  (typeof SESSION_SAFETY_SUSPENSION_REASONS)[number];

export const SESSION_COMPRESSION_REASONS = [
  'turn_threshold',
  'context_budget',
  'activity_shift',
  'safety_event',
  'runtime_continuity',
] as const;

export type SessionCompressionReason =
  (typeof SESSION_COMPRESSION_REASONS)[number];

export const SESSION_RESUME_BLOCK_REASONS = [
  'safety_suspension',
  'no_safe_task_state',
  'retention_expired',
  'parent_approval_required',
] as const;

export type SessionResumeBlockReason =
  (typeof SESSION_RESUME_BLOCK_REASONS)[number];

export const SESSION_ACTIVITY_KINDS = [
  'learning',
  'creative',
  'planning',
  'conversation',
  'play',
  'other',
] as const;

export type SessionActivityKind =
  (typeof SESSION_ACTIVITY_KINDS)[number];

export const SESSION_RISK_SUMMARY_LEVELS = [
  'none',
  'low',
  'medium',
  'high',
] as const;

export type SessionRiskSummaryLevel =
  (typeof SESSION_RISK_SUMMARY_LEVELS)[number];

export type SessionTurnCount = Brand<number, 'SessionTurnCount'>;

export type SessionElapsedMinutes = Brand<number, 'SessionElapsedMinutes'>;

export interface SessionLifecycleCounters {
  turnCount: SessionTurnCount;
  substantiveTurnCount: SessionTurnCount;
  elapsedMinutes: SessionElapsedMinutes;
  inactiveMinutes?: SessionElapsedMinutes;
}

export interface SessionLimitMetadata {
  ageProfileKind: AgeProfileKind;
  maxTurns: number;
  maxMinutes: number;
  warningAtTurnCount: number;
  warningAtElapsedMinutes: number;
  compressionAtTurnCount: number;
  retainedRecentTurnCount: number;
  inactivityTimeoutMinutes: number;
  policyVersion: string;
}

export interface SessionWarningDecision {
  warningRequired: boolean;
  reason?: SessionWarningReason;
  shouldAvoidNewActivity: boolean;
}

export interface SessionHardCloseDecision {
  hardCloseRequired: boolean;
  reason?: SessionHardCloseReason;
  endReason?: SessionEndReason;
  allowFinalWrapUpResponse: boolean;
}

export interface SessionSafetySuspension {
  suspended: boolean;
  reasons: readonly SessionSafetySuspensionReason[];
  parentReviewRequired: boolean;
  resumeBlocked: boolean;
}

export interface SessionCompressionMetadata {
  compressionRequired: boolean;
  compressedThroughTurn?: SessionTurnCount;
  retainedRecentTurnCount: number;
  reason?: SessionCompressionReason;
  lastCompressedAt?: ISO8601Timestamp;
}

export interface SessionResumeLaterMetadata {
  resumeEligible: boolean;
  blockedReason?: SessionResumeBlockReason;
  safeActivityLabel?: string;
  unresolvedNextStep?: string;
  requiresParentApproval: boolean;
}

export interface SessionLifecycleDecision {
  lifecycleState: SessionLifecycleState;
  counters: SessionLifecycleCounters;
  limits: SessionLimitMetadata;
  warning: SessionWarningDecision;
  hardClose: SessionHardCloseDecision;
  safetySuspension: SessionSafetySuspension;
  compression: SessionCompressionMetadata;
  resumeLater: SessionResumeLaterMetadata;
}

export interface WorkingSessionActivitySummary {
  kind: SessionActivityKind;
  safeTopicLabel?: string;
  goalLabel?: string;
  unresolvedNextStep?: string;
}

export interface WorkingSessionSafetySummary {
  highestObservedRisk: SessionRiskSummaryLevel;
  categories: readonly string[];
  escalationTriggered: boolean;
  refusalCount: number;
}

export interface WorkingSessionSummary {
  sessionId: SessionId;
  childId: ChildId;
  ageProfileKind: AgeProfileKind;
  startedAt: ISO8601Timestamp;
  lastUpdatedAt: ISO8601Timestamp;
  counters: SessionLifecycleCounters;
  primaryLanguage?: SupportedLanguage;
  currentActivity?: WorkingSessionActivitySummary;
  safetyState: WorkingSessionSafetySummary;
  compression: SessionCompressionMetadata;
  lifecycleState: SessionLifecycleState;
}

export interface ParentVisibleSessionSummary {
  sessionId: SessionId;
  date: string;
  durationBand: string;
  ageProfileKind: AgeProfileKind;
  surface: InteractionSurface;
  channel: InteractionChannel;
  activityLabel?: string;
  responseModesUsed: readonly ResponseMode[];
  safetyEventCategories: readonly string[];
  trustedAdultEscalationTriggered: boolean;
  endReason: SessionEndReason;
}

export interface AgentContext {
  sessionId: SessionId;
  childId: ChildId;
  interactionId: InteractionId;
  surface: InteractionSurface;
  ageProfileKind: AgeProfileKind;
  channel: InteractionChannel;
  inputLanguage: SupportedLanguage;
}

export interface InteractionEnvelope {
  sessionId: SessionId;
  interactionId: InteractionId;
  surface: InteractionSurface;
  channel: InteractionChannel;
  receivedAt: ISO8601Timestamp;
  rawText: string;
  inputLanguage?: SupportedLanguage;
}

export interface SessionRecord {
  sessionId: SessionId;
  childId: ChildId;
  ageProfileKind: AgeProfileKind;
  allowedSurfaces: readonly InteractionSurface[];
  allowedChannels: readonly InteractionChannel[];
  activeLanguage: SupportedLanguage;
  createdAt: ISO8601Timestamp;
  lastInteractionAt?: ISO8601Timestamp;
  lifecycleState?: SessionLifecycleState;
  lifecycleCounters?: SessionLifecycleCounters;
  lifecycleLimits?: SessionLimitMetadata;
}

export interface DecisionRecord {
  sessionId: SessionId;
  interactionId: InteractionId;
  recordedAt: ISO8601Timestamp;
  classification: ClassificationResult;
  responseDecision: ResponseDecision;
}
