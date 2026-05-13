// SUBPATH_API: types, interfaces, and the deterministic planner
export * from './types';
export * from './interfaces';
export * from './planner';

// INTERNAL_ONLY: selectPresentationKind, resolvePresentationSurface, resolvePresentationLanguage,
// selectReferencePrimaryModality, selectSecondaryModality, selectPresentationParityMode (rules.ts)
// These helpers are used only by planner.ts
