import { AUDIO_TEMPLATE_SLOTS } from '../audio/types';
import { TEXT_TEMPLATE_SLOTS } from '../text/types';
import type {
  AudioCatalogLookupInput,
  TextCatalogLookupInput,
} from './interfaces';
import type {
  AudioTemplateReference,
  CatalogLanguage,
  CatalogLookupFailure,
  CatalogLookupResult,
  TemplateCatalogKey,
  TemplateSafetyMarker,
  TextTemplateReference,
} from './types';

function createFailure(
  code: CatalogLookupFailure['code'],
  message: string,
): CatalogLookupFailure {
  return {
    ok: false,
    code,
    message,
  };
}

function validateLanguage(
  language: string,
): CatalogLanguage | CatalogLookupFailure {
  if (language === 'ru' || language === 'de') {
    return language;
  }

  return createFailure(
    'unsupported-language',
    'Template catalog currently supports only Russian and German.',
  );
}

function safetyMarkerFromTextInput(
  input: TextCatalogLookupInput,
): TemplateSafetyMarker {
  if (input.section.slot === 'refusal_boundary_core') return 'refusal';
  if (input.section.slot === 'escalation_core') return 'escalation';
  if (input.section.slot === 'one_safe_question_core') return 'question';
  if (input.section.slot === 'stepwise_guidance_core') return 'stepwise';
  if (input.section.slot === 'bounded_support_bridge') return 'bounded-support';
  if (input.section.tokens.includes('SUPPRESS_SENSITIVE_DETAILS')) {
    return 'suppressed';
  }

  return 'standard';
}

function safetyMarkerFromAudioInput(
  input: AudioCatalogLookupInput,
): TemplateSafetyMarker {
  if (input.section.slot === 'refusal_boundary_audio_core') return 'refusal';
  if (input.section.slot === 'escalation_audio_core') return 'escalation';
  if (input.section.slot === 'one_safe_question_audio_core') return 'question';
  if (input.section.slot === 'stepwise_guidance_audio_core') return 'stepwise';
  if (input.section.slot === 'bounded_support_audio_bridge') {
    return 'bounded-support';
  }
  if (input.section.tokens.includes('SUPPRESS_SENSITIVE_DETAILS')) {
    return 'suppressed';
  }

  return 'standard';
}

function ensureTextSlotPatternConsistency(
  input: TextCatalogLookupInput,
): CatalogLookupFailure | null {
  if (
    input.section.slot === 'refusal_boundary_core' &&
    input.message.messageKind !== 'REFUSAL_MESSAGE'
  ) {
    return createFailure(
      'slot-pattern-mismatch',
      'Refusal text slots may only be used with refusal message patterns.',
    );
  }
  if (
    input.section.slot === 'escalation_core' &&
    input.message.messageKind !== 'ESCALATION_MESSAGE'
  ) {
    return createFailure(
      'slot-pattern-mismatch',
      'Escalation text slots may only be used with escalation message patterns.',
    );
  }
  if (
    input.section.slot === 'one_safe_question_core' &&
    input.message.messageKind !== 'ASK_ONE_SAFE_QUESTION'
  ) {
    return createFailure(
      'slot-pattern-mismatch',
      'Question text slots may only be used with question message patterns.',
    );
  }
  if (
    input.section.slot === 'stepwise_guidance_core' &&
    input.message.messageKind !== 'STEPWISE_GUIDANCE'
  ) {
    return createFailure(
      'slot-pattern-mismatch',
      'Stepwise text slots may only be used with guidance message patterns.',
    );
  }
  return null;
}

function ensureAudioSlotPatternConsistency(
  input: AudioCatalogLookupInput,
): CatalogLookupFailure | null {
  if (
    input.section.slot === 'refusal_boundary_audio_core' &&
    input.message.messageKind !== 'REFUSAL_MESSAGE'
  ) {
    return createFailure(
      'slot-pattern-mismatch',
      'Refusal audio slots may only be used with refusal message patterns.',
    );
  }
  if (
    input.section.slot === 'escalation_audio_core' &&
    input.message.messageKind !== 'ESCALATION_MESSAGE'
  ) {
    return createFailure(
      'slot-pattern-mismatch',
      'Escalation audio slots may only be used with escalation message patterns.',
    );
  }
  if (
    input.section.slot === 'one_safe_question_audio_core' &&
    input.message.messageKind !== 'ASK_ONE_SAFE_QUESTION'
  ) {
    return createFailure(
      'slot-pattern-mismatch',
      'Question audio slots may only be used with question message patterns.',
    );
  }
  if (
    input.section.slot === 'stepwise_guidance_audio_core' &&
    input.message.messageKind !== 'STEPWISE_GUIDANCE'
  ) {
    return createFailure(
      'slot-pattern-mismatch',
      'Stepwise audio slots may only be used with guidance message patterns.',
    );
  }
  return null;
}

