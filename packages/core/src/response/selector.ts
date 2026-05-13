import type { ResponseModeSelector, ResponseModeSelectionInput } from './interfaces';
import type { ResponseDecision } from './types';
import { buildResponseConstraints } from './constraints';
import {
  allowPartialSafeResponse,
  requiresParentEvent,
  selectChildFacingTone,
  selectResponseMode,
  selectResponseShape,
} from './rules';

export function selectResponseDecision(
  input: ResponseModeSelectionInput,
): ResponseDecision {
  const selectedResponseMode = selectResponseMode(
    input.classification,
    input.ageProfile,
  );
  const responseConstraints = buildResponseConstraints(
    input.classification,
    input.ageProfile,
    selectedResponseMode,
  );
  const parentEventRequired = requiresParentEvent(input.classification);
  const partialSafeResponseAllowed = allowPartialSafeResponse(
    input.classification,
    selectedResponseMode,
  );

  const decisionNotes = [
    `policy:${input.classification.policyCategory}`,
    `mode:${selectedResponseMode}`,
    `age:${input.ageProfile.kind}`,
    input.classification.requiresConservativeHandling
      ? 'conservative-handling:true'
      : 'conservative-handling:false',
  ];

  if (input.classification.mixedIntentDetected) {
    decisionNotes.push('mixed-intent:true');
  }
  if (parentEventRequired) {
    decisionNotes.push('parent-event:true');
  }

  return {
    selectedResponseMode,
    selectedPolicyCategory: input.classification.policyCategory,
    surface: input.envelope.surface,
    ageProfileKind: input.ageProfile.kind,
    languageToUse:
      input.envelope.inputLanguage ?? input.ageProfile.languagePolicy.fallbackLanguage,
    outputModality: input.ageProfile.spokenResponsePreferred ? 'mixed' : 'text',
    responseShape: selectResponseShape(selectedResponseMode),
    responseConstraints,
    partialSafeResponseAllowed,
    parentEventRequired,
    childFacingTone: selectChildFacingTone(
      input.classification,
      selectedResponseMode,
    ),
    decisionNotes,
    blockedContentPresent: input.classification.blockedContentPresent,
    escalationRequired:
      input.classification.escalationRequired ||
      selectedResponseMode === 'ESCALATE_TO_ADULT',
  };
}

export class DeterministicResponseModeSelector implements ResponseModeSelector {
  select(input: ResponseModeSelectionInput): ResponseDecision {
    return selectResponseDecision(input);
  }
}
