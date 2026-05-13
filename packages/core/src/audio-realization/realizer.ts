import type { AudioTemplateReference } from '../catalog/types';
import type { StructuredAudioMessage } from '../audio/types';
import type {
  AudioRealizationInput,
  ChildFacingAudioRealizer,
} from './interfaces';
import type {
  AudioRealizationErrorCode,
  AudioRealizationFailure,
  AudioRealizationResult,
  InternalAudioDraft,
  InternalAudioDraftSection,
} from './types';
import { resolveInternalAudioDraftFragments } from './catalog';

function createFailure(
  code: AudioRealizationErrorCode,
  message: string,
): AudioRealizationFailure {
  return {
    ok: false,
    code,
    message,
  };
}

function isFailure(
  value: InternalAudioDraft | InternalAudioDraftSection | AudioRealizationFailure,
): value is AudioRealizationFailure {
  return 'ok' in value && value.ok === false;
}

function validateReferenceAlignment(args: {
  message: StructuredAudioMessage;
  reference: AudioTemplateReference;
  sectionIndex: number;
}): AudioRealizationFailure | null {
  const section = args.message.utteranceSections[args.sectionIndex];

  if (!section) {
    return createFailure(
      'section-reference-mismatch',
      'Template reference points to a missing audio section.',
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
      'Audio template reference does not align with the structured audio section.',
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
      'Refusal audio drafts may only use refusal-safe template references.',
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
      'Escalation audio drafts may only use escalation-safe template references.',
    );
  }

  return null;
}

function buildDraftSection(args: {
  message: StructuredAudioMessage;
  reference: AudioTemplateReference;
  sectionIndex: number;
}): AudioRealizationFailure | InternalAudioDraftSection {
  const section = args.message.utteranceSections[args.sectionIndex]!;
  const fragments = resolveInternalAudioDraftFragments({
    language: args.reference.language,
    ageProfileKind: args.reference.ageProfileKind,
    templateKey: args.reference.templateKey,
  });

  if (!fragments) {
    return createFailure(
      'unknown-template-key',
      'Structured audio section could not be realized from the template key.',
    );
  }

  return {
    kind: section.kind,
    slot: section.slot,
    resolvedTemplateKey: args.reference.templateKey,
    sourceTokens: section.tokens,
    fragments,
    safetyMarker: args.reference.safetyMarker,
    turnTaking: section.turnTaking,
    refusalSection: section.kind === 'refusal_boundary',
    escalationSection: section.kind === 'escalation_direction',
    boundedSupportSection: section.kind === 'supportive_bridge',
    suppressed:
      args.reference.safetyMarker === 'suppressed' ||
      section.tokens.includes('SUPPRESS_SENSITIVE_DETAILS'),
    shortUtteranceBias:
      section.turnTaking.shortChunkRecommended ||
      section.tokens.includes('SHORT_UTTERANCE_BIAS') ||
      section.tokens.includes('SHORT_AUDIO_FORM'),
  };
}

function buildDraft(
  input: AudioRealizationInput,
): AudioRealizationFailure | InternalAudioDraft {
  if (input.message.language !== 'ru' && input.message.language !== 'de') {
    return createFailure(
      'unsupported-language',
      'Audio realization currently supports only Russian and German.',
    );
  }

  if (input.templateReferences.length !== input.message.utteranceSections.length) {
    return createFailure(
      'section-reference-count-mismatch',
      'Each structured audio section must have exactly one audio template reference.',
    );
  }

  const draftSections: InternalAudioDraftSection[] = [];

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
    chunkingPlan: input.message.chunkingPlan,
    refusalDominant: input.message.refusalFramingIncluded,
    escalationDominant: input.message.escalationFramingIncluded,
    boundedSupportIncluded: input.message.boundedSupportIncluded,
    followUpQuestionIncluded: input.message.followUpQuestionIncluded,
    stepwiseGuidanceIncluded: input.message.stepwiseGuidanceIncluded,
    sensitiveContentSuppressionRequired:
      input.message.sensitiveContentSuppressionRequired,
    parentSafeSeparationRequired:
      input.message.parentSafeSeparationRequired,
    noAlwaysListeningAssumptions:
      input.message.noAlwaysListeningAssumptions,
  };
}

export function realizeStructuredAudioDraft(
  input: AudioRealizationInput,
): AudioRealizationResult {
  const draft = buildDraft(input);

  if (isFailure(draft)) {
    return draft;
  }

  return {
    ok: true,
    draft,
  };
}

export class DeterministicChildFacingAudioRealizer
  implements ChildFacingAudioRealizer
{
  realize(input: AudioRealizationInput): AudioRealizationResult {
    return realizeStructuredAudioDraft(input);
  }
}
