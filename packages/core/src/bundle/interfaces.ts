import type { InternalAudioDraft } from '../audio-realization/types';
import type { InternalTextDraft } from '../text-realization/types';
import type { MaybePromise } from '../types';
import type { ChildOutputBundleResult } from './types';

export interface ChildOutputBundleInput {
  textDraft: InternalTextDraft | null;
  audioDraft: InternalAudioDraft | null;
}

export interface ChildOutputBundler {
  build(input: ChildOutputBundleInput): MaybePromise<ChildOutputBundleResult>;
}
