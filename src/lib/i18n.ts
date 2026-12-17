import type { Gender, Lang } from '../engine/types';
import { pick } from './random';

export const gx = (g: Gender, f: string, m: string) => (g === 'f' ? f : m);

/** Replace [[fem|masc]] markers and {name} */
export function fill(text: string, ctx: { name: string; gender: Gender; nameAr?: string }) {
  return text
    .replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (_, f, m) => (ctx.gender === 'f' ? f : m))
    .replace(/\{name\}/g, ctx.name)
    .replace(/\{nameAr\}/g, ctx.nameAr || ctx.name);
}

/** Typographie française : espace insécable avant ? ! : ; » et après «. */
export function nb<T>(s: T): T {
  if (typeof s !== 'string') return s;
  return s
    .replace(/ ([?!:;»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')
    .replace(/(\d) ([+−×÷=<>≠-]) (?=\d)/g, '$1\u00a0$2\u00a0')
    .replace(/(\d) ([+−×÷=<>≠-]) (?=\d)/g, '$1\u00a0$2\u00a0') as T;
}

const UI = {
  fr: { check: 'Valider', next: 'Suivant', retry: 'Réessayer', listen: 'Écouter', answerWas: 'La bonne réponse :', finish: 'Terminer' },
  ar: { check: 'أَتَحَقَّقُ', next: 'التَّالِي', retry: 'أُحَاوِلُ مِنْ جَدِيدٍ', listen: 'أَسْتَمِعُ', answerWas: 'الْجَوَابُ الصَّحِيحُ:', finish: 'إِنْهَاء' },
  en: { check: 'Check', next: 'Next', retry: 'Try again', listen: 'Listen', answerWas: 'The right answer:', finish: 'Finish' },
};
export const ui = (lang: Lang) => UI[lang];

export function praise(lang: Lang, g: Gender) {
  if (lang === 'ar')
    return pick([gx(g, 'أَحْسَنْتِ!', 'أَحْسَنْتَ!'), 'رَائِعٌ!', 'مُمْتَازٌ!', gx(g, 'أَنْتِ بَطَلَةٌ!', 'أَنْتَ بَطَلٌ!'), 'عَمَلٌ جَمِيلٌ!', gx(g, 'بَارَكَ اللهُ فِيكِ!', 'بَارَكَ اللهُ فِيكَ!')]);
  if (lang === 'en') return pick(['Well done!', 'Great!', 'Super!', 'Brilliant!']);
  return pick(['Bravo !', 'Super !', 'Excellent !', 'Génial !', 'Parfait !', 'Bien joué !', 'Magnifique !', "C'est exactement ça !", gx(g, 'Tu es une championne !', 'Tu es un champion !')]);
}
export function oops(lang: Lang, g: Gender) {
  if (lang === 'ar') return pick(['قَرِيبٌ جِدًّا!', gx(g, 'حَاوِلِي مَرَّةً أُخْرَى!', 'حَاوِلْ مَرَّةً أُخْرَى!'), 'لَا بَأْسَ، نَتَعَلَّمُ مِنَ الْخَطَإِ.']);
  if (lang === 'en') return pick(['Almost!', 'Not quite, try again!']);
  return pick(['Presque ! Regarde bien…', 'Pas tout à fait. On réessaie ?', 'Oups ! Les erreurs font grandir le cerveau.', 'Hmm, pas encore. Lis l’indice.']);
}
