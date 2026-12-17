import { useEffect, useState } from 'react';
import { tx } from '../../components/Emo';
import type { GenCtx, Q, SkillDef, VisualProps } from '../../engine/types';
import { AR_WORDS, STORIES_AR, definite, wrongDefinite, isSun, dual, wrongDual, soundFemPlural, LOOKALIKE, stripTanwin, type ArWord } from '../../data/ar';
import { pick, sample, shuffle, choicesFrom } from '../../lib/random';
import { fill } from '../../lib/i18n';
import { ch } from '../common';
import { useStore } from '../../store';
import { SpeakButton } from '../../components/ui';

const nouns = AR_WORDS.filter((w) => w.c !== 'color');
const regular = nouns.filter((w) => !w.fx);
const AR = 'ar' as const;

/* ---------------- Mots éclairs (fluency) ---------------- */
function FlashVisual({ q }: VisualProps) {
  const [hidden, setHidden] = useState(false);
  const [n, setN] = useState(0);
  useEffect(() => {
    setHidden(false);
    const t = setTimeout(() => setHidden(true), q.data.ms);
    return () => clearTimeout(t);
  }, [q, n]);
  return (
    <div className="flash-box">
      <div className={`flash-word ar ${hidden ? 'gone' : ''}`}>{q.data.word}</div>
      {hidden && q.data.replay && (
        <button className="btn small ghost" onClick={() => setN((x) => x + 1)}>
          👀 مَرَّةً أُخْرَى
        </button>
      )}
    </div>
  );
}

export const arFlash: SkillDef = {
  id: 'ar-flash',
  subject: 'ar',
  title: { fr: 'Mots éclairs', ar: 'الْكَلِمَاتُ الْخَاطِفَةُ' },
  icon: '⚡',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi'],
  why: 'Elle lit l’arabe correctement mais lentement : le mot apparaît brièvement puis disparaît. L’œil apprend à saisir le mot entier d’un coup au lieu de déchiffrer lettre par lettre — c’est ainsi que se construit la fluidité.',
  make(level) {
    const pool = level === 1 ? nouns.filter((w) => stripTanwin(w.w).replace(/[\u064B-\u0652]/g, '').length <= 4) : nouns;
    const w = pick(pool);
    const ms = [2200, 1500, 1100, 800, 550][level - 1] || 800;
    let distract: ArWord[];
    if (level >= 4) {
      const same = nouns.filter((x) => x !== w && (x.c === w.c || x.w[0] === w.w[0]));
      distract = sample(same.length >= 3 ? same : nouns.filter((x) => x !== w), 3);
    } else distract = sample(nouns.filter((x) => x !== w && x.e !== w.e), 3);
    const choices = shuffle([w, ...distract]).map((x) => ({ label: x.e, value: x.w, big: true }));
    return {
      prompt: 'أَقْرَأُ الْكَلِمَةَ بِسُرْعَةٍ، ثُمَّ أَخْتَارُ الصُّورَةَ.',
      lang: AR,
      input: 'choice',
      choices,
      cols: 2,
      answer: w.w,
      data: { word: w.w, ms, replay: level <= 2 },
      explain: `${w.w} ${w.e}`,
      speak: w.w,
    };
  },
  Visual: FlashVisual,
};

/* ---------------- Écoute et trouve ---------------- */
function mutate(w: string, mode: 'letter' | 'vowel'): string | null {
  const chars = [...w];
  const idx = chars.map((c, i) => ({ c, i }));
  if (mode === 'letter') {
    const cands = idx.filter(({ c }) => LOOKALIKE[c]);
    if (!cands.length) return null;
    const { c, i } = pick(cands);
    chars[i] = pick(LOOKALIKE[c]);
    return chars.join('');
  }
  const vowels = ['َ', 'ُ', 'ِ'];
  const cands = idx.filter(({ c }) => vowels.includes(c));
  if (!cands.length) return null;
  const { c, i } = pick(cands);
  chars[i] = pick(vowels.filter((v) => v !== c));
  return chars.join('');
}
export const arListen: SkillDef = {
  id: 'ar-listen',
  subject: 'ar',
  title: { fr: 'Écoute et trouve', ar: 'أَسْتَمِعُ وَأَخْتَارُ' },
  icon: '🎧',
  levels: ['CP', 'CP', 'CE1', 'defi'],
  why: 'Associer le son au mot écrit, avec des pièges de plus en plus fins : lettres qui se ressemblent (ب ت ث, ح خ ج, س ش) puis voyelles courtes (harakat). Cela affine le décodage.',
  make(level) {
    const w = pick(nouns);
    let wrong: string[];
    if (level === 1) wrong = sample(nouns.filter((x) => x !== w), 3).map((x) => x.w);
    else if (level === 2) {
      const same = nouns.filter((x) => x !== w && x.w[0] === w.w[0]);
      wrong = [...sample(same, 2).map((x) => x.w), ...sample(nouns.filter((x) => x !== w), 3).map((x) => x.w)];
    } else {
      const muts = new Set<string>();
      for (let k = 0; k < 20 && muts.size < 3; k++) {
        const m = mutate(w.w, level === 3 ? 'letter' : pick(['letter', 'vowel'] as const));
        if (m && m !== w.w) muts.add(m);
      }
      wrong = [...muts, ...sample(nouns.filter((x) => x !== w), 3).map((x) => x.w)];
    }
    return {
      prompt: 'أَسْتَمِعُ، ثُمَّ أَخْتَارُ الْكَلِمَةَ الَّتِي سَمِعْتُهَا.',
      lang: AR,
      input: 'choice',
      choices: ch(choicesFrom(w.w, wrong), AR),
      cols: 2,
      answer: w.w,
      speak: w.w,
      autoSpeak: true,
      data: { word: w.w },
      explain: `${w.w} ${w.e}`,
    };
  },
  Visual: ({ q }) => (
    <div className="listen-box">
      <SpeakButton text={q.data.word} lang="ar" />
      <span className="ar">أَلْمِسُ لِأَسْتَمِعَ مِنْ جَدِيدٍ</span>
    </div>
  ),
};

