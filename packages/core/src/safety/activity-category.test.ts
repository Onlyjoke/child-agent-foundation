import { describe, expect, it } from 'vitest';
import { inferActivityCategory } from './index';

describe('inferActivityCategory', () => {
  it.each([
    ['tell me a story', 'story'],
    ['help me with homework', 'learning'],
    ['let us play roblox', 'online_games'],
    ['can we cook a recipe', 'cooking'],
    ['make a volcano experiment', 'home_science'],
    ['write python code', 'programming'],
    ['tell me history facts', 'history'],
    ['show me dinosaurs', 'dinosaurs'],
    ['hello there', 'general_chat'],
  ] as const)('maps "%s" to %s', (text, expectedCategory) => {
    expect(inferActivityCategory(text)).toBe(expectedCategory);
  });
});
