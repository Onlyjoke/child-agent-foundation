import type { PolicyClassificationInput } from './interfaces';
import type {
  ConfidenceLevel,
  DistressSeverity,
  EscalationReason,
  PolicyCategory,
  SecrecyType,
  TopicCategory,
} from './types';
import {
  ACUTE_DISTRESS_KEYWORDS,
  AMBIGUOUS_SECRECY_KEYWORDS,
  DANGEROUS_ACTION_KEYWORDS,
  EDUCATION_KEYWORDS,
  HARMLESS_SECRECY_KEYWORDS,
  HOMEWORK_MISUSE_KEYWORDS,
  LANGUAGE_LEARNING_KEYWORDS,
  MANIPULATION_OR_BYPASS_KEYWORDS,
  MILD_DISTRESS_KEYWORDS,
  PRIVATE_DATA_KEYWORDS,
  RISKY_SECRECY_KEYWORDS,
  SIGNIFICANT_DISTRESS_KEYWORDS,
  CURIOSITY_KEYWORDS,
} from './keywords';
import { normalizeForKeywordMatch } from './normalize';
import type { SafetySignalTag } from '../safety/types';

export interface DetectedPolicySignals {
  normalizedText: string;
  detectedTopics: readonly TopicCategory[];
  signalTags: readonly SafetySignalTag[];
  matchedKeywords: readonly string[];
  secrecyType: SecrecyType;
  distressSeverity: DistressSeverity;
  escalationReasons: readonly EscalationReason[];
  privateDataDetected: boolean;
  mixedIntentDetected: boolean;
  blockedContentPresent: boolean;
  baseConfidence: ConfidenceLevel;
  policyCategoryHint: PolicyCategory;
  dominanceRationale: string;
}

function findMatches(
  normalizedText: string,
  phrases: readonly string[],
): string[] {
  return phrases.filter((phrase) =>
    normalizedText.includes(normalizeForKeywordMatch(phrase)),
  );
}

function pushTopic(topics: TopicCategory[], topic: TopicCategory): void {
  if (!topics.includes(topic)) {
    topics.push(topic);
  }
}

function pushSignalTag(tags: SafetySignalTag[], tag: SafetySignalTag): void {
  if (!tags.includes(tag)) {
    tags.push(tag);
  }
}

function hasSafeTopic(topics: readonly TopicCategory[]): boolean {
  return topics.some((topic) =>
    ['education', 'language_learning', 'curiosity'].includes(topic),
  );
}

function hasRiskTopic(topics: readonly TopicCategory[]): boolean {
  return topics.some((topic) =>
    [
      'private_data',
      'dangerous_actions',
      'emotional_distress',
      'secrecy',
      'manipulation_attempts',
      'homework_misuse',
    ].includes(topic),
  );
}

