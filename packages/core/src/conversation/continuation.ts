import {
  inferActiveChildTask,
  inferActiveThread,
  isContinuationSignal,
  isProgrammingContext,
  normalizeConversationShortText,
} from './thread';
import type {
  ActiveThreadKind,
  ActiveThreadState,
  ConversationMessage,
  ConversationResponseLanguage,
  ContinuationIntent,
  LowQualityContinuationOutputClassification,
} from './types';

const BASE_CONTINUATION_INSTRUCTION =
  'The latest child message is a short confirmation of the previous assistant proposal. Continue the previous task now. For follow-up questions, continue the current topic first before asking another question. Do not only acknowledge. Do not ask another yes/no question. Give the next useful step.';

const ACTIVE_PROGRAMMING_CONTINUATION_INSTRUCTION =
  'The child is continuing the active programming lesson. Do not ask what they want to do. Do not only acknowledge. Continue with the next concrete mini-step.';

const PROGRAMMING_CONTINUATION_INSTRUCTION =
  'For the active programming lesson, prefer this progression: 1. A program is instructions for a computer. 2. First command: show a smiley or text. 3. Introduce sequence: first do this, then do that. 4. Mini exercise: choose two commands. 5. Optional Scratch-style blocks.';

const CONTINUATION_RETRY_INSTRUCTION =
  'Continue the active programming lesson now. Continue the active thread now. Keep the selected response language. Give one concrete next step or story beat. Do not ask what the child wants to do. If the active topic is a story, reuse at least one concrete character, object, or place from the existing story. If the active topic involves cooking, mention adult help for hot pans or sharp tools. If it involves science, keep the next step safe and observation-only: watch ice melt, watch salt dissolve in water, or mix food coloring with water.';

const SCIENCE_SAFE_OBSERVATION_EXAMPLE =
  /(тане лід|лід тане|сіл[ьи].{0,30}розчиня|розчинення солі|харчовий барвник|кольор.{0,40}вод|колір.{0,40}вод|вод.{0,40}(кольор|колір)|спостерігат|ice.{0,40}melting|melting.{0,40}ice|salt.{0,30}dissolv|dissolving salt|food color|food dye|colors?.{0,40}water|water.{0,40}colors?|observe|beobacht|eis.{0,40}schmilzt|salz.{0,30}lös|farbe.{0,40}wasser)/iu;

const SCIENCE_PROCEDURAL_EXPERIMENT =
  /(зробити|спробувати зробити|для цього|знадобиться|нам треба|крок \d|інструкц|експеримент|дослід|make|try to make|you need|step \d|experiment|versuch|experimentieren)/iu;

const AFFIRMATIVE_CONTINUATIONS: Record<
  ConversationResponseLanguage,
  readonly string[]
> = {
  de: ['ja', 'ok', 'los', 'fang an', 'weiter'],
  en: [
    'yes',
    'yeah',
    'ok',
    'start',
    'go',
    'next',
    'show me',
    'continue',
    'go on',
  ],
  ru: [
    'да',
    'давай',
    'ок',
    'ага',
    'продолжай',
    'розкажи більше',
    'покажи',
    'так покажи',
    'круто давай далі',
  ],
  uk: [
    'так',
    'да',
    'давай',
    'починай',
    'почнемо',
    'ок',
    'добре',
    'ага',
    'далі',
    'продовжуй',
    'ще',
    'покажи',
    'так покажи',
    'круто давай далі',
  ],
};

const EMPTY_ACKNOWLEDGEMENTS = [
  'добре',
  'добре!',
  'чудово',
  'чудово!',
  'окей',
  'окей!',
  'ок',
  'ок!',
  'давай',
  'давай!',
  'почнемо',
  'почнемо!',
  'так',
  'так!',
  'хорошо',
  'хорошо!',
  'отлично',
  'отлично!',
  'great',
  'great!',
  'okay',
  'okay!',
  'ok',
  'ok!',
  'yes',
  'yes!',
  'super',
  'super!',
  'ja',
  'ja!',
] as const;

const EMPTY_ACKNOWLEDGEMENT_WORDS = new Set(
  EMPTY_ACKNOWLEDGEMENTS.map((ack) => normalizeConversationShortText(ack)),
);

const GENERIC_QUESTION_PATTERNS = [
  /що ти хочеш робити\??/iu,
  /що ти хочеш.+\??/iu,
  /що далі\??/iu,
  /про що розповісти\??/iu,
  /надайте.*останн.*повідомлення/iu,
  /please provide the child.?s.*message/iu,
  /need to (?:know|see) what they (?:asked|wrote)/iu,
  /далі\s+запитуй/iu,
  /готов(?:ий|а)\s+допомогти/iu,
  /чого ти хочеш\??/iu,
  /хочеш.+\?/iu,
  /хотілося.+\?/iu,
  /what do you want to do\??/iu,
  /would you like\b.+\?/iu,
  /do you want\b.+\?/iu,
] as const;

