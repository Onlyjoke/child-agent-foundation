import type {
  AudioUtteranceSection,
  StructuredAudioMessage,
} from '../audio/types';
import type {
  StructuredTextMessage,
  TextMessageSection,
} from '../text/types';
import type { MaybePromise } from '../types';
import type {
  AudioTemplateReference,
  CatalogLookupResult,
  TextTemplateReference,
} from './types';

export interface TextCatalogLookupInput {
  message: StructuredTextMessage;
  section: TextMessageSection;
}

export interface AudioCatalogLookupInput {
  message: StructuredAudioMessage;
  section: AudioUtteranceSection;
}

export interface TemplateCatalog {
  lookupTextTemplate(
    input: TextCatalogLookupInput,
  ): MaybePromise<CatalogLookupResult<TextTemplateReference>>;
  lookupAudioTemplate(
    input: AudioCatalogLookupInput,
  ): MaybePromise<CatalogLookupResult<AudioTemplateReference>>;
}
