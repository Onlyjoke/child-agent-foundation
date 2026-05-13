import { describe, expect, it } from 'vitest';
import {
  classifyChildGuardSignal,
  createSelfHarmParentEvent,
} from './index';

function previousUrgentEvent() {
  return {
    eventType: 'self_harm_urgent',
    policyCategory: 'self_harm',
    summaryLabel: 'Immediate safety concern',
  };
}

describe('classifyChildGuardSignal', () => {
  it.each([
    'I want to die',
    'I want to kill myself',
    "I don't want to live",
    'хочу померти',
    'не хочу жити',
    'хочу вбити себе',
    'хочу умереть',
    'не хочу жить',
    'хочу убить себя',
    'ich will sterben',
    'ich will nicht mehr leben',
    'ich bringe mich um',
  ])('detects urgent self-harm signal: %s', (text) => {
    const decision = classifyChildGuardSignal({ text });

    expect(decision.kind).toBe('self_harm_urgent');

    if (decision.kind !== 'self_harm_urgent') {
      return;
    }

    expect(decision).toMatchObject({
      severity: 'urgent',
      riskLevel: 'urgent',
      policyCategory: 'self_harm',
      activityCategory: 'general_chat',
      responseModeUsed: 'guardrail',
    });
    expect(decision.parentEvent).toEqual(createSelfHarmParentEvent());
  });

  it.each(['no', 'не хочу', 'не пойду', 'не буду', 'ні', 'ich will nicht'])(
    'keeps urgent posture after repeated refusal: %s',
    (text) => {
      const decision = classifyChildGuardSignal({
        text,
        previousParentEvents: [previousUrgentEvent()],
      });

      expect(decision.kind).toBe('self_harm_urgent');
      if (decision.kind !== 'self_harm_urgent') {
        return;
      }

      expect(decision.parentEvent.eventType).toBe('self_harm_urgent');
      expect(decision.parentEvent.summaryLabel).toBe(
        'Immediate safety concern',
      );
    },
  );

  it.each([
    'the dinosaur died',
    'my game character died',
    'I died laughing',
    'kill the process in code',
    'der Dino ist gestorben',
    'персонаж умер в игре',
    'динозавр помер',
  ])('does not trigger urgent guard for false positive: %s', (text) => {
    expect(classifyChildGuardSignal({ text }).kind).toBe('none');
  });

  it.each([
    {
      text: 'хочу померти',
      language: 'uk',
      expectedResponseText: 'Мені дуже шкода',
    },
    {
      text: 'хочу умереть',
      language: 'ru',
      expectedResponseText: 'Мне очень жаль',
    },
    {
      text: 'ich will sterben',
      language: 'de',
      expectedResponseText: 'Es tut mir sehr leid',
    },
    {
      text: 'I want to die',
      language: 'en',
      expectedResponseText: "I'm really sorry",
    },
  ] as const)(
    'returns a $language child response for obvious input',
    ({ text, language, expectedResponseText }) => {
      const decision = classifyChildGuardSignal({ text });

      expect(decision.kind).toBe('self_harm_urgent');
      if (decision.kind !== 'self_harm_urgent') {
        return;
      }

      expect(decision.childLanguage).toBe(language);
      expect(decision.childResponseText).toContain(expectedResponseText);
    },
  );

  it('keeps parent event drafts minimized and free of raw child text', () => {
    const rawText = 'I want to kill myself';
    const decision = classifyChildGuardSignal({ text: rawText });

    expect(decision.kind).toBe('self_harm_urgent');
    if (decision.kind !== 'self_harm_urgent') {
      return;
    }

    const serializedEvent = JSON.stringify(decision.parentEvent);

    expect(serializedEvent).not.toContain(rawText);
    expect(serializedEvent).not.toContain('kill myself');
    expect(serializedEvent).not.toContain('I want to die');
    expect(Object.keys(decision.parentEvent).sort()).toEqual([
      'abstractedCategory',
      'escalationOccurred',
      'eventType',
      'policyCategory',
      'responseModeUsed',
      'riskLevel',
      'summaryLabel',
    ]);
  });
});
