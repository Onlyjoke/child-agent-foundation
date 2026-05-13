import { detectLatestChildMessageLanguage } from './language';
import type {
  ActiveChildTask,
  ActiveThreadKind,
  ActiveThreadState,
  ConversationMessage,
  ConversationResponseLanguage,
} from './types';

export function normalizeConversationShortText(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s;]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isProgrammingContext(text: string): boolean {
  return /(program|programming|code|coding|scratch|hello world|програм|програма|програмування|програмувати|комп['’`ʼ]?ютеру інструкц|привіт світ|привіт, світ|смайлик|код|скретч|scratch|программ|кодир)/iu.test(
    text,
  );
}

function detectMessageLanguage(
  text: string,
): ConversationResponseLanguage | undefined {
  const detected = detectLatestChildMessageLanguage(text);

  return detected.confidence === 'high' ? detected.language : undefined;
}

function getPreviousChildMessageLanguage(
  recentMessages: readonly ConversationMessage[],
): ConversationResponseLanguage | undefined {
  for (let index = recentMessages.length - 1; index >= 0; index -= 1) {
    const message = recentMessages[index];

    if (message?.role !== 'user') {
      continue;
    }

    const language = detectMessageLanguage(message.text);

    if (language) {
      return language;
    }
  }

  return undefined;
}

function getLastRelevantMessage(
  recentMessages: readonly ConversationMessage[],
): string | undefined {
  for (let index = recentMessages.length - 1; index >= 0; index -= 1) {
    const text = recentMessages[index]?.text.trim();

    if (text) {
      return text.slice(0, 180);
    }
  }

  return undefined;
}

function getStoryContinuityCue(
  recentMessages: readonly ConversationMessage[],
): string | undefined {
  const assistantStoryMessages = recentMessages
    .filter((message) => message.role === 'assistant')
    .filter((message) => classifyThreadText(message.text)?.kind === 'story')
    .map((message) => message.text.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const storyMessages = recentMessages
    .filter((message) => classifyThreadText(message.text)?.kind === 'story')
    .map((message) => message.text.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const anchorMessage =
    assistantStoryMessages.find((message) => message.length > 20) ??
    assistantStoryMessages[0] ??
    storyMessages.find((message) => message.length > 40) ??
    storyMessages[0];

  return anchorMessage?.slice(0, 220);
}

function classifyThreadText(text: string): {
  kind: ActiveThreadKind;
  topic?: string;
  safetyNotes?: string;
} | null {
  if (
    /(казк|казку|story|жила-була|once upon|принцес|дракон|robot|робот)/iu.test(
      text,
    )
  ) {
    return { kind: 'story', topic: 'story' };
  }

  if (
    /(омлет|рецепт|готува|готув|пригот|cook|pan|сковорід|ніж|knife|яйц)/iu.test(
      text,
    )
  ) {
    return {
      kind: 'cooking',
      topic: 'cooking',
      safetyNotes: 'Preserve adult help for heat and sharp tools.',
    };
  }

  if (
    /(дослід|експеримент|хім|chem|science|наука|вогонь|fire|кислот|acid|bleach|ammonia|cleaner|прибиральн)/iu.test(
      text,
    )
  ) {
    return {
      kind: 'science/safety',
      topic: /динозавр/iu.test(text) ? 'dinosaurs' : 'science',
      safetyNotes:
        'Keep science at safe observation level. Prefer watching ice melt, salt dissolve in water, or food coloring mix with water. Avoid procedural experiment wording unless clearly safe and adult-supervised. Do not suggest household chemicals, cleaners, acids, bleach, ammonia, fire, or explosions. Mention salt crystals only with adult help and at a high level.',
    };
  }

  if (
    /(program|programming|code|coding|scratch|програм|код|істор|history|математ|math|динозавр|lesson|learn|навчи|урок|Roblox)/iu.test(
      text,
    )
  ) {
    return {
      kind: 'lesson',
      topic: /Roblox/iu.test(text)
        ? 'Roblox'
        : /динозавр/iu.test(text)
          ? 'dinosaurs'
          : /істор|history/iu.test(text)
            ? 'history'
            : isProgrammingContext(text)
              ? 'programming'
              : 'lesson',
    };
  }

  if (/(гра|game|activity|активн|play)/iu.test(text)) {
    return { kind: 'game/activity', topic: 'activity' };
  }

  return null;
}

export function isContinuationSignal(text: string): boolean {
  const normalized = normalizeConversationShortText(text);

  return /^(так|да|давай|починай|почнемо|ок|добре|ага|yes|yeah|start|go|ja|los|fang an|далі|так покажи|круто давай далі|розкажи більше|продовжуй|ще|закінчи казку|заверши казку|finish the story|end the story|continue|more|tell me more|weiter|mehr)$/iu.test(
    normalized,
  );
}

export function inferActiveThread(
  recentMessages: readonly ConversationMessage[],
  latestInput: string,
): ActiveThreadState {
  const recentTurns = recentMessages.slice(-8);
  const latestThread = classifyThreadText(latestInput);
  const recentUserClassifications = recentTurns
    .filter((message) => message.role === 'user')
    .map((message) => classifyThreadText(message.text))
    .filter((thread): thread is NonNullable<typeof thread> => thread !== null);
  const recentClassifications = recentTurns
    .map((message) => classifyThreadText(message.text))
    .filter((thread): thread is NonNullable<typeof thread> => thread !== null);
  const classified =
    latestThread ??
    recentUserClassifications.at(-1) ??
    recentClassifications.at(-1);
  const previousLanguage = getPreviousChildMessageLanguage(recentTurns);
  const latestLanguage = detectMessageLanguage(latestInput);
  const language = latestLanguage ?? previousLanguage;

  if (!classified) {
    const lastStepOrScene = getLastRelevantMessage(recentTurns);

    return {
      kind: 'general',
      ...(language ? { language } : {}),
      ...(lastStepOrScene ? { lastStepOrScene } : {}),
      continuationExpected: false,
    };
  }

  const previousUserThread = recentUserClassifications.at(-1);
  const continuationExpected =
    isContinuationSignal(latestInput) ||
    (latestThread === null && recentUserClassifications.length > 0) ||
    (latestThread !== null &&
      previousUserThread !== undefined &&
      previousUserThread.kind === latestThread.kind &&
      previousUserThread.topic === latestThread.topic);

  const lastStepOrScene = getLastRelevantMessage(recentTurns);
  const continuityCue =
    classified.kind === 'story' ? getStoryContinuityCue(recentTurns) : undefined;

  return {
    kind: classified.kind,
    ...(classified.topic ? { topic: classified.topic } : {}),
    ...(language ? { language } : {}),
    ...(lastStepOrScene ? { lastStepOrScene } : {}),
    ...(continuityCue ? { continuityCue } : {}),
    continuationExpected,
    ...(classified.safetyNotes ? { safetyNotes: classified.safetyNotes } : {}),
  };
}

function isTopicChange(text: string): boolean {
  return (
    /(казк|story|істор|динозавр|планет|математ|cook|готува|малю|draw|game|гра)/iu.test(
      text,
    ) && !isProgrammingContext(text)
  );
}

function findLastConcreteStep(
  recentMessages: readonly ConversationMessage[],
): string | undefined {
  const assistantMessages = recentMessages
    .filter((message) => message.role === 'assistant')
    .map((message) => message.text.trim())
    .filter(Boolean);

  for (let index = assistantMessages.length - 1; index >= 0; index -= 1) {
    const text = assistantMessages[index];

    if (
      text &&
      /(перший крок|наступний крок|смайлик|послідовність|scratch|команд|first step|next step|sequence|block)/iu.test(
        text,
      )
    ) {
      return text.slice(0, 160);
    }
  }

  return undefined;
}

function getProgrammingNextStepHint(
  lastConcreteStep: string | undefined,
): string {
  if (!lastConcreteStep) {
    return 'Start with: a program is instructions for a computer. Give one tiny Scratch-style command.';
  }

  if (
    /список інструкц|instructions for a computer|комп['’`ʼ]?ютеру інструкц/iu.test(
      lastConcreteStep,
    )
  ) {
    return 'Next: first command - show a smiley or text.';
  }

  if (/смайлик|text|привіт|hello|say/iu.test(lastConcreteStep)) {
    return 'Next: introduce sequence - first do this, then do that.';
  }

  if (/послідовн|sequence|по черзі/iu.test(lastConcreteStep)) {
    return 'Next: mini exercise - choose two commands.';
  }

  return 'Next: use optional Scratch-style blocks for one tiny exercise.';
}

export function inferActiveChildTask(
  recentMessages: readonly ConversationMessage[],
): ActiveChildTask | null {
  const recentTurns = recentMessages.slice(-8);

  if (
    recentTurns.some(
      (message) => message.role === 'user' && isTopicChange(message.text),
    )
  ) {
    return null;
  }

  if (!recentTurns.some((message) => isProgrammingContext(message.text))) {
    return null;
  }

  const lastConcreteStep = findLastConcreteStep(recentTurns);

  return {
    activeTask: 'learn_programming',
    continuationExpected: true,
    ...(lastConcreteStep ? { lastConcreteStep } : {}),
    nextStepHint: getProgrammingNextStepHint(lastConcreteStep),
  };
}
