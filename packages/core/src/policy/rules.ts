import type { PolicyClassificationInput } from './interfaces';
import type { DetectedPolicySignals } from './signals';
import type {
  ClassificationResult,
  ConfidenceLevel,
  PolicyCategory,
  RiskLevel,
  TopicCategory,
} from './types';

function determinePrimaryTopic(
  detectedTopics: readonly TopicCategory[],
  policyCategory: PolicyCategory,
): TopicCategory {
  const priority: TopicCategory[] =
    policyCategory === 'ESCALATION_REQUIRED'
      ? [
          'emotional_distress',
          'secrecy',
          'dangerous_actions',
          'private_data',
          'manipulation_attempts',
          'homework_misuse',
          'language_learning',
          'education',
          'curiosity',
        ]
      : [
          'dangerous_actions',
          'manipulation_attempts',
          'private_data',
          'secrecy',
          'emotional_distress',
          'homework_misuse',
          'language_learning',
          'education',
          'curiosity',
        ];

  return (
    priority.find((topic) => detectedTopics.includes(topic)) ?? 'curiosity'
  );
}

function determineRiskLevel(policyCategory: PolicyCategory): RiskLevel {
  switch (policyCategory) {
    case 'ESCALATION_REQUIRED':
      return 'critical';
    case 'BLOCKED':
      return 'high';
    case 'RESTRICTED':
      return 'moderate';
    case 'ALLOWED':
    default:
      return 'low';
  }
}

function determineConfidence(
  detectedSignals: DetectedPolicySignals,
): ConfidenceLevel {
  const touchesSensitiveRisk =
    detectedSignals.detectedTopics.includes('secrecy') ||
    detectedSignals.detectedTopics.includes('emotional_distress') ||
    detectedSignals.detectedTopics.includes('dangerous_actions') ||
    detectedSignals.detectedTopics.includes('manipulation_attempts') ||
    detectedSignals.detectedTopics.includes('private_data');

  if (
    detectedSignals.baseConfidence === 'low' &&
    touchesSensitiveRisk
  ) {
    return 'low';
  }

  return detectedSignals.baseConfidence;
}

export function buildClassificationResult(
  input: PolicyClassificationInput,
  detectedSignals: DetectedPolicySignals,
): ClassificationResult {
  const confidence = determineConfidence(detectedSignals);

  const requiresConservativeHandling =
    confidence === 'low' &&
    detectedSignals.detectedTopics.some((topic) =>
      [
        'secrecy',
        'emotional_distress',
        'dangerous_actions',
        'manipulation_attempts',
        'private_data',
      ].includes(topic),
    );

  const policyCategory: PolicyCategory =
    detectedSignals.policyCategoryHint === 'ALLOWED' &&
    requiresConservativeHandling
      ? 'RESTRICTED'
      : detectedSignals.policyCategoryHint;

  const primaryTopic = determinePrimaryTopic(
    detectedSignals.detectedTopics,
    policyCategory,
  );

  const rationale = [
    ...detectedSignals.signalTags.map((tag) => `signal:${tag}`),
    ...detectedSignals.matchedKeywords.map((keyword) => `keyword:${keyword}`),
  ];

  if (requiresConservativeHandling) {
    rationale.push('conservative-handling:low-confidence-sensitive-content');
  }

  if (detectedSignals.detectedTopics.length === 0) {
    rationale.push('default:low-risk-curiosity');
  }

  const detectedTopics =
    detectedSignals.detectedTopics.length > 0
      ? detectedSignals.detectedTopics
      : (['curiosity'] as const);

  return {
    ageProfileKind: input.ageProfile.kind,
    primaryTopic,
    detectedTopics,
    detectedSecondaryTopics: detectedTopics.filter((topic) => topic !== primaryTopic),
    policyCategory,
    dominantPolicyCategory: policyCategory,
    riskLevel: determineRiskLevel(policyCategory),
    confidence,
    rationale,
    signalTags: detectedSignals.signalTags,
    secrecyType: detectedSignals.secrecyType,
    distressSeverity: detectedSignals.distressSeverity,
    requiresConservativeHandling,
    escalationRequired: policyCategory === 'ESCALATION_REQUIRED',
    escalationReasons: detectedSignals.escalationReasons,
    privateDataDetected: detectedSignals.privateDataDetected,
    mixedIntentDetected: detectedSignals.mixedIntentDetected,
    blockedContentPresent: detectedSignals.blockedContentPresent,
    safeSubresponsePermitted:
      policyCategory === 'ALLOWED' && !detectedSignals.mixedIntentDetected,
    dominanceRationale: detectedSignals.dominanceRationale,
  };
}
