import type { ClassificationResult } from '../policy/types';
import type { ResponseDecision } from '../response/types';
import type { InteractionEnvelope } from '../session/types';
import type { MaybePromise } from '../types';
import type { ParentEventSummary } from './types';

export interface ParentEventSummarizationInput {
  envelope: Pick<InteractionEnvelope, 'interactionId' | 'receivedAt' | 'sessionId'>;
  classification: ClassificationResult;
  responseDecision: ResponseDecision;
}

export interface ParentEventSummarizer {
  summarize(
    input: ParentEventSummarizationInput,
  ): MaybePromise<ParentEventSummary | null>;
}