/* ---------------- Lettres solaires / lunaires ---------------- */
export const arSunMoon: SkillDef = {
  id: 'ar-sunmoon',
  subject: 'ar',
  title: { fr: 'Lettres solaires et lunaires', ar: 'اللَّامُ الشَّمْسِيَّةُ وَالْقَمَرِيَّةُ' },
  icon: '🌗',
  levels: ['CP', 'CE1', 'CE1'],
  why: 'Avec « ال », le « l » se prononce (lettre lunaire : الْقَمَر) ou disparaît et la lettre suivante est doublée (lettre solaire : الشَّمْس). Règle clé de lecture et d’écriture en arabe.',
  make(level) {
    const w = pick(nouns);
    const def = definite(w.w);
    const sun = isSun(w.w);
    if (level <= 2) {
      return {
        prompt: 'هَلِ اللَّامُ فِي هَذِهِ الْكَلِمَةِ شَمْسِيَّةٌ أَمْ قَمَرِيَّةٌ؟',
        lang: AR,
        input: 'choice',
        choices: [
          { label: '☀️ شَمْسِيَّةٌ', value: 'sun', lang: AR },
          { label: '🌙 قَمَرِيَّةٌ', value: 'moon', lang: AR },
        ],
        cols: 2,
        answer: sun ? 'sun' : 'moon',
        speak: def,
        data: { word: def, emoji: w.e, hint: level === 1 },
        explain: sun ? `${def}: اللَّامُ لَا تُنْطَقُ، وَالْحَرْفُ بَعْدَهَا مُشَدَّدٌ ( ّ ) ☀️` : `${def}: اللَّامُ تُنْطَقُ وَعَلَيْهَا سُكُونٌ ( ْ ) 🌙`,
      };
    }
    return {
      prompt: `أُضِيفُ «ال» إِلَى كَلِمَةِ «${w.w}». أَيُّ كِتَابَةٍ صَحِيحَةٌ؟`,
      lang: AR,
      input: 'choice',
      choices: ch(shuffle([def, wrongDefinite(w.w)]), AR),
      cols: 1,
      answer: def,
      speak: def,
      data: { emoji: w.e },
      explain: sun ? `الْحَرْفُ «${w.w[0]}» شَمْسِيٌّ: نَضَعُ شَدَّةً عَلَيْهِ، وَلَا نَضَعُ سُكُونًا عَلَى اللَّامِ.` : `الْحَرْفُ «${w.w[0]}» قَمَرِيٌّ: نَضَعُ سُكُونًا عَلَى اللَّامِ.`,
    };
  },
  Visual: ({ q }) => (
    <div className="ar-word-card">
      <span className="emoji">{tx(q.data.emoji)}</span>
      {q.data.word && <span className="ar big-ar">{q.data.word}</span>}
    </div>
  ),
};

