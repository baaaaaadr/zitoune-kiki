import type { Choice, Lang } from '../engine/types';

export const L = (lang: Lang, fr: string, ar: string) => (lang === 'ar' ? ar : fr);
/** isolate a left-to-right math expression inside RTL text */
export const ltr = (s: string | number) => `\u2066${s}\u2069`;
export const E = (lang: Lang, s: string | number) => (lang === 'ar' ? ltr(s) : String(s));
export const ch = (labels: string[], lang?: Lang, big?: boolean): Choice[] => labels.map((l) => ({ label: l, value: l, lang, big }));
export const fmt = (n: number) => (n >= 1000 ? `${Math.floor(n / 1000)} ${String(n % 1000).padStart(3, '0')}` : String(n));
