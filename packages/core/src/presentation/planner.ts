import type { PresentationPlanner, PresentationPlanningInput } from './interfaces';
import type {
  PresentationPlan,
  PresentationPlanningResult,
} from './types';
import {
  resolvePresentationLanguage,
  resolvePresentationSurface,
  selectPresentationKind,
  selectPresentationParityMode,
  selectReferencePrimaryModality,
  selectSecondaryModality,
} from './rules';

export function createPresentationPlan(
  input: PresentationPlanningInput,
): PresentationPlanningResult {
  const presentationKind = selectPresentationKind(
    input.textMessage,
    input.audioMessage,
  );

  if (presentationKind === null) {
    return {
      ok: false,
      code: 'no-presentable-output',
      message: 'No structured text or audio message is available for presentation.',
    };
  }

  const surface = resolvePresentationSurface(
    input.surface,
    input.textMessage,
    input.audioMessage,
  );
  const language = resolvePresentationLanguage(
    input.textMessage,
    input.audioMessage,
  );

  if (surface === null || language === null) {
    return {
      ok: false,
      code: 'inconsistent-presentation-input',
      message: 'Presentation input is missing required surface or language context.',
    };
  }

  const primaryModality = selectReferencePrimaryModality(
    presentationKind,
    surface,
  );
  const secondaryModality = selectSecondaryModality(
    presentationKind,
    primaryModality,
  );
  const sectionParityMode = selectPresentationParityMode(
    presentationKind,
    primaryModality,
    input.textMessage,
    input.audioMessage,
  );

  const plan: PresentationPlan = {
    ok: true,
    presentationKind,
    selectedModalities:
      presentationKind === 'TEXT_ONLY'
        ? ['text']
        : presentationKind === 'AUDIO_ONLY'
          ? ['audio']
          : primaryModality === 'text'
            ? ['text', 'audio']
            : ['audio', 'text'],
    surface,
    language,
    primaryModality,
    secondaryModality,
    textMessage: input.textMessage,
    audioMessage: input.audioMessage,
    alignment: {
      sectionParityMode,
      synchronizedStructureAllowed:
        presentationKind === 'MIXED_TEXT_AUDIO' &&
        sectionParityMode !== 'strict-safe-fallback',
      textSectionCount: input.textMessage?.sections.length ?? 0,
      audioSectionCount: input.audioMessage?.utteranceSections.length ?? 0,
    },
    constraints: {
      showText: input.textMessage !== null,
      playAudio: input.audioMessage !== null,
      childResponseExpected:
        input.textMessage?.followUpQuestionIncluded === true ||
        input.audioMessage?.followUpQuestionIncluded === true,
      pauseBeforeNextTurn:
        input.audioMessage?.chunkingPlan.pauseBetweenChunks === true ||
        input.audioMessage?.utteranceSections.some(
          (section) => section.turnTaking.requiresPauseAfterSection,
        ) === true,
      refusalFramingPresent:
        input.textMessage?.refusalFramingIncluded === true ||
        input.audioMessage?.refusalFramingIncluded === true,
      escalationFramingPresent:
        input.textMessage?.escalationFramingIncluded === true ||
        input.audioMessage?.escalationFramingIncluded === true,
      boundedSupportPresent:
        input.textMessage !== null && input.audioMessage !== null
          ? input.textMessage.sections.some(
              (section) => section.kind === 'supportive_bridge',
            ) &&
            input.audioMessage.boundedSupportIncluded
          : input.textMessage?.sections.some(
                (section) => section.kind === 'supportive_bridge',
              ) === true ||
            input.audioMessage?.boundedSupportIncluded === true,
      sensitiveContentSuppressionRequired:
        input.textMessage?.sensitiveContentSuppressionRequired === true ||
        input.audioMessage?.sensitiveContentSuppressionRequired === true,
      parentSafeSeparationRequired:
        input.textMessage?.parentSafeSeparationRequired === true ||
        input.audioMessage?.parentSafeSeparationRequired === true,
      noAlwaysListeningAssumptions:
        input.audioMessage?.noAlwaysListeningAssumptions ?? true,
    },
  };

  return plan;
}

export class DeterministicPresentationPlanner implements PresentationPlanner {
  plan(input: PresentationPlanningInput): PresentationPlanningResult {
    return createPresentationPlan(input);
  }
}
