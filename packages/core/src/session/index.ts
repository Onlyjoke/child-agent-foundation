import type { MaybePromise } from '../types';
import type {
  SessionId,
  SessionRecord,
  ISO8601Timestamp,
  InteractionEnvelope,
} from './types';

export * from './types';

export interface SessionStartInput {
  record: SessionRecord;
}

export interface SessionStore {
  create(input: SessionStartInput): MaybePromise<SessionRecord>;
  get(sessionId: SessionId): MaybePromise<SessionRecord | undefined>;
}

export interface SessionEvent {
  sessionId: SessionId;
  name: 'input-received' | 'policy-classified' | 'response-selected' | 'escalated';
  timestamp: ISO8601Timestamp;
  summary: string;
  interactionId?: InteractionEnvelope['interactionId'];
}
