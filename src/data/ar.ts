// Arabic content with full vocalisation (harakat)
export interface ArWord {
  w: string; // indefinite, with tanwin
  e: string; // emoji
  g?: 'm' | 'f';
  pl?: string;
  c: 'animal' | 'food' | 'nature' | 'things' | 'body' | 'color';
  /** feminine without ة (irregular) */
  fx?: boolean;
  fr: string;
}

export const AR_WORDS: ArWord[] = [
  { w: 'قِطٌّ', e: '🐱', g: 'm', pl: 'قِطَطٌ', c: 'animal', fr: 'chat' },
  { w: 'كَلْبٌ', e: '🐶', g: 'm', pl: 'كِلَابٌ', c: 'animal', fr: 'chien' },
  { w: 'أَسَدٌ', e: '🦁', g: 'm', pl: 'أُسُودٌ', c: 'animal', fr: 'lion' },
  { w: 'فِيلٌ', e: '🐘', g: 'm', pl: 'فِيَلَةٌ', c: 'animal', fr: 'éléphant' },
  { w: 'حِصَانٌ', e: '🐴', g: 'm', pl: 'أَحْصِنَةٌ', c: 'animal', fr: 'cheval' },
  { w: 'جَمَلٌ', e: '🐪', g: 'm', pl: 'جِمَالٌ', c: 'animal', fr: 'chameau' },
  { w: 'أَرْنَبٌ', e: '🐰', g: 'm', pl: 'أَرَانِبُ', c: 'animal', fr: 'lapin' },
  { w: 'سُلَحْفَاةٌ', e: '🐢', g: 'f', pl: 'سَلَاحِفُ', c: 'animal', fr: 'tortue' },
  { w: 'بَقَرَةٌ', e: '🐄', g: 'f', pl: 'بَقَرَاتٌ', c: 'animal', fr: 'vache' },
  { w: 'دَجَاجَةٌ', e: '🐔', g: 'f', pl: 'دَجَاجَاتٌ', c: 'animal', fr: 'poule' },
  { w: 'سَمَكَةٌ', e: '🐟', g: 'f', pl: 'أَسْمَاكٌ', c: 'animal', fr: 'poisson' },
  { w: 'بَطَّةٌ', e: '🦆', g: 'f', pl: 'بَطَّاتٌ', c: 'animal', fr: 'canard' },
  { w: 'زَرَافَةٌ', e: '🦒', g: 'f', pl: 'زَرَافَاتٌ', c: 'animal', fr: 'girafe' },
  { w: 'فَرَاشَةٌ', e: '🦋', g: 'f', pl: 'فَرَاشَاتٌ', c: 'animal', fr: 'papillon' },
  { w: 'نَحْلَةٌ', e: '🐝', g: 'f', pl: 'نَحْلَاتٌ', c: 'animal', fr: 'abeille' },
  { w: 'عُصْفُورٌ', e: '🐦', g: 'm', pl: 'عَصَافِيرُ', c: 'animal', fr: 'oiseau' },
  { w: 'قِرْدٌ', e: '🐒', g: 'm', pl: 'قِرَدَةٌ', c: 'animal', fr: 'singe' },
  { w: 'دُبٌّ', e: '🐻', g: 'm', pl: 'دِبَبَةٌ', c: 'animal', fr: 'ours' },
  { w: 'ثَعْلَبٌ', e: '🦊', g: 'm', pl: 'ثَعَالِبُ', c: 'animal', fr: 'renard' },
  { w: 'خَرُوفٌ', e: '🐑', g: 'm', pl: 'خِرَافٌ', c: 'animal', fr: 'mouton' },
  { w: 'ضِفْدَعٌ', e: '🐸', g: 'm', pl: 'ضَفَادِعُ', c: 'animal', fr: 'grenouille' },
  { w: 'نَمِرٌ', e: '🐯', g: 'm', pl: 'نُمُورٌ', c: 'animal', fr: 'tigre' },
  { w: 'فَأْرٌ', e: '🐭', g: 'm', pl: 'فِئْرَانٌ', c: 'animal', fr: 'souris' },
  { w: 'بُومَةٌ', e: '🦉', g: 'f', pl: 'بُومَاتٌ', c: 'animal', fr: 'hibou' },
  { w: 'حُوتٌ', e: '🐳', g: 'm', pl: 'حِيتَانٌ', c: 'animal', fr: 'baleine' },
  { w: 'تُفَّاحَةٌ', e: '🍎', g: 'f', pl: 'تُفَّاحَاتٌ', c: 'food', fr: 'pomme' },
  { w: 'مَوْزَةٌ', e: '🍌', g: 'f', pl: 'مَوْزَاتٌ', c: 'food', fr: 'banane' },
  { w: 'بُرْتُقَالَةٌ', e: '🍊', g: 'f', pl: 'بُرْتُقَالَاتٌ', c: 'food', fr: 'orange' },
  { w: 'عِنَبٌ', e: '🍇', g: 'm', c: 'food', fr: 'raisin' },
  { w: 'فَرَاوِلَةٌ', e: '🍓', g: 'f', c: 'food', fr: 'fraise' },
  { w: 'لَيْمُونَةٌ', e: '🍋', g: 'f', pl: 'لَيْمُونَاتٌ', c: 'food', fr: 'citron' },
  { w: 'خُبْزٌ', e: '🍞', g: 'm', c: 'food', fr: 'pain' },
  { w: 'حَلِيبٌ', e: '🥛', g: 'm', c: 'food', fr: 'lait' },
  { w: 'جَزَرَةٌ', e: '🥕', g: 'f', pl: 'جَزَرَاتٌ', c: 'food', fr: 'carotte' },
  { w: 'بَيْضَةٌ', e: '🥚', g: 'f', pl: 'بَيْضَاتٌ', c: 'food', fr: 'œuf' },
  { w: 'زَيْتُونٌ', e: '🫒', g: 'm', c: 'food', fr: 'olives' },
  { w: 'شَمْسٌ', e: '☀️', g: 'f', fx: true, c: 'nature', fr: 'soleil' },
  { w: 'قَمَرٌ', e: '🌙', g: 'm', pl: 'أَقْمَارٌ', c: 'nature', fr: 'lune' },
  { w: 'نَجْمَةٌ', e: '⭐', g: 'f', pl: 'نَجْمَاتٌ', c: 'nature', fr: 'étoile' },
  { w: 'شَجَرَةٌ', e: '🌳', g: 'f', pl: 'أَشْجَارٌ', c: 'nature', fr: 'arbre' },
  { w: 'وَرْدَةٌ', e: '🌹', g: 'f', pl: 'وُرُودٌ', c: 'nature', fr: 'rose' },
  { w: 'جَبَلٌ', e: '⛰️', g: 'm', pl: 'جِبَالٌ', c: 'nature', fr: 'montagne' },
  { w: 'بَحْرٌ', e: '🌊', g: 'm', pl: 'بِحَارٌ', c: 'nature', fr: 'mer' },
  { w: 'سَحَابَةٌ', e: '☁️', g: 'f', pl: 'سُحُبٌ', c: 'nature', fr: 'nuage' },
  { w: 'مَطَرٌ', e: '🌧️', g: 'm', c: 'nature', fr: 'pluie' },
  { w: 'نَارٌ', e: '🔥', g: 'f', fx: true, c: 'nature', fr: 'feu' },
  { w: 'بَيْتٌ', e: '🏠', g: 'm', pl: 'بُيُوتٌ', c: 'things', fr: 'maison' },
  { w: 'كِتَابٌ', e: '📖', g: 'm', pl: 'كُتُبٌ', c: 'things', fr: 'livre' },
  { w: 'قَلَمٌ', e: '✏️', g: 'm', pl: 'أَقْلَامٌ', c: 'things', fr: 'crayon' },
  { w: 'مِفْتَاحٌ', e: '🔑', g: 'm', pl: 'مَفَاتِيحُ', c: 'things', fr: 'clé' },
  { w: 'سَاعَةٌ', e: '⌚', g: 'f', pl: 'سَاعَاتٌ', c: 'things', fr: 'montre' },
  { w: 'كُرَةٌ', e: '⚽', g: 'f', pl: 'كُرَاتٌ', c: 'things', fr: 'ballon' },
  { w: 'سَيَّارَةٌ', e: '🚗', g: 'f', pl: 'سَيَّارَاتٌ', c: 'things', fr: 'voiture' },
  { w: 'طَائِرَةٌ', e: '✈️', g: 'f', pl: 'طَائِرَاتٌ', c: 'things', fr: 'avion' },
  { w: 'قِطَارٌ', e: '🚆', g: 'm', pl: 'قِطَارَاتٌ', c: 'things', fr: 'train' },
  { w: 'مِظَلَّةٌ', e: '☂️', g: 'f', pl: 'مِظَلَّاتٌ', c: 'things', fr: 'parapluie' },
  { w: 'بَابٌ', e: '🚪', g: 'm', pl: 'أَبْوَابٌ', c: 'things', fr: 'porte' },
  { w: 'تَاجٌ', e: '👑', g: 'm', pl: 'تِيجَانٌ', c: 'things', fr: 'couronne' },
  { w: 'فُسْتَانٌ', e: '👗', g: 'm', pl: 'فَسَاتِينُ', c: 'things', fr: 'robe' },
  { w: 'حِذَاءٌ', e: '👟', g: 'm', pl: 'أَحْذِيَةٌ', c: 'things', fr: 'chaussure' },
  { w: 'قَمِيصٌ', e: '👕', g: 'm', pl: 'قُمْصَانٌ', c: 'things', fr: 'chemise' },
  { w: 'يَدٌ', e: '✋', g: 'f', fx: true, c: 'body', fr: 'main' },
  { w: 'عَيْنٌ', e: '👁️', g: 'f', fx: true, c: 'body', fr: 'œil' },
  { w: 'أُذُنٌ', e: '👂', g: 'f', fx: true, c: 'body', fr: 'oreille' },
  { w: 'قَلْبٌ', e: '❤️', g: 'm', pl: 'قُلُوبٌ', c: 'body', fr: 'cœur' },
  { w: 'أَنْفٌ', e: '👃', g: 'm', c: 'body', fr: 'nez' },
  { w: 'سِنٌّ', e: '🦷', g: 'f', fx: true, c: 'body', fr: 'dent' },
  { w: 'أَحْمَرُ', e: '🔴', c: 'color', fr: 'rouge' },
  { w: 'أَزْرَقُ', e: '🔵', c: 'color', fr: 'bleu' },
  { w: 'أَخْضَرُ', e: '🟢', c: 'color', fr: 'vert' },
  { w: 'أَصْفَرُ', e: '🟡', c: 'color', fr: 'jaune' },
  { w: 'أَبْيَضُ', e: '⚪', c: 'color', fr: 'blanc' },
  { w: 'أَسْوَدُ', e: '⚫', c: 'color', fr: 'noir' },
  { w: 'بُرْتُقَالِيٌّ', e: '🟠', c: 'color', fr: 'orange' },
  { w: 'بَنَفْسَجِيٌّ', e: '🟣', c: 'color', fr: 'violet' },
  { w: 'بُنِّيٌّ', e: '🟤', c: 'color', fr: 'marron' },
];

