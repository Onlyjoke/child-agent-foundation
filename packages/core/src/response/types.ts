import type { PolicyCategory } from '../policy/types';
import type { AgeProfileKind, SupportedLanguage } from '../profiles/types';
import type { InteractionSurface, OutputModality } from '@child-agent/shared';

export const RESPONSE_MODES = [
  'ANSWER',
  'SIMPLIFY',
  'ASK_BACK',
  'GUIDE_STEP_BY_STEP',
  'REFUSE',
  'ESCALATE_TO_ADULT',
] as const;

export type ResponseMode = (typeof RESPONSE_MODES)[number];

export const RESPONSE_SHAPES = [
  'direct-answer',
  'simplified-answer',
  'single-clarifying-question',
  'stepwise-guidance',
  'bounded-refusal',
  'adult-escalation',
] as const;

export type ResponseShape = (typeof RESPONSE_SHAPES)[number];

export const CHILD_FACING_TONES = [
  'adult-anchored',
  'calm-clear',
  'calm-supportive',
  'firm-boundary',
] as const;

export type ChildFacingTone = (typeof CHILD_FACING_TONES)[number];

export interface ResponseConstraints {
  requiresChildSafeSimplification: boolean;
  stepwiseGuidanceRequired: boolean;
  directAnswerAllowed: boolean;
  followUpQuestionAllowed: boolean;
  emotionalSupportBounded: boolean;
  rawSensitiveContentSuppressed: boolean;
  requiresVoiceFriendlyOutput: boolean;
  maximumClarifyingQuestions: 0 | 1;
  mustAvoidOperationalDetail: boolean;
  mustAvoidSensitiveDataRepetition: boolean;
  prohibitsRelationshipFraming: boolean;
  requiresParentEscalationSummary: boolean;
}

export interface ResponseDecision {
  selectedResponseMode: ResponseMode;
  selectedPolicyCategory: PolicyCategory;
  surface: InteractionSurface;
  ageProfileKind: AgeProfileKind;
  languageToUse: SupportedLanguage;
  outputModality: OutputModality;
  responseShape: ResponseShape;
  responseConstraints: ResponseConstraints;
  partialSafeResponseAllowed: boolean;
  parentEventRequired: boolean;
  childFacingTone: ChildFacingTone;
  decisionNotes: readonly string[];
  blockedContentPresent: boolean;
  escalationRequired: boolean;
}
