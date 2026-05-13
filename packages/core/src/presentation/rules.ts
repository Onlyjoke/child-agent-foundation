import type { InteractionSurface, OutputModality } from '@child-agent/shared';
import type { StructuredAudioMessage } from '../audio/types';
import type { SupportedLanguage } from '../profiles/types';
import type { StructuredTextMessage } from '../text/types';
import type {
  PresentationKind,
  PresentationParityMode,
} from './types';

export function selectPresentationKind(
  textMessage: StructuredTextMessage | null,
  audioMessage: StructuredAudioMessage | null,
): PresentationKind | null {
  if (textMessage && audioMessage) {
    return 'MIXED_TEXT_AUDIO';
  }

  if (textMessage) {
    return 'TEXT_ONLY';
  }

  if (audioMessage) {
    return 'AUDIO_ONLY';
  }

  return null;
}

export function resolvePresentationSurface(
  surface: InteractionSurface | undefined,
  textMessage: StructuredTextMessage | null,
  audioMessage: StructuredAudioMessage | null,
): InteractionSurface | null {
  return (
    surface ??
    textMessage?.sourcePlan.surface ??
    audioMessage?.sourcePlan.surface ??
    null
  );
}

export function resolvePresentationLanguage(
  textMessage: StructuredTextMessage | null,
  audioMessage: StructuredAudioMessage | null,
): SupportedLanguage | null {
  if (textMessage && audioMessage && textMessage.language === audioMessage.language) {
    return textMessage.language;
  }

  return textMessage?.language ?? audioMessage?.language ?? null;
}

// Reference mixed-modality ordering used when no product delivery policy overrides it.
export function selectReferencePrimaryModality(
  kind: PresentationKind,
  surface: InteractionSurface,
): OutputModality {
  if (kind === 'TEXT_ONLY') {
    return 'text';
  }

  if (kind === 'AUDIO_ONLY') {
    return 'audio';
  }

  return surface === 'mobile' ? 'audio' : 'text';
}

export function selectSecondaryModality(
  kind: PresentationKind,
  primaryModality: OutputModality,
): OutputModality | null {
  if (kind !== 'MIXED_TEXT_AUDIO') {
    return null;
  }

  return primaryModality === 'text' ? 'audio' : 'text';
}

function framingMismatch(
  textMessage: StructuredTextMessage,
  audioMessage: StructuredAudioMessage,
): boolean {
  return (
    textMessage.refusalFramingIncluded !== audioMessage.refusalFramingIncluded ||
    textMessage.escalationFramingIncluded !==
      audioMessage.escalationFramingIncluded ||
    textMessage.followUpQuestionIncluded !==
      audioMessage.followUpQuestionIncluded ||
    textMessage.stepwiseListIncluded !==
      audioMessage.stepwiseGuidanceIncluded
  );
}

export function selectPresentationParityMode(
  kind: PresentationKind,
  primaryModality: OutputModality,
  textMessage: StructuredTextMessage | null,
  audioMessage: StructuredAudioMessage | null,
): PresentationParityMode {
  if (kind !== 'MIXED_TEXT_AUDIO' || !textMessage || !audioMessage) {
    return 'single-modality';
  }

  if (
    textMessage.messageKind !== audioMessage.messageKind ||
    framingMismatch(textMessage, audioMessage)
  ) {
    return 'strict-safe-fallback';
  }

  if (textMessage.sections.length === audioMessage.utteranceSections.length) {
    return 'aligned';
  }

  return primaryModality === 'text' ? 'text-primary' : 'audio-primary';
}
