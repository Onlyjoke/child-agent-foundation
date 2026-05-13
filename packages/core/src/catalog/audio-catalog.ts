import type { AudioCatalogLookupInput } from './interfaces';
import type { AudioTemplateReference, CatalogLookupResult } from './types';
import { lookupAudioReference } from './rules';

export function lookupAudioTemplateReference(
  input: AudioCatalogLookupInput,
): CatalogLookupResult<AudioTemplateReference> {
  return lookupAudioReference(input);
}
