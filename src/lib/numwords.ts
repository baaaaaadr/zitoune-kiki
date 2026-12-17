// Number to words — French (traditional spelling) and Arabic (counting form), 0..9999
const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const T = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

function fr100(n: number): string {
  if (n < 20) return U[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  if (t === 7 || t === 9) {
    if (t === 7 && u === 1) return 'soixante et onze';
    return `${T[t]}-${U[10 + u]}`;
  }
  if (t === 8) return u === 0 ? 'quatre-vingts' : `quatre-vingt-${U[u]}`;
  if (u === 0) return T[t];
  if (u === 1) return `${T[t]} et un`;
  return `${T[t]}-${U[u]}`;
}
function fr1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (h === 0) return fr100(r);
  const hs = h === 1 ? 'cent' : `${U[h]} cent${r === 0 ? 's' : ''}`;
  return r === 0 ? hs : `${hs} ${fr100(r)}`;
}
export function frWords(n: number): string {
  if (n < 1000) return fr1000(n);
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  const ts = th === 1 ? 'mille' : `${fr1000(th)} mille`;
  return r === 0 ? ts : `${ts} ${fr1000(r)}`;
}

const AO = ['صِفْر', 'وَاحِد', 'اِثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة'];
const ATEEN = ['أَحَدَ عَشَرَ', 'اِثْنَا عَشَرَ', 'ثَلَاثَةَ عَشَرَ', 'أَرْبَعَةَ عَشَرَ', 'خَمْسَةَ عَشَرَ', 'سِتَّةَ عَشَرَ', 'سَبْعَةَ عَشَرَ', 'ثَمَانِيَةَ عَشَرَ', 'تِسْعَةَ عَشَرَ'];
const ATENS = ['', '', 'عِشْرُون', 'ثَلَاثُون', 'أَرْبَعُون', 'خَمْسُون', 'سِتُّون', 'سَبْعُون', 'ثَمَانُون', 'تِسْعُون'];
const AHUND = ['', 'مِائَة', 'مِائَتَان', 'ثَلَاثُمِائَة', 'أَرْبَعُمِائَة', 'خَمْسُمِائَة', 'سِتُّمِائَة', 'سَبْعُمِائَة', 'ثَمَانُمِائَة', 'تِسْعُمِائَة'];
const ATHOU = ['', 'أَلْف', 'أَلْفَان', 'ثَلَاثَةُ آلَاف', 'أَرْبَعَةُ آلَاف', 'خَمْسَةُ آلَاف', 'سِتَّةُ آلَاف', 'سَبْعَةُ آلَاف', 'ثَمَانِيَةُ آلَاف', 'تِسْعَةُ آلَاف'];

function ar100(n: number): string {
  if (n <= 10) return AO[n];
  if (n < 20) return ATEEN[n - 11];
  const t = Math.floor(n / 10);
  const u = n % 10;
  if (u === 0) return ATENS[t];
  return `${AO[u]} وَ${ATENS[t]}`;
}
export function arWords(n: number): string {
  if (n === 0) return AO[0];
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (th) parts.push(ATHOU[th]);
  if (h) parts.push(AHUND[h]);
  if (r) parts.push(ar100(r));
  return parts.join(' وَ');
}

export function numWords(n: number, lang: 'fr' | 'ar' | 'en'): string {
  return lang === 'ar' ? arWords(n) : frWords(n);
}

/** Arabic counted-noun form after a number written in digits (tamyiz). */
export interface ArNoun {
  sgAcc: string; // 11..99  e.g. تُفَّاحَةً
  sgGen: string; // 100, 200.. e.g. تُفَّاحَةٍ
  plGen: string; // 3..10   e.g. تُفَّاحَاتٍ
  sg: string; // 1 / question form base
}
export function arCount(n: number, noun: ArNoun): string {
  const r = n % 100;
  if (r === 0) return `${n} ${noun.sgGen}`;
  if (r >= 3 && r <= 10) return `${n} ${noun.plGen}`;
  if (r >= 11) return `${n} ${noun.sgAcc}`;
  // 1, 2, 101, 102... : use plural-of-two safe form with "مِنْ" construction
  return `${n} ${noun.sgAcc}`;
}
