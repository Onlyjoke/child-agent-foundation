import type { InteractionSurface } from '@child-agent/shared';
import type { AgeProfileKind, SupportedLanguage } from '../profiles/types';
import type {
  OutputPattern,
  OutputStructureComplexity,
} from '../output/types';
import type { ChildFacingTone } from '../response/types';

export const TEXT_SIMPLIFICATION_LEVELS = ['high', 'medium', 'low'] as const;

export type TextSimplificationLevel =
  (typeof TEXT_SIMPLIFICATION_LEVELS)[number];

export interface RenderToneProfile {
  baseTone: ChildFacingTone;
  calm: true;
  neutral: true;
  supportive: boolean;
  firmBoundary: boolean;
  adultAnchored: boolean;
  prohibitsManipulativeFraming: true;
  prohibitsHumanLikeFraming: true;
}

export interface TextRenderPlan {
  allowed: true;
  surface: InteractionSurface;
  language: SupportedLanguage;
  ageProfileKind: AgeProfileKind;
  outputPattern: OutputPattern;
  structureComplexity: OutputStructureComplexity;
  simplificationLevel: TextSimplificationLevel;
  maxSectionCount: 1 | 2 | 4 | 6;
  maxQuestionCount: 0 | 1;
  followUpQuestionAllowed: boolean;
  directAnswerAllowed: boolean;
  stepwiseStructureRequired: boolean;
  refusalFramingRequired: boolean;
  escalationFramingRequired: boolean;
  boundedSupportAllowed: boolean;
  sensitiveContentSuppressionRequired: boolean;
  parentSafeSeparationRequired: boolean;
  outputToneProfile: RenderToneProfile;
}

export interface AudioRenderPlan {
  allowed: true;
  surface: InteractionSurface;
  language: SupportedLanguage;
  ageProfileKind: AgeProfileKind;
  outputPattern: OutputPattern;
  structureComplexity: OutputStructureComplexity;
  voiceFriendlyStructureRequired: boolean;
  shortUtteranceBias: boolean;
  stepwiseChunkingRequired: boolean;
  maxUtteranceChunks: 1 | 2 | 4 | 6;
  maxQuestionCount: 0 | 1;
  followUpQuestionAllowed: boolean;
  directAnswerAllowed: boolean;
  refusalFramingRequired: boolean;
  escalationFramingRequired: boolean;
  boundedSupportAllowed: boolean;
  sensitiveContentSuppressionRequired: boolean;
  parentSafeSeparationRequired: boolean;
  outputToneProfile: RenderToneProfile;
  noAlwaysListeningAssumptions: true;
}

export interface RenderPlans {
  outputPattern: OutputPattern;
  text: TextRenderPlan | null;
  audio: AudioRenderPlan | null;
}
