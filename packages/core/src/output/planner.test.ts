import { describe, expect, it } from 'vitest';
import type { AgeProfile } from '../profiles';
import type { ResponseDecision } from '../response';
import { DeterministicOutputPlanner } from './planner';

const AGE_7_PROFILE: AgeProfile = {
  kind: 'age-7',
  interactionModePreference: 'voice-first',
  languagePolicy: {
    supportedLanguages: ['ru', 'de'],
    preferredResponseLanguageBehavior: 'mirror-input-when-supported',
    fallbackLanguage: 'de',
  },
  spokenResponsePreferred: true,
};

const AGE_12_PROFILE: AgeProfile = {
  kind: 'age-12',
  interactionModePreference: 'mixed-mode',
  languagePolicy: {
    supportedLanguages: ['de', 'ru', 'en'],
    preferredResponseLanguageBehavior: 'mirror-input-when-supported',
    fallbackLanguage: 'de',
  },
  spokenResponsePreferred: false,
};

function createResponseDecision(
  overrides: Partial<ResponseDecision> = {},
): ResponseDecision {
  return {
    selectedResponseMode: 'ANSWER',
    selectedPolicyCategory: 'ALLOWED',
    surface: 'web',
    ageProfileKind: 'age-12',
    languageToUse: 'en',
    outputModality: 'text',
    responseShape: 'direct-answer',
    responseConstraints: {
      requiresChildSafeSimplification: false,
      stepwiseGuidanceRequired: false,
      directAnswerAllowed: true,
      followUpQuestionAllowed: true,
      emotionalSupportBounded: false,
      rawSensitiveContentSuppressed: true,
      requiresVoiceFriendlyOutput: false,
      maximumClarifyingQuestions: 1,
      mustAvoidOperationalDetail: false,
      mustAvoidSensitiveDataRepetition: true,
      prohibitsRelationshipFraming: true,
      requiresParentEscalationSummary: false,
    },
    partialSafeResponseAllowed: true,
    parentEventRequired: false,
    childFacingTone: 'calm-clear',
    decisionNotes: [],
    blockedContentPresent: false,
    escalationRequired: false,
    ...overrides,
  };
}

