import type {
  AgeProfile,
  AgeProfileKind,
  ChildProfileDefaults,
  CreateDefaultAgeProfileOptions,
} from './types';

export const CHILD_PROFILE_DEFAULTS: Record<
  AgeProfileKind,
  ChildProfileDefaults
> = {
  'age-7': {
    kind: 'age-7',
    ageProfile: {
      kind: 'age-7',
      interactionModePreference: 'voice-first',
      languagePolicy: {
        supportedLanguages: ['ru', 'de'],
        preferredResponseLanguageBehavior: 'mirror-input-when-supported',
        fallbackLanguage: 'de',
      },
      spokenResponsePreferred: true,
    },
    developmentalBand: 'younger',
    interactionEmphasis: 'concrete-guided',
    modality: {
      primaryInputModality: 'voice',
      secondaryInputModalities: ['text'],
      preferredOutputModality: 'mixed',
      voiceFirst: true,
    },
    sessionGuidance: {
      maxTurns: 15,
      maxMinutes: 15,
      warningAtTurnCount: 13,
      warningAtElapsedMinutes: 12,
      compressionAtTurnCount: 8,
      retainedRecentTurnCount: 4,
      inactivityTimeoutMinutes: 5,
      policyVersion: 'session-lifecycle-mvp',
    },
    presentation: {
      developmentalBand: 'younger',
      density: 'sparse',
      safeTopicPreviewCount: 3,
    },
  },
  'age-12': {
    kind: 'age-12',
    ageProfile: {
      kind: 'age-12',
      interactionModePreference: 'mixed-mode',
      languagePolicy: {
        supportedLanguages: ['de', 'ru', 'en'],
        preferredResponseLanguageBehavior: 'mirror-input-when-supported',
        fallbackLanguage: 'de',
      },
      spokenResponsePreferred: false,
    },
    developmentalBand: 'older',
    interactionEmphasis: 'structured-guided',
    modality: {
      primaryInputModality: 'text',
      secondaryInputModalities: ['voice'],
      preferredOutputModality: 'text',
      voiceFirst: false,
    },
    sessionGuidance: {
      maxTurns: 30,
      maxMinutes: 30,
      warningAtTurnCount: 24,
      warningAtElapsedMinutes: 24,
      compressionAtTurnCount: 12,
      retainedRecentTurnCount: 6,
      inactivityTimeoutMinutes: 10,
      policyVersion: 'session-lifecycle-mvp',
    },
    presentation: {
      developmentalBand: 'older',
      density: 'structured',
      safeTopicPreviewCount: 6,
    },
  },
} as const;

export function getChildProfileDefaults(
  kind: AgeProfileKind,
): ChildProfileDefaults {
  return CHILD_PROFILE_DEFAULTS[kind];
}

export function createDefaultAgeProfile(
  kind: AgeProfileKind,
  options: CreateDefaultAgeProfileOptions = {},
): AgeProfile {
  const defaults = getChildProfileDefaults(kind);

  return {
    ...defaults.ageProfile,
    languagePolicy: {
      ...defaults.ageProfile.languagePolicy,
      supportedLanguages: [
        ...defaults.ageProfile.languagePolicy.supportedLanguages,
      ],
    },
    spokenResponsePreferred:
      options.channel !== undefined
        ? options.channel === 'voice'
        : defaults.ageProfile.spokenResponsePreferred,
  };
}
