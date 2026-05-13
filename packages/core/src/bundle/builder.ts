import type { InternalAudioDraft } from '../audio-realization/types';
import type { InternalTextDraft } from '../text-realization/types';
import type { ChildOutputBundleInput, ChildOutputBundler } from './interfaces';
import type {
  ChildOutputBundle,
  ChildOutputBundleFailure,
  ChildOutputBundleFailureCode,
  ChildOutputBundleKind,
  ChildOutputBundleResult,
  ChildOutputDeliveryNote,
} from './types';

function createFailure(
  code: ChildOutputBundleFailureCode,
  message: string,
): ChildOutputBundleFailure {
  return {
    ok: false,
    code,
    message,
  };
}

function resolveBundleKind(
  textDraft: InternalTextDraft | null,
  audioDraft: InternalAudioDraft | null,
): ChildOutputBundleKind {
  if (textDraft && audioDraft) {
    return 'MIXED_TEXT_AUDIO';
  }

  return textDraft ? 'TEXT_ONLY' : 'AUDIO_ONLY';
}

function resolvePrimaryModality(args: {
  textDraft: InternalTextDraft | null;
  audioDraft: InternalAudioDraft | null;
}): 'text' | 'audio' {
  if (args.audioDraft && !args.textDraft) {
    return 'audio';
  }

  if (args.textDraft && !args.audioDraft) {
    return 'text';
  }

  return args.textDraft?.ageProfileKind === 'age-7' ? 'audio' : 'text';
}

function hasAudioPauseRequirement(audioDraft: InternalAudioDraft | null): boolean {
  if (!audioDraft) {
    return false;
  }

  return (
    audioDraft.chunkingPlan.pauseBetweenChunks ||
    audioDraft.sections.some(
      (section) => section.turnTaking.requiresPauseAfterSection,
    )
  );
}

function collectSafeDeliveryNotes(args: {
  textDraft: InternalTextDraft | null;
  audioDraft: InternalAudioDraft | null;
  suppressionPresent: boolean;
  pauseBeforeNextTurn: boolean;
  parentSafeSeparationRequired: boolean;
}): readonly ChildOutputDeliveryNote[] {
  const notes = new Set<ChildOutputDeliveryNote>();

  if (args.parentSafeSeparationRequired) {
    notes.add('parent-safe-separation');
  }

  if (args.suppressionPresent) {
    notes.add('suppression-required');
  }

  if (args.pauseBeforeNextTurn) {
    notes.add('pause-before-next-turn');
  }

  if (args.audioDraft?.noAlwaysListeningAssumptions) {
    notes.add('no-always-listening');
  }

  if (
    args.textDraft &&
    args.audioDraft &&
    (
      args.textDraft.refusalDominant !== args.audioDraft.refusalDominant ||
      args.textDraft.escalationDominant !== args.audioDraft.escalationDominant ||
      args.textDraft.sensitiveContentSuppressionRequired !==
        args.audioDraft.sensitiveContentSuppressionRequired ||
      args.textDraft.parentSafeSeparationRequired !==
        args.audioDraft.parentSafeSeparationRequired
    )
  ) {
    notes.add('strict-safe-fallback');
  }

  return Array.from(notes);
}

export function buildChildOutputBundle(
  input: ChildOutputBundleInput,
): ChildOutputBundleResult {
  if (!input.textDraft && !input.audioDraft) {
    return createFailure(
      'empty-bundle-input',
      'Child output bundle requires at least one realized modality.',
    );
  }

  if (
    input.textDraft &&
    input.audioDraft &&
    (
      input.textDraft.language !== input.audioDraft.language ||
      input.textDraft.ageProfileKind !== input.audioDraft.ageProfileKind ||
      input.textDraft.messageKind !== input.audioDraft.messageKind
    )
  ) {
    return createFailure(
      'inconsistent-bundle-input',
      'Text and audio drafts must align on language, age profile, and message kind.',
    );
  }

  const bundleKind = resolveBundleKind(input.textDraft, input.audioDraft);
  const primaryModality = resolvePrimaryModality(input);
  const secondaryModality =
    bundleKind === 'MIXED_TEXT_AUDIO'
      ? primaryModality === 'text'
        ? 'audio'
        : 'text'
      : null;
  const availableModalities =
    bundleKind === 'MIXED_TEXT_AUDIO'
      ? (['text', 'audio'] as const)
      : bundleKind === 'TEXT_ONLY'
        ? (['text'] as const)
        : (['audio'] as const);
  const refusalPresent =
    input.textDraft?.refusalDominant === true ||
    input.audioDraft?.refusalDominant === true;
  const escalationPresent =
    input.textDraft?.escalationDominant === true ||
    input.audioDraft?.escalationDominant === true;
  const suppressionPresent =
    input.textDraft?.sensitiveContentSuppressionRequired === true ||
    input.audioDraft?.sensitiveContentSuppressionRequired === true;
  const childResponseExpected =
    input.textDraft?.followUpQuestionIncluded === true ||
    input.audioDraft?.followUpQuestionIncluded === true ||
    input.audioDraft?.sections.some(
      (section) => section.turnTaking.waitForChildResponse,
    ) === true;
  const pauseBeforeNextTurn = hasAudioPauseRequirement(input.audioDraft);
  const parentSafeSeparationRequired =
    input.textDraft?.parentSafeSeparationRequired === true ||
    input.audioDraft?.parentSafeSeparationRequired === true;

  const bundle: ChildOutputBundle = {
    ok: true,
    bundleKind,
    language: input.textDraft?.language ?? input.audioDraft!.language,
    textDraft: input.textDraft,
    audioDraft: input.audioDraft,
    availableModalities,
    primaryModality,
    secondaryModality,
    refusalPresent,
    escalationPresent,
    suppressionPresent,
    childResponseExpected,
    pauseBeforeNextTurn,
    parentSafeSeparationRequired,
    safeDeliveryNotes: collectSafeDeliveryNotes({
      textDraft: input.textDraft,
      audioDraft: input.audioDraft,
      suppressionPresent,
      pauseBeforeNextTurn,
      parentSafeSeparationRequired,
    }),
  };

  return bundle;
}

export class DeterministicChildOutputBundler implements ChildOutputBundler {
  build(input: ChildOutputBundleInput): ChildOutputBundleResult {
    return buildChildOutputBundle(input);
  }
}
