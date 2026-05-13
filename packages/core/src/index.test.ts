import { describe, expect, it } from 'vitest';
import { DEFAULT_RESPONSE_MODES } from '@child-agent/shared';
import {
  POLICY_CATEGORIES,
  RESPONSE_MODES,
  PARENT_EVENT_TYPES,
  ORCHESTRATION_STATUSES,
  OUTPUT_PATTERNS,
  CHILD_PROFILE_DEFAULTS,
} from './index';
// SUBPATH_API — imported directly from their sub-modules
import { TEXT_SIMPLIFICATION_LEVELS } from './render/types';
import { TEXT_MESSAGE_SECTION_KINDS } from './text/types';
import { AUDIO_CHUNKING_STRATEGIES } from './audio/types';
import { PRESENTATION_KINDS } from './presentation/types';
import { CATALOG_LANGUAGES } from './catalog/types';
import { CHILD_OUTPUT_BUNDLE_KINDS } from './bundle/types';

describe('core scaffold', () => {
  it('exposes the required response modes for governed sessions', () => {
    expect(DEFAULT_RESPONSE_MODES).toEqual([
      'answer',
      'simplify',
      'ask-back',
      'step-by-step guidance',
      'refuse',
      'escalate to adult',
    ]);
  });

  it('exports core policy, response, and parent-event contracts', () => {
    expect(POLICY_CATEGORIES).toEqual([
      'ALLOWED',
      'RESTRICTED',
      'BLOCKED',
      'ESCALATION_REQUIRED',
    ]);
    expect(RESPONSE_MODES).toContain('ESCALATE_TO_ADULT');
    expect(PARENT_EVENT_TYPES).toEqual(
      expect.arrayContaining([
        'escalation',
        'refusal',
        'restricted-guidance',
        'self_harm_urgent',
        'topic_blocked',
      ]),
    );
    expect(ORCHESTRATION_STATUSES).toEqual(['completed', 'failed']);
    expect(OUTPUT_PATTERNS).toContain('ESCALATION_MESSAGE');
    expect(CHILD_PROFILE_DEFAULTS['age-7'].modality.voiceFirst).toBe(true);
    expect(TEXT_SIMPLIFICATION_LEVELS).toContain('high');
    expect(TEXT_MESSAGE_SECTION_KINDS).toContain('refusal_boundary');
    expect(AUDIO_CHUNKING_STRATEGIES).toContain('multi_chunk_guidance');
    expect(PRESENTATION_KINDS).toContain('MIXED_TEXT_AUDIO');
    expect(CATALOG_LANGUAGES).toEqual(['ru', 'de']);
    expect(CHILD_OUTPUT_BUNDLE_KINDS).toEqual([
      'TEXT_ONLY',
      'AUDIO_ONLY',
      'MIXED_TEXT_AUDIO',
    ]);
  });
});
