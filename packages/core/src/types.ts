export type Brand<TValue, TName extends string> = TValue & {
  readonly __brand: TName;
};

export type MaybePromise<TValue> = TValue | Promise<TValue>;

export type MemoryRetentionReason =
  | 'none'
  | 'session-continuity'
  | 'adult-review';

export interface MemoryWriteDecision {
  allowed: boolean;
  retentionReason: MemoryRetentionReason;
  summary?: string;
}
