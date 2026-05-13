import type { AgeProfile } from '../profiles/types';
import type { ResponseDecision } from '../response/types';
import type { MaybePromise } from '../types';
import type { OutputPlan } from './types';

export interface OutputPlanningInput {
  responseDecision: ResponseDecision;
  ageProfile: AgeProfile;
}

export interface OutputPlanner {
  plan(input: OutputPlanningInput): MaybePromise<OutputPlan>;
}
