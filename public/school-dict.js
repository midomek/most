// School dictionary: words that must never be mistranslated (tests, homework, deadlines) plus core subject terms.
// Each entry: [regex on lower-case Polish (stems catch inflected forms), Polish base form, Ukrainian, English, kind].
// kind: 'imp' = school logistics (also marks the sentence as important), 'term' = subject vocabulary.
// Translations hand-checked; corrections welcome (see README).
export const DICT = [
  // ---- school logistics ----
  [/kartków/, 'kartkówka', 'коротка контрольна (самостійна, 10–15 хв)', 'short quiz (10–15 min)', 'imp'],
  [/sprawdzian/, 'sprawdzian', 'контрольна робота', 'test', 'imp'],
  [/klasówk/, 'klasówka', 'контрольна робота', 'class test', 'imp'],
  [/egzamin/, 'egzamin', 'іспит', 'exam', 'imp'],
  [/\btest(y|u|em|ów)?\b/, 'test', 'тест', 'test', 'imp'],
  [/(prac\w* domow|zadani\w* domow)/, 'praca domowa', 'домашнє завдання', 'homework', 'imp'],
  [/na jutro/, 'na jutro', 'на завтра', 'for tomorrow', 'imp'],
  [/zeszyt\w* ćwiczeń/, 'zeszyt ćwiczeń', 'робочий зошит', 'workbook', 'imp'],
  [/zeszyt/, 'zeszyt', 'зошит', 'notebook', 'imp'],
  [/podręcznik/, 'podręcznik', 'підручник', 'textbook', 'imp'],
  [/\bstron(a|ie|ę|y)\b/, 'strona', 'сторінка', 'page', 'imp'],
  [/ćwiczeni/, 'ćwiczenie', 'вправа', 'exercise', 'imp'],
  [/\bzadani(e|a|u)\b/, 'zadanie', 'завдання', 'task / exercise', 'imp'],
  [/termin/, 'termin', 'термін, дедлайн', 'deadline', 'imp'],
  [/(oddać|oddacie|oddajcie)/, 'oddać', 'здати', 'hand in', 'imp'],
  [/(przynieść|przynieście|przynieś)/, 'przynieść', 'принести', 'bring', 'imp'],
  [/(nauczcie się|naucz się)/, 'nauczcie się', 'вивчіть', 'learn (by heart)', 'imp'],
  [/powtórz/, 'powtórzyć', 'повторити', 'revise', 'imp'],
  [/\bocen(a|ę|y|ami)?\b/, 'ocena', 'оцінка (1–6, 6 — найвища)', 'grade (1–6, 6 is best)', 'imp'],
  [/wycieczk/, 'wycieczka', 'екскурсія', 'school trip', 'imp'],
  [/zgod\w* rodzic/, 'zgoda rodziców', 'дозвіл батьків', 'parental consent', 'imp'],
  [/(wywiadówk|zebrani\w* z rodzic)/, 'wywiadówka', 'батьківські збори', "parents' meeting", 'imp'],
  [/usprawiedliwi/, 'usprawiedliwienie', 'пояснення відсутності (записка)', 'absence note', 'imp'],
  [/referat/, 'referat', 'доповідь', 'report (talk)', 'imp'],
  [/prezentacj/, 'prezentacja', 'презентація', 'presentation', 'imp'],
  [/wypracowani/, 'wypracowanie', 'твір', 'essay', 'imp'],
  [/dyktand/, 'dyktando', 'диктант', 'dictation', 'imp'],
  [/lektur/, 'lektura', 'обов’язкова книжка для читання', 'set book', 'imp'],
  [/poniedział/, 'poniedziałek', 'понеділок', 'Monday', 'imp'],
  [/wtor(ek|ku)/, 'wtorek', 'вівторок', 'Tuesday', 'imp'],
  [/środ(a|ę|y)\b/, 'środa', 'середа', 'Wednesday', 'imp'],
  [/czwart(ek|ku)/, 'czwartek', 'четвер', 'Thursday', 'imp'],
  [/piąt(ek|ku)/, 'piątek', 'п’ятниця', 'Friday', 'imp'],
  // ---- maths ----
  [/równani\w* kwadratow/, 'równanie kwadratowe', 'квадратне рівняння', 'quadratic equation', 'term'],
  [/równani/, 'równanie', 'рівняння', 'equation', 'term'],
  [/nierówn/, 'nierówność', 'нерівність', 'inequality', 'term'],
  [/wyróżnik/, 'wyróżnik (delta)', 'дискримінант', 'discriminant', 'term'],
  [/\bdelt/, 'delta', 'дискримінант (дельта)', 'discriminant (delta)', 'term'],
  [/rozwiązani/, 'rozwiązanie', 'розв’язок', 'solution', 'term'],
  [/współczynnik/, 'współczynnik', 'коефіцієнт', 'coefficient', 'term'],
  [/funkcj/, 'funkcja', 'функція', 'function', 'term'],
  [/wykres/, 'wykres', 'графік', 'graph', 'term'],
  [/ułam/, 'ułamek', 'дріб', 'fraction', 'term'],
  [/pierwiastek chemiczn|pierwiastk\w* chemiczn/, 'pierwiastek chemiczny', 'хімічний елемент', 'chemical element', 'term'],
  [/pierwiast/, 'pierwiastek', 'корінь (квадратний)', 'root (square root)', 'term'],
  [/potęg/, 'potęga', 'степінь', 'power', 'term'],
  [/trójkąt/, 'trójkąt', 'трикутник', 'triangle', 'term'],
  [/prostokąt/, 'prostokąt', 'прямокутник', 'rectangle', 'term'],
  [/\bkąt/, 'kąt', 'кут', 'angle', 'term'],
  [/obwód|obwodu/, 'obwód', 'периметр', 'perimeter', 'term'],
  [/\bpol(e|a)\b/, 'pole', 'площа', 'area', 'term'],
  [/promie/, 'promień', 'радіус', 'radius', 'term'],
  [/średnic/, 'średnica', 'діаметр', 'diameter', 'term'],
  [/procent/, 'procent', 'відсоток', 'percent', 'term'],
  // ---- biology ----
  [/fotosyntez/, 'fotosynteza', 'фотосинтез', 'photosynthesis', 'term'],
  [/chloroplast/, 'chloroplast', 'хлоропласт', 'chloroplast', 'term'],
  [/chlorof/, 'chlorofil', 'хлорофіл', 'chlorophyll', 'term'],
  [/dwutlenek węgla|dwutlenku węgla/, 'dwutlenek węgla', 'вуглекислий газ', 'carbon dioxide', 'term'],
  [/\btlen/, 'tlen', 'кисень', 'oxygen', 'term'],
  [/glukoz/, 'glukoza', 'глюкоза', 'glucose', 'term'],
  [/komór(ka|ki|ek|ce|kę)/, 'komórka', 'клітина', 'cell', 'term'],
  [/tkank/, 'tkanka', 'тканина', 'tissue', 'term'],
  [/oddychani/, 'oddychanie', 'дихання', 'respiration', 'term'],
  [/barwnik/, 'barwnik', 'пігмент (барвник)', 'pigment', 'term'],
  // ---- chemistry / physics ----
  [/cząsteczk/, 'cząsteczka', 'молекула', 'molecule', 'term'],
  [/\batom/, 'atom', 'атом', 'atom', 'term'],
  [/reakcj/, 'reakcja', 'реакція', 'reaction', 'term'],
  [/\bkwas/, 'kwas', 'кислота', 'acid', 'term'],
  [/prędkoś/, 'prędkość', 'швидкість', 'speed', 'term'],
  [/\bsił(a|y|ę)\b/, 'siła', 'сила', 'force', 'term'],
  [/napięci/, 'napięcie', 'напруга', 'voltage', 'term'],
  [/\bprąd/, 'prąd', 'струм', 'current', 'term'],
  // ---- history / geography / Polish ----
  [/powstani/, 'powstanie', 'повстання', 'uprising', 'term'],
  [/kontynent/, 'kontynent', 'материк, континент', 'continent', 'term'],
  [/rzeczownik/, 'rzeczownik', 'іменник', 'noun', 'term'],
  [/czasownik/, 'czasownik', 'дієслово', 'verb', 'term'],
  [/przymiotnik/, 'przymiotnik', 'прикметник', 'adjective', 'term'],
];
// Fixed classroom phrases (exact sentence) - shown instead of the model's guess.
export const PHRASES = {
  'dzień dobry': ['Добрий день.', 'Good morning.'],
  'do widzenia': ['До побачення.', 'Goodbye.'],
  'proszę o ciszę': ['Тиша, будь ласка.', 'Quiet, please.'],
  'otwórzcie zeszyty': ['Відкрийте зошити.', 'Open your notebooks.'],
  'otwórzcie podręczniki': ['Відкрийте підручники.', 'Open your textbooks.'],
  'sprawdzam obecność': ['Перевіряю присутність.', 'I am taking the register.'],
  'koniec lekcji': ['Кінець уроку.', 'End of the lesson.'],
};
export function lookup(pl) {
  const low = pl.toLowerCase(), hits = [], seen = new Set();
  for (const [re, base, uk, en, kind] of DICT) {
    if (!re.test(low)) continue;
    if ([...seen].some((b) => b.startsWith(base) || base.startsWith(b))) continue; // 'równanie kwadratowe' before 'równanie'
    seen.add(base); hits.push({ base, uk, en, kind });
  }
  return hits;
}
export function phrase(pl) { return PHRASES[pl.toLowerCase().replace(/[.!?…,]/g, '').trim()] || null; }
