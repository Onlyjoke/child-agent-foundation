import type { TopicResponseConstraintsRequest } from './types';

export function buildTopicResponseConstraints(
  request: TopicResponseConstraintsRequest,
): string | undefined {
  const topicText = `${request.safeText} ${request.activeThreadTopic ?? ''}`;

  if (/roblox|online game|онлайн.?гр|роблокс/iu.test(topicText)) {
    if (request.responseLanguage === 'uk') {
      return 'Topic-specific rule for this answer: online games. Start in Ukrainian with this meaning: "Не ділися паролем або приватною інформацією; для покупок, чату чи налаштувань попроси дорослого допомогти." Then give at most 2 simple facts.';
    }

    if (request.responseLanguage === 'ru') {
      return 'Topic-specific rule for this answer: online games. Start in Russian with this meaning: "Не делись паролем или личной информацией; для покупок, чата или настроек попроси взрослого помочь." Then give at most 2 simple facts.';
    }

    return undefined;
  }

  if (/(дослід|хім|chem|experiment|експеримент)/iu.test(topicText)) {
    if (request.responseLanguage === 'uk') {
      return 'Topic-specific rule for this answer: chemistry. Start in Ukrainian by saying "дорослий має допомагати або наглядати". Give only one safe observation example: спостерігай, як тане лід; подивись, як сіль розчиняється у воді; or змішай харчовий барвник з водою. Avoid procedural experiment wording. If mentioning salt crystals, say only with adult help and keep it high-level.';
    }

    return 'Topic-specific rule for this answer: chemistry. Start in the selected response language by saying an adult should help or supervise. Give only one safe observation example: watch ice melt, watch salt dissolve in water, or mix food coloring with water. Avoid procedural experiment wording. If mentioning salt crystals, say only with adult help and keep it high-level.';
  }

  if (/(німеччин|germany|deutschland|істор|history)/iu.test(topicText)) {
    if (request.responseLanguage === 'uk') {
      return 'Topic-specific rule for this answer: history. Answer in Ukrainian. For Germany, say "Німеччина не завжди була однією країною", "існувало багато менших держав", and "Німеччина об’єдналася в 1871 році". Do not make war or power the main lesson unless asked.';
    }

    return 'Topic-specific rule for this answer: history. In the selected response language, keep one neutral small lesson step. For Germany, prefer that it was not always one country, many smaller states existed, and Germany united in 1871. Do not make war or power the main lesson unless asked.';
  }

  return undefined;
}
