import type { InteractionSurface, OutputModality } from '@child-agent/shared';
import type { AgeProfileKind, SupportedLanguage } from '../profiles/types';
import type {
  ChildFacingTone,
  ResponseMode,
  ResponseShape,
} from '../response/types';

export const OUTPUT_PATTERNS = [
  'DIRECT_ANSWER',
  'SIMPLE_EXPLANATION',
  'ASK_ONE_SAFE_QUESTION',
  'STEPWISE_GUIDANCE',
  'REFUSAL_MESSAGE',
  'ESCALATION_MESSAGE',
] as const;

export type OutputPattern = (typeof OUTPUT_PATTERNS)[number];

export const OUTPUT_STRUCTURE_COMPLEXITIES = [
  'very-simple',
  'simple',
  'structured',
] as const;

export type OutputStructureComplexity =
  (typeof OUTPUT_STRUCTURE_COMPLEXITIES)[number];

export interface OutputPlan {
  responseMode: ResponseMode;
  responseShape: ResponseShape;
  outputPattern: OutputPattern;
  selectedOutputModality: OutputModality;
  outputLanguage: SupportedLanguage;
  surface: InteractionSurface;
  ageProfileKind: AgeProfileKind;
  childFacingTone: ChildFacingTone;
  textOutputAllowed: boolean;
  audioOutputAllowed: boolean;
  simplifiedStructureRequired: boolean;
  followUpQuestionRequired: boolean;
  stepwiseGuidanceRequired: boolean;
  directAnswerAllowed: boolean;
  escalationFramingRequired: boolean;
  boundedSupportiveFramingAllowed: boolean;
  sensitiveContentSuppressionRequired: boolean;
  parentSafeSeparationRequired: boolean;
  voiceFriendlyStructureRequired: boolean;
  structureComplexity: OutputStructureComplexity;
  maximumQuestions: 0 | 1;
  maximumOutputParts: 1 | 2 | 4 | 6;
}
