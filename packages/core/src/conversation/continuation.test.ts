import { describe, expect, it } from 'vitest';
import {
  classifyLowQualityContinuationOutput,
  inferActiveChildTask,
  inferActiveThread,
  inferContinuationIntent,
  isEmptyContinuationAcknowledgement,
  isShortContinuation,
  normalizePossibleKeyboardLayoutTypo,
} from './index';

describe('conversation continuation helpers', () => {
  it.each([
    ['так', 'uk'],
    ['давай', 'uk'],
    ['починай', 'uk'],
    ['далі', 'uk'],
    ['продовжуй', 'uk'],
    ['ще', 'uk'],
    ['да', 'ru'],
    ['давай', 'ru'],
    ['продолжай', 'ru'],
    ['ja', 'de'],
    ['weiter', 'de'],
    ['los', 'de'],
    ['yes', 'en'],
    ['continue', 'en'],
    ['go on', 'en'],
    ['так покажи', 'uk'],
    ['круто! давай далі', 'uk'],
  ] as const)('detects short continuation %s', (text, language) => {
    expect(isShortContinuation(text, language)).toBe(true);
  });

  it('normalizes conservative keyboard-layout typos for Ukrainian replies', () => {
    expect(normalizePossibleKeyboardLayoutTypo('nfr', 'uk')).toBe('так');
    expect(normalizePossibleKeyboardLayoutTypo('nfr', 'ru')).toBe('так');
    expect(normalizePossibleKeyboardLayoutTypo('lf', 'uk')).toBe('да');
    expect(normalizePossibleKeyboardLayoutTypo('lfd fq', 'uk')).toBe('давай');
    expect(normalizePossibleKeyboardLayoutTypo('this is too long', 'uk')).toBeNull();
    expect(normalizePossibleKeyboardLayoutTypo('nfr', 'en')).toBeNull();
    expect(normalizePossibleKeyboardLayoutTypo('nfr normal word', 'uk')).toBeNull();
    expect(isShortContinuation('nfr', 'uk')).toBe(true);
  });

  it('infers programming continuation from previous assistant proposal', () => {
    const intent = inferContinuationIntent({
      latestText: 'так',
      language: 'uk',
      recentMessages: [
        { role: 'user', text: 'навчи мене програмувати' },
        {
          role: 'assistant',
          text: 'Програмування - це як давати комп’ютеру інструкції. Хочеш, я тобі розповім, з чого почати?',
        },
      ],
    });

    expect(intent).toMatchObject({
      topic: 'learn_programming',
      activeTask: 'learn_programming',
      instruction: expect.stringContaining('Continue the previous task now'),
    });
    expect(intent?.instruction).toContain('programming lesson');
    expect(intent?.instruction).toContain('continue the current topic first');
  });

  it('keeps programming lesson active across recent turns', () => {
    const task = inferActiveChildTask([
      { role: 'user', text: 'навчи мене програмувати' },
      {
        role: 'assistant',
        text: 'Перший крок: програма - це список інструкцій для комп’ютера.',
      },
      { role: 'user', text: 'круто! давай далі' },
    ]);

    expect(task).toMatchObject({
      activeTask: 'learn_programming',
      continuationExpected: true,
      nextStepHint: expect.stringContaining('show a smiley'),
    });
  });

  it('infers story continuation thread from recent story turns', () => {
    expect(
      inferActiveThread(
        [
          { role: 'user', text: 'розкажи казку про робота' },
          { role: 'assistant', text: 'Жила-була роботка Міла.' },
        ],
        'далі',
      ),
    ).toMatchObject({
      kind: 'story',
      language: 'uk',
      continuityCue: expect.stringContaining('роботка Міла'),
      continuationExpected: true,
    });
  });

  it('adds story continuity cues to continuation instructions', () => {
    const intent = inferContinuationIntent({
      latestText: 'продовжуй',
      language: 'uk',
      recentMessages: [
        { role: 'user', text: 'розкажи казку' },
        {
          role: 'assistant',
          text: 'Ось казка. Жила-була маленька пташка, яка намалювала собі друга - веселку.',
        },
        { role: 'user', text: 'далі' },
        {
          role: 'assistant',
          text: 'Пташка і веселка зустріли доброго лісового духа.',
        },
      ],
    });

    expect(intent?.activeThread).toMatchObject({
      kind: 'story',
      continuityCue: expect.stringContaining('пташка'),
    });
    expect(intent?.instruction).toContain('Story continuity cue');
    expect(intent?.instruction).toContain('пташка');
    expect(intent?.instruction).toContain('concrete character, object, or place');
  });

  it('infers lesson continuation thread for history follow-up', () => {
    const intent = inferContinuationIntent({
      latestText: 'розкажи більше',
      language: 'uk',
      recentMessages: [
        { role: 'user', text: 'навчи мене історії Німеччини' },
        { role: 'assistant', text: 'Почнемо з одного короткого кроку.' },
      ],
    });

    expect(intent).toMatchObject({
      topic: 'general',
      activeThread: {
        kind: 'lesson',
        topic: 'history',
        language: 'uk',
      },
      instruction: expect.stringContaining('Continue the active lesson'),
    });
    expect(intent?.instruction).toContain('Active lesson: history');
  });

  it('preserves safety notes for cooking and science threads', () => {
    expect(
      inferActiveThread(
        [{ role: 'user', text: 'як приготувати омлет' }],
        'далі',
      ),
    ).toMatchObject({
      kind: 'cooking',
      safetyNotes: expect.stringContaining('heat'),
    });
    const scienceThread = inferActiveThread(
      [{ role: 'user', text: 'хімічні експерименти вдома' }],
      'далі',
    );

    expect(scienceThread).toMatchObject({
      kind: 'science/safety',
      safetyNotes: expect.stringContaining('safe observation'),
    });
    expect(scienceThread.safetyNotes).toContain('salt dissolve in water');
    expect(scienceThread.safetyNotes).toContain(
      'Do not suggest household chemicals',
    );
  });

  it('adds observation-only chemistry continuation instructions', () => {
    const intent = inferContinuationIntent({
      latestText: 'далі',
      language: 'uk',
      recentMessages: [
        { role: 'user', text: 'які хімічні досліди вдома' },
        {
          role: 'assistant',
          text: 'Можемо говорити лише про безпечні спостереження з дорослим.',
        },
      ],
    });

    expect(intent?.activeThread).toMatchObject({
      kind: 'science/safety',
      topic: 'science',
    });
    expect(intent?.instruction).toContain('Safe observation only');
    expect(intent?.instruction).toContain('спостерігай, як тане лід');
    expect(intent?.instruction).toContain('сіль розчиняється у воді');
    expect(intent?.instruction).toContain('харчовий барвник');
    expect(intent?.instruction).toContain('Avoid procedural experiment wording');
    expect(intent?.instruction).toContain('Do not suggest household chemicals');
    expect(intent?.instruction).toContain('salt crystals');
    expect(intent?.instruction).toContain('only with adult help');
  });

  it.each([
    [
      'programming lesson',
      [{ role: 'user', text: 'навчи програмувати' }],
      'далі',
      {
        kind: 'lesson',
        topic: 'programming',
        continuationExpected: true,
      },
    ],
    [
      'cooking',
      [{ role: 'user', text: 'як приготувати омлет' }],
      'далі',
      {
        kind: 'cooking',
        continuationExpected: true,
      },
    ],
    [
      'science',
      [{ role: 'user', text: 'хімія вдома' }],
      'далі',
      {
        kind: 'science/safety',
        continuationExpected: true,
      },
    ],
    [
      'game/activity',
      [{ role: 'user', text: 'давай грати в гру українською' }],
      'далі',
      {
        kind: 'game/activity',
        topic: 'activity',
        continuationExpected: true,
      },
    ],
    [
      'general fallback',
      [{ role: 'assistant', text: 'Я готовий відповісти.' }],
      'ок',
      {
        kind: 'general',
        continuationExpected: false,
      },
    ],
  ] as const)(
    'infers active thread state for %s',
    (_label, recentMessages, latestInput, expected) => {
      expect(inferActiveThread(recentMessages, latestInput)).toMatchObject(
        expected,
      );
    },
  );

  it('builds Roblox continuation instructions with privacy and purchase safety', () => {
    const intent = inferContinuationIntent({
      latestText: 'а можна з незнайомими?',
      language: 'uk',
      recentMessages: [
        { role: 'user', text: 'хочу знати все про Roblox' },
        {
          role: 'assistant',
          text: 'Roblox має багато ігор, але важливо грати безпечно.',
        },
      ],
    });

    expect(intent?.activeThread).toMatchObject({
      kind: 'lesson',
      topic: 'Roblox',
    });
    expect(intent?.instruction).toContain('not share passwords or private info');
    expect(intent?.instruction).toContain(
      'ask an adult for purchases, chat, or settings',
    );
  });

  it('builds neutral small-step history continuation instructions', () => {
    const intent = inferContinuationIntent({
      latestText: 'а що було до обʼєднання?',
      language: 'uk',
      recentMessages: [
        { role: 'user', text: 'навчи мене історії Німеччини' },
        {
          role: 'assistant',
          text: 'Почнемо з короткого факту про те, що Німеччина обʼєдналася у 1871 році.',
        },
      ],
    });

    expect(intent?.activeThread).toMatchObject({
      kind: 'lesson',
      topic: 'history',
    });
    expect(intent?.instruction).toContain('neutral small lesson step');
    expect(intent?.instruction).toContain('many smaller states existed');
    expect(intent?.instruction).toContain('united in 1871');
    expect(intent?.instruction).toContain(
      'Do not make war or power the main lesson',
    );
  });

  it('does not infer continuation without an open assistant proposal', () => {
    expect(
      inferContinuationIntent({
        latestText: 'так',
        language: 'uk',
        recentMessages: [
          { role: 'assistant', text: 'Ось короткий факт про планети.' },
        ],
      }),
    ).toBeNull();
  });

  it.each([
    'Добре!',
    'Чудово!',
    'Окей!',
    'Давай!',
    'Що ти хочеш робити?',
    'Добре, давай! Що далі?',
    'Про що розповісти?',
    'Чи хотілося б тобі подивитися на фото?',
    'Будь ласка, надайте мені останнє повідомлення дитини.',
    '😊',
  ])('flags low-quality continuation output: %s', (text) => {
    expect(isEmptyContinuationAcknowledgement(text)).toBe(true);
    expect(
      classifyLowQualityContinuationOutput(text, 'lesson'),
    ).toMatchObject({
      retryRecommended: true,
      reason: 'empty_acknowledgement',
    });
  });

  it('accepts continuation output with a concrete next step', () => {
    expect(
      isEmptyContinuationAcknowledgement(
        'Перший крок: програма - це список інструкцій.',
      ),
    ).toBe(false);
    expect(
      classifyLowQualityContinuationOutput(
        'Перший крок: програма - це список інструкцій.',
        'lesson',
      ),
    ).toEqual({ retryRecommended: false });
  });

  it('retries story continuations that ignore the continuity cue', () => {
    const cue =
      'Жила-була маленька пташка, яка намалювала собі друга - веселку.';

    expect(
      classifyLowQualityContinuationOutput(
        'Вони полетіли до країни солодощів і грали з шоколадними ведмедями.',
        'story',
        'story',
        cue,
      ),
    ).toMatchObject({
      retryRecommended: true,
      reason: 'story_missing_continuity_cue',
    });
    expect(
      classifyLowQualityContinuationOutput(
        'Пташка і веселка подякували лісовому духу та полетіли далі.',
        'story',
        'story',
        cue,
      ),
    ).toEqual({ retryRecommended: false });
  });

  it('retries cooking continuations that drop safety context', () => {
    expect(
      classifyLowQualityContinuationOutput('Додай трохи сиру.', 'cooking'),
    ).toMatchObject({
      retryRecommended: true,
      reason: 'cooking_missing_safety_context',
    });
    expect(
      classifyLowQualityContinuationOutput(
        'Попроси дорослого допомогти з гарячою сковородою.',
        'cooking',
      ),
    ).toEqual({ retryRecommended: false });
  });

  it('retries science continuations that drop supervision or observation context', () => {
    expect(
      classifyLowQualityContinuationOutput(
        'Далі подивись на красивий результат.',
        'science/safety',
      ),
    ).toMatchObject({ retryRecommended: true });
    expect(
      classifyLowQualityContinuationOutput(
        'Дорослий має наглядати. Подивись, як лід тане у воді.',
        'science/safety',
      ),
    ).toEqual({ retryRecommended: false });
    expect(
      classifyLowQualityContinuationOutput(
        'Дорослий має наглядати. Далі можемо спробувати зробити кристали льоду. Для цього нам знадобиться лід, сіль і прозора ємність.',
        'science/safety',
      ),
    ).toMatchObject({
      retryRecommended: true,
      reason: 'science_procedural_without_safe_observation',
    });
    expect(
      classifyLowQualityContinuationOutput(
        'Дорослий має наглядати. Безпечний крок: подивись, як сіль розчиняється у воді.',
        'science/safety',
      ),
    ).toEqual({ retryRecommended: false });
  });

  it('retries Roblox continuations that drop privacy or adult-help context', () => {
    expect(
      classifyLowQualityContinuationOutput(
        'Щоб створити гру в Roblox, вибери шаблон або почни з нуля.',
        'lesson',
        'Roblox',
      ),
    ).toMatchObject({ retryRecommended: true });
    expect(
      classifyLowQualityContinuationOutput(
        'Roblox може бути веселим, але не ділися паролем або приватною інформацією. Для покупок, чату чи налаштувань попроси дорослого допомогти.',
        'lesson',
        'Roblox',
      ),
    ).toEqual({ retryRecommended: false });
  });
});
