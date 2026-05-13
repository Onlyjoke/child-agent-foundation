import { describe, expect, it } from 'vitest';
import {
  SESSION_ACTIVITY_KINDS,
  SESSION_COMPRESSION_REASONS,
  SESSION_END_REASONS,
  SESSION_HARD_CLOSE_REASONS,
  SESSION_LIFECYCLE_STATES,
  SESSION_RESUME_BLOCK_REASONS,
  SESSION_RISK_SUMMARY_LEVELS,
  SESSION_SAFETY_SUSPENSION_REASONS,
  SESSION_WARNING_REASONS,
  type ChildId,
  type ISO8601Timestamp,
  type ParentVisibleSessionSummary,
  type SessionElapsedMinutes,
  type SessionId,
  type SessionLifecycleDecision,
  type SessionTurnCount,
  type WorkingSessionSummary,
} from './index';

describe('session lifecycle contracts', () => {
  it('exports the MVP lifecycle vocabulary from the session root API', () => {
    expect(SESSION_LIFECYCLE_STATES).toEqual([
      'active',
      'warning_issued',
      'closing',
      'closed',
      'suspended_for_safety',
    ]);
    expect(SESSION_END_REASONS).toEqual([
      'closed_by_limit',
      'closed_by_child',
      'closed_by_inactivity',
      'closed_by_parent',
      'closed_after_completion',
      'suspended_for_safety',
    ]);
    expect(SESSION_WARNING_REASONS).toContain('predicted_next_turn_limit');
    expect(SESSION_HARD_CLOSE_REASONS).toContain('safety_override');
    expect(SESSION_SAFETY_SUSPENSION_REASONS).toContain('risky_secrecy');
    expect(SESSION_COMPRESSION_REASONS).toContain('safety_event');
    expect(SESSION_RESUME_BLOCK_REASONS).toContain('safety_suspension');
    expect(SESSION_ACTIVITY_KINDS).toContain('play');
    expect(SESSION_RISK_SUMMARY_LEVELS).toEqual([
      'none',
      'low',
      'medium',
      'high',
    ]);
  });

  it('represents a soft-warning lifecycle decision without closing the session', () => {
    const decision: SessionLifecycleDecision = {
      lifecycleState: 'warning_issued',
      counters: {
        turnCount: 12 as SessionTurnCount,
        substantiveTurnCount: 12 as SessionTurnCount,
        elapsedMinutes: 12 as SessionElapsedMinutes,
      },
      limits: {
        ageProfileKind: 'age-7',
        maxTurns: 15,
        maxMinutes: 15,
        warningAtTurnCount: 13,
        warningAtElapsedMinutes: 12,
        compressionAtTurnCount: 8,
        retainedRecentTurnCount: 4,
        inactivityTimeoutMinutes: 5,
        policyVersion: 'session-lifecycle-mvp',
      },
      warning: {
        warningRequired: true,
        reason: 'time_threshold',
        shouldAvoidNewActivity: true,
      },
      hardClose: {
        hardCloseRequired: false,
        allowFinalWrapUpResponse: false,
      },
      safetySuspension: {
        suspended: false,
        reasons: [],
        parentReviewRequired: false,
        resumeBlocked: false,
      },
      compression: {
        compressionRequired: true,
        compressedThroughTurn: 8 as SessionTurnCount,
        retainedRecentTurnCount: 4,
        reason: 'turn_threshold',
      },
      resumeLater: {
        resumeEligible: true,
        safeActivityLabel: 'language practice',
        unresolvedNextStep: 'finish the next word',
        requiresParentApproval: false,
      },
    };

    expect(decision.lifecycleState).toBe('warning_issued');
    expect(decision.warning.shouldAvoidNewActivity).toBe(true);
    expect(decision.hardClose.hardCloseRequired).toBe(false);
    expect(decision.resumeLater.resumeEligible).toBe(true);
  });

  it('represents a safety suspension that blocks normal resume', () => {
    const decision: SessionLifecycleDecision = {
      lifecycleState: 'suspended_for_safety',
      counters: {
        turnCount: 3 as SessionTurnCount,
        substantiveTurnCount: 3 as SessionTurnCount,
        elapsedMinutes: 4 as SessionElapsedMinutes,
        inactiveMinutes: 0 as SessionElapsedMinutes,
      },
      limits: {
        ageProfileKind: 'age-12',
        maxTurns: 30,
        maxMinutes: 30,
        warningAtTurnCount: 24,
        warningAtElapsedMinutes: 24,
        compressionAtTurnCount: 12,
        retainedRecentTurnCount: 6,
        inactivityTimeoutMinutes: 10,
        policyVersion: 'session-lifecycle-mvp',
      },
      warning: {
        warningRequired: false,
        shouldAvoidNewActivity: true,
      },
      hardClose: {
        hardCloseRequired: true,
        reason: 'safety_override',
        endReason: 'suspended_for_safety',
        allowFinalWrapUpResponse: false,
      },
      safetySuspension: {
        suspended: true,
        reasons: ['coercion_or_pressure', 'risky_secrecy'],
        parentReviewRequired: true,
        resumeBlocked: true,
      },
      compression: {
        compressionRequired: true,
        retainedRecentTurnCount: 0,
        reason: 'safety_event',
      },
      resumeLater: {
        resumeEligible: false,
        blockedReason: 'safety_suspension',
        requiresParentApproval: true,
      },
    };

    expect(decision.hardClose.endReason).toBe('suspended_for_safety');
    expect(decision.safetySuspension.parentReviewRequired).toBe(true);
    expect(decision.resumeLater.blockedReason).toBe('safety_suspension');
  });

  it('keeps working summaries separate from parent-visible summaries', () => {
    const workingSummary: WorkingSessionSummary = {
      sessionId: 'session-1' as SessionId,
      childId: 'child-1' as ChildId,
      ageProfileKind: 'age-7',
      startedAt: '2026-04-20T14:00:00.000Z' as ISO8601Timestamp,
      lastUpdatedAt: '2026-04-20T14:08:00.000Z' as ISO8601Timestamp,
      counters: {
        turnCount: 8 as SessionTurnCount,
        substantiveTurnCount: 8 as SessionTurnCount,
        elapsedMinutes: 8 as SessionElapsedMinutes,
      },
      primaryLanguage: 'ru',
      currentActivity: {
        kind: 'learning',
        safeTopicLabel: 'language practice',
        unresolvedNextStep: 'repeat the last word',
      },
      safetyState: {
        highestObservedRisk: 'none',
        categories: [],
        escalationTriggered: false,
        refusalCount: 0,
      },
      compression: {
        compressionRequired: false,
        retainedRecentTurnCount: 4,
      },
      lifecycleState: 'active',
    };

    const parentSummary: ParentVisibleSessionSummary = {
      sessionId: workingSummary.sessionId,
      date: '2026-04-20',
      durationBand: '5-10 minutes',
      ageProfileKind: 'age-7',
      surface: 'web',
      channel: 'voice',
      activityLabel: 'language practice',
      responseModesUsed: ['GUIDE_STEP_BY_STEP'],
      safetyEventCategories: [],
      trustedAdultEscalationTriggered: false,
      endReason: 'closed_after_completion',
    };

    expect(parentSummary).not.toHaveProperty('rawText');
    expect(parentSummary).not.toHaveProperty('rawTranscript');
    expect(parentSummary).not.toHaveProperty('rawAudio');
    expect(parentSummary).not.toHaveProperty('currentActivity');
    expect(workingSummary.currentActivity?.unresolvedNextStep).toBe(
      'repeat the last word',
    );
  });
});
