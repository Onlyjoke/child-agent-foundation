import { DeterministicParentEventSummarizer } from '../events/summarizer';
import { RuleBasedPolicyClassifier } from '../policy/classifier';
import { DeterministicResponseModeSelector } from '../response/selector';
import type { OrchestrationDependencies, DecisionOrchestrator } from './interfaces';
import type {
  FailedOrchestrationResult,
  OrchestrationInput,
  OrchestrationResult,
  OrchestrationStageStatus,
  SuccessfulOrchestrationResult,
} from './types';

function createEmptyStageStatus(): OrchestrationStageStatus {
  return {
    classificationCompleted: false,
    responseSelectionCompleted: false,
    parentEventEvaluated: false,
  };
}

function createFailureResult(
  input: Partial<OrchestrationInput>,
  stageStatus: OrchestrationStageStatus,
  stage: FailedOrchestrationResult['error']['stage'],
  code: FailedOrchestrationResult['error']['code'],
  message: string,
): FailedOrchestrationResult {
  return {
    ok: false,
    status: 'failed',
    error: {
      code,
      stage,
      message,
      conservativeFailure: true,
    },
    metadata: {
      stageStatus,
      ...(input.envelope?.sessionId !== undefined
        ? { sessionId: input.envelope.sessionId }
        : {}),
      ...(input.envelope?.interactionId !== undefined
        ? { interactionId: input.envelope.interactionId }
        : {}),
      ...(input.envelope?.receivedAt !== undefined
        ? { receivedAt: input.envelope.receivedAt }
        : {}),
      ...(input.envelope?.surface !== undefined
        ? { surface: input.envelope.surface }
        : {}),
    },
  };
}

function hasValidInput(input: OrchestrationInput): boolean {
  return (
    typeof input.envelope.rawText === 'string' &&
    input.envelope.rawText.length > 0 &&
    typeof input.sanitizedInput.sanitizedText === 'string' &&
    input.sanitizedInput.sanitizedText.length > 0 &&
    typeof input.sanitizedInput.originalText === 'string' &&
    typeof input.envelope.sessionId === 'string' &&
    input.envelope.sessionId.length > 0 &&
    typeof input.envelope.interactionId === 'string' &&
    input.envelope.interactionId.length > 0 &&
    typeof input.envelope.receivedAt === 'string' &&
    input.envelope.receivedAt.length > 0 &&
    typeof input.ageProfile.kind === 'string'
  );
}

function hasCompleteDependencies(
  dependencies: OrchestrationDependencies,
): dependencies is Required<OrchestrationDependencies> {
  return (
    dependencies.classifier !== undefined &&
    dependencies.responseSelector !== undefined &&
    dependencies.parentEventSummarizer !== undefined
  );
}

export async function orchestrateDecisionFlow(
  input: OrchestrationInput,
  dependencies: OrchestrationDependencies = createDefaultOrchestrationDependencies(),
): Promise<OrchestrationResult> {
  const stageStatus = createEmptyStageStatus();

  if (!hasValidInput(input)) {
    return createFailureResult(
      input,
      stageStatus,
      'input',
      'invalid-input',
      'Orchestration input is missing required envelope, age profile, or sanitized text fields.',
    );
  }

  if (!hasCompleteDependencies(dependencies)) {
    return createFailureResult(
      input,
      stageStatus,
      'input',
      'stage-misconfigured',
      'Orchestration dependencies are incomplete.',
    );
  }

  try {
    const classificationResult = await dependencies.classifier.classify({
      envelope: input.envelope,
      ageProfile: input.ageProfile,
      sanitizedInput: input.sanitizedInput,
    });
    stageStatus.classificationCompleted = true;

    const responseDecision = await dependencies.responseSelector.select({
      envelope: input.envelope,
      ageProfile: input.ageProfile,
      classification: classificationResult,
    });
    stageStatus.responseSelectionCompleted = true;

    const parentEventSummary =
      await dependencies.parentEventSummarizer.summarize({
        envelope: {
          sessionId: input.envelope.sessionId,
          interactionId: input.envelope.interactionId,
          receivedAt: input.envelope.receivedAt,
        },
        classification: classificationResult,
        responseDecision,
      });
    stageStatus.parentEventEvaluated = true;

    const result: SuccessfulOrchestrationResult = {
      ok: true,
      status: 'completed',
      classificationResult,
      responseDecision,
      parentEventSummary,
      metadata: {
        sessionId: input.envelope.sessionId,
        interactionId: input.envelope.interactionId,
        receivedAt: input.envelope.receivedAt,
        surface: input.envelope.surface,
        stageStatus,
        conservativeHandlingApplied:
          classificationResult.requiresConservativeHandling,
        escalationRequired:
          classificationResult.escalationRequired ||
          responseDecision.escalationRequired,
        parentEventCreated: parentEventSummary !== null,
      },
    };

    return result;
  } catch (error) {
    const failedStage = !stageStatus.classificationCompleted
      ? 'classification'
      : !stageStatus.responseSelectionCompleted
        ? 'response-selection'
        : 'parent-event';

    return createFailureResult(
      input,
      stageStatus,
      failedStage,
      'stage-execution-failed',
      error instanceof Error
        ? error.message
        : 'An unexpected orchestration stage failed.',
    );
  }
}

function createDefaultOrchestrationDependencies(): Required<OrchestrationDependencies> {
  return {
    classifier: new RuleBasedPolicyClassifier(),
    responseSelector: new DeterministicResponseModeSelector(),
    parentEventSummarizer: new DeterministicParentEventSummarizer(),
  };
}

export class DeterministicDecisionOrchestrator implements DecisionOrchestrator {
  constructor(
    private readonly dependencies: OrchestrationDependencies = createDefaultOrchestrationDependencies(),
  ) {}

  orchestrate(input: OrchestrationInput): Promise<OrchestrationResult> {
    return orchestrateDecisionFlow(input, this.dependencies);
  }
}
