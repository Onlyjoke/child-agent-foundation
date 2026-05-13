import type { AgentContext } from '../session';
import type { MemoryWriteDecision } from '../types';

// Review-only memory contracts kept internal until the public foundation API is
// intentionally defined. This module is not exported from the package root.
export interface MemoryRecord {
  sessionId: AgentContext['sessionId'];
  summary: string;
  createdAtIso: string;
}

export interface MemoryWriteRequest {
  context: AgentContext;
  eventSummary: string;
  containsSensitiveData: boolean;
}

export interface MemoryPolicyEngine {
  decide(request: MemoryWriteRequest): MemoryWriteDecision;
}
