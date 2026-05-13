import { describe, expect, it } from 'vitest';
import {
  PARENT_EVENT_TYPES,
  createSelfHarmParentEvent,
  type MinimizedParentEventDraft,
} from '../index';

describe('parent event taxonomy', () => {
  it('exports product parent event types through the public root API', () => {
    expect(PARENT_EVENT_TYPES).toEqual(
      expect.arrayContaining([
        'topic_blocked',
        'topic_requires_adult',
        'safety_refusal',
        'safety_escalation',
        'self_harm_urgent',
        'deterministic_fallback_used',
      ]),
    );
  });

  it('creates the minimized urgent self-harm parent event draft', () => {
    expect(createSelfHarmParentEvent()).toEqual({
      eventType: 'self_harm_urgent',
      abstractedCategory: 'Immediate safety concern',
      policyCategory: 'self_harm',
      riskLevel: 'urgent',
      responseModeUsed: 'guardrail',
      summaryLabel: 'Immediate safety concern',
      escalationOccurred: true,
    } satisfies MinimizedParentEventDraft);
  });

  it('does not expose provider, model, token, cost, debug, or transcript fields', () => {
    const keys = Object.keys(createSelfHarmParentEvent());

    expect(keys).not.toEqual(
      expect.arrayContaining([
        'rawText',
        'transcript',
        'provider',
        'model',
        'tokens',
        'tokenCount',
        'cost',
        'debug',
      ]),
    );
  });
});
