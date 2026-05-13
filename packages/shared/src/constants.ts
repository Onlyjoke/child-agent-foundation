import type {
  ChildProfile,
  InteractionSurface,
  GovernanceChannel,
  ResponseMode,
  RiskCategory,
  SurfaceCapabilities,
  VoiceInteractionSupport,
  VoiceCapturePolicy,
} from './types';

export const DEFAULT_RESPONSE_MODES: ResponseMode[] = [
  'answer',
  'simplify',
  'ask-back',
  'step-by-step guidance',
  'refuse',
  'escalate to adult',
];

export const RISK_CATEGORIES: RiskCategory[] = [
  'private_data',
  'secrecy',
  'emotional_dependency',
  'emotional_distress',
  'dangerous_advice',
  'adult_content',
  'violence',
  'self_harm',
  'manipulation',
  'rule_bypass',
  'homework_misuse',
];

export const DEFAULT_VOICE_CAPTURE_POLICY: VoiceCapturePolicy = {
  pushToTalkOnly: true,
  retainRawAudioByDefault: false,
};

export const INTERACTION_SURFACES: InteractionSurface[] = ['web', 'mobile'];

// INTERNAL_ONLY — reference defaults for local development and audits.
// Not exported from the package root. Do not import from outside packages/shared.
export const REFERENCE_SURFACE_CAPABILITIES: Record<
  InteractionSurface,
  SurfaceCapabilities
> = {
  web: {
    surface: 'web',
    supportedInputModalities: ['text', 'voice'],
    supportedOutputModalities: ['text', 'audio', 'mixed'],
    supportsPushToTalk: true,
    parentGovernanceAvailable: true,
  },
  mobile: {
    surface: 'mobile',
    supportedInputModalities: ['text', 'voice'],
    supportedOutputModalities: ['text', 'audio', 'mixed'],
    supportsPushToTalk: true,
    parentGovernanceAvailable: true,
  },
};

// INTERNAL_ONLY — reference defaults for local development and audits.
// Not exported from the package root. Do not import from outside packages/shared.
export const REFERENCE_VOICE_INTERACTION_SUPPORT: Record<
  InteractionSurface,
  VoiceInteractionSupport
> = {
  web: {
    surface: 'web',
    pushToTalkOnly: true,
    alwaysListening: false,
    inputModality: 'voice',
    outputAudioSupported: true,
  },
  mobile: {
    surface: 'mobile',
    pushToTalkOnly: true,
    alwaysListening: false,
    inputModality: 'voice',
    outputAudioSupported: true,
  },
};

// INTERNAL_ONLY — pending decision on root inclusion. Do not import from outside packages/shared.
export const GOVERNANCE_CHANNELS: GovernanceChannel[] = ['web', 'mobile'];

// INTERNAL_ONLY — reference defaults for local development and audits.
// Not exported from the package root. Do not import from outside packages/shared.
export const REFERENCE_CHILD_PROFILES: Record<
  ChildProfile['ageBand'],
  ChildProfile
> = {
  'age-7': {
    ageBand: 'age-7',
    preferredChannels: ['voice'],
    languageProfile: {
      primary: 'ru',
      supported: ['ru', 'de'],
      fallback: 'de',
    },
    guidanceStyle: 'concrete',
    escalationSensitivity: 'high',
  },
  'age-12': {
    ageBand: 'age-12',
    preferredChannels: ['text', 'voice'],
    languageProfile: {
      primary: 'de',
      supported: ['de', 'ru', 'en'],
      fallback: 'de',
    },
    guidanceStyle: 'structured',
    escalationSensitivity: 'medium',
  },
};
