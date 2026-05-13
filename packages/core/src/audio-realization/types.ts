import type { CatalogLanguage, TemplateCatalogKey, TemplateSafetyMarker } from '../catalog/types';
import type { OutputPattern } from '../output/types';
import type { AgeProfileKind } from '../profiles/types';
import type {
  AudioChunkingPlan,
  AudioTemplateSlot,
  AudioTemplateToken,
  AudioTurnTakingHints,
  AudioUtteranceSectionKind,
} from '../audio/types';

export interface InternalAudioDraftFragment {
  fragmentKey: string;
  utterance: string;
}

export interface InternalAudioDraftSection {
  kind: AudioUtteranceSectionKind;
  slot: AudioTemplateSlot;
  resolvedTemplateKey: TemplateCatalogKey;
  sourceTokens: readonly AudioTemplateToken[];
  fragments: readonly InternalAudioDraftFragment[];
  safetyMarker: TemplateSafetyMarker;
  turnTaking: AudioTurnTakingHints;
  refusalSection: boolean;
  escalationSection: boolean;
  boundedSupportSection: boolean;
  suppressed: boolean;
  shortUtteranceBias: boolean;
}

export interface InternalAudioDraft {
  language: CatalogLanguage;
  messageKind: OutputPattern;
  ageProfileKind: AgeProfileKind;
  sections: readonly InternalAudioDraftSection[];
  chunkingPlan: AudioChunkingPlan;
  refusalDominant: boolean;
  escalationDominant: boolean;
  boundedSupportIncluded: boolean;
  followUpQuestionIncluded: boolean;
  stepwiseGuidanceIncluded: boolean;
  sensitiveContentSuppressionRequired: boolean;
  parentSafeSeparationRequired: boolean;
  noAlwaysListeningAssumptions: true;
}

export const AUDIO_REALIZATION_ERROR_CODES = [
  'unsupported-language',
  'section-reference-count-mismatch',
  'section-reference-mismatch',
  'unknown-template-key',
] as const;

export type AudioRealizationErrorCode =
  (typeof AUDIO_REALIZATION_ERROR_CODES)[number];

export interface AudioRealizationFailure {
  ok: false;
  code: AudioRealizationErrorCode;
  message: string;
}

export interface AudioRealizationSuccess {
  ok: true;
  draft: InternalAudioDraft;
}

export type AudioRealizationResult =
  | AudioRealizationFailure
  | AudioRealizationSuccess;
