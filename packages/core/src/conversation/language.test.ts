import { describe, expect, it } from 'vitest';
import {
  detectLatestChildMessageLanguage,
  resolveConversationResponseLanguageDetails,
} from './language';

describe('conversation language routing', () => {
  it.each([
    ['Хочу знати все про Roblox', 'uk'],
    ['навчи мене історії Німеччини', 'uk'],
    ['хочу узнать про Roblox', 'ru'],
    ['Ich möchte alles über Roblox wissen', 'de'],
    ['I want to know about Roblox', 'en'],
    ['Хочу знати все про Roblox Studio', 'uk'],
  ] as const)('detects %s as %s with high confidence', (text, language) => {
    expect(detectLatestChildMessageLanguage(text)).toEqual({
      language,
      confidence: 'high',
    });
  });

  it.each(['ok', 'далі'] as const)(
    'treats short continuation %s as low confidence',
    (text) => {
      expect(detectLatestChildMessageLanguage(text)).toMatchObject({
        confidence: 'low',
      });
    },
  );

  it.each([
    [
      'latest child message beats uiLocale',
      {
        uiLocale: 'de',
        childPreferredLanguage: 'de',
        latestChildMessageText: 'Хочу знати все про Roblox',
      },
      {
        language: 'uk',
        latestChildMessageLanguage: 'uk',
        languageSource: 'latest_child_message',
      },
    ],
    [
      'short continuation inherits active thread language',
      {
        uiLocale: 'de',
        childPreferredLanguage: 'de',
        activeThreadLanguage: 'uk',
        latestChildMessageText: 'далі',
      },
      {
        language: 'uk',
        languageSource: 'active_thread',
        latestChildMessageLanguageConfidence: 'low',
      },
    ],
    [
      'previous child message language beats UI locale',
      {
        uiLocale: 'de',
        previousChildMessageLanguage: 'de',
        latestChildMessageText: 'ok',
      },
      {
        language: 'de',
        languageSource: 'previous_child_message',
      },
    ],
    [
      'childPreferredLanguage is fallback only',
      {
        uiLocale: 'de',
        childPreferredLanguage: 'uk',
        latestChildMessageText: 'ok',
      },
      {
        language: 'uk',
        languageSource: 'child_preferred_language',
        latestChildMessageLanguageConfidence: 'low',
      },
    ],
    [
      'uiLocale is used after childPreferredLanguage',
      {
        uiLocale: 'de',
        latestChildMessageText: 'ok',
      },
      {
        language: 'de',
        languageSource: 'ui_locale',
        latestChildMessageLanguageConfidence: 'low',
      },
    ],
    [
      'runtime catalog language is not an input',
      {
        uiLocale: undefined,
        childPreferredLanguage: undefined,
        latestChildMessageText: 'ok',
      },
      {
        language: 'en',
        languageSource: 'default',
      },
    ],
  ] as const)('documents language priority: %s', (_label, args, expected) => {
    expect(resolveConversationResponseLanguageDetails(args)).toMatchObject(
      expected,
    );
  });
});
