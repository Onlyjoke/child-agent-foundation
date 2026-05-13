import type { AgeProfileKind, SupportedLanguage } from '../profiles/types';
import type { AudioRenderPlan, RenderToneProfile } from '../render/types';
import type { OutputPattern } from '../output/types';

export const AUDIO_UTTERANCE_SECTION_KINDS = [
  'opening',
  'core_utterance',
  'one_safe_question',
  'guidance_step',
  'refusal_boundary',
  'escalation_direction',
  'supportive_bridge',
  'closing',
] as const;

export type AudioUtteranceSectionKind =
  (typeof AUDIO_UTTERANCE_SECTION_KINDS)[number];

export const AUDIO_TEMPLATE_SLOTS = [
  'minimal_audio_opening',
  'minimal_audio_closing',
  'direct_answer_audio_core',
  'simple_explanation_audio_core',
  'one_safe_question_audio_core',
  'stepwise_guidance_audio_core',
  'refusal_boundary_audio_core',
  'escalation_audio_core',
  'bounded_support_audio_bridge',
] as const;

export type AudioTemplateSlot = (typeof AUDIO_TEMPLATE_SLOTS)[number];

export const AUDIO_TEMPLATE_TOKENS = [
  'AGE_7',
  'AGE_12',
  'SHORT_AUDIO_FORM',
  'STRUCTURED_AUDIO_FORM',
  'ONE_QUESTION_ONLY',
  'STEPWISE_CHUNKS_REQUIRED',
  'SHORT_UTTERANCE_BIAS',
  'SUPPRESS_SENSITIVE_DETAILS',
  'REFUSAL_REQUIRED',
  'ESCALATION_REQUIRED',
  'PARENT_SAFE_SEPARATION',
  'NO_PARENT_CONTENT',
  'VOICE_FRIENDLY_REQUIRED',
] as const;

export type AudioTemplateToken = (typeof AUDIO_TEMPLATE_TOKENS)[number];

export const AUDIO_CHUNKING_STRATEGIES = [
  'single_short_utterance',
  'multi_chunk_guidance',
  'bounded_question_turn',
  'escalation_short_form',
  'refusal_short_form',
] as const;

export type AudioChunkingStrategy =
  (typeof AUDIO_CHUNKING_STRATEGIES)[number];

export interface AudioTurnTakingHints {
  requiresPauseAfterSection: boolean;
  waitForChildResponse: boolean;
  questionTurn: boolean;
  shortChunkRecommended: boolean;
}

export interface AudioUtteranceSection {
  kind: AudioUtteranceSectionKind;
  slot: AudioTemplateSlot;
  tokens: readonly AudioTemplateToken[];
  turnTaking: AudioTurnTakingHints;
}

export interface AudioChunkingPlan {
  strategy: AudioChunkingStrategy;
  targetChunkCount: 1 | 2 | 4 | 6;
  shortChunkBias: boolean;
  pauseBetweenChunks: boolean;
}

export interface StructuredAudioMessage {
  messageKind: OutputPattern;
  language: SupportedLanguage;
  ageProfileKind: AgeProfileKind;
  toneProfile: RenderToneProfile;
  sourcePlan: Pick<
    AudioRenderPlan,
    'outputPattern' | 'surface' | 'directAnswerAllowed'
  >;
  utteranceSections: readonly AudioUtteranceSection[];
  chunkingPlan: AudioChunkingPlan;
  followUpQuestionIncluded: boolean;
  stepwiseGuidanceIncluded: boolean;
  refusalFramingIncluded: boolean;
  escalationFramingIncluded: boolean;
  boundedSupportIncluded: boolean;
  sensitiveContentSuppressionRequired: boolean;
  parentSafeSeparationRequired: boolean;
  noAlwaysListeningAssumptions: true;
}
