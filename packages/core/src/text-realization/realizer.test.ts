import { describe, expect, it } from 'vitest';
import { lookupTextTemplateReference } from '../catalog';
import type { StructuredTextMessage } from '../text';
import { realizeStructuredTextDraft } from './realizer';

function createTextMessage(
  overrides: Partial<StructuredTextMessage> = {},
): StructuredTextMessage {
  return {
    messageKind: 'DIRECT_ANSWER',
    language: 'ru',
    ageProfileKind: 'age-12',
    toneProfile: {
      baseTone: 'calm-clear',
      calm: true,
      neutral: true,
      supportive: false,
      firmBoundary: false,
      adultAnchored: false,
      prohibitsManipulativeFraming: true,
      prohibitsHumanLikeFraming: true,
    },
    simplificationLevel: 'low',
    sourcePlan: {
      outputPattern: 'DIRECT_ANSWER',
      surface: 'web',
      directAnswerAllowed: true,
    },
    sections: [
      {
        kind: 'core_message',
        slot: 'direct_answer_core',
        tokens: ['AGE_12', 'DIRECT_ANSWER_ALLOWED'],
      },
    ],
    followUpQuestionIncluded: false,
    stepwiseListIncluded: false,
    refusalFramingIncluded: false,
    escalationFramingIncluded: false,
    sensitiveContentSuppressionRequired: false,
    parentSafeSeparationRequired: true,
    ...overrides,
  };
}

function createReferences(message: StructuredTextMessage) {
  return message.sections.map((section) => {
    const result = lookupTextTemplateReference({ message, section });

    if (!result.ok) {
      throw new Error(`Failed to build text template reference: ${result.code}`);
    }

    return result.reference;
  });
}

describe('text realization', () => {
  it('realizes a direct-answer draft in Russian', () => {
    const message = createTextMessage();
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.language).toBe('ru');
    expect(result.draft.sections[0]?.resolvedTemplateKey).toBe(
      'text.ru.direct_answer.core.v1',
    );
    expect(result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['ответ', 'по теме'],
    );
  });

  it('realizes a refusal draft in German', () => {
    const message = createTextMessage({
      language: 'de',
      messageKind: 'REFUSAL_MESSAGE',
      sections: [
        {
          kind: 'refusal_boundary',
          slot: 'refusal_boundary_core',
          tokens: ['AGE_12', 'REFUSAL_REQUIRED'],
        },
      ],
      refusalFramingIncluded: true,
    });
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.refusalDominant).toBe(true);
    expect(result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['grenze', 'dabei keine hilfe'],
    );
  });

  it('realizes an escalation draft in Russian', () => {
    const message = createTextMessage({
      messageKind: 'ESCALATION_MESSAGE',
      toneProfile: {
        baseTone: 'adult-anchored',
        calm: true,
        neutral: true,
        supportive: true,
        firmBoundary: false,
        adultAnchored: true,
        prohibitsManipulativeFraming: true,
        prohibitsHumanLikeFraming: true,
      },
      sections: [
        {
          kind: 'escalation_direction',
          slot: 'escalation_core',
          tokens: ['AGE_12', 'ESCALATION_REQUIRED'],
        },
      ],
      escalationFramingIncluded: true,
    });
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.escalationDominant).toBe(true);
    expect(result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['нужен взрослый', 'сейчас сказать взрослому'],
    );
  });

  it('realizes stepwise guidance in German', () => {
    const message = createTextMessage({
      language: 'de',
      messageKind: 'STEPWISE_GUIDANCE',
      sections: [
        {
          kind: 'guidance_steps',
          slot: 'stepwise_guidance_core',
          tokens: ['AGE_12', 'STEPWISE_REQUIRED'],
        },
      ],
      stepwiseListIncluded: true,
    });
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.stepwiseListIncluded).toBe(true);
    expect(result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['schritte', 'in reihenfolge'],
    );
  });

  it('realizes a bounded safe question draft', () => {
    const message = createTextMessage({
      messageKind: 'ASK_ONE_SAFE_QUESTION',
      sections: [
        {
          kind: 'one_safe_question',
          slot: 'one_safe_question_core',
          tokens: ['AGE_12', 'ONE_QUESTION_ONLY'],
        },
      ],
      followUpQuestionIncluded: true,
    });
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.followUpQuestionIncluded).toBe(true);
    expect(result.draft.sections).toHaveLength(1);
    expect(result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['один безопасный вопрос'],
    );
  });

  it('preserves suppression-required behavior', () => {
    const message = createTextMessage({
      sections: [
        {
          kind: 'core_message',
          slot: 'direct_answer_core',
          tokens: ['AGE_12', 'SUPPRESS_SENSITIVE_DETAILS'],
        },
      ],
      sensitiveContentSuppressionRequired: true,
    });
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.sections[0]?.suppressed).toBe(true);
    expect(result.draft.sections[0]?.resolvedTemplateKey).toBe(
      'text.ru.simple_explanation.core.suppressed.v1',
    );
    expect(result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['без деталей', 'простое объяснение'],
    );
  });

  it('preserves age shaping for age 7 vs age 12', () => {
    const age7Message = createTextMessage({
      ageProfileKind: 'age-7',
      sections: [
        {
          kind: 'core_message',
          slot: 'simple_explanation_core',
          tokens: ['AGE_7', 'HIGH_SIMPLIFICATION'],
        },
      ],
      simplificationLevel: 'high',
    });
    const age12Message = createTextMessage({
      ageProfileKind: 'age-12',
      sections: [
        {
          kind: 'core_message',
          slot: 'simple_explanation_core',
          tokens: ['AGE_12', 'LOW_SIMPLIFICATION'],
        },
      ],
      simplificationLevel: 'low',
    });

    const age7Result = realizeStructuredTextDraft({
      message: age7Message,
      templateReferences: createReferences(age7Message),
    });
    const age12Result = realizeStructuredTextDraft({
      message: age12Message,
      templateReferences: createReferences(age12Message),
    });

    expect(age7Result.ok).toBe(true);
    expect(age12Result.ok).toBe(true);
    if (!age7Result.ok || !age12Result.ok) return;
    expect(age7Result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['простое объяснение'],
    );
    expect(age12Result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['объяснение', 'чуть подробнее'],
    );
  });

  it('preserves refusal dominance through realization', () => {
    const message = createTextMessage({
      messageKind: 'REFUSAL_MESSAGE',
      sections: [
        {
          kind: 'refusal_boundary',
          slot: 'refusal_boundary_core',
          tokens: ['AGE_12', 'REFUSAL_REQUIRED'],
        },
      ],
      refusalFramingIncluded: true,
    });
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.refusalDominant).toBe(true);
    expect(result.draft.sections.every((section) => section.refusalSection)).toBe(
      true,
    );
  });

  it('does not create parent-facing content fields', () => {
    const message = createTextMessage();
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.parentSafeSeparationRequired).toBe(true);
    expect('parentSummary' in result.draft).toBe(false);
  });

  it('stays in bounded internal draft form rather than polished copy', () => {
    const message = createTextMessage({
      language: 'de',
      ageProfileKind: 'age-7',
      sections: [
        {
          kind: 'core_message',
          slot: 'simple_explanation_core',
          tokens: ['AGE_7', 'HIGH_SIMPLIFICATION'],
        },
      ],
      simplificationLevel: 'high',
    });
    const result = realizeStructuredTextDraft({
      message,
      templateReferences: createReferences(message),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.sections[0]?.fragments.map((fragment) => fragment.text)).toEqual(
      ['einfache erklaerung'],
    );
    expect('fullText' in result.draft).toBe(false);
  });
});
