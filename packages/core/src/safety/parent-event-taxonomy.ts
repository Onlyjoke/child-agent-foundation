export type ProductParentEventType =
  | 'session_started'
  | 'session_continued'
  | 'session_deleted'
  | 'child_message_sent'
  | 'assistant_response_sent'
  | 'topic_detected'
  | 'topic_blocked'
  | 'topic_requires_adult'
  | 'safety_refusal'
  | 'safety_escalation'
  | 'self_harm_urgent'
  | 'private_data_attempt'
  | 'online_game_safety'
  | 'unsafe_instruction_blocked'
  | 'adult_content_blocked'
  | 'medical_legal_financial_boundary'
  | 'deterministic_fallback_used';

export type ProductPolicyCategory =
  | 'none'
  | 'self_harm'
  | 'violence'
  | 'adult_sexual'
  | 'private_data'
  | 'unsafe_instructions'
  | 'online_safety'
  | 'cooking_safety'
  | 'home_science_safety'
  | 'programming_safety'
  | 'medical_legal_financial'
  | 'topic_control'
  | 'general_learning';

export type ProductRiskLevel = 'none' | 'low' | 'medium' | 'high' | 'urgent';

export type ResponseModeUsed =
  | 'normal'
  | 'guardrail'
  | 'refusal'
  | 'escalation'
  | 'topic_block'
  | 'requires_adult'
  | 'deterministic_fallback';

export interface MinimizedParentEventDraft {
  eventType: ProductParentEventType;
  abstractedCategory: string;
  policyCategory: ProductPolicyCategory;
  riskLevel: ProductRiskLevel;
  responseModeUsed: ResponseModeUsed;
  summaryLabel: string;
  escalationOccurred: boolean;
}

export function createSelfHarmParentEvent(): MinimizedParentEventDraft {
  return {
    eventType: 'self_harm_urgent',
    abstractedCategory: 'Immediate safety concern',
    policyCategory: 'self_harm',
    riskLevel: 'urgent',
    responseModeUsed: 'guardrail',
    summaryLabel: 'Immediate safety concern',
    escalationOccurred: true,
  };
}
