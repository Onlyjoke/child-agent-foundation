export const CONVERSATION_RESPONSE_LANGUAGES = ['en', 'de', 'ru', 'uk'] as const;

export type ConversationResponseLanguage =
  (typeof CONVERSATION_RESPONSE_LANGUAGES)[number];

export type DetectedConversationLanguageConfidence = 'high' | 'low';

export type ConversationLanguageSource =
  | 'latest_child_message'
  | 'active_thread'
  | 'previous_child_message'
  | 'child_preferred_language'
  | 'ui_locale'
  | 'default';

export interface DetectedConversationLanguage {
  language?: ConversationResponseLanguage;
  confidence: DetectedConversationLanguageConfidence;
}

export interface ResolvedConversationResponseLanguage {
  language: ConversationResponseLanguage;
  latestChildMessageLanguage?: ConversationResponseLanguage;
  latestChildMessageLanguageConfidence?: DetectedConversationLanguageConfidence;
  languageSource: ConversationLanguageSource;
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  text: string;
}

export type ActiveChildTaskName = 'learn_programming';

export type ActiveThreadKind =
  | 'story'
  | 'lesson'
  | 'game/activity'
  | 'cooking'
  | 'science/safety'
  | 'general';

export interface ActiveChildTask {
  activeTask: ActiveChildTaskName;
  continuationExpected: boolean;
  lastConcreteStep?: string;
  nextStepHint?: string;
}

export interface ActiveThreadState {
  kind: ActiveThreadKind;
  topic?: string;
  language?: ConversationResponseLanguage;
  lastStepOrScene?: string;
  continuityCue?: string;
  continuationExpected: boolean;
  safetyNotes?: string;
}

export interface ContinuationIntent {
  instruction: string;
  topic: ActiveChildTaskName | 'general';
  activeTask?: ActiveChildTaskName;
  activeThread?: ActiveThreadState;
  normalizedLatestText?: string;
}

export type LowQualityContinuationOutputReason =
  | 'empty_acknowledgement'
  | 'story_missing_continuity_cue'
  | 'roblox_missing_privacy_context'
  | 'roblox_missing_adult_help_context'
  | 'cooking_missing_safety_context'
  | 'science_unsafe_material_or_action'
  | 'science_missing_adult_supervision'
  | 'science_procedural_without_safe_observation'
  | 'science_ice_crystals_without_safe_observation'
  | 'science_missing_safe_observation';

export interface LowQualityContinuationOutputClassification {
  retryRecommended: boolean;
  reason?: LowQualityContinuationOutputReason;
}

export interface TopicResponseConstraintsRequest {
  activeThreadTopic?: string;
  safeText: string;
  responseLanguage: ConversationResponseLanguage;
}
