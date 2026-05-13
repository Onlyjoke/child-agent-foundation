import type { MaybePromise } from '../types';
import type { AgeProfile, AgeProfileKind } from './types';

export * from './types';
export * from './defaults';

export interface AgeProfileResolver {
  resolve(kind: AgeProfileKind): MaybePromise<AgeProfile>;
}