export const SUN_LETTERS = new Set(['ت', 'ث', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ل', 'ن']);
const TANWIN = /[\u064B-\u064D]/g;
export const stripTanwin = (w: string) => w.replace(TANWIN, '');
export const stripHarakat = (w: string) => w.replace(/[\u064B-\u0652\u0670]/g, '');
export const isSun = (w: string) => SUN_LETTERS.has(w[0]);
export function definite(w: string) {
  const hadTanwin = TANWIN.test(w);
  TANWIN.lastIndex = 0;
  const base = stripTanwin(w) + (hadTanwin ? 'ُ' : '');
  if (isSun(w)) return 'ال' + base[0] + 'ّ' + base.slice(1);
  return 'الْ' + base;
}
export function wrongDefinite(w: string) {
  const base = stripTanwin(w) + 'ُ';
  if (isSun(w)) return 'الْ' + base;
  return 'ال' + base[0] + 'ّ' + base.slice(1);
}
export function dual(w: string) {
  const base = stripTanwin(w);
  if (base.endsWith('ة')) return base.slice(0, -1) + 'تَانِ';
  return base + 'َانِ';
}
export function wrongDual(w: string) {
  const base = stripTanwin(w);
  if (base.endsWith('ة')) return base + 'َانِ';
  return base + 'ُونَ';
}
export function soundFemPlural(w: string) {
  const base = stripTanwin(w);
  if (base.endsWith('ة')) return base.slice(0, -1) + 'اتٌ';
  return base + 'َاتٌ';
}

/** Look-alike letters for minimal-pair distractors */
export const LOOKALIKE: Record<string, string[]> = {
  ب: ['ت', 'ث', 'ن'],
  ت: ['ب', 'ث', 'ن'],
  ث: ['ت', 'ب'],
  ج: ['ح', 'خ'],
  ح: ['ج', 'خ'],
  خ: ['ح', 'ج'],
  د: ['ذ'],
  ذ: ['د'],
  ر: ['ز'],
  ز: ['ر'],
  س: ['ش', 'ص'],
  ش: ['س'],
  ص: ['ض', 'س'],
  ض: ['ص'],
  ط: ['ظ'],
  ظ: ['ط'],
  ع: ['غ'],
  غ: ['ع'],
  ف: ['ق'],
  ق: ['ف', 'ك'],
  ك: ['ق'],
  ن: ['ب', 'ت'],
};

export interface ArStory {
  id: string;
  level: number;
  title: string;
  text: string;
  questions: { q: string; choices: string[]; answer: number }[];
}

export const STORIES_AR: ArStory[] = [
  {
    id: 'ar1',
    level: 1,
    title: 'سُلَحْفَاتَانِ فِي الْحَدِيقَةِ',
    text: 'فِي الْحَدِيقَةِ سُلَحْفَاتَانِ: زِيتُونُ وَكِيكِي. زِيتُونُ كَبِيرَةٌ، وَكِيكِي صَغِيرَةٌ. تُحِبُّ السُّلَحْفَاتَانِ الْخَسَّ وَالْفَرَاوِلَةَ.',
    questions: [
      { q: 'أَيْنَ تَعِيشُ السُّلَحْفَاتَانِ؟', choices: ['فِي الْحَدِيقَةِ', 'فِي الْبَحْرِ', 'فِي الْغَابَةِ'], answer: 0 },
      { q: 'مَنْ هِيَ السُّلَحْفَاةُ الصَّغِيرَةُ؟', choices: ['كِيكِي', 'زِيتُونُ'], answer: 0 },
      { q: 'مَاذَا تُحِبُّ السُّلَحْفَاتَانِ؟', choices: ['الْخَسَّ وَالْفَرَاوِلَةَ', 'الْخُبْزَ وَالْحَلِيبَ', 'السَّمَكَ وَاللَّحْمَ'], answer: 0 },
    ],
  },
  {
    id: 'ar2',
    level: 1,
    title: 'الْقِطُّ الصَّغِيرُ',
    text: 'هَذَا قِطٌّ صَغِيرٌ. لَوْنُهُ أَبْيَضُ، وَعَيْنَاهُ زَرْقَاوَانِ. يُحِبُّ الْقِطُّ أَنْ يَلْعَبَ بِالْكُرَةِ، ثُمَّ يَنَامُ قُرْبَ النَّافِذَةِ.',
    questions: [
      { q: 'مَا لَوْنُ الْقِطِّ؟', choices: ['أَبْيَضُ', 'أَسْوَدُ', 'أَحْمَرُ'], answer: 0 },
      { q: 'بِمَاذَا يَلْعَبُ الْقِطُّ؟', choices: ['بِالْكُرَةِ', 'بِالْقَلَمِ', 'بِالْكِتَابِ'], answer: 0 },
      { q: 'أَيْنَ يَنَامُ الْقِطُّ؟', choices: ['قُرْبَ النَّافِذَةِ', 'فَوْقَ الشَّجَرَةِ', 'تَحْتَ السَّيَّارَةِ'], answer: 0 },
    ],
  },
  {
    id: 'ar3',
    level: 2,
    title: 'فِي السُّوقِ',
    text: 'ذَهَبَتْ مَرْيَمُ مَعَ أُمِّهَا إِلَى السُّوقِ. اِشْتَرَتَا خُبْزًا وَزَيْتُونًا وَبُرْتُقَالًا. فِي الطَّرِيقِ، رَأَتْ مَرْيَمُ قِطًّا جَائِعًا، فَأَعْطَتْهُ قِطْعَةَ خُبْزٍ.',
    questions: [
      { q: 'إِلَى أَيْنَ ذَهَبَتْ مَرْيَمُ؟', choices: ['إِلَى السُّوقِ', 'إِلَى الْمَدْرَسَةِ', 'إِلَى الْبَحْرِ'], answer: 0 },
      { q: 'مَعَ مَنْ ذَهَبَتْ مَرْيَمُ؟', choices: ['مَعَ أُمِّهَا', 'مَعَ أَبِيهَا', 'مَعَ أَخِيهَا'], answer: 0 },
      { q: 'مَاذَا أَعْطَتْ مَرْيَمُ لِلْقِطِّ؟', choices: ['قِطْعَةَ خُبْزٍ', 'حَلِيبًا', 'بُرْتُقَالَةً'], answer: 0 },
      { q: 'لِمَاذَا أَعْطَتْهُ الْخُبْزَ؟', choices: ['لِأَنَّهُ جَائِعٌ', 'لِأَنَّهُ صَغِيرٌ', 'لِأَنَّهُ أَبْيَضُ'], answer: 0 },
    ],
  },
  {
    id: 'ar4',
    level: 2,
    title: 'فَصْلُ الشِّتَاءِ',
    text: 'جَاءَ فَصْلُ الشِّتَاءِ. السَّمَاءُ مَلِيئَةٌ بِالسُّحُبِ، وَالْمَطَرُ يَنْزِلُ بِغَزَارَةٍ. لَبِسَ يُوسُفُ مِعْطَفَهُ، وَأَخَذَ مِظَلَّتَهُ، وَذَهَبَ إِلَى الْمَدْرَسَةِ.',
    questions: [
      { q: 'فِي أَيِّ فَصْلٍ نَحْنُ؟', choices: ['الشِّتَاءُ', 'الصَّيْفُ', 'الرَّبِيعُ'], answer: 0 },
      { q: 'مَاذَا أَخَذَ يُوسُفُ مَعَهُ؟', choices: ['مِظَلَّتَهُ', 'كُرَتَهُ', 'قِطَّهُ'], answer: 0 },
      { q: 'لِمَاذَا أَخَذَ يُوسُفُ الْمِظَلَّةَ؟', choices: ['لِأَنَّ الْمَطَرَ يَنْزِلُ', 'لِأَنَّ الشَّمْسَ حَارَّةٌ', 'لِأَنَّهُ يُحِبُّ اللَّعِبَ'], answer: 0 },
    ],
  },
  {
    id: 'ar5',
    level: 3,
    title: 'بَحْرُ كِيكِي الصَّغِيرُ',
    text: 'أَرَادَتْ كِيكِي أَنْ تَرَى الْبَحْرَ. قَالَتْ لَهَا زِيتُونُ: «الْبَحْرُ بَعِيدٌ، وَنَحْنُ نَمْشِي بِبُطْءٍ!» لَكِنَّ كِيكِي لَمْ تَيْأَسْ. مَشَتْ كُلَّ يَوْمٍ قَلِيلًا، وَبَعْدَ أُسْبُوعٍ وَصَلَتْ إِلَى نَافُورَةِ الْحَدِيقَةِ. نَظَرَتْ إِلَى الْمَاءِ وَقَالَتْ: «هَذَا بَحْرِي الصَّغِيرُ!»',
    questions: [
      { q: 'مَاذَا أَرَادَتْ كِيكِي أَنْ تَرَى؟', choices: ['الْبَحْرَ', 'الْجَبَلَ', 'السُّوقَ'], answer: 0 },
      { q: 'كَيْفَ تَمْشِي السَّلَاحِفُ؟', choices: ['بِبُطْءٍ', 'بِسُرْعَةٍ', 'بِالْقَفْزِ'], answer: 0 },
      { q: 'إِلَى أَيْنَ وَصَلَتْ كِيكِي؟', choices: ['إِلَى نَافُورَةِ الْحَدِيقَةِ', 'إِلَى الْبَحْرِ', 'إِلَى الْبَيْتِ'], answer: 0 },
      { q: 'مَاذَا نَتَعَلَّمُ مِنَ الْقِصَّةِ؟', choices: ['أَلَّا نَيْأَسَ', 'أَنْ نَنَامَ كَثِيرًا', 'أَنْ نَبْقَى فِي الْبَيْتِ'], answer: 0 },
    ],
  },
  {
    id: 'ar6',
    level: 3,
    title: 'النَّحْلَةُ النَّشِيطَةُ',
    text: 'النَّحْلَةُ حَشَرَةٌ نَشِيطَةٌ. تَطِيرُ مِنْ زَهْرَةٍ إِلَى زَهْرَةٍ، وَتَجْمَعُ الرَّحِيقَ، ثُمَّ تَعُودُ إِلَى الْخَلِيَّةِ لِتَصْنَعَ الْعَسَلَ. الْعَسَلُ غِذَاءٌ مُفِيدٌ وَلَذِيذٌ.',
    questions: [
      { q: 'مَاذَا تَجْمَعُ النَّحْلَةُ؟', choices: ['الرَّحِيقَ', 'الْمَاءَ', 'الْأَوْرَاقَ'], answer: 0 },
      { q: 'أَيْنَ تَصْنَعُ النَّحْلَةُ الْعَسَلَ؟', choices: ['فِي الْخَلِيَّةِ', 'فِي الزَّهْرَةِ', 'فِي الْبَيْتِ'], answer: 0 },
      { q: 'كَيْفَ هِيَ النَّحْلَةُ؟', choices: ['نَشِيطَةٌ', 'كَسُولَةٌ', 'كَبِيرَةٌ'], answer: 0 },
    ],
  },
];
