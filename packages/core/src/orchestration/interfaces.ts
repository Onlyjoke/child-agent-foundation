import type { ParentEventSummarizer } from '../events/interfaces';
import type { PolicyClassifier } from '../policy/interfaces';
import type { ResponseModeSelector } from '../response/interfaces';
import type { MaybePromise } from '../types';
import type { OrchestrationInput, OrchestrationResult } from './types';

export interface OrchestrationDependencies {
  classifier?: PolicyClassifier;
  responseSelector?: ResponseModeSelector;
  parentEventSummarizer?: ParentEventSummarizer;
}

export interface DecisionOrchestrator {
  orchestrate(
    input: OrchestrationInput,
  ): MaybePromise<OrchestrationResult>;
}
