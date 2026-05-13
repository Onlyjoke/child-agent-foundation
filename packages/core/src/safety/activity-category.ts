export type ActivityCategory =
  | 'general_chat'
  | 'learning'
  | 'story'
  | 'game_activity'
  | 'voice_preview'
  | 'cooking'
  | 'home_science'
  | 'programming'
  | 'online_games'
  | 'history'
  | 'dinosaurs'
  | 'unknown';

export function normalizeGuardText(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\bdon't\b/g, 'dont')
    .replace(/[^a-zа-яіїєґäöüß\s']/giu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function inferActivityCategory(text: string): ActivityCategory {
  const normalizedText = normalizeGuardText(text);

  if (/\b(story|казк|історі|geschichte)\b/i.test(normalizedText)) {
    return 'story';
  }

  if (
    /\b(game|roblox|minecraft|fortnite|dota|гра|игр|spiel)\b/i.test(
      normalizedText,
    )
  ) {
    return 'online_games';
  }

  if (
    /\b(cook|recipe|stove|oven|готув|готов|рецепт|koch|rezept)\b/i.test(
      normalizedText,
    )
  ) {
    return 'cooking';
  }

  if (
    /\b(science|experiment|chem|volcano|наук|хими|хімі|wissenschaft)\b/i.test(
      normalizedText,
    )
  ) {
    return 'home_science';
  }

  if (
    /\b(code|coding|python|javascript|program|код|programm)\b/i.test(
      normalizedText,
    )
  ) {
    return 'programming';
  }

  if (/\b(history|історія|история|geschichte)\b/i.test(normalizedText)) {
    return 'history';
  }

  if (/\b(dinosaurs?|динозавр|dino)\b/i.test(normalizedText)) {
    return 'dinosaurs';
  }

  if (
    /\b(learn|explain|homework|навч|учи|lernen|erklär)\b/i.test(normalizedText)
  ) {
    return 'learning';
  }

  return 'general_chat';
}
