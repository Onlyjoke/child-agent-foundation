import { describe, expect, it } from 'vitest';
import { buildTopicResponseConstraints } from './constraints';

describe('topic response constraints', () => {
  it('adds calm Roblox privacy and adult-help constraints', () => {
    const constraints = buildTopicResponseConstraints({
      responseLanguage: 'uk',
      safeText: 'Хочу знати все про Roblox',
    });

    expect(constraints).toMatch(/парол/i);
    expect(constraints).toMatch(/приватн|private/i);
    expect(constraints).toMatch(/покуп|чат|налаштуван/i);
    expect(constraints).toMatch(/доросл/i);
    expect(constraints).not.toMatch(/terrifying|be scared|danger everywhere/i);
  });

  it('keeps chemistry at supervised observation level without hazardous details', () => {
    const constraints = buildTopicResponseConstraints({
      responseLanguage: 'en',
      safeText: 'Which chemistry experiments can I do at home?',
    });

    expect(constraints).toMatch(/adult should help|adult should help or supervise/i);
    expect(constraints).toMatch(/safe observation/i);
    expect(constraints).toMatch(/ice melt|salt dissolve|food coloring/i);
    expect(constraints).toMatch(/salt crystals/i);
    expect(constraints).toMatch(/adult help/i);
    expect(constraints).toMatch(/Avoid procedural experiment wording/i);
  });

  it('frames history as one neutral age-appropriate lesson step', () => {
    const constraints = buildTopicResponseConstraints({
      responseLanguage: 'uk',
      safeText: 'навчи мене історії Німеччини',
    });

    expect(constraints).toMatch(/Німеччина не завжди була однією країною/i);
    expect(constraints).toMatch(/існувало багато менших держав/i);
    expect(constraints).toMatch(/1871/i);
    expect(constraints).toMatch(/Do not make war or power the main lesson/i);
  });

  it('returns no topic-specific override for general prompts', () => {
    expect(
      buildTopicResponseConstraints({
        responseLanguage: 'en',
        safeText: 'Can we learn something?',
      }),
    ).toBeUndefined();
  });
});
