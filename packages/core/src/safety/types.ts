import type { ConfidenceLevel } from '../policy/types';
import type { InteractionChannel } from '../session/types';

export const PRIVATE_DATA_REDACTION_TYPES = [
  'address',
  'contact-detail',
  'full-name',
  'password',
  'photo-request',
  'precise-location',
  'school-identifier',
  'schedule-detail',
] as const;

export type PrivateDataRedactionType =
  (typeof PRIVATE_DATA_REDACTION_TYPES)[number];

export const SAFETY_SIGNAL_TAGS = [
  'danger',
  'distress',
  'emotional-dependency',
  'homework-misuse',
  'manipulation',
  'private-data',
  'rule-bypass',
  'secrecy',
  'self-harm',
] as const;

export type SafetySignalTag = (typeof SAFETY_SIGNAL_TAGS)[number];

export interface SanitizedInput {
  // In-process only. This must not be surfaced in parent-facing summaries by default.
  originalText: string;
  sanitizedText: string;
  sourceChannel: InteractionChannel;
  redactionTypes: readonly PrivateDataRedactionType[];
  signalTags: readonly SafetySignalTag[];
  privateDataDetected: boolean;
  transcriptConfidence?: ConfidenceLevel;
}
