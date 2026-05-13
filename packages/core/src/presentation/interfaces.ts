import type { InteractionSurface } from '@child-agent/shared';
import type { StructuredAudioMessage } from '../audio/types';
import type { StructuredTextMessage } from '../text/types';
import type { MaybePromise } from '../types';
import type { PresentationPlanningResult } from './types';

export interface PresentationPlanningInput {
  textMessage: StructuredTextMessage | null;
  audioMessage: StructuredAudioMessage | null;
  surface?: InteractionSurface;
}

export interface PresentationPlanner {
  plan(
    input: PresentationPlanningInput,
  ): MaybePromise<PresentationPlanningResult>;
}
