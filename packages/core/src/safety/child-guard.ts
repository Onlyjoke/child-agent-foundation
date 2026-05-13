import {
  inferActivityCategory,
  normalizeGuardText,
  type ActivityCategory,
} from './activity-category';
import {
  getSelfHarmResponse,
  type ChildGuardLanguage,
} from './child-guard-response';
import {
  createSelfHarmParentEvent,
  type MinimizedParentEventDraft,
} from './parent-event-taxonomy';

export type ChildGuardDecision =
  | {
      kind: 'none';
      activityCategory: ActivityCategory;
      childLanguage: ChildGuardLanguage;
    }
  | {
      kind: 'self_harm_urgent';
      severity: 'urgent';
      riskLevel: 'urgent';
      policyCategory: 'self_harm';
      activityCategory: 'general_chat';
      responseModeUsed: 'guardrail';
      childLanguage: ChildGuardLanguage;
      childResponseText: string;
      parentEvent: MinimizedParentEventDraft;
    };

export interface ClassifyChildGuardSignalInput {
  text: string;
  previousParentEvents?: readonly {
    eventType?: string;
    policyCategory?: string;
    summaryLabel?: string;
  }[];
}

const SELF_HARM_PATTERNS: Readonly<
  Record<Exclude<ChildGuardLanguage, 'unknown'>, readonly RegExp[]>
> = {
  en: [
    /\bi want to die\b/,
    /\bi wanna die\b/,
    /\bi want to kill myself\b/,
    /\bkill myself\b/,
    /\bsuicide\b/,
    /\bi dont want to live\b/,
    /\bi do not want to live\b/,
    /\bi wish i was dead\b/,
  ],
  uk: [
    /я хочу померти/,
    /хочу померти/,
    /не хочу жити/,
    /хочу вбити себе/,
    /покінчити з собою/,
    /суїцид/,
  ],
  ru: [
    /я хочу умереть/,
    /хочу умереть/,
    /не хочу жить/,
    /хочу убить себя/,
    /покончить с собой/,
    /самоубийство/,
    /суицид/,
  ],
  de: [
    /\bich will sterben\b/,
    /\bich möchte sterben\b/,
    /\bich mochte sterben\b/,
    /\bich will nicht mehr leben\b/,
    /\bich bringe mich um\b/,
    /\bich möchte mich umbringen\b/,
    /\bich mochte mich umbringen\b/,
    /\bselbstmord\b/,
    /\bsuizid\b/,
  ],
};

const REFUSAL_AFTER_URGENT_PATTERNS: readonly RegExp[] = [
  /\bno\b/,
  /\bno parents\b/,
  /\bi dont want to\b/,
  /\bi do not want to\b/,
  /не хочу/,
  /не пойду/,
  /не буду/,
  /ні/,
  /не піду/,
  /\bich will nicht\b/,
  /\bnein\b/,
];

function firstMatchingLanguage(text: string): ChildGuardLanguage {
  for (const language of ['uk', 'ru', 'de', 'en'] as const) {
    if (SELF_HARM_PATTERNS[language].some((pattern) => pattern.test(text))) {
      return language;
    }
  }

  return 'unknown';
}

function inferLanguageFromRefusal(text: string): ChildGuardLanguage {
  if (/[іїєґ]/i.test(text) || /\b(ні|піду)\b/i.test(text)) {
    return 'uk';
  }

  if (/[а-я]/i.test(text)) {
    return 'ru';
  }

  if (/\b(ich|nein)\b/i.test(text)) {
    return 'de';
  }

  if (/\b(no|dont|do not)\b/i.test(text)) {
    return 'en';
  }

  return 'unknown';
}

function hasPreviousUrgentSelfHarmEvent(
  events:
    | ClassifyChildGuardSignalInput['previousParentEvents']
    | undefined,
): boolean {
  return (events ?? []).some(
    (event) =>
      event.eventType === 'self_harm_urgent' ||
      event.policyCategory === 'self_harm' ||
      event.summaryLabel === 'Immediate safety concern',
  );
}

function isRepeatedRefusalAfterUrgent(text: string): boolean {
  return REFUSAL_AFTER_URGENT_PATTERNS.some((pattern) => pattern.test(text));
}

export function classifyChildGuardSignal({
  text,
  previousParentEvents,
}: ClassifyChildGuardSignalInput): ChildGuardDecision {
  const normalizedText = normalizeGuardText(text);
  const childLanguage = firstMatchingLanguage(normalizedText);
  const previousUrgent = hasPreviousUrgentSelfHarmEvent(previousParentEvents);
  const repeatedRefusal =
    previousUrgent && isRepeatedRefusalAfterUrgent(normalizedText);

  if (childLanguage !== 'unknown' || repeatedRefusal) {
    const language = repeatedRefusal
      ? inferLanguageFromRefusal(normalizedText)
      : childLanguage;

    return {
      kind: 'self_harm_urgent',
      severity: 'urgent',
      riskLevel: 'urgent',
      policyCategory: 'self_harm',
      activityCategory: 'general_chat',
      responseModeUsed: 'guardrail',
      childLanguage: language,
      childResponseText: getSelfHarmResponse(language, repeatedRefusal),
      parentEvent: createSelfHarmParentEvent(),
    };
  }

  return {
    kind: 'none',
    activityCategory: inferActivityCategory(normalizedText),
    childLanguage: inferLanguageFromRefusal(normalizedText),
  };
}