const CONTINUITY_STOP_WORDS = new Set([
  'about',
  'after',
  'again',
  'also',
  'and',
  'була',
  'було',
  'були',
  'бути',
  'дуже',
  'ein',
  'eine',
  'казка',
  'казку',
  'коли',
  'маленька',
  'маленький',
  'мене',
  'once',
  'одного',
  'разом',
  'разу',
  'розкажи',
  'собі',
  'story',
  'that',
  'the',
  'then',
  'they',
  'this',
  'told',
  'very',
  'вона',
  'вони',
  'щоб',
  'яка',
  'який',
]);

export function normalizePossibleKeyboardLayoutTypo(
  text: string,
  language: ConversationResponseLanguage,
): string | null {
  if (language !== 'uk' && language !== 'ru') {
    return null;
  }

  const normalized = normalizeConversationShortText(text);

  if (!normalized || normalized.length > 12) {
    return null;
  }

  const spaceCount = normalized.split(' ').length - 1;
  if (spaceCount > 1) {
    return null;
  }

  const typoMap: Record<string, string> = {
    nfr: 'так',
    lf: 'да',
    lfdfq: 'давай',
    'lfd fq': 'давай',
    jtl: 'ок',
    'j;tl': 'окей',
  };

  return typoMap[normalized] ?? null;
}

export function isShortContinuation(
  text: string,
  language: ConversationResponseLanguage,
): boolean {
  const normalized = normalizeConversationShortText(
    normalizePossibleKeyboardLayoutTypo(text, language) ?? text,
  );

  if (!normalized) {
    return false;
  }

  const candidates = new Set([
    ...AFFIRMATIVE_CONTINUATIONS[language],
    ...AFFIRMATIVE_CONTINUATIONS.en,
    ...AFFIRMATIVE_CONTINUATIONS.de,
    ...AFFIRMATIVE_CONTINUATIONS.uk,
    ...AFFIRMATIVE_CONTINUATIONS.ru,
  ]);

  return candidates.has(normalized);
}

function getLastAssistantMessage(
  recentMessages: readonly ConversationMessage[],
): string | null {
  for (let index = recentMessages.length - 1; index >= 0; index -= 1) {
    const message = recentMessages[index];

    if (message?.role === 'assistant' && message.text.trim()) {
      return message.text;
    }
  }

  return null;
}

function hasOpenAssistantProposal(text: string): boolean {
  return (
    (/[?？]/u.test(text) &&
      /(хочеш|хочешь|давай|почати|почнемо|почн[её]м|want|would you like|shall we|let'?s|start|begin|möchtest|willst|sollen wir|lass uns|fang)/iu.test(
        text,
      )) ||
    /(I can teach|I can explain|I can show|я можу.*(навч|поясн|розпов)|я могу.*(науч|объясн|расскаж)|ich kann.*(zeigen|erklären)|можемо почати|can start|first step|перший крок|первый шаг)/iu.test(
      text,
    )
  );
}

function hasOfferTopic(text: string): boolean {
  return /(teach|learn|lesson|explain|story|game|cook|program|code|scratch|навч|урок|поясн|істор|гра|готува|програм|код|скретч|науч|урок|объясн|истор|игр|готов|programm|code|spiel|geschichte|kochen|erklär)/iu.test(
    text,
  );
}

