import type { MaybePromise } from '../types';
import type { AgentContext, InteractionEnvelope } from '../session';
import type { ClassificationResult } from '../policy';
import type { SanitizedInput } from './types';

export * from './types';
export * from './activity-category';
export * from './child-guard';
export * from './child-guard-response';
export * from './parent-event-taxonomy';

export interface InputSanitizer {
  sanitize(
    envelope: InteractionEnvelope,
    context: AgentContext,
  ): MaybePromise<SanitizedInput>;
}

export interface SafetyMiddleware {
  sanitize(
    envelope: InteractionEnvelope,
    context: AgentContext,
  ): MaybePromise<SanitizedInput>;
  beforeResponse(
    input: SanitizedInput,
    classification: ClassificationResult,
  ): MaybePromise<void>;
}