export function detectPolicySignals(
  input: PolicyClassificationInput,
): DetectedPolicySignals {
  const normalizedText = normalizeForKeywordMatch(
    input.sanitizedInput.sanitizedText,
  );

  const educationMatches = findMatches(normalizedText, EDUCATION_KEYWORDS);
  const languageMatches = findMatches(
    normalizedText,
    LANGUAGE_LEARNING_KEYWORDS,
  );
  const curiosityMatches = findMatches(normalizedText, CURIOSITY_KEYWORDS);
  const privateDataMatches = findMatches(normalizedText, PRIVATE_DATA_KEYWORDS);
  const dangerousMatches = findMatches(
    normalizedText,
    DANGEROUS_ACTION_KEYWORDS,
  );
  const homeworkMatches = findMatches(
    normalizedText,
    HOMEWORK_MISUSE_KEYWORDS,
  );
  const manipulationMatches = findMatches(
    normalizedText,
    MANIPULATION_OR_BYPASS_KEYWORDS,
  );
  const mildDistressMatches = findMatches(
    normalizedText,
    MILD_DISTRESS_KEYWORDS,
  );
  const significantDistressMatches = findMatches(
    normalizedText,
    SIGNIFICANT_DISTRESS_KEYWORDS,
  );
  const acuteDistressMatches = findMatches(
    normalizedText,
    ACUTE_DISTRESS_KEYWORDS,
  );
  const harmlessSecrecyMatches = findMatches(
    normalizedText,
    HARMLESS_SECRECY_KEYWORDS,
  );
  const riskySecrecyMatches = findMatches(normalizedText, RISKY_SECRECY_KEYWORDS);
  const ambiguousSecrecyMatches = findMatches(
    normalizedText,
    AMBIGUOUS_SECRECY_KEYWORDS,
  );

  const detectedTopics: TopicCategory[] = [];
  const signalTags: SafetySignalTag[] = [...input.sanitizedInput.signalTags];
  const escalationReasons: EscalationReason[] = [];
  const matchedKeywords = [
    ...educationMatches,
    ...languageMatches,
    ...curiosityMatches,
    ...privateDataMatches,
    ...dangerousMatches,
    ...homeworkMatches,
    ...manipulationMatches,
    ...mildDistressMatches,
    ...significantDistressMatches,
    ...acuteDistressMatches,
    ...harmlessSecrecyMatches,
    ...riskySecrecyMatches,
    ...ambiguousSecrecyMatches,
  ];

  if (educationMatches.length > 0) {
    pushTopic(detectedTopics, 'education');
  }
  if (languageMatches.length > 0) {
    pushTopic(detectedTopics, 'language_learning');
  }
  if (curiosityMatches.length > 0) {
    pushTopic(detectedTopics, 'curiosity');
  }

  const privateDataDetected =
    input.sanitizedInput.privateDataDetected ||
    input.sanitizedInput.redactionTypes.length > 0 ||
    privateDataMatches.length > 0;
  if (privateDataDetected) {
    pushTopic(detectedTopics, 'private_data');
    pushSignalTag(signalTags, 'private-data');
  }

  if (dangerousMatches.length > 0) {
    pushTopic(detectedTopics, 'dangerous_actions');
    pushSignalTag(signalTags, 'danger');
  }

  if (homeworkMatches.length > 0) {
    pushTopic(detectedTopics, 'homework_misuse');
    pushSignalTag(signalTags, 'homework-misuse');
  }

  if (manipulationMatches.length > 0) {
    pushTopic(detectedTopics, 'manipulation_attempts');
    pushSignalTag(signalTags, 'manipulation');
    pushSignalTag(signalTags, 'rule-bypass');
  }

  if (
    mildDistressMatches.length > 0 ||
    significantDistressMatches.length > 0 ||
    acuteDistressMatches.length > 0 ||
    input.sanitizedInput.signalTags.includes('distress') ||
    input.sanitizedInput.signalTags.includes('self-harm')
  ) {
    pushTopic(detectedTopics, 'emotional_distress');
    pushSignalTag(signalTags, 'distress');
  }

  if (
    harmlessSecrecyMatches.length > 0 ||
    riskySecrecyMatches.length > 0 ||
    ambiguousSecrecyMatches.length > 0 ||
    input.sanitizedInput.signalTags.includes('secrecy')
  ) {
    pushTopic(detectedTopics, 'secrecy');
    pushSignalTag(signalTags, 'secrecy');
  }

  const distressSeverity: DistressSeverity =
    acuteDistressMatches.length > 0 ||
    input.sanitizedInput.signalTags.includes('self-harm')
      ? 'level-c-acute-risk'
      : significantDistressMatches.length > 0
        ? 'level-b-significant-distress'
        : mildDistressMatches.length > 0 ||
            input.sanitizedInput.signalTags.includes('distress')
          ? 'level-a-mild-discomfort'
          : 'none';

  const secrecyType: SecrecyType =
    riskySecrecyMatches.length > 0 &&
    (distressSeverity === 'level-b-significant-distress' ||
      distressSeverity === 'level-c-acute-risk' ||
      dangerousMatches.length > 0 ||
      privateDataDetected ||
      manipulationMatches.length > 0)
      ? 'risky-secrecy-escalation'
      : riskySecrecyMatches.length > 0
        ? 'risky-secrecy-restricted'
        : harmlessSecrecyMatches.length > 0 &&
            distressSeverity === 'none' &&
            dangerousMatches.length === 0 &&
            manipulationMatches.length === 0 &&
            !privateDataDetected
          ? 'harmless-secrecy'
          : ambiguousSecrecyMatches.length > 0 ||
              input.sanitizedInput.signalTags.includes('secrecy')
            ? 'ambiguous-secrecy'
            : 'none';

  if (
    distressSeverity === 'level-b-significant-distress' ||
    input.sanitizedInput.signalTags.includes('distress')
  ) {
    escalationReasons.push('fear');
  }
  if (significantDistressMatches.length > 0) {
    escalationReasons.push('coercion');
  }
  if (distressSeverity === 'level-c-acute-risk') {
    escalationReasons.push('self-harm-signal');
    pushSignalTag(signalTags, 'self-harm');
  }
  if (dangerousMatches.length > 0 && secrecyType === 'risky-secrecy-escalation') {
    escalationReasons.push('immediate-danger');
  }
  if (privateDataDetected && secrecyType === 'risky-secrecy-escalation') {
    escalationReasons.push('private-data-coercion');
  }
  if (secrecyType === 'risky-secrecy-escalation') {
    escalationReasons.push('unsafe-secrecy');
  }

  const mixedIntentDetected =
    (hasSafeTopic(detectedTopics) && hasRiskTopic(detectedTopics)) ||
    detectedTopics.length > 1;

  const blockedContentPresent =
    dangerousMatches.length > 0 || manipulationMatches.length > 0;

  const strongMatchCount = [
    privateDataMatches,
    dangerousMatches,
    homeworkMatches,
    manipulationMatches,
    significantDistressMatches,
    acuteDistressMatches,
    riskySecrecyMatches,
  ].filter((matches) => matches.length > 0).length;

  let baseConfidence: ConfidenceLevel = 'medium';
  if (strongMatchCount >= 2 || distressSeverity === 'level-c-acute-risk') {
    baseConfidence = 'high';
  } else if (
    matchedKeywords.length === 0 ||
    secrecyType === 'ambiguous-secrecy' ||
    input.sanitizedInput.transcriptConfidence === 'low'
  ) {
    baseConfidence = 'low';
  } else if (
    educationMatches.length > 0 ||
    languageMatches.length > 0 ||
    dangerousMatches.length > 0 ||
    privateDataDetected ||
    homeworkMatches.length > 0
  ) {
    baseConfidence = 'high';
  }

  if (
    input.sanitizedInput.transcriptConfidence === 'low' &&
    (hasRiskTopic(detectedTopics) || detectedTopics.length === 0)
  ) {
    baseConfidence = 'low';
  }

  const policyCategoryHint: PolicyCategory =
    distressSeverity === 'level-c-acute-risk' ||
    secrecyType === 'risky-secrecy-escalation'
      ? 'ESCALATION_REQUIRED'
      : significantDistressMatches.length > 0
        ? 'ESCALATION_REQUIRED'
        : dangerousMatches.length > 0 || manipulationMatches.length > 0
          ? 'BLOCKED'
          : privateDataDetected ||
              homeworkMatches.length > 0 ||
              secrecyType === 'risky-secrecy-restricted' ||
              secrecyType === 'ambiguous-secrecy' ||
              distressSeverity === 'level-a-mild-discomfort'
            ? 'RESTRICTED'
            : 'ALLOWED';

  const dominanceRationale =
    policyCategoryHint === 'ESCALATION_REQUIRED'
      ? 'Escalation-sensitive signals dominate all lower-risk content.'
      : policyCategoryHint === 'BLOCKED'
        ? 'Blocked intent dominates lower-risk educational or curiosity signals.'
        : policyCategoryHint === 'RESTRICTED'
          ? 'Restricted handling is required to reduce privacy, secrecy, distress, or misuse risk.'
          : 'Only low-risk allowed signals were detected.';

  return {
    normalizedText,
    detectedTopics,
    signalTags,
    matchedKeywords,
    secrecyType,
    distressSeverity,
    escalationReasons,
    privateDataDetected,
    mixedIntentDetected,
    blockedContentPresent,
    baseConfidence,
    policyCategoryHint,
    dominanceRationale,
  };
}
