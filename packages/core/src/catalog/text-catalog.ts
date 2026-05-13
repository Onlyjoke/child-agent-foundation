import type { TextCatalogLookupInput } from './interfaces';
import type { CatalogLookupResult, TextTemplateReference } from './types';
import { lookupTextReference } from './rules';

export function lookupTextTemplateReference(
  input: TextCatalogLookupInput,
): CatalogLookupResult<TextTemplateReference> {
  return lookupTextReference(input);
}
