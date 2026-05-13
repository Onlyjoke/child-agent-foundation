import type { TemplateCatalogKey, TemplateSafetyMarker } from '../catalog/types';
import type { AgeProfileKind, SupportedLanguage } from '../profiles/types';
import type { OutputPattern } from '../output/types';
import type {
  StructuredTextMessage,
  TextMessageSectionKind,
  TextTemplateSlot,
  TextTemplateToken,
} from '../text/types';

export interface InternalTextDraftFragment {
  fragmentKey: string;
  text: string;
}

export interface InternalTextDraftSection {
  kind: TextMessageSectionKind;
  slot: TextTemplateSlot;
  resolvedTemplateKey: TemplateCatalogKey;
  sourceTokens: readonly TextTemplateToken[];
  fragments: readonly InternalTextDraftFragment[];
  safetyMarker: TemplateSafetyMarker;
  simplificationLevel: StructuredTextMessage['simplificationLevel'];
  refusalSection: boolean;
  escalationSection: boolean;
  boundedSupportSection: boolean;
  suppressed: boolean;
}

export interface InternalTextDraft {
  language: SupportedLanguage;
  messageKind: OutputPattern;
  ageProfileKind: AgeProfileKind;
  sections: readonly InternalTextDraftSection[];
  refusalDominant: boolean;
  escalationDominant: boolean;
  boundedSupportIncluded: boolean;
  followUpQuestionIncluded: boolean;
  stepwiseListIncluded: boolean;
  sensitiveContentSuppressionRequired: boolean;
  parentSafeSeparationRequired: boolean;
}

export const TEXT_REALIZATION_ERROR_CODES = [
  'unsupported-language',
  'section-reference-count-mismatch',
  'section-reference-mismatch',
  'unknown-template-key',
] as const;

export type TextRealizationErrorCode =
  (typeof TEXT_REALIZATION_ERROR_CODES)[number];

export interface TextRealizationFailure {
  ok: false;
  code: TextRealizationErrorCode;
  message: string;
}

export interface TextRealizationSuccess {
  ok: true;
  draft: InternalTextDraft;
}

export type TextRealizationResult =
  | TextRealizationFailure
  | TextRealizationSuccess;