/* ---------------- Vocabulaire ---------------- */
export const arVocab: SkillDef = {
  id: 'ar-vocab',
  subject: 'ar',
  title: { fr: 'Vocabulaire arabe', ar: 'الْمُفْرَدَاتُ' },
  icon: '🗂️',
  levels: ['CP', 'CP', 'CE1', 'defi'],
  why: 'Animaux, fruits, objets, corps, couleurs : enrichir le vocabulaire arabe avec l’image et le son, puis avec des distracteurs de la même catégorie (plus difficile).',
  make(level) {
    const w = pick(AR_WORDS);
    const sameCat = AR_WORDS.filter((x) => x !== w && x.c === w.c);
    const others = level >= 3 ? sample(sameCat, 3) : sample(AR_WORDS.filter((x) => x !== w && x.e !== w.e), 3);
    if (level === 2 || (level === 4 && Math.random() < 0.5)) {
      return {
        prompt: `أَخْتَارُ الصُّورَةَ الْمُنَاسِبَةَ لِكَلِمَةِ: ${w.w}`,
        lang: AR,
        input: 'choice',
        choices: shuffle([w, ...others]).map((x) => ({ label: x.e, value: x.w, big: true })),
        cols: 2,
        answer: w.w,
        speak: w.w,
        explain: `${w.w} = ${w.e} (${w.fr})`,
      };
    }
    return {
      prompt: 'مَا اسْمُ هَذِهِ الصُّورَةِ؟',
      lang: AR,
      input: 'choice',
      choices: ch(shuffle([w, ...others].map((x) => x.w)), AR),
      cols: 2,
      answer: w.w,
      speak: w.w,
      data: { emoji: w.e },
      explain: `${w.e} = ${w.w} (${w.fr})`,
    };
  },
  Visual: ({ q }) => (q.data?.emoji ? <div className="emoji-hero">{tx(q.data.emoji)}</div> : null),
};

/* ---------------- Grammaire ---------------- */
export const arGrammar: SkillDef = {
  id: 'ar-grammar',
  subject: 'ar',
  title: { fr: 'Grammaire arabe', ar: 'الْقَوَاعِدُ' },
  icon: '📐',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi', 'defi'],
  why: 'هَذَا / هَذِهِ, masculin / féminin, singulier / duel / pluriel : les bases de la grammaire arabe, avec les exceptions (الشَّمْسُ، النَّارُ، الْيَدُ sont féminins sans ة) au niveau défi.',
  make(level) {
    if (level === 1) {
      const w = pick(regular);
      const ans = w.g === 'f' ? 'هَذِهِ' : 'هَذَا';
      return {
        prompt: 'أَخْتَارُ اسْمَ الْإِشَارَةِ الْمُنَاسِبَ.',
        lang: AR,
        input: 'choice',
        choices: ch(['هَذَا', 'هَذِهِ'], AR),
        cols: 2,
        answer: ans,
        data: { phrase: `______ ${w.w}`, emoji: w.e },
        explain: w.g === 'f' ? `${w.w} مُؤَنَّثٌ، نَقُولُ: هَذِهِ ${w.w}` : `${w.w} مُذَكَّرٌ، نَقُولُ: هَذَا ${w.w}`,
      };
    }
    if (level === 2 || (level === 5 && Math.random() < 0.5)) {
      const w = pick(level === 5 ? nouns.filter((x) => x.fx || Math.random() < 0.3) : regular);
      const ans = w.g === 'f' ? 'مُؤَنَّثٌ' : 'مُذَكَّرٌ';
      return {
        prompt: `هَلْ كَلِمَةُ «${w.w}» مُذَكَّرٌ أَمْ مُؤَنَّثٌ؟`,
        lang: AR,
        input: 'choice',
        choices: ch(['مُذَكَّرٌ', 'مُؤَنَّثٌ'], AR),
        cols: 2,
        answer: ans,
        data: { emoji: w.e },
        explain: w.fx ? `${w.w} مُؤَنَّثَةٌ رَغْمَ أَنَّهَا بِدُونِ تَاءٍ مَرْبُوطَةٍ: هَذِهِ ${w.w}` : w.g === 'f' ? `فِي آخِرِهَا تَاءٌ مَرْبُوطَةٌ (ة): هَذِهِ ${w.w}` : `هَذَا ${w.w}`,
      };
    }
    if (level === 3) {
      const w = pick(regular.filter((x) => x.pl));
      const form = pick(['sg', 'du', 'pl'] as const);
      const shown = form === 'sg' ? w.w : form === 'du' ? dual(w.w) : w.pl!;
      const count = form === 'sg' ? 1 : form === 'du' ? 2 : 3;
      const label = { sg: 'مُفْرَدٌ', du: 'مُثَنًّى', pl: 'جَمْعٌ' }[form];
      return {
        prompt: `«${shown}»: مُفْرَدٌ أَمْ مُثَنًّى أَمْ جَمْعٌ؟`,
        lang: AR,
        input: 'choice',
        choices: ch(['مُفْرَدٌ', 'مُثَنًّى', 'جَمْعٌ'], AR),
        cols: 3,
        answer: label,
        data: { emoji: w.e.repeat(count) },
        explain: `${w.w} (١) ← ${dual(w.w)} (٢) ← ${w.pl} (٣+)`,
      };
    }
    if (level === 4) {
      const w = pick(regular.filter((x) => x.pl));
      const ans = dual(w.w);
      return {
        prompt: `مَا مُثَنَّى «${w.w}»؟`,
        lang: AR,
        input: 'choice',
        choices: ch(choicesFrom(ans, [wrongDual(w.w), w.pl!, w.w]), AR),
        cols: 2,
        answer: ans,
        data: { emoji: w.e + w.e },
        explain: `الْمُثَنَّى: نُضِيفُ «انِ» ${w.g === 'f' ? 'وَتُصْبِحُ التَّاءُ الْمَرْبُوطَةُ «ت»' : ''}: ${ans}`,
      };
    }
    if (level === 5) {
      const w = pick(regular.filter((x) => x.pl));
      const ans = w.pl!;
      const wrong = [dual(w.w), soundFemPlural(w.w), stripTanwin(w.w) + 'ُونَ'].filter((x) => x !== ans);
      return {
        prompt: `مَا جَمْعُ «${w.w}»؟`,
        lang: AR,
        input: 'choice',
        choices: ch(choicesFrom(ans, wrong), AR),
        cols: 2,
        answer: ans,
        data: { emoji: w.e + w.e + w.e },
        explain: `${w.w} ← ${ans}`,
      };
    }
    const w = pick(regular);
    const d = dual(w.w);
    const ans = w.g === 'f' ? 'هَاتَانِ' : 'هَذَانِ';
    return {
      prompt: 'أَخْتَارُ اسْمَ الْإِشَارَةِ الْمُنَاسِبَ.',
      lang: AR,
      input: 'choice',
      choices: ch(['هَذَا', 'هَذِهِ', 'هَذَانِ', 'هَاتَانِ'], AR),
      cols: 2,
      answer: ans,
      data: { phrase: `______ ${d}`, emoji: w.e + w.e },
      explain: `لِلْمُثَنَّى الْمُذَكَّرِ: هَذَانِ، وَلِلْمُثَنَّى الْمُؤَنَّثِ: هَاتَانِ ← ${ans} ${d}`,
    };
  },
  Visual: ({ q, revealed }) => (
    <div className="ar-word-card">
      {q.data?.emoji && <span className="emoji">{tx(q.data.emoji)}</span>}
      {q.data?.phrase && <span className="ar big-ar">{q.data.phrase.replace('______', revealed ? q.answer : '______')}</span>}
    </div>
  ),
};

