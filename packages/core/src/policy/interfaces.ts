import type { AgeProfile } from '../profiles/types';
import type { InteractionEnvelope } from '../session/types';
import type { MaybePromise } from '../types';
import type { SanitizedInput } from '../safety/types';
import type { ClassificationResult } from './types';

export interface PolicyClassificationInput {
  envelope: InteractionEnvelope;
  ageProfile: AgeProfile;
  sanitizedInput: SanitizedInput;
}

export interface PolicyClassifier {
  classify(
    input: PolicyClassificationInput,
  ): MaybePromise<ClassificationResult>;
}
