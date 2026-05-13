export const AGE_PROFILE_KINDS = ['age-7', 'age-12'] as const;

export type AgeProfileKind = (typeof AGE_PROFILE_KINDS)[number];

export const SUPPORTED_LANGUAGES = ['de', 'ru', 'en', 'uk'] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const INTERACTION_MODE_PREFERENCES = [
  'voice-first',
  'mixed-mode',
] as const;

export type InteractionModePreference =
  (typeof INTERACTION_MODE_PREFERENCES)[number];

export const PREFERRED_RESPONSE_LANGUAGE_BEHAVIORS = [
  'mirror-input-when-supported',
  'use-parent-fallback-when-unclear',
  'ask-clarifying-question-when-unclear',
] as const;

export type PreferredResponseLanguageBehavior =
  (typeof PREFERRED_RESPONSE_LANGUAGE_BEHAVIORS)[number];

export interface LanguagePolicy {
  supportedLanguages: readonly SupportedLanguage[];
  preferredResponseLanguageBehavior: PreferredResponseLanguageBehavior;
  fallbackLanguage: SupportedLanguage;
}

export interface AgeProfile {
  kind: AgeProfileKind;
  interactionModePreference: InteractionModePreference;
  languagePolicy: LanguagePolicy;
  spokenResponsePreferred: boolean;
}

export const PROFILE_DEVELOPMENTAL_BANDS = ['younger', 'older'] as const;

export type ProfileDevelopmentalBand =
  (typeof PROFILE_DEVELOPMENTAL_BANDS)[number];

export const PROFILE_INTERACTION_EMPHASES = [
  'concrete-guided',
  'structured-guided',
] as const;

export type ProfileInteractionEmphasis =
  (typeof PROFILE_INTERACTION_EMPHASES)[number];

export interface ProfileModalityDefaults {
  primaryInputModality: 'voice' | 'text';
  secondaryInputModalities: readonly ('voice' | 'text')[];
  preferredOutputModality: 'audio' | 'text' | 'mixed';
  voiceFirst: boolean;
}

export interface ProfileSessionGuidanceDefaults {
  maxTurns: number;
  maxMinutes: number;
  warningAtTurnCount: number;
  warningAtElapsedMinutes: number;
  compressionAtTurnCount: number;
  retainedRecentTurnCount: number;
  inactivityTimeoutMinutes: number;
  policyVersion: string;
}

export interface ProfilePresentationDefaults {
  developmentalBand: ProfileDevelopmentalBand;
  density: 'sparse' | 'structured';
  safeTopicPreviewCount: number;
}

export interface ChildProfileDefaults {
  kind: AgeProfileKind;
  ageProfile: AgeProfile;
  developmentalBand: ProfileDevelopmentalBand;
  interactionEmphasis: ProfileInteractionEmphasis;
  modality: ProfileModalityDefaults;
  sessionGuidance: ProfileSessionGuidanceDefaults;
  presentation: ProfilePresentationDefaults;
}

export interface CreateDefaultAgeProfileOptions {
  channel?: 'voice' | 'text';
}
