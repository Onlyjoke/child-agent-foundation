import { describe, expect, it } from 'vitest';
import type { OutputPlan } from '../output';
import { DeterministicRenderContractPlanner } from './planner';

function createOutputPlan(
  overrides: Partial<OutputPlan> = {},
): OutputPlan {
  return {
    responseMode: 'ANSWER',
    responseShape: 'direct-answer',
    outputPattern: 'DIRECT_ANSWER',
    selectedOutputModality: 'text',
    outputLanguage: 'en',
    surface: 'web',
    ageProfileKind: 'age-12',
    childFacingTone: 'calm-clear',
    textOutputAllowed: true,
    audioOutputAllowed: false,
    simplifiedStructureRequired: false,
    followUpQuestionRequired: false,
    stepwiseGuidanceRequired: false,
    directAnswerAllowed: true,
    escalationFramingRequired: false,
    boundedSupportiveFramingAllowed: false,
    sensitiveContentSuppressionRequired: true,
    parentSafeSeparationRequired: false,
    voiceFriendlyStructureRequired: false,
    structureComplexity: 'structured',
    maximumQuestions: 0,
    maximumOutputParts: 4,
    ...overrides,
  };
}

describe('DeterministicRenderContractPlanner', () => {
  const planner = new DeterministicRenderContractPlanner();

  it('creates only a text render plan for direct-answer text output', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'DIRECT_ANSWER',
        selectedOutputModality: 'text',
        textOutputAllowed: true,
        audioOutputAllowed: false,
      }),
    });

    expect(result.text).not.toBeNull();
    expect(result.audio).toBeNull();
    expect(result.text?.outputPattern).toBe('DIRECT_ANSWER');
    expect(result.text).not.toHaveProperty('text');
  });

  it('uses simpler shorter constraints for age 7 simple explanations', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'SIMPLE_EXPLANATION',
        ageProfileKind: 'age-7',
        selectedOutputModality: 'mixed',
        textOutputAllowed: true,
        audioOutputAllowed: true,
        simplifiedStructureRequired: true,
        voiceFriendlyStructureRequired: true,
        structureComplexity: 'very-simple',
        maximumOutputParts: 2,
        childFacingTone: 'calm-clear',
      }),
    });

    expect(result.text?.simplificationLevel).toBe('high');
    expect(result.text?.maxSectionCount).toBe(2);
    expect(result.audio?.shortUtteranceBias).toBe(true);
  });

  it('allows richer but bounded explanation structure for age 12', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'SIMPLE_EXPLANATION',
        ageProfileKind: 'age-12',
        structureComplexity: 'simple',
        maximumOutputParts: 4,
        selectedOutputModality: 'text',
      }),
    });

    expect(result.text?.simplificationLevel).toBe('high');
    expect(result.text?.structureComplexity).toBe('simple');
    expect(result.text?.maxSectionCount).toBe(4);
  });

  it('keeps ask-one-safe-question bounded to one question', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'ASK_ONE_SAFE_QUESTION',
        responseMode: 'ASK_BACK',
        responseShape: 'single-clarifying-question',
        directAnswerAllowed: false,
        followUpQuestionRequired: true,
        maximumQuestions: 1,
        maximumOutputParts: 1,
      }),
    });

    expect(result.text?.outputPattern).toBe('ASK_ONE_SAFE_QUESTION');
    expect(result.text?.followUpQuestionAllowed).toBe(true);
    expect(result.text?.maxQuestionCount).toBe(1);
  });

  it('preserves stepwise structure in text and audio plans', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'STEPWISE_GUIDANCE',
        responseMode: 'GUIDE_STEP_BY_STEP',
        responseShape: 'stepwise-guidance',
        selectedOutputModality: 'mixed',
        textOutputAllowed: true,
        audioOutputAllowed: true,
        stepwiseGuidanceRequired: true,
        voiceFriendlyStructureRequired: true,
        maximumOutputParts: 4,
      }),
    });

    expect(result.text?.stepwiseStructureRequired).toBe(true);
    expect(result.audio?.stepwiseChunkingRequired).toBe(true);
    expect(result.audio?.maxUtteranceChunks).toBe(4);
  });

  it('creates refusal-only render plans without direct-answer allowance', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'REFUSAL_MESSAGE',
        responseMode: 'REFUSE',
        responseShape: 'bounded-refusal',
        directAnswerAllowed: false,
        selectedOutputModality: 'mixed',
        textOutputAllowed: true,
        audioOutputAllowed: true,
        childFacingTone: 'firm-boundary',
      }),
    });

    expect(result.text?.refusalFramingRequired).toBe(true);
    expect(result.audio?.refusalFramingRequired).toBe(true);
    expect(result.text?.directAnswerAllowed).toBe(false);
    expect(result.audio?.directAnswerAllowed).toBe(false);
  });

  it('creates escalation-only render plans with bounded support when allowed', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'ESCALATION_MESSAGE',
        responseMode: 'ESCALATE_TO_ADULT',
        responseShape: 'adult-escalation',
        directAnswerAllowed: false,
        escalationFramingRequired: true,
        boundedSupportiveFramingAllowed: true,
        parentSafeSeparationRequired: true,
        childFacingTone: 'adult-anchored',
      }),
    });

    expect(result.text?.escalationFramingRequired).toBe(true);
    expect(result.text?.boundedSupportAllowed).toBe(true);
    expect(result.text?.outputToneProfile.adultAnchored).toBe(true);
  });

  it('keeps age 7 audio plans voice-friendly and chunk-aware', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'SIMPLE_EXPLANATION',
        ageProfileKind: 'age-7',
        selectedOutputModality: 'audio',
        textOutputAllowed: false,
        audioOutputAllowed: true,
        voiceFriendlyStructureRequired: true,
        maximumOutputParts: 2,
      }),
    });

    expect(result.text).toBeNull();
    expect(result.audio?.voiceFriendlyStructureRequired).toBe(true);
    expect(result.audio?.shortUtteranceBias).toBe(true);
    expect(result.audio?.noAlwaysListeningAssumptions).toBe(true);
  });

  it('returns both plans for mixed modality output', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        selectedOutputModality: 'mixed',
        textOutputAllowed: true,
        audioOutputAllowed: true,
      }),
    });

    expect(result.text).not.toBeNull();
    expect(result.audio).not.toBeNull();
  });

  it('preserves sensitive suppression on both render plans', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        selectedOutputModality: 'mixed',
        textOutputAllowed: true,
        audioOutputAllowed: true,
        sensitiveContentSuppressionRequired: true,
      }),
    });

    expect(result.text?.sensitiveContentSuppressionRequired).toBe(true);
    expect(result.audio?.sensitiveContentSuppressionRequired).toBe(true);
  });

  it('blocked or escalated patterns cannot become permissive direct-answer plans', () => {
    const refused = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'REFUSAL_MESSAGE',
        directAnswerAllowed: false,
      }),
    });

    const escalated = planner.createPlans({
      outputPlan: createOutputPlan({
        outputPattern: 'ESCALATION_MESSAGE',
        directAnswerAllowed: false,
        escalationFramingRequired: true,
      }),
    });

    expect(refused.text?.directAnswerAllowed).toBe(false);
    expect(escalated.text?.directAnswerAllowed).toBe(false);
  });

  it('never emits final wording, ssml, or provider-specific settings', () => {
    const result = planner.createPlans({
      outputPlan: createOutputPlan({
        selectedOutputModality: 'mixed',
        textOutputAllowed: true,
        audioOutputAllowed: true,
      }),
    });

    expect(result.text).not.toHaveProperty('text');
    expect(result.text).not.toHaveProperty('message');
    expect(result.audio).not.toHaveProperty('ssml');
    expect(result.audio).not.toHaveProperty('voiceId');
    expect(result.audio).not.toHaveProperty('provider');
  });
});
