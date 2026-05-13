import type { InteractionSurface, OutputModality } from '@child-agent/shared';
import type { SupportedLanguage } from '../profiles/types';
import type { StructuredAudioMessage } from '../audio/types';
import type { StructuredTextMessage } from '../text/types';

export const PRESENTATION_KINDS = [
  'TEXT_ONLY',
  'AUDIO_ONLY',
  'MIXED_TEXT_AUDIO',
] as const;

export type PresentationKind = (typeof PRESENTATION_KINDS)[number];

export const PRESENTATION_PARITY_MODES = [
  'single-modality',
  'aligned',
  'text-primary',
  'audio-primary',
  'strict-safe-fallback',
] as const;

export type PresentationParityMode =
  (typeof PRESENTATION_PARITY_MODES)[number];

export const PRESENTATION_FAILURE_CODES = [
  'no-presentable-output',
  'inconsistent-presentation-input',
] as const;

export type PresentationFailureCode =
  (typeof PRESENTATION_FAILURE_CODES)[number];

export interface PresentationAlignment {
  sectionParityMode: PresentationParityMode;
  synchronizedStructureAllowed: boolean;
  textSectionCount: number;
  audioSectionCount: number;
}

export interface PresentationDeliveryConstraints {
  showText: boolean;
  playAudio: boolean;
  childResponseExpected: boolean;
  pauseBeforeNextTurn: boolean;
  refusalFramingPresent: boolean;
  escalationFramingPresent: boolean;
  boundedSupportPresent: boolean;
  sensitiveContentSuppressionRequired: boolean;
  parentSafeSeparationRequired: boolean;
  noAlwaysListeningAssumptions: boolean;
}

export interface PresentationPlan {
  ok: true;
  presentationKind: PresentationKind;
  selectedModalities: readonly OutputModality[];
  surface: InteractionSurface;
  language: SupportedLanguage;
  primaryModality: OutputModality;
  secondaryModality: OutputModality | null;
  textMessage: StructuredTextMessage | null;
  audioMessage: StructuredAudioMessage | null;
  alignment: PresentationAlignment;
  constraints: PresentationDeliveryConstraints;
}

export interface PresentationFailure {
  ok: false;
  code: PresentationFailureCode;
  message: string;
}

export type PresentationPlanningResult = PresentationPlan | PresentationFailure;
