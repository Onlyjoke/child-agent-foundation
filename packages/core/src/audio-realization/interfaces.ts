import type { AudioTemplateReference } from '../catalog/types';
import type { StructuredAudioMessage } from '../audio/types';
import type { MaybePromise } from '../types';
import type { AudioRealizationResult } from './types';

export interface AudioRealizationInput {
  message: StructuredAudioMessage;
  templateReferences: readonly AudioTemplateReference[];
}

export interface ChildFacingAudioRealizer {
  realize(input: AudioRealizationInput): MaybePromise<AudioRealizationResult>;
}
