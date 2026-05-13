import type {
  InteractionSurface,
  OutputModality,
  VoiceInteractionSupport,
} from '@child-agent/shared';
import type { SupportedLanguage } from '../profiles';
import type { AgentContext } from '../session';
import type { SanitizedInput } from '../safety';

export interface VoiceCapturePolicy {
  pushToTalkOnly: true;
  retainRawAudioByDefault: false;
}

export interface VoiceOutputPreference {
  enabled: boolean;
  language: SupportedLanguage;
  preferredOutputModality?: Extract<OutputModality, 'audio' | 'mixed'>;
}

export interface SpeechToTextRequest {
  surface: InteractionSurface;
  language: SupportedLanguage;
  capturePolicy: VoiceCapturePolicy;
  voiceSupport: VoiceInteractionSupport;
}

export interface SpeechToTextResult {
  transcript: string;
  language: SupportedLanguage;
  confidence?: number;
}

export interface SpeechToTextProvider {
  transcribe(
    audioBuffer: ArrayBuffer,
    request: SpeechToTextRequest,
  ): Promise<SpeechToTextResult>;
}

export interface TranscriptSanitizer {
  sanitize(transcript: string, context: AgentContext): SanitizedInput;
}

export interface TextToSpeechRequest {
  surface: InteractionSurface;
  text: string;
  language: SupportedLanguage;
  preference: VoiceOutputPreference;
}

export interface TextToSpeechProvider {
  synthesize(request: TextToSpeechRequest): Promise<ArrayBuffer>;
}
