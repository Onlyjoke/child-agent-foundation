// ROOT_API: types, interfaces, and the deterministic planner
export * from './types';
export * from './interfaces';
export * from './planner';

// INTERNAL_ONLY: selectOutputPattern, selectStructureComplexity, selectMaximumOutputParts
// These rule helpers are used only by planner.ts and are not part of the public output contract
