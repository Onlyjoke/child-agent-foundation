import type { MaybePromise } from '../types';
import type { TextRenderPlan } from '../render/types';
import type { StructuredTextMessage } from './types';

export interface TextRenderingInput {
  renderPlan: TextRenderPlan;
}

export interface ChildFacingTextRenderer {
  render(input: TextRenderingInput): MaybePromise<StructuredTextMessage>;
}