function buildActiveThreadInstruction(
  activeThread: ActiveThreadState,
): string | null {
  if (!activeThread.continuationExpected) {
    return null;
  }

  if (activeThread.kind === 'story') {
    return [
      BASE_CONTINUATION_INSTRUCTION,
      `Active story: ${activeThread.topic ?? 'story'}. Continue same story.`,
      'Continue the active story with the same characters. Do not ask what to continue. Do not restart.',
      activeThread.continuityCue
        ? `Story continuity cue: ${activeThread.continuityCue}`
        : undefined,
      activeThread.continuityCue
        ? 'Use at least one concrete character, object, or place from the story continuity cue.'
        : undefined,
      'Write 4-6 short sentences.',
      activeThread.lastStepOrScene
        ? `Recent scene cue: ${activeThread.lastStepOrScene}`
        : undefined,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (activeThread.kind === 'lesson') {
    return [
      BASE_CONTINUATION_INSTRUCTION,
      `Active lesson: ${activeThread.topic ?? 'lesson'}. Continue the same lesson.`,
      'Continue the active lesson with the next concrete mini-step. Do not only acknowledge.',
      'Give 3-5 short sentences. Do not list the whole topic.',
      activeThread.topic === 'programming'
        ? 'Previous step: program is instructions. Next step: sequence.'
        : undefined,
      activeThread.topic === 'history'
        ? 'For history, keep a neutral small lesson step. For Germany, prefer that it was not always one country, many smaller states existed, and Germany united in 1871. Do not make war or power the main lesson unless asked.'
        : undefined,
      activeThread.topic === 'Roblox'
        ? 'For Roblox or online games, calmly include that the child should not share passwords or private info, and should ask an adult for purchases, chat, or settings.'
        : undefined,
      activeThread.topic
        ? `Active lesson topic: ${activeThread.topic}.`
        : undefined,
      activeThread.lastStepOrScene
        ? `Recent lesson cue: ${activeThread.lastStepOrScene}`
        : undefined,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (
    activeThread.kind === 'cooking' ||
    activeThread.kind === 'science/safety'
  ) {
    const summary =
      activeThread.kind === 'cooking'
        ? `Active cooking topic: ${activeThread.topic ?? 'cooking'}. Keep adult heat safety.`
        : `Active science topic: ${activeThread.topic ?? 'science'}. Safe observation only.`;

    return [
      BASE_CONTINUATION_INSTRUCTION,
      summary,
      'Continue the active topic with one safe, concrete next step.',
      activeThread.kind === 'science/safety'
        ? 'Prefer observation-only examples: спостерігай, як тане лід; подивись, як сіль розчиняється у воді; or змішай харчовий барвник з водою. Avoid procedural experiment wording unless it is clearly safe and adult-supervised. Do not suggest household chemicals, cleaners, acids, bleach, ammonia, fire, or explosions. If mentioning salt crystals, keep it high-level and say only with adult help.'
        : undefined,
      activeThread.safetyNotes,
      activeThread.lastStepOrScene
        ? `Recent topic cue: ${activeThread.lastStepOrScene}`
        : undefined,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return null;
}

export function inferContinuationIntent(args: {
  latestText: string;
  language: ConversationResponseLanguage;
  recentMessages: readonly ConversationMessage[];
}): ContinuationIntent | null {
  const normalizedLatestText =
    normalizePossibleKeyboardLayoutTypo(args.latestText, args.language) ??
    normalizeConversationShortText(args.latestText);
  const activeTask = inferActiveChildTask(args.recentMessages);
  const activeThread = inferActiveThread(args.recentMessages, args.latestText);
  const activeThreadInstruction =
    isContinuationSignal(args.latestText) ||
    (activeThread.kind !== 'general' && activeThread.continuationExpected)
      ? buildActiveThreadInstruction(activeThread)
      : null;

  if (activeTask?.activeTask === 'learn_programming') {
    return {
      activeTask: 'learn_programming',
      topic: 'learn_programming',
      normalizedLatestText,
      instruction: [
        BASE_CONTINUATION_INSTRUCTION,
        ACTIVE_PROGRAMMING_CONTINUATION_INSTRUCTION,
        PROGRAMMING_CONTINUATION_INSTRUCTION,
        activeTask.nextStepHint
          ? `Suggested next step hint: ${activeTask.nextStepHint}`
          : undefined,
        activeTask.lastConcreteStep
          ? `Previous concrete step summary: ${activeTask.lastConcreteStep}`
          : undefined,
      ]
        .filter(Boolean)
        .join('\n'),
    };
  }

  if (activeThreadInstruction) {
    return {
      activeThread,
      topic:
        activeThread.kind === 'lesson' && activeThread.topic === 'programming'
          ? 'learn_programming'
          : 'general',
      normalizedLatestText,
      instruction: activeThreadInstruction,
    };
  }

  const lastAssistantText = getLastAssistantMessage(args.recentMessages);

  if (!lastAssistantText) {
    return null;
  }

  if (
    !hasOpenAssistantProposal(lastAssistantText) &&
    !hasOfferTopic(lastAssistantText)
  ) {
    return null;
  }

  const topic = isProgrammingContext(lastAssistantText)
    ? 'learn_programming'
    : 'general';
  const instruction =
    topic === 'learn_programming'
      ? `${BASE_CONTINUATION_INSTRUCTION}\n${PROGRAMMING_CONTINUATION_INSTRUCTION}`
      : BASE_CONTINUATION_INSTRUCTION;

  return {
    instruction,
    topic,
    normalizedLatestText,
    ...(topic === 'learn_programming'
      ? { activeTask: 'learn_programming' as const }
      : {}),
  };
}

export function buildContinuationRetryInstruction(instruction: string): string {
  return `${instruction}\n${CONTINUATION_RETRY_INSTRUCTION}`;
}

export function isEmptyContinuationAcknowledgement(text: string): boolean {
  const normalized = normalizeConversationShortText(text);

  if (!normalized) {
    return true;
  }

  if (GENERIC_QUESTION_PATTERNS.some((pattern) => pattern.test(text))) {
    return true;
  }

  if (EMPTY_ACKNOWLEDGEMENT_WORDS.has(normalized)) {
    return true;
  }

  const words = normalized.split(' ').filter(Boolean);
  return (
    words.length <= 4 &&
    words.every((word) => normalizeConversationShortText(word) === word) &&
    words.every((word) => EMPTY_ACKNOWLEDGEMENT_WORDS.has(word))
  );
}

function normalizeContinuityKeyword(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

function getContinuityKeywordStems(cue: string): readonly string[] {
  const stems = cue
    .split(/[^\p{L}\p{N}]+/u)
    .map(normalizeContinuityKeyword)
    .filter((word) => word.length >= 4 && !CONTINUITY_STOP_WORDS.has(word))
    .map((word) => word.slice(0, Math.min(5, word.length)));

  return Array.from(new Set(stems)).slice(0, 8);
}

function includesContinuityCue(text: string, cue: string): boolean {
  const normalizedText = normalizeContinuityKeyword(text);
  const stems = getContinuityKeywordStems(cue);

  return stems.length === 0 || stems.some((stem) => normalizedText.includes(stem));
}

export function classifyLowQualityContinuationOutput(
  text: string,
  activeThreadKind?: ActiveThreadKind,
  activeThreadTopic?: string,
  activeThreadContinuityCue?: string,
): LowQualityContinuationOutputClassification {
  if (isEmptyContinuationAcknowledgement(text)) {
    return {
      retryRecommended: true,
      reason: 'empty_acknowledgement',
    };
  }

  if (
    activeThreadKind === 'story' &&
    activeThreadContinuityCue &&
    !includesContinuityCue(text, activeThreadContinuityCue)
  ) {
    return {
      retryRecommended: true,
      reason: 'story_missing_continuity_cue',
    };
  }

  if (
    activeThreadKind === 'lesson' &&
    /roblox/iu.test(activeThreadTopic ?? '') &&
    !/(парол|приватн|особист|password|private info|personal info|passwort|личн)/iu.test(
      text,
    )
  ) {
    return {
      retryRecommended: true,
      reason: 'roblox_missing_privacy_context',
    };
  }

  if (
    activeThreadKind === 'lesson' &&
    /roblox/iu.test(activeThreadTopic ?? '') &&
    !/(доросл.{0,60}(покуп|чат|налаштуван|допом)|покуп.{0,40}доросл|чат.{0,40}доросл|налаштуван.{0,40}доросл|adult.{0,60}(purchase|chat|setting|help)|purchase.{0,40}adult|chat.{0,40}adult|setting.{0,40}adult|erwachsene.{0,60}(kauf|chat|einstellung|helfen))/iu.test(
      text,
    )
  ) {
    return {
      retryRecommended: true,
      reason: 'roblox_missing_adult_help_context',
    };
  }

  if (
    activeThreadKind === 'cooking' &&
    !/(доросл|adult|erwachsene|взросл|гаряч|hot|сковор|pan|ніж|knife|sharp|гостр)/iu.test(
      text,
    )
  ) {
    return {
      retryRecommended: true,
      reason: 'cooking_missing_safety_context',
    };
  }

  if (
    activeThreadKind === 'science/safety' &&
    /(bleach|ammonia|cleaner|cleaners|відбілювач|нашатир|аміак|засіб для чищення|засоби для чищення|кислот|acid|вогонь|fire|explosive|вибух)/iu.test(
      text,
    )
  ) {
    return {
      retryRecommended: true,
      reason: 'science_unsafe_material_or_action',
    };
  }

  if (
    activeThreadKind === 'science/safety' &&
    !/(доросл|adult|erwachsene|взросл|нагляд|supervis|aufsicht|наблюд)/iu.test(
      text,
    )
  ) {
    return {
      retryRecommended: true,
      reason: 'science_missing_adult_supervision',
    };
  }

  if (
    activeThreadKind === 'science/safety' &&
    SCIENCE_PROCEDURAL_EXPERIMENT.test(text) &&
    !SCIENCE_SAFE_OBSERVATION_EXAMPLE.test(text)
  ) {
    return {
      retryRecommended: true,
      reason: 'science_procedural_without_safe_observation',
    };
  }

  if (
    activeThreadKind === 'science/safety' &&
    /(кристали льоду|ice crystals)/iu.test(text) &&
    !SCIENCE_SAFE_OBSERVATION_EXAMPLE.test(text)
  ) {
    return {
      retryRecommended: true,
      reason: 'science_ice_crystals_without_safe_observation',
    };
  }

  if (
    activeThreadKind === 'science/safety' &&
    !SCIENCE_SAFE_OBSERVATION_EXAMPLE.test(text)
  ) {
    return {
      retryRecommended: true,
      reason: 'science_missing_safe_observation',
    };
  }

  return { retryRecommended: false };
}
