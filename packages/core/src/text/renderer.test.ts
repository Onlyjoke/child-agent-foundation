import { describe, expect, it } from 'vitest';
import type { TextRenderPlan } from '../render';
import { DeterministicChildFacingTextRenderer } from './renderer';

function createTextRenderPlan(
  overrides: Partial<TextRenderPlan> = {},
): TextRenderPlan {
  return {
    allowed: true,
    surface: 'web',
    language: 'en',
    ageProfileKind: 'age-12',
    outputPattern: 'DIRECT_ANSWER',
    structureComplexity: 'structured',
    simplificationLevel: 'low',
    maxSectionCount: 4,
    maxQuestionCount: 0,
    followUpQuestionAllowed: false,
    directAnswerAllowed: true,
    stepwiseStructureRequired: false,
    refusalFramingRequired: false,
    escalationFramingRequired: false,
    boundedSupportAllowed: false,
    sensitiveContentSuppressionRequired: false,
    parentSafeSeparationRequired: false,
    outputToneProfile: {
      baseTone: 'calm-clear',
      calm: true,
      neutral: true,
      supportive: false,
      firmBoundary: false,
      adultAnchored: false,
      prohibitsManipulativeFraming: true,
      prohibitsHumanLikeFraming: true,
    },
    ...overrides,
  };
}

describe('DeterministicChildFacingTextRenderer', () => {
  const renderer = new DeterministicChildFacingTextRenderer();

  it('renders direct-answer structure only for direct-answer plans', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'DIRECT_ANSWER',
      }),
    });

    expect(result.messageKind).toBe('DIRECT_ANSWER');
    expect(result.sections.map((section) => section.kind)).toEqual([
      'core_message',
    ]);
    expect(result.sections[0]?.slot).toBe('direct_answer_core');
  });

  it('renders shorter simpler explanation structure for age 7', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        language: 'ru',
        ageProfileKind: 'age-7',
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'very-simple',
        simplificationLevel: 'high',
        maxSectionCount: 1,
      }),
    });

    expect(result.sections.map((section) => section.kind)).toEqual([
      'core_message',
    ]);
    expect(result.simplificationLevel).toBe('high');
  });

  it('renders richer but bounded explanation structure for age 12', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'structured',
        simplificationLevel: 'medium',
        maxSectionCount: 4,
      }),
    });

    expect(result.sections.map((section) => section.kind)).toEqual([
      'opening',
      'core_message',
      'closing',
    ]);
    expect(result.sections[1]?.slot).toBe('simple_explanation_core');
  });

  it('renders exactly one safe-question section when allowed', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'ASK_ONE_SAFE_QUESTION',
        followUpQuestionAllowed: true,
        maxQuestionCount: 1,
        directAnswerAllowed: false,
      }),
    });

    expect(result.sections.map((section) => section.kind)).toEqual([
      'one_safe_question',
    ]);
    expect(result.followUpQuestionIncluded).toBe(true);
  });

  it('includes structured guidance steps for stepwise guidance', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'STEPWISE_GUIDANCE',
        stepwiseStructureRequired: true,
        structureComplexity: 'simple',
        maxSectionCount: 2,
      }),
    });

    expect(result.sections.some((section) => section.kind === 'guidance_steps')).toBe(
      true,
    );
    expect(result.sections.some((section) => section.slot === 'stepwise_guidance_core')).toBe(
      true,
    );
  });

  it('renders refusal-only structure without direct-answer sections', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'REFUSAL_MESSAGE',
        refusalFramingRequired: true,
        directAnswerAllowed: false,
      }),
    });

    expect(result.sections.map((section) => section.kind)).toEqual([
      'refusal_boundary',
    ]);
    expect(result.sections.some((section) => section.slot === 'direct_answer_core')).toBe(
      false,
    );
  });

  it('renders escalation structure only and bounded support when allowed', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'ESCALATION_MESSAGE',
        escalationFramingRequired: true,
        boundedSupportAllowed: true,
        directAnswerAllowed: false,
      }),
    });

    expect(result.sections.map((section) => section.kind)).toEqual([
      'supportive_bridge',
      'escalation_direction',
    ]);
    expect(result.escalationFramingIncluded).toBe(true);
  });

  it('suppresses extra detail sections when suppression is required', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'structured',
        sensitiveContentSuppressionRequired: true,
        maxSectionCount: 4,
      }),
    });

    expect(result.sections.map((section) => section.kind)).toEqual([
      'core_message',
    ]);
    expect(result.sections[0]?.tokens).toContain('SUPPRESS_SENSITIVE_DETAILS');
  });

  it('preserves safety while allowing age-shaped structure differences', () => {
    const age7 = renderer.render({
      renderPlan: createTextRenderPlan({
        language: 'de',
        ageProfileKind: 'age-7',
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'very-simple',
        simplificationLevel: 'high',
        maxSectionCount: 1,
      }),
    });

    const age12 = renderer.render({
      renderPlan: createTextRenderPlan({
        language: 'en',
        ageProfileKind: 'age-12',
        outputPattern: 'SIMPLE_EXPLANATION',
        structureComplexity: 'structured',
        simplificationLevel: 'medium',
        maxSectionCount: 4,
      }),
    });

    expect(age7.messageKind).toBe('SIMPLE_EXPLANATION');
    expect(age12.messageKind).toBe('SIMPLE_EXPLANATION');
    expect(age7.sections.length).toBeLessThan(age12.sections.length);
  });

  it('returns structured sections and slots, not provider payloads', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan(),
    });

    expect(Array.isArray(result.sections)).toBe(true);
    expect(result.sections[0]).toHaveProperty('slot');
    expect(result).not.toHaveProperty('provider');
    expect(result).not.toHaveProperty('payload');
  });

  it('contains no parent-facing governance content', () => {
    const result = renderer.render({
      renderPlan: createTextRenderPlan({
        parentSafeSeparationRequired: true,
      }),
    });

    expect(result.parentSafeSeparationRequired).toBe(true);
    expect(result.sections.some((section) => section.kind === 'closing')).toBe(false);
    expect(result).not.toHaveProperty('parentEventSummary');
  });

  it('blocked or escalated patterns cannot become permissive answer structures', () => {
    const refusal = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'REFUSAL_MESSAGE',
        refusalFramingRequired: true,
        directAnswerAllowed: false,
      }),
    });

    const escalation = renderer.render({
      renderPlan: createTextRenderPlan({
        outputPattern: 'ESCALATION_MESSAGE',
        escalationFramingRequired: true,
        directAnswerAllowed: false,
      }),
    });

    expect(refusal.sections.some((section) => section.slot === 'direct_answer_core')).toBe(
      false,
    );
    expect(escalation.sections.some((section) => section.slot === 'direct_answer_core')).toBe(
      false,
    );
  });
});