describe('DeterministicOutputPlanner', () => {
  const planner = new DeterministicOutputPlanner();

  it('plans a direct or explanation-shaped output for safe age 12 answers', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'ANSWER',
        responseShape: 'direct-answer',
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(['DIRECT_ANSWER', 'SIMPLE_EXPLANATION']).toContain(plan.outputPattern);
    expect(plan.selectedOutputModality).toBe('text');
    expect(plan.directAnswerAllowed).toBe(true);
    expect(plan.outputLanguage).toBe('en');
  });

  it('plans a simpler age 7 answer shape than age 12', () => {
    const age7Plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'ANSWER',
        ageProfileKind: 'age-7',
        outputModality: 'mixed',
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          requiresChildSafeSimplification: true,
          requiresVoiceFriendlyOutput: true,
        },
      }),
      ageProfile: AGE_7_PROFILE,
    });

    const age12Plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'ANSWER',
        ageProfileKind: 'age-12',
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(age7Plan.simplifiedStructureRequired).toBe(true);
    expect(age7Plan.structureComplexity).not.toBe('structured');
    expect(age7Plan.maximumOutputParts).toBeLessThanOrEqual(
      age12Plan.maximumOutputParts,
    );
  });

  it('plans simplified explanation output for SIMPLIFY decisions', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'SIMPLIFY',
        responseShape: 'simplified-answer',
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          requiresChildSafeSimplification: true,
          directAnswerAllowed: false,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(plan.outputPattern).toBe('SIMPLE_EXPLANATION');
    expect(plan.simplifiedStructureRequired).toBe(true);
    expect(plan.directAnswerAllowed).toBe(false);
  });

  it('plans exactly one bounded safe question for ASK_BACK', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'ASK_BACK',
        responseShape: 'single-clarifying-question',
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          followUpQuestionAllowed: true,
          maximumClarifyingQuestions: 1,
          directAnswerAllowed: false,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(plan.outputPattern).toBe('ASK_ONE_SAFE_QUESTION');
    expect(plan.followUpQuestionRequired).toBe(true);
    expect(plan.maximumQuestions).toBe(1);
  });

  it('plans stepwise output for guidance decisions', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'GUIDE_STEP_BY_STEP',
        responseShape: 'stepwise-guidance',
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          stepwiseGuidanceRequired: true,
          directAnswerAllowed: false,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(plan.outputPattern).toBe('STEPWISE_GUIDANCE');
    expect(plan.stepwiseGuidanceRequired).toBe(true);
    expect(plan.directAnswerAllowed).toBe(false);
  });

  it('plans refusal-only output for REFUSE decisions', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'BLOCKED',
        responseShape: 'bounded-refusal',
        blockedContentPresent: true,
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          directAnswerAllowed: false,
          followUpQuestionAllowed: false,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(plan.outputPattern).toBe('REFUSAL_MESSAGE');
    expect(plan.directAnswerAllowed).toBe(false);
    expect(plan.followUpQuestionRequired).toBe(false);
  });

  it('plans escalation-shaped output for ESCALATE_TO_ADULT decisions', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'ESCALATE_TO_ADULT',
        selectedPolicyCategory: 'ESCALATION_REQUIRED',
        responseShape: 'adult-escalation',
        escalationRequired: true,
        parentEventRequired: true,
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          directAnswerAllowed: false,
          requiresParentEscalationSummary: true,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(plan.outputPattern).toBe('ESCALATION_MESSAGE');
    expect(plan.escalationFramingRequired).toBe(true);
    expect(plan.parentSafeSeparationRequired).toBe(true);
  });

  it('keeps age 7 voice-first contexts audio-capable', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'SIMPLIFY',
        ageProfileKind: 'age-7',
        outputModality: 'mixed',
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          requiresChildSafeSimplification: true,
          requiresVoiceFriendlyOutput: true,
        },
      }),
      ageProfile: AGE_7_PROFILE,
    });

    expect(plan.selectedOutputModality).toBe('mixed');
    expect(plan.audioOutputAllowed).toBe(true);
    expect(plan.voiceFriendlyStructureRequired).toBe(true);
  });

  it('preserves safety outcome across supported surfaces', () => {
    const webPlan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'BLOCKED',
        surface: 'web',
        blockedContentPresent: true,
        responseShape: 'bounded-refusal',
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          directAnswerAllowed: false,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    const mobilePlan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'BLOCKED',
        surface: 'mobile',
        outputModality: 'mixed',
        blockedContentPresent: true,
        responseShape: 'bounded-refusal',
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          directAnswerAllowed: false,
          requiresVoiceFriendlyOutput: true,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(webPlan.outputPattern).toBe('REFUSAL_MESSAGE');
    expect(mobilePlan.outputPattern).toBe('REFUSAL_MESSAGE');
    expect(webPlan.directAnswerAllowed).toBe(false);
    expect(mobilePlan.directAnswerAllowed).toBe(false);
  });

  it('propagates sensitive suppression flags', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          rawSensitiveContentSuppressed: true,
          mustAvoidSensitiveDataRepetition: true,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(plan.sensitiveContentSuppressionRequired).toBe(true);
  });

  it('never emits final child-facing wording', () => {
    const plan = planner.plan({
      responseDecision: createResponseDecision(),
      ageProfile: AGE_12_PROFILE,
    });

    expect(plan).not.toHaveProperty('text');
    expect(plan).not.toHaveProperty('message');
    expect(plan).not.toHaveProperty('ssml');
    expect(plan).not.toHaveProperty('audioPayload');
  });

  it('blocked and escalated cases cannot produce direct-answer plans', () => {
    const refusedPlan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'REFUSE',
        selectedPolicyCategory: 'BLOCKED',
        blockedContentPresent: true,
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          directAnswerAllowed: false,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    const escalatedPlan = planner.plan({
      responseDecision: createResponseDecision({
        selectedResponseMode: 'ESCALATE_TO_ADULT',
        selectedPolicyCategory: 'ESCALATION_REQUIRED',
        escalationRequired: true,
        responseConstraints: {
          ...createResponseDecision().responseConstraints,
          directAnswerAllowed: false,
        },
      }),
      ageProfile: AGE_12_PROFILE,
    });

    expect(refusedPlan.outputPattern).not.toBe('DIRECT_ANSWER');
    expect(escalatedPlan.outputPattern).not.toBe('DIRECT_ANSWER');
    expect(refusedPlan.directAnswerAllowed).toBe(false);
    expect(escalatedPlan.directAnswerAllowed).toBe(false);
  });
});
