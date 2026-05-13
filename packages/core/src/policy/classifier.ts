import type { PolicyClassifier, PolicyClassificationInput } from './interfaces';
import { buildClassificationResult } from './rules';
import { detectPolicySignals } from './signals';
import type { ClassificationResult } from './types';

export function classifyPolicy(
  input: PolicyClassificationInput,
): ClassificationResult {
  const detectedSignals = detectPolicySignals(input);
  return buildClassificationResult(input, detectedSignals);
}

export class RuleBasedPolicyClassifier implements PolicyClassifier {
  classify(input: PolicyClassificationInput): ClassificationResult {
    return classifyPolicy(input);
  }
}
