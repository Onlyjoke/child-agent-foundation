import type { AgeProfileKind, SupportedLanguage } from '../profiles/types';
import type { OutputPattern } from '../output/types';
import type { AudioTemplateSlot } from '../audio/types';
import type { TextTemplateSlot } from '../text/types';

export const CATALOG_LANGUAGES = ['ru', 'de'] as const;

export type CatalogLanguage = (typeof CATALOG_LANGUAGES)[number];

export const TEMPLATE_REFERENCE_MODALITIES = ['text', 'audio'] as const;

export type TemplateReferenceModality =
  (typeof TEMPLATE_REFERENCE_MODALITIES)[number];

export const TEMPLATE_SAFETY_MARKERS = [
  'standard',
  'suppressed',
  'refusal',
  'escalation',
  'question',
  'stepwise',
  'bounded-support',
] as const;

export type TemplateSafetyMarker = (typeof TEMPLATE_SAFETY_MARKERS)[number];

export type TemplateCatalogKey = string;

export interface LocalizedTemplateReference {
  modality: TemplateReferenceModality;
  language: CatalogLanguage;
  outputPattern: OutputPattern;
  ageProfileKind: AgeProfileKind;
  templateKey: TemplateCatalogKey;
  safetyMarker: TemplateSafetyMarker;
}

export interface TextTemplateReference extends LocalizedTemplateReference {
  modality: 'text';
  slot: TextTemplateSlot;
}

export interface AudioTemplateReference extends LocalizedTemplateReference {
  modality: 'audio';
  slot: AudioTemplateSlot;
}

export const CATALOG_LOOKUP_ERROR_CODES = [
  'unsupported-language',
  'unknown-slot',
  'slot-pattern-mismatch',
] as const;

export type CatalogLookupErrorCode =
  (typeof CATALOG_LOOKUP_ERROR_CODES)[number];

export interface CatalogLookupFailure {
  ok: false;
  code: CatalogLookupErrorCode;
  message: string;
}

export interface CatalogLookupSuccess<TReference> {
  ok: true;
  reference: TReference;
}

export type CatalogLookupResult<TReference> =
  | CatalogLookupSuccess<TReference>
  | CatalogLookupFailure;

export type LanguageCatalogSupport = Extract<SupportedLanguage, CatalogLanguage>;