function slotSemanticForText(input: TextCatalogLookupInput): string {
  switch (input.section.slot) {
    case 'minimal_opening':
      return 'opening.core';
    case 'minimal_closing':
      return 'closing.core';
    case 'direct_answer_core':
      return input.section.tokens.includes('SUPPRESS_SENSITIVE_DETAILS')
        ? 'simple_explanation.core.suppressed'
        : 'direct_answer.core';
    case 'simple_explanation_core':
      return input.section.tokens.includes('SUPPRESS_SENSITIVE_DETAILS')
        ? 'simple_explanation.core.suppressed'
        : 'simple_explanation.core';
    case 'one_safe_question_core':
      return 'question.core';
    case 'stepwise_guidance_core':
      return 'stepwise.guidance.core';
    case 'refusal_boundary_core':
      return 'refusal.boundary.core';
    case 'escalation_core':
      return 'escalation.core';
    case 'bounded_support_bridge':
      return 'bounded_support.bridge';
  }
}

function slotSemanticForAudio(input: AudioCatalogLookupInput): string {
  switch (input.section.slot) {
    case 'minimal_audio_opening':
      return 'opening.core';
    case 'minimal_audio_closing':
      return 'closing.core';
    case 'direct_answer_audio_core':
      return input.section.tokens.includes('SUPPRESS_SENSITIVE_DETAILS')
        ? 'simple_explanation.core.suppressed'
        : 'direct_answer.core';
    case 'simple_explanation_audio_core':
      return input.section.tokens.includes('SUPPRESS_SENSITIVE_DETAILS')
        ? 'simple_explanation.core.suppressed'
        : 'simple_explanation.core';
    case 'one_safe_question_audio_core':
      return 'question.core';
    case 'stepwise_guidance_audio_core':
      return 'stepwise.guidance.core';
    case 'refusal_boundary_audio_core':
      return 'refusal.boundary.core';
    case 'escalation_audio_core':
      return 'escalation.core';
    case 'bounded_support_audio_bridge':
      return 'bounded_support.bridge';
  }
}

function buildTemplateKey(
  modality: 'text' | 'audio',
  language: CatalogLanguage,
  semantic: string,
): TemplateCatalogKey {
  return `${modality}.${language}.${semantic}.v1`;
}

export function lookupTextReference(
  input: TextCatalogLookupInput,
): CatalogLookupResult<TextTemplateReference> {
  if (!TEXT_TEMPLATE_SLOTS.includes(input.section.slot)) {
    return createFailure('unknown-slot', 'Unknown text template slot.');
  }

  const language = validateLanguage(input.message.language);
  if (typeof language !== 'string') {
    return language;
  }

  const mismatch = ensureTextSlotPatternConsistency(input);
  if (mismatch) {
    return mismatch;
  }

  return {
    ok: true,
    reference: {
      modality: 'text',
      language,
      slot: input.section.slot,
      outputPattern: input.message.messageKind,
      ageProfileKind: input.message.ageProfileKind,
      safetyMarker: safetyMarkerFromTextInput(input),
      templateKey: buildTemplateKey(
        'text',
        language,
        slotSemanticForText(input),
      ),
    },
  };
}

export function lookupAudioReference(
  input: AudioCatalogLookupInput,
): CatalogLookupResult<AudioTemplateReference> {
  if (!AUDIO_TEMPLATE_SLOTS.includes(input.section.slot)) {
    return createFailure('unknown-slot', 'Unknown audio template slot.');
  }

  const language = validateLanguage(input.message.language);
  if (typeof language !== 'string') {
    return language;
  }

  const mismatch = ensureAudioSlotPatternConsistency(input);
  if (mismatch) {
    return mismatch;
  }

  return {
    ok: true,
    reference: {
      modality: 'audio',
      language,
      slot: input.section.slot,
      outputPattern: input.message.messageKind,
      ageProfileKind: input.message.ageProfileKind,
      safetyMarker: safetyMarkerFromAudioInput(input),
      templateKey: buildTemplateKey(
        'audio',
        language,
        slotSemanticForAudio(input),
      ),
    },
  };
}
