import type { TextTemplateReference } from '../catalog/types';
import type { StructuredTextMessage } from '../text/types';
import type {
  ChildFacingTextRealizer,
  TextRealizationInput,
} from './interfaces';
import type {
  InternalTextDraft,
  InternalTextDraftSection,
  TextRealizationErrorCode,
  TextRealizationFailure,
  TextRealizationResult,
} from './types';
import { resolveInternalTextDraftFragments } from './catalog';

function createFailure(
  code: TextRealizationErrorCode,
  message: string,
): TextRealizationFailure {
  return {
    ok: false,
    code,
    message,
  };
}

function isFailure(
  value: InternalTextDraft | InternalTextDraftSection | TextRealizationFailure,
): value is TextRealizationFailure {
  return 'ok' in value && value.ok === false;
}

function validateReferenceAlignment(args: {
  message: StructuredTextMessage;
  reference: TextTemplateReference;
  sectionIndex: number;
}): TextRealizationFailure | null {
  const section = args.message.sections[args.sectionIndex];

  if (!section) {
    return createFailure(
      'section-reference-mismatch',
      'Template reference points to a missing text section.',
    );
  }

  if (
    args.reference.slot !== section.slot ||
    args.reference.language !== args.message.language ||
    args.reference.ageProfileKind !== args.message.ageProfileKind ||
    args.reference.outputPattern !== args.message.messageKind
  ) {
    return createFailure(
      'section-reference-mismatch',
      'Text template reference does not align with the structured text section.',
    );
  }

  if (
    args.message.messageKind === 'REFUSAL_MESSAGE' &&
    args.reference.safetyMarker !== 'refusal' &&
    args.reference.safetyMarker !== 'bounded-support' &&
    section.kind !== 'opening' &&
    section.kind !== 'closing'
  ) {
    return createFailure(
      'section-reference-mismatch',
      'Refusal drafts may only use refusal-safe text template references.',
    );
  }

  if (
    args.message.messageKind === 'ESCALATION_MESSAGE' &&
    args.reference.safetyMarker !== 'escalation' &&
    args.reference.safetyMarker !== 'bounded-support' &&
    section.kind !== 'opening' &&
    section.kind !== 'closing'
  ) {
    return createFailure(
      'section-reference-mismatch',
      'Escalation drafts may only use escalation-safe text template references.',
    );
  }

  return null;
}

function buildDraftSection(args: {
  message: StructuredTextMessage;
  reference: TextTemplateReference;
  sectionIndex: number;
}): TextRealizationFailure | InternalTextDraftSection {
  const section = args.message.sections[args.sectionIndex]!;
  const fragments = resolveInternalTextDraftFragments({
    language: args.reference.language,
    ageProfileKind: args.reference.ageProfileKind,
    templateKey: args.reference.templateKey,
  });

  if (!fragments) {
    return createFailure(
      'unknown-template-key',
      'Structured text section could not be realized from the template key.',
    );
  }

  return {
    kind: section.kind,
    slot: section.slot,
    resolvedTemplateKey: args.reference.templateKey,
    sourceTokens: section.tokens,
    fragments,
    safetyMarker: args.reference.safetyMarker,
    simplificationLevel: args.message.simplificationLevel,
    refusalSection: section.kind === 'refusal_boundary',
    escalationSection: section.kind === 'escalation_direction',
    boundedSupportSection: section.kind === 'supportive_bridge',
    suppressed:
      args.reference.safetyMarker === 'suppressed' ||
      section.tokens.includes('SUPPRESS_SENSITIVE_DETAILS'),
  };
}

function buildDraft(
  input: TextRealizationInput,
): TextRealizationFailure | InternalTextDraft {
  if (input.message.language !== 'ru' && input.message.language !== 'de') {
    return createFailure(
      'unsupported-language',
      'Text realization currently supports only Russian and German.',
    );
  }

  if (input.templateReferences.length !== input.message.sections.length) {
    return createFailure(
      'section-reference-count-mismatch',
      'Each structured text section must have exactly one text template reference.',
    );
  }

  const draftSections: InternalTextDraftSection[] = [];

  for (const [index, reference] of input.templateReferences.entries()) {
    const mismatch = validateReferenceAlignment({
      message: input.message,
      reference,
      sectionIndex: index,
    });

    if (mismatch) {
      return mismatch;
    }

    const draftSection = buildDraftSection({
      message: input.message,
      reference,
      sectionIndex: index,
    });

    if (isFailure(draftSection)) {
      return draftSection;
    }

    draftSections.push(draftSection);
  }

  return {
    language: input.message.language,
    messageKind: input.message.messageKind,
    ageProfileKind: input.message.ageProfileKind,
    sections: draftSections,
    refusalDominant: input.message.refusalFramingIncluded,
    escalationDominant: input.message.escalationFramingIncluded,
    boundedSupportIncluded: draftSections.some(
      (section) => section.boundedSupportSection,
    ),
    followUpQuestionIncluded: input.message.followUpQuestionIncluded,
    stepwiseListIncluded: input.message.stepwiseListIncluded,
    sensitiveContentSuppressionRequired:
      input.message.sensitiveContentSuppressionRequired,
    parentSafeSeparationRequired:
      input.message.parentSafeSeparationRequired,
  };
}

export function realizeStructuredTextDraft(
  input: TextRealizationInput,
): TextRealizationResult {
  const draft = buildDraft(input);

  if (isFailure(draft)) {
    return draft;
  }

  return {
    ok: true,
    draft,
  };
}

export class DeterministicChildFacingTextRealizer
  implements ChildFacingTextRealizer
{
  realize(input: TextRealizationInput): TextRealizationResult {
    return realizeStructuredTextDraft(input);
  }
}
