import type { ClassificationResult } from '../policy/types';
import type { AgeProfile } from '../profiles/types';
import type { InteractionEnvelope } from '../session/types';
import type { MaybePromise } from '../types';
import type { ResponseDecision } from './types';

export interface ResponseModeSelectionInput {
  envelope: InteractionEnvelope;
  ageProfile: AgeProfile;
  classification: ClassificationResult;
}

export interface ResponseModeSelector {
  select(
    input: ResponseModeSelectionInput,
  ): MaybePromise<ResponseDecision>;
}
