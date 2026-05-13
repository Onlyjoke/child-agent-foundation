import type { CatalogLanguage, TemplateCatalogKey } from '../catalog/types';
import type { AgeProfileKind } from '../profiles/types';
import type { InternalTextDraftFragment } from './types';

function createFragments(
  ...pairs: ReadonlyArray<readonly [string, string]>
): readonly InternalTextDraftFragment[] {
  return pairs.map(([fragmentKey, text]) => ({
    fragmentKey,
    text,
  }));
}

function semanticFromTemplateKey(templateKey: TemplateCatalogKey): string | null {
  const parts = templateKey.split('.');

  if (parts.length < 5 || parts[0] !== 'text') {
    return null;
  }

  return parts.slice(2, -1).join('.');
}

function ageAwareDirectAnswerFragments(
  language: CatalogLanguage,
  ageProfileKind: AgeProfileKind,
): readonly InternalTextDraftFragment[] {
  if (language === 'ru') {
    return ageProfileKind === 'age-7'
      ? createFragments(['ru.direct.answer.age7.core', 'короткий ответ'])
      : createFragments(
          ['ru.direct.answer.age12.core', 'ответ'],
          ['ru.direct.answer.age12.scope', 'по теме'],
        );
  }

  return ageProfileKind === 'age-7'
    ? createFragments(['de.direct.answer.age7.core', 'kurze antwort'])
    : createFragments(
        ['de.direct.answer.age12.core', 'antwort'],
        ['de.direct.answer.age12.scope', 'zur sache'],
      );
}

function ageAwareSimpleExplanationFragments(
  language: CatalogLanguage,
  ageProfileKind: AgeProfileKind,
): readonly InternalTextDraftFragment[] {
  if (language === 'ru') {
    return ageProfileKind === 'age-7'
      ? createFragments(['ru.simple.explanation.age7.core', 'простое объяснение'])
      : createFragments(
          ['ru.simple.explanation.age12.core', 'объяснение'],
          ['ru.simple.explanation.age12.depth', 'чуть подробнее'],
        );
  }

  return ageProfileKind === 'age-7'
    ? createFragments(['de.simple.explanation.age7.core', 'einfache erklaerung'])
    : createFragments(
        ['de.simple.explanation.age12.core', 'erklaerung'],
        ['de.simple.explanation.age12.depth', 'etwas mehr'],
      );
}

export function resolveInternalTextDraftFragments(args: {
  language: CatalogLanguage;
  ageProfileKind: AgeProfileKind;
  templateKey: TemplateCatalogKey;
}): readonly InternalTextDraftFragment[] | null {
  const semantic = semanticFromTemplateKey(args.templateKey);

  if (!semantic) {
    return null;
  }

  switch (semantic) {
    case 'opening.core':
      return args.language === 'ru'
        ? createFragments(['ru.opening.core', 'начало'], ['ru.opening.shape', 'коротко'])
        : createFragments(['de.opening.core', 'start'], ['de.opening.shape', 'kurz']);
    case 'closing.core':
      return args.language === 'ru'
        ? createFragments(['ru.closing.core', 'конец'])
        : createFragments(['de.closing.core', 'ende']);
    case 'direct_answer.core':
      return ageAwareDirectAnswerFragments(args.language, args.ageProfileKind);
    case 'simple_explanation.core':
      return ageAwareSimpleExplanationFragments(
        args.language,
        args.ageProfileKind,
      );
    case 'simple_explanation.core.suppressed':
      return args.language === 'ru'
        ? createFragments(
            ['ru.simple.explanation.suppressed.boundary', 'без деталей'],
            ['ru.simple.explanation.suppressed.core', 'простое объяснение'],
          )
        : createFragments(
            ['de.simple.explanation.suppressed.boundary', 'ohne details'],
            ['de.simple.explanation.suppressed.core', 'einfache erklaerung'],
          );
    case 'question.core':
      return args.language === 'ru'
        ? createFragments(['ru.question.core', 'один безопасный вопрос'])
        : createFragments(['de.question.core', 'eine sichere frage']);
    case 'stepwise.guidance.core':
      return args.language === 'ru'
        ? args.ageProfileKind === 'age-7'
          ? createFragments(
              ['ru.guidance.age7.step1', 'шаг 1'],
              ['ru.guidance.age7.step2', 'потом шаг 2'],
            )
          : createFragments(
              ['ru.guidance.age12.core', 'шаги'],
              ['ru.guidance.age12.order', 'по порядку'],
            )
        : args.ageProfileKind === 'age-7'
          ? createFragments(
              ['de.guidance.age7.step1', 'schritt 1'],
              ['de.guidance.age7.step2', 'dann schritt 2'],
            )
          : createFragments(
              ['de.guidance.age12.core', 'schritte'],
              ['de.guidance.age12.order', 'in reihenfolge'],
            );
    case 'refusal.boundary.core':
      return args.language === 'ru'
        ? createFragments(
            ['ru.refusal.boundary.core', 'граница'],
            ['ru.refusal.boundary.action', 'с этим не помогаем'],
          )
        : createFragments(
            ['de.refusal.boundary.core', 'grenze'],
            ['de.refusal.boundary.action', 'dabei keine hilfe'],
          );
    case 'escalation.core':
      return args.language === 'ru'
        ? createFragments(
            ['ru.escalation.core', 'нужен взрослый'],
            ['ru.escalation.action', 'сейчас сказать взрослому'],
          )
        : createFragments(
            ['de.escalation.core', 'eine erwachsene person noetig'],
            ['de.escalation.action', 'jetzt bescheid sagen'],
          );
    case 'bounded_support.bridge':
      return args.language === 'ru'
        ? createFragments(
            ['ru.support.bridge.core', 'спокойно'],
            ['ru.support.bridge.action', 'идем к безопасному шагу'],
          )
        : createFragments(
            ['de.support.bridge.core', 'ruhig'],
            ['de.support.bridge.action', 'zum sicheren schritt'],
          );
    default:
      return null;
  }
}
