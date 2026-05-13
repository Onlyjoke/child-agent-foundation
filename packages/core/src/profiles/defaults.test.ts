import { describe, expect, it } from 'vitest';
import {
  CHILD_PROFILE_DEFAULTS,
  createDefaultAgeProfile,
  getChildProfileDefaults,
} from './index';

describe('child profile defaults', () => {
  it('defines foundation-owned MVP defaults for age 7', () => {
    const defaults = getChildProfileDefaults('age-7');

    expect(defaults).toBe(CHILD_PROFILE_DEFAULTS['age-7']);
    expect(defaults.ageProfile).toMatchObject({
      kind: 'age-7',
      interactionModePreference: 'voice-first',
      spokenResponsePreferred: true,
    });
    expect(defaults.ageProfile.languagePolicy).toEqual({
      supportedLanguages: ['ru', 'de'],
      preferredResponseLanguageBehavior: 'mirror-input-when-supported',
      fallbackLanguage: 'de',
    });
    expect(defaults.modality).toEqual({
      primaryInputModality: 'voice',
      secondaryInputModalities: ['text'],
      preferredOutputModality: 'mixed',
      voiceFirst: true,
    });
    expect(defaults.sessionGuidance).toMatchObject({
      maxTurns: 15,
      maxMinutes: 15,
      warningAtTurnCount: 13,
      warningAtElapsedMinutes: 12,
      compressionAtTurnCount: 8,
      retainedRecentTurnCount: 4,
      inactivityTimeoutMinutes: 5,
    });
    expect(defaults.presentation).toEqual({
      developmentalBand: 'younger',
      density: 'sparse',
      safeTopicPreviewCount: 3,
    });
  });

  it('defines foundation-owned MVP defaults for age 12', () => {
    const defaults = getChildProfileDefaults('age-12');

    expect(defaults.ageProfile).toMatchObject({
      kind: 'age-12',
      interactionModePreference: 'mixed-mode',
      spokenResponsePreferred: false,
    });
    expect(defaults.ageProfile.languagePolicy).toEqual({
      supportedLanguages: ['de', 'ru', 'en'],
      preferredResponseLanguageBehavior: 'mirror-input-when-supported',
      fallbackLanguage: 'de',
    });
    expect(defaults.modality).toEqual({
      primaryInputModality: 'text',
      secondaryInputModalities: ['voice'],
      preferredOutputModality: 'text',
      voiceFirst: false,
    });
    expect(defaults.sessionGuidance).toMatchObject({
      maxTurns: 30,
      maxMinutes: 30,
      warningAtTurnCount: 24,
      warningAtElapsedMinutes: 24,
      compressionAtTurnCount: 12,
      retainedRecentTurnCount: 6,
      inactivityTimeoutMinutes: 10,
    });
    expect(defaults.presentation).toEqual({
      developmentalBand: 'older',
      density: 'structured',
      safeTopicPreviewCount: 6,
    });
  });

  it('creates age profiles with channel-specific spoken response preference', () => {
    expect(createDefaultAgeProfile('age-7', { channel: 'voice' })).toMatchObject({
      kind: 'age-7',
      spokenResponsePreferred: true,
    });
    expect(createDefaultAgeProfile('age-7', { channel: 'text' })).toMatchObject({
      kind: 'age-7',
      spokenResponsePreferred: false,
    });
    expect(createDefaultAgeProfile('age-12', { channel: 'voice' })).toMatchObject(
      {
        kind: 'age-12',
        spokenResponsePreferred: true,
      },
    );
    expect(createDefaultAgeProfile('age-12', { channel: 'text' })).toMatchObject({
      kind: 'age-12',
      spokenResponsePreferred: false,
    });
  });

  it('returns a defensive language policy copy for generated age profiles', () => {
    const first = createDefaultAgeProfile('age-7');
    const second = createDefaultAgeProfile('age-7');

    expect(first).not.toBe(second);
    expect(first.languagePolicy).not.toBe(second.languagePolicy);
    expect(first.languagePolicy.supportedLanguages).not.toBe(
      second.languagePolicy.supportedLanguages,
    );
    expect(first.languagePolicy.supportedLanguages).toEqual(['ru', 'de']);
  });
});
