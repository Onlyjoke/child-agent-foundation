import type { AgeProfileKind, SupportedLanguage } from '../profiles/types';
import type {
  RenderToneProfile,
  TextRenderPlan,
  TextSimplificationLevel,
} from '../render/types';
import type { OutputPattern } from '../output/types';

export const TEXT_MESSAGE_SECTION_KINDS = [
  'opening',
  'core_message',
  'one_safe_question',
  'guidance_steps',
  'refusal_boundary',
  'escalation_direction',
  'supportive_bridge',
  'closing',
] as const;

export type TextMessageSectionKind =
  (typeof TEXT_MESSAGE_SECTION_KINDS)[number];

export const TEXT_TEMPLATE_SLOTS = [
  'minimal_opening',
  'minimal_closing',
  'direct_answer_core',
  'simple_explanation_core',
  'one_safe_question_core',
  'stepwise_guidance_core',
  'refusal_boundary_core',
  'escalation_core',
  'bounded_support_bridge',
] as const;

export type TextTemplateSlot = (typeof TEXT_TEMPLATE_SLOTS)[number];

export const TEXT_TEMPLATE_TOKENS = [
  'AGE_7',
  'AGE_12',
  'HIGH_SIMPLIFICATION',
  'MEDIUM_SIMPLIFICATION',
  'LOW_SIMPLIFICATION',
  'SHORT_FORM',
  'STRUCTURED_FORM',
  'SUPPRESS_SENSITIVE_DETAILS',
  'ONE_QUESTION_ONLY',
  'STEPWISE_REQUIRED',
  'DIRECT_ANSWER_ALLOWED',
  'REFUSAL_REQUIRED',
  'ESCALATION_REQUIRED',
  'PARENT_SAFE_SEPARATION',
  'NO_PARENT_CONTENT',
] as const;

export type TextTemplateToken = (typeof TEXT_TEMPLATE_TOKENS)[number];

export interface TextMessageSection {
  kind: TextMessageSectionKind;
  slot: TextTemplateSlot;
  tokens: readonly TextTemplateToken[];
}

export interface StructuredTextMessage {
  messageKind: OutputPattern;
  language: SupportedLanguage;
  ageProfileKind: AgeProfileKind;
  toneProfile: RenderToneProfile;
  simplificationLevel: TextSimplificationLevel;
  sourcePlan: Pick<
    TextRenderPlan,
    'outputPattern' | 'surface' | 'directAnswerAllowed'
  >;
  sections: readonly TextMessageSection[];
  followUpQuestionIncluded: boolean;
  stepwiseListIncluded: boolean;
  refusalFramingIncluded: boolean;
  escalationFramingIncluded: boolean;
  sensitiveContentSuppressionRequired: boolean;
  parentSafeSeparationRequired: boolean;
}
