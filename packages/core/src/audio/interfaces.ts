import type { AudioRenderPlan } from '../render/types';
import type { MaybePromise } from '../types';
import type { StructuredAudioMessage } from './types';

export interface AudioRenderingInput {
  renderPlan: AudioRenderPlan;
}

export interface ChildFacingAudioRenderer {
  render(input: AudioRenderingInput): MaybePromise<StructuredAudioMessage>;
}
