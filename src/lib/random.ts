export const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function sample<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}
/** Build unique choices: answer + distractors (deduped, filtered), shuffled. */
export function choicesFrom(answer: string, distractors: string[], n = 4): string[] {
  const set: string[] = [answer];
  for (const d of shuffle(distractors)) {
    if (set.length >= n) break;
    if (!set.includes(d)) set.push(d);
  }
  return shuffle(set);
}
export function numDistractors(ans: number, spread: number[], min = 0, max = 99999): string[] {
  const out: string[] = [];
  for (const s of spread) {
    const v = ans + s;
    if (v >= min && v <= max && v !== ans) out.push(String(v));
  }
  return out;
}
export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
