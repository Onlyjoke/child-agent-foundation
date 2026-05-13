import type { OutputModality } from '@child-agent/shared';
import type { InternalAudioDraft } from '../audio-realization/types';
import type { SupportedLanguage } from '../profiles/types';
import type { InternalTextDraft } from '../text-realization/types';

export const CHILD_OUTPUT_BUNDLE_KINDS = [
  'TEXT_ONLY',
  'AUDIO_ONLY',
  'MIXED_TEXT_AUDIO',
] as const;

export type ChildOutputBundleKind =
  (typeof CHILD_OUTPUT_BUNDLE_KINDS)[number];

export const CHILD_OUTPUT_BUNDLE_FAILURE_CODES = [
  'empty-bundle-input',
  'inconsistent-bundle-input',
] as const;

export type ChildOutputBundleFailureCode =
  (typeof CHILD_OUTPUT_BUNDLE_FAILURE_CODES)[number];

export const CHILD_OUTPUT_DELIVERY_NOTES = [
  'strict-safe-fallback',
  'parent-safe-separation',
  'suppression-required',
  'pause-before-next-turn',
  'no-always-listening',
] as const;

export type ChildOutputDeliveryNote =
  (typeof CHILD_OUTPUT_DELIVERY_NOTES)[number];

export interface ChildOutputBundle {
  ok: true;
  bundleKind: ChildOutputBundleKind;
  language: SupportedLanguage;
  textDraft: InternalTextDraft | null;
  audioDraft: InternalAudioDraft | null;
  availableModalities: readonly OutputModality[];
  primaryModality: Extract<OutputModality, 'text' | 'audio'>;
  secondaryModality: Extract<OutputModality, 'text' | 'audio'> | null;
  refusalPresent: boolean;
  escalationPresent: boolean;
  suppressionPresent: boolean;
  childResponseExpected: boolean;
  pauseBeforeNextTurn: boolean;
  parentSafeSeparationRequired: boolean;
  safeDeliveryNotes: readonly ChildOutputDeliveryNote[];
}

export interface ChildOutputBundleFailure {
  ok: false;
  code: ChildOutputBundleFailureCode;
  message: string;
}

export type ChildOutputBundleResult =
  | ChildOutputBundle
  | ChildOutputBundleFailure;
