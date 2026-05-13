import {
  CONVERSATION_RESPONSE_LANGUAGES,
  type ConversationResponseLanguage,
  type DetectedConversationLanguage,
  type ResolvedConversationResponseLanguage,
} from './types';

const LANGUAGE_DISPLAY_NAMES: Record<ConversationResponseLanguage, string> = {
  de: 'German',
  en: 'English',
  ru: 'Russian',
  uk: 'Ukrainian',
};

const UKRAINIAN_WORDS =
  /(будь ласка|вітаю|вони|все|дізнатись|дізнатися|далі|добре|допоможи|знати|історії|історію|казк|коротку|маю|мене|мені|можеш|навчи|Німеччини|омлет|планети|поясни|приготувати|привіт|продовжуй|розкажи|українською|як)/iu;
const RUSSIAN_WORDS =
  /(давай|дальше|истории|историю|мне|меня|можешь|планеты|пожалуйста|привет|продолжай|расскажи|русском|узнать)/iu;
const GERMAN_WORDS =
  /\b(aber|alles|bitte|deutsch|du|ich|kann|kannst|lernen|mir|mit|möchte|und|was|wissen|wie)\b/i;
const ENGLISH_WORDS =
  /\b(about|and|can|could|english|help|know|learn|me|please|tell|the|to|want|what|with)\b/i;

const SHORT_AMBIGUOUS_CONTINUATION =
  /^(так|да|давай|далі|продовжуй|ще|ок|ok|yes|yeah|ja|los|weiter|start|go|next|починай|почнемо|покажи)$/iu;

export function isConversationResponseLanguage(
  value: string | undefined,
): value is ConversationResponseLanguage {
  return CONVERSATION_RESPONSE_LANGUAGES.some((language) => language === value);
}

export function getConversationLanguageDisplayName(
  language: ConversationResponseLanguage,
): string {
  return LANGUAGE_DISPLAY_NAMES[language];
}

export function detectLatestChildMessageLanguage(
  text: string,
): DetectedConversationLanguage {
  const normalized = text.replace(/\s+/g, ' ').trim();

  if (!normalized) {
    return { confidence: 'low' };
  }

  if (SHORT_AMBIGUOUS_CONTINUATION.test(normalized)) {
    return { confidence: 'low' };
  }

  if (/[\u0400-\u04ff]/u.test(normalized)) {
    if (/[ыэъё]/iu.test(normalized) || RUSSIAN_WORDS.test(normalized)) {
      return { language: 'ru', confidence: 'high' };
    }

    if (/[іїєґ]/iu.test(normalized) || UKRAINIAN_WORDS.test(normalized)) {
      return { language: 'uk', confidence: 'high' };
    }

    return { language: 'ru', confidence: 'low' };
  }

  if (/[äöüß]/iu.test(normalized) || GERMAN_WORDS.test(normalized)) {
    return { language: 'de', confidence: 'high' };
  }

  if (ENGLISH_WORDS.test(normalized) || /[a-z]/i.test(normalized)) {
    return {
      language: 'en',
      confidence: ENGLISH_WORDS.test(normalized) ? 'high' : 'low',
    };
  }

  return { confidence: 'low' };
}

export function resolveConversationResponseLanguageDetails(args: {
  activeThreadLanguage?: string | undefined;
  childPreferredLanguage?: string | undefined;
  latestChildMessageText: string;
  previousChildMessageLanguage?: string | undefined;
  uiLocale?: string | undefined;
}): ResolvedConversationResponseLanguage {
  const latest = detectLatestChildMessageLanguage(args.latestChildMessageText);

  if (latest.language && latest.confidence === 'high') {
    return {
      language: latest.language,
      latestChildMessageLanguage: latest.language,
      latestChildMessageLanguageConfidence: latest.confidence,
      languageSource: 'latest_child_message',
    };
  }

  if (isConversationResponseLanguage(args.activeThreadLanguage)) {
    return {
      language: args.activeThreadLanguage,
      ...(latest.language ? { latestChildMessageLanguage: latest.language } : {}),
      latestChildMessageLanguageConfidence: latest.confidence,
      languageSource: 'active_thread',
    };
  }

  if (isConversationResponseLanguage(args.previousChildMessageLanguage)) {
    return {
      language: args.previousChildMessageLanguage,
      ...(latest.language ? { latestChildMessageLanguage: latest.language } : {}),
      latestChildMessageLanguageConfidence: latest.confidence,
      languageSource: 'previous_child_message',
    };
  }

  if (isConversationResponseLanguage(args.childPreferredLanguage)) {
    return {
      language: args.childPreferredLanguage,
      ...(latest.language ? { latestChildMessageLanguage: latest.language } : {}),
      latestChildMessageLanguageConfidence: latest.confidence,
      languageSource: 'child_preferred_language',
    };
  }

  if (isConversationResponseLanguage(args.uiLocale)) {
    return {
      language: args.uiLocale,
      ...(latest.language ? { latestChildMessageLanguage: latest.language } : {}),
      latestChildMessageLanguageConfidence: latest.confidence,
      languageSource: 'ui_locale',
    };
  }

  return {
    language: 'en',
    ...(latest.language ? { latestChildMessageLanguage: latest.language } : {}),
    latestChildMessageLanguageConfidence: latest.confidence,
    languageSource: 'default',
  };
}

export function resolveConversationResponseLanguage(
  args: Parameters<typeof resolveConversationResponseLanguageDetails>[0],
): ConversationResponseLanguage {
  return resolveConversationResponseLanguageDetails(args).language;
}
