import type { RenderContractPlanner, RenderPlanningInput } from './interfaces';
import type { RenderPlans } from './types';
import { createRenderPlans } from './plans';

export function deriveRenderPlans(input: RenderPlanningInput): RenderPlans {
  return createRenderPlans(input.outputPlan);
}

export class DeterministicRenderContractPlanner
  implements RenderContractPlanner
{
  createPlans(input: RenderPlanningInput): RenderPlans {
    return deriveRenderPlans(input);
  }
}