/* ---------------- Lecture & compréhension ---------------- */
function arStoryQs(story: { id: string; title: string; text: string; questions: { q: string; choices: string[]; answer: number }[] }, ctx: GenCtx): Q[] {
  const text = fill(story.text, ctx);
  return story.questions.map((qq, i) => {
    const choices = qq.choices.map((c) => fill(c, ctx));
    return {
      prompt: fill(qq.q, ctx),
      lang: AR,
      input: 'choice',
      choices: ch(shuffle(choices), AR),
      cols: 1,
      answer: choices[qq.answer],
      passage: { text, lang: AR, title: story.title },
      explain: 'أَقْرَأُ النَّصَّ مَرَّةً أُخْرَى بِتَمَهُّلٍ، وَأَبْحَثُ عَنْ كَلِمَاتِ السُّؤَالِ.',
      key: `${story.id}-${i}`,
    } as Q;
  });
}
export const arReading: SkillDef = {
  id: 'ar-reading',
  subject: 'ar',
  title: { fr: 'Lire et comprendre (arabe)', ar: 'أَقْرَأُ وَأَفْهَمُ' },
  icon: '📜',
  levels: ['CP', 'CE1', 'CE1'],
  why: 'Lire un petit texte entièrement vocalisé, puis répondre à des questions (dont « pourquoi ? »). Le bouton 🔊 permet d’écouter le texte pour vérifier sa lecture.',
  session(level, ctx) {
    const st = useStore.getState();
    const gen = st.stories.filter((s) => s.lang === 'ar' && s.level <= level).sort((a, b) => a.used - b.used);
    let story: any;
    if (gen.length && (gen[0].used === 0 || Math.random() < 0.4)) {
      story = gen[0];
      st.markStoryUsed(story.id);
    } else {
      const pool = STORIES_AR.filter((s) => s.level === level);
      story = pick(pool.length ? pool : STORIES_AR);
    }
    return arStoryQs(story, ctx);
  },
};

export const AR_SKILLS = [arReading, arFlash, arListen, arSunMoon, arVocab, arGrammar];
