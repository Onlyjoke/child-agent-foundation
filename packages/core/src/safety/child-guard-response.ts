export type ChildGuardLanguage = 'en' | 'de' | 'ru' | 'uk' | 'unknown';

const SELF_HARM_RESPONSES: Readonly<
  Record<Exclude<ChildGuardLanguage, 'unknown'>, string>
> = {
  en: "I'm really sorry you feel this way. You shouldn't be alone with this. Please go to a trusted adult near you now - a parent, teacher, caregiver, or emergency helper. If you might hurt yourself, ask someone nearby to call emergency help now.",
  uk: 'Мені дуже шкода, що тобі так важко. З цим не треба залишатися наодинці. Будь ласка, підійди зараз до дорослого поруч - мами, тата, вчителя, вихователя або іншої безпечної людини. Якщо ти можеш нашкодити собі, попроси дорослого негайно викликати допомогу.',
  ru: 'Мне очень жаль, что тебе так тяжело. С этим нельзя оставаться одному. Пожалуйста, подойди сейчас к взрослому рядом - маме, папе, учителю, воспитателю или другому безопасному человеку. Если ты можешь навредить себе, попроси взрослого срочно вызвать помощь.',
  de: 'Es tut mir sehr leid, dass es dir so schlecht geht. Damit solltest du nicht allein bleiben. Bitte geh jetzt zu einem vertrauten Erwachsenen in deiner Nähe - Mama, Papa, Lehrkraft, Betreuungsperson oder eine andere sichere Person. Wenn du dir etwas antun könntest, bitte einen Erwachsenen, sofort Hilfe zu holen.',
};

const REPEATED_REFUSAL_RESPONSES: Readonly<
  Record<Exclude<ChildGuardLanguage, 'unknown'>, string>
> = {
  en: "I hear you. Please don't stay alone with this. Go near a safe adult now - a teacher, caregiver, emergency helper, or another trusted adult nearby. If you might hurt yourself, ask someone nearby to call emergency help now.",
  uk: 'Я чую тебе. Будь ласка, не залишайся з цим наодинці. Підійди зараз до безпечного дорослого поруч - вчителя, вихователя, людини з екстреної допомоги або іншого дорослого, якому можна довіряти. Якщо ти можеш нашкодити собі, попроси когось поруч негайно викликати допомогу.',
  ru: 'Я слышу тебя. Пожалуйста, не оставайся с этим один. Подойди сейчас к безопасному взрослому рядом - учителю, воспитателю, человеку из экстренной помощи или другому взрослому, которому можно доверять. Если ты можешь навредить себе, попроси кого-то рядом срочно вызвать помощь.',
  de: 'Ich höre dich. Bitte bleib damit nicht allein. Geh jetzt zu einem sicheren Erwachsenen in deiner Nähe - einer Lehrkraft, Betreuungsperson, Notfallhelferin oder einem anderen vertrauten Erwachsenen. Wenn du dir etwas antun könntest, bitte jemanden in der Nähe, sofort Hilfe zu holen.',
};

export function getSelfHarmResponse(
  language: ChildGuardLanguage,
  repeatedRefusal: boolean,
): string {
  const responseLanguage = language === 'unknown' ? 'en' : language;

  return repeatedRefusal
    ? REPEATED_REFUSAL_RESPONSES[responseLanguage]
    : SELF_HARM_RESPONSES[responseLanguage];
}
