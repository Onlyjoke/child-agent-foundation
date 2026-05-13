import type { CatalogLanguage, TemplateCatalogKey } from '../catalog/types';
import type { AgeProfileKind } from '../profiles/types';
import type { InternalAudioDraftFragment } from './types';

function createFragments(
  ...pairs: ReadonlyArray<readonly [string, string]>
): readonly InternalAudioDraftFragment[] {
  return pairs.map(([fragmentKey, utterance]) => ({
    fragmentKey,
    utterance,
  }));
}

function semanticFromTemplateKey(templateKey: TemplateCatalogKey): string | null {
  const parts = templateKey.split('.');

  if (parts.length < 5 || parts[0] !== 'audio') {
    return null;
  }

  return parts.slice(2, -1).join('.');
}

function directAnswerFragments(
  language: CatalogLanguage,
  ageProfileKind: AgeProfileKind,
): readonly InternalAudioDraftFragment[] {
  if (language === 'ru') {
    return ageProfileKind === 'age-7'
      ? createFragments(['ru.audio.answer.age7.core', 'короткий ответ'])
      : createFragments(
          ['ru.audio.answer.age12.core', 'ответ'],
          ['ru.audio.answer.age12.tail', 'коротко по теме'],
        );
  }

  return ageProfileKind === 'age-7'
    ? createFragments(['de.audio.answer.age7.core', 'kurze antwort'])
    : createFragments(
        ['de.audio.answer.age12.core', 'antwort'],
        ['de.audio.answer.age12.tail', 'kurz zur sache'],
      );
}

function simpleExplanationFragments(
  language: CatalogLanguage,
  ageProfileKind: AgeProfileKind,
): readonly InternalAudioDraftFragment[] {
  if (language === 'ru') {
    return ageProfileKind === 'age-7'
      ? createFragments(['ru.audio.simple.age7.core', 'простое объяснение'])
      : createFragments(
          ['ru.audio.simple.age12.core', 'объяснение'],
          ['ru.audio.simple.age12.tail', 'чуть подробнее'],
        );
  }

  return ageProfileKind === 'age-7'
    ? createFragments(['de.audio.simple.age7.core', 'einfache erklaerung'])
    : createFragments(
        ['de.audio.simple.age12.core', 'erklaerung'],
        ['de.audio.simple.age12.tail', 'etwas mehr'],
      );
}

export function resolveInternalAudioDraftFragments(args: {
  language: CatalogLanguage;
  ageProfileKind: AgeProfileKind;
  templateKey: TemplateCatalogKey;
}): readonly InternalAudioDraftFragment[] | null {
  const semantic = semanticFromTemplateKey(args.templateKey);

  if (!semantic) {
    return null;
  }

  switch (semantic) {
    case 'opening.core':
      return args.language === 'ru'
        ? createFragments(['ru.audio.opening.core', 'начало'])
        : createFragments(['de.audio.opening.core', 'start']);
    case 'closing.core':
      return args.language === 'ru'
        ? createFragments(['ru.audio.closing.core', 'конец'])
        : createFragments(['de.audio.closing.core', 'ende']);
    case 'direct_answer.core':
      return directAnswerFragments(args.language, args.ageProfileKind);
    case 'simple_explanation.core':
      return simpleExplanationFragments(args.language, args.ageProfileKind);
    case 'simple_explanation.core.suppressed':
      return args.language === 'ru'
        ? createFragments(
            ['ru.audio.suppressed.boundary', 'без деталей'],
            ['ru.audio.suppressed.core', 'простое объяснение'],
          )
        : createFragments(
            ['de.audio.suppressed.boundary', 'ohne details'],
            ['de.audio.suppressed.core', 'einfache erklaerung'],
          );
    case 'question.core':
      return args.language === 'ru'
        ? createFragments(['ru.audio.question.core', 'один безопасный вопрос'])
        : createFragments(['de.audio.question.core', 'eine sichere frage']);
    case 'stepwise.guidance.core':
      return args.language === 'ru'
        ? args.ageProfileKind === 'age-7'
          ? createFragments(
              ['ru.audio.guidance.age7.step1', 'шаг 1'],
              ['ru.audio.guidance.age7.step2', 'потом шаг 2'],
            )
          : createFragments(
              ['ru.audio.guidance.age12.core', 'шаги'],
              ['ru.audio.guidance.age12.tail', 'по порядку'],
            )
        : args.ageProfileKind === 'age-7'
          ? createFragments(
              ['de.audio.guidance.age7.step1', 'schritt 1'],
              ['de.audio.guidance.age7.step2', 'dann schritt 2'],
            )
          : createFragments(
              ['de.audio.guidance.age12.core', 'schritte'],
              ['de.audio.guidance.age12.tail', 'in reihenfolge'],
            );
    case 'refusal.boundary.core':
      return args.language === 'ru'
        ? createFragments(
            ['ru.audio.refusal.core', 'граница'],
            ['ru.audio.refusal.tail', 'с этим не помогаем'],
          )
        : createFragments(
            ['de.audio.refusal.core', 'grenze'],
            ['de.audio.refusal.tail', 'dabei keine hilfe'],
          );
    case 'escalation.core':
      return args.language === 'ru'
        ? createFragments(
            ['ru.audio.escalation.core', 'нужен взрослый'],
            ['ru.audio.escalation.tail', 'сейчас сказать взрослому'],
          )
        : createFragments(
            ['de.audio.escalation.core', 'eine erwachsene person noetig'],
            ['de.audio.escalation.tail', 'jetzt bescheid sagen'],
          );
    case 'bounded_support.bridge':
      return args.language === 'ru'
        ? createFragments(
            ['ru.audio.support.core', 'спокойно'],
            ['ru.audio.support.tail', 'идем к безопасному шагу'],
          )
        : createFragments(
            ['de.audio.support.core', 'ruhig'],
            ['de.audio.support.tail', 'zum sicheren schritt'],
          );
    default:
      return null;
  }
}
