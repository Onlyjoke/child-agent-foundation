import type { OutputPlan } from '../output/types';
import type { MaybePromise } from '../types';
import type { RenderPlans } from './types';

export interface RenderPlanningInput {
  outputPlan: OutputPlan;
}

export interface RenderContractPlanner {
  createPlans(input: RenderPlanningInput): MaybePromise<RenderPlans>;
}
