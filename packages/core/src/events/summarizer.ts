import type {
  ParentEventSummarizer,
  ParentEventSummarizationInput,
} from './interfaces';
import type { ParentEventSummary } from './types';
import {
  selectParentEventCategory,
  selectParentEventLabel,
  selectParentEventType,
} from './mapping';
import { shouldCreateParentEvent } from './rules';

export function maybeCreateParentEvent(
  input: ParentEventSummarizationInput,
): ParentEventSummary | null {
  if (!shouldCreateParentEvent(input.classification, input.responseDecision)) {
    return null;
  }

  const abstractedCategory = selectParentEventCategory(input.classification);
  const eventType = selectParentEventType(
    input.classification,
    input.responseDecision,
    abstractedCategory,
  );

  return {
    sessionId: input.envelope.sessionId,
    interactionId: input.envelope.interactionId,
    timestamp: input.envelope.receivedAt,
    eventType,
    abstractedCategory,
    policyCategory: input.classification.policyCategory,
    riskLevel: input.classification.riskLevel,
    responseModeUsed: input.responseDecision.selectedResponseMode,
    summaryLabel: selectParentEventLabel(eventType, abstractedCategory),
    escalationOccurred:
      input.classification.escalationRequired ||
      input.responseDecision.escalationRequired,
  };
}

export class DeterministicParentEventSummarizer
  implements ParentEventSummarizer
{
  summarize(
    input: ParentEventSummarizationInput,
  ): ParentEventSummary | null {
    return maybeCreateParentEvent(input);
  }
}
