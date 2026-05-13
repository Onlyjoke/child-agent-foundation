import type { TextTemplateReference } from '../catalog/types';
import type { StructuredTextMessage } from '../text/types';
import type { MaybePromise } from '../types';
import type { TextRealizationResult } from './types';

export interface TextRealizationInput {
  message: StructuredTextMessage;
  templateReferences: readonly TextTemplateReference[];
}

export interface ChildFacingTextRealizer {
  realize(input: TextRealizationInput): MaybePromise<TextRealizationResult>;
}
