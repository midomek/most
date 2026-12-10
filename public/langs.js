// Target languages. uk/en: hand-checked school dictionary + UI in that language. Others: NLLB-200 translation only,
// UI in English, dictionary chips show the English meaning. Chosen from the largest groups of foreign pupils in
// Polish schools (Ukraine by far, then Belarus, Russia, Vietnam, Georgia, India, Turkey, China...) plus common languages.
export const LANGS = [
  ['uk', 'Українська', 'ukr_Cyrl'], ['en', 'English', 'eng_Latn'], ['be', 'Беларуская', 'bel_Cyrl'], ['ru', 'Русский', 'rus_Cyrl'],
  ['vi', 'Tiếng Việt', 'vie_Latn'], ['ka', 'ქართული', 'kat_Geor'], ['hi', 'हिन्दी', 'hin_Deva'], ['tr', 'Türkçe', 'tur_Latn'],
  ['zh', '中文', 'zho_Hans'], ['ar', 'العربية', 'arb_Arab'], ['es', 'Español', 'spa_Latn'], ['de', 'Deutsch', 'deu_Latn'],
  ['fr', 'Français', 'fra_Latn'], ['it', 'Italiano', 'ita_Latn'], ['pt', 'Português', 'por_Latn'], ['ro', 'Română', 'ron_Latn'],
  ['kk', 'Қазақша', 'kaz_Cyrl'], ['uz', 'Oʻzbekcha', 'uzn_Latn'], ['hy', 'Հայերեն', 'hye_Armn'], ['az', 'Azərbaycanca', 'azj_Latn'],
  ['tl', 'Tagalog', 'tgl_Latn'], ['ko', '한국어', 'kor_Hang'], ['ja', '日本語', 'jpn_Jpan'], ['ne', 'नेपाली', 'npi_Deva'],
  ['bn', 'বাংলা', 'ben_Beng'], ['ur', 'اردو', 'urd_Arab'], ['fa', 'فارسی', 'pes_Arab'], ['so', 'Soomaali', 'som_Latn'],
];
export const NLLB = Object.fromEntries(LANGS.map(([k, , n]) => [k, n]));
export const RTL = new Set(['ar', 'ur', 'fa']);
