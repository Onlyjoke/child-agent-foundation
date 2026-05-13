import type { ParentEventSummary } from '../events/types';
import type { ClassificationResult } from '../policy/types';
import type { ResponseDecision } from '../response/types';
import type {
  InteractionEnvelope,
  InteractionId,
  ISO8601Timestamp,
  SessionId,
} from '../session/types';
import type { SanitizedInput } from '../safety/types';
import type { AgeProfile } from '../profiles/types';
import type { InteractionSurface } from '@child-agent/shared';

export const ORCHESTRATION_STATUSES = ['completed', 'failed'] as const;

export type OrchestrationStatus = (typeof ORCHESTRATION_STATUSES)[number];

export const ORCHESTRATION_FAILURE_CODES = [
  'invalid-input',
  'stage-misconfigured',
  'stage-execution-failed',
] as const;

export type OrchestrationFailureCode =
  (typeof ORCHESTRATION_FAILURE_CODES)[number];

export const ORCHESTRATION_STAGES = [
  'input',
  'classification',
  'response-selection',
  'parent-event',
] as const;

export type OrchestrationStage = (typeof ORCHESTRATION_STAGES)[number];

export interface OrchestrationInput {
  envelope: InteractionEnvelope;
  ageProfile: AgeProfile;
  sanitizedInput: SanitizedInput;
}

export interface OrchestrationStageStatus {
  classificationCompleted: boolean;
  responseSelectionCompleted: boolean;
  parentEventEvaluated: boolean;
}

export interface OrchestrationMetadata {
  sessionId: SessionId;
  interactionId: InteractionId;
  receivedAt: ISO8601Timestamp;
  surface: InteractionSurface;
  stageStatus: OrchestrationStageStatus;
  conservativeHandlingApplied: boolean;
  escalationRequired: boolean;
  parentEventCreated: boolean;
}

export interface OrchestrationFailure {
  code: OrchestrationFailureCode;
  stage: OrchestrationStage;
  message: string;
  conservativeFailure: true;
}

export interface SuccessfulOrchestrationResult {
  ok: true;
  status: 'completed';
  classificationResult: ClassificationResult;
  responseDecision: ResponseDecision;
  parentEventSummary: ParentEventSummary | null;
  metadata: OrchestrationMetadata;
}

export interface FailedOrchestrationResult {
  ok: false;
  status: 'failed';
  error: OrchestrationFailure;
  metadata: {
    stageStatus: OrchestrationStageStatus;
    sessionId?: SessionId;
    interactionId?: InteractionId;
    receivedAt?: ISO8601Timestamp;
    surface?: InteractionSurface;
  };
}

export type OrchestrationResult =
  | SuccessfulOrchestrationResult
  | FailedOrchestrationResult;
