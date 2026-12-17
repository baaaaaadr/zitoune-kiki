import type { Lang } from '../engine/types';

let voices: SpeechSynthesisVoice[] = [];
const synth: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined;

function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices();
}
if (synth) {
  loadVoices();
  synth.onvoiceschanged = loadVoices;
}

const LANG_TAG: Record<Lang, string> = { fr: 'fr-FR', ar: 'ar-SA', en: 'en-GB' };

function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  if (!voices.length) loadVoices();
  const prefix = lang;
  const cands = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix));
  if (!cands.length) return undefined;
  const prefer = lang === 'fr' ? ['fr-fr'] : lang === 'ar' ? ['ar-sa', 'ar-xa', 'ar-ae', 'ar-eg', 'ar'] : ['en-gb', 'en-us'];
  for (const p of prefer) {
    const exact = cands.filter((v) => v.lang.toLowerCase().replace('_', '-') === p);
    const local = exact.find((v) => v.localService) || exact[0];
    if (local) return local;
  }
  return cands[0];
}

export function hasVoice(lang: Lang) {
  return !!pickVoice(lang);
}

const EMOJI_RE = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{2066}-\u{2069}]/gu;

export function speak(text: string, lang: Lang, rate?: number) {
  if (!synth || !text) return;
  try {
    synth.cancel();
    const clean = text.replace(EMOJI_RE, '').replace(/_{2,}/g, lang === 'fr' ? ' quoi ' : ' ... ').replace(/\s+/g, ' ').trim();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = LANG_TAG[lang];
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.rate = rate ?? (lang === 'ar' ? 0.85 : 0.95);
    u.pitch = 1.05;
    synth.speak(u);
  } catch {
    /* ignore */
  }
}

export function stopSpeech() {
  try {
    synth?.cancel();
  } catch {
    /* ignore */
  }
}
