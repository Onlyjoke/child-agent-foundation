// ROOT_API — neutral shared vocabulary and runtime constants
export type {
  AgeBand,
  SupportedLanguage,
  InteractionSurface,
  InputModality,
  OutputModality,
  InputChannel,
  ResponseMode,
  TopicAccessLevel,
  RiskCategory,
  LanguageProfile,
  SurfaceCapabilities,
  VoiceCapturePolicy,
  VoiceInteractionSupport,
  VoiceOutputPreference,
} from './types';
export {
  DEFAULT_RESPONSE_MODES,
  RISK_CATEGORIES,
  DEFAULT_VOICE_CAPTURE_POLICY,
  INTERACTION_SURFACES,
} from './constants';

// INTERNAL_ONLY — not exported from the root barrel:
//   ChildProfile, ParentGovernanceSettings (too close to reference-config concerns; pending placement decision)
//   GovernanceChannel, GOVERNANCE_CHANNELS (pending decision on root inclusion)
//   REFERENCE_SURFACE_CAPABILITIES, REFERENCE_VOICE_INTERACTION_SUPPORT, REFERENCE_CHILD_PROFILES
//     (reference defaults for local development and audits only; classified INTERNAL_ONLY)
