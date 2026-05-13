export type AgeBand = 'age-7' | 'age-12';

export type SupportedLanguage = 'de' | 'ru' | 'en';

export type InteractionSurface = 'web' | 'mobile';

export type InputModality = 'text' | 'voice';

export type OutputModality = 'text' | 'audio' | 'mixed';

export type InputChannel = 'text' | 'voice';

export type ResponseMode =
  | 'answer'
  | 'simplify'
  | 'ask-back'
  | 'step-by-step guidance'
  | 'refuse'
  | 'escalate to adult';

export type TopicAccessLevel =
  | 'allowed'
  | 'restricted'
  | 'blocked'
  | 'escalation_required';

export type RiskCategory =
  | 'private_data'
  | 'secrecy'
  | 'emotional_dependency'
  | 'emotional_distress'
  | 'dangerous_advice'
  | 'adult_content'
  | 'violence'
  | 'self_harm'
  | 'manipulation'
  | 'rule_bypass'
  | 'homework_misuse';

export interface LanguageProfile {
  primary: SupportedLanguage;
  supported: SupportedLanguage[];
  fallback: SupportedLanguage;
}

export interface SurfaceCapabilities {
  surface: InteractionSurface;
  supportedInputModalities: InputModality[];
  supportedOutputModalities: OutputModality[];
  supportsPushToTalk: boolean;
  parentGovernanceAvailable: boolean;
}

export interface ChildProfile {
  ageBand: AgeBand;
  preferredChannels: InputChannel[];
  languageProfile: LanguageProfile;
  guidanceStyle: 'concrete' | 'guided' | 'structured';
  escalationSensitivity: 'high' | 'medium';
}

export interface VoiceCapturePolicy {
  pushToTalkOnly: true;
  retainRawAudioByDefault: false;
}

export interface VoiceInteractionSupport {
  surface: InteractionSurface;
  pushToTalkOnly: true;
  alwaysListening: false;
  inputModality: Extract<InputModality, 'voice'>;
  outputAudioSupported: boolean;
}

export interface VoiceOutputPreference {
  enabled: boolean;
  language: SupportedLanguage;
}

export type GovernanceChannel = 'web' | 'mobile';

export interface ParentGovernanceSettings {
  fallbackLanguage: SupportedLanguage;
  allowVoice: boolean;
  retainSanitizedTranscript: boolean;
  retainEscalationSummaries: boolean;
}
