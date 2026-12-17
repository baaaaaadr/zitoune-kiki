import type { GenCtx, InteractiveProps, Q, SkillDef, VisualProps } from '../../engine/types';
import { SENTENCES, TAG_NAMES, IRREG, GROUP1, conj1, PERSONS, PERSONS_F, HOMO, PLURALS, FEM, ADJ, NOUNS_ACC, ADJ_BEFORE, ANTONYMS, SYNONYMS, CATEGORIES, ALPHA_WORDS, DICTEE, STORIES_FR } from '../../data/fr';
import { pick, rand, shuffle, sample, choicesFrom } from '../../lib/random';
import { fill } from '../../lib/i18n';
import { ch } from '../common';
import { useStore } from '../../store';
import { SpeakButton } from '../../components/ui';
import { sfx } from '../../lib/sfx';

/* ---------------- Comprehension ---------------- */
function storyQuestions(story: { id: string; title: string; text: string; questions: { q: string; choices: string[]; answer: number }[] }, ctx: GenCtx): Q[] {
  const text = fill(story.text, ctx);
  return story.questions.map((qq, i) => {
    const choices = qq.choices.map((c) => fill(c, ctx));
    const answer = choices[qq.answer];
    return {
      prompt: fill(qq.q, ctx),
      lang: 'fr',
      input: 'choice',
      choices: ch(shuffle(choices)),
      cols: 1,
      answer,
      passage: { text, lang: 'fr', title: story.title },
      explain: 'Relis le texte : la réponse s’y trouve. Cherche les mots de la question dans l’histoire.',
      key: `${story.id}-${i}`,
    } as Q;
  });
}

export const frComprehension: SkillDef = {
  id: 'fr-comprehension',
  subject: 'fr',
  title: { fr: 'Lire et comprendre', ar: 'الْقِرَاءَةُ وَالْفَهْمُ' },
  icon: '📖',
  levels: ['CP', 'CE1', 'CE1'],
  why: 'Elle lit déjà couramment : on travaille donc la compréhension fine — retrouver une information, mais aussi déduire (pourquoi ? que nous apprend l’histoire ?). Avec la clé Gemini, de nouvelles histoires sont créées où elle et ses tortues sont les héroïnes.',
  session(level, ctx) {
    const st = useStore.getState();
    const gen = st.stories.filter((s) => s.lang === 'fr' && s.level <= level).sort((a, b) => a.used - b.used);
    let story: any;
    if (gen.length && (gen[0].used === 0 || Math.random() < 0.5)) {
      story = gen[0];
      st.markStoryUsed(story.id);
    } else {
      const pool = STORIES_FR.filter((s) => s.level === level);
      story = pick(pool.length ? pool : STORIES_FR);
    }
    return storyQuestions(story, ctx);
  },
};

/* ---------------- Nature des mots ---------------- */
const parse = (s: string) => s.split(' ').map((t) => {
  const [w, tag] = t.split('|');
  return { w, tag };
});

function NatureVisual({ q }: VisualProps) {
  if (q.input === 'custom') return null;
  return (
    <div className="sentence">
      {q.data.words.map((t: { w: string }, i: number) => (
        <span key={i} className={`word ${i === q.data.idx ? 'hl' : ''}`}>
          {t.w}
        </span>
      ))}
    </div>
  );
}
function NatureInteractive({ q, onSubmit, disabled }: InteractiveProps) {
  return (
    <div className="sentence tappable">
      {q.data.words.map((t: { w: string; tag: string }, i: number) =>
        t.tag === 'X' && t.w === '.' ? (
          <span key={i}>.</span>
        ) : (
          <button
            key={i}
            className="word"
            disabled={disabled}
            onClick={() => {
              sfx.tap();
              onSubmit(String(i));
            }}
          >
            {t.w}
          </button>
        ),
      )}
    </div>
  );
}

export const frNature: SkillDef = {
  id: 'fr-nature',
  subject: 'fr',
  title: { fr: 'Nature des mots', ar: 'أَنْوَاعُ الْكَلِمَاتِ' },
  icon: '🏷️',
  levels: ['CP', 'CE1', 'CE1', 'defi'],
  why: 'Reconnaître nom, verbe, adjectif, déterminant et pronom : c’est la base de toute la grammaire et de l’orthographe (accords).',
  make(level) {
    const tags = level === 1 ? ['N', 'V'] : level === 2 ? ['N', 'V', 'D'] : level === 3 ? ['N', 'V', 'D', 'A'] : ['N', 'V', 'D', 'A', 'P'];
    const sent = pick(SENTENCES);
    const words = parse(sent);
    const candidates = words.map((w, i) => ({ ...w, i })).filter((w) => tags.includes(w.tag));
    if (Math.random() < 0.5) {
      // tap the word of a given nature (must be unique in sentence)
      const counts: Record<string, number> = {};
      candidates.forEach((c) => (counts[c.tag] = (counts[c.tag] || 0) + 1));
      const uniq = candidates.filter((c) => counts[c.tag] === 1);
      if (uniq.length) {
        const t = pick(uniq);
        return {
          prompt: `Touche ${t.tag === 'A' ? "l'adjectif" : t.tag === 'N' ? 'le nom' : t.tag === 'V' ? 'le verbe' : t.tag === 'D' ? 'le déterminant' : 'le pronom'} dans la phrase.`,
          lang: 'fr',
          input: 'custom',
          answer: String(t.i),
          data: { words },
          explain: `« ${t.w} » est ${t.tag === 'A' ? 'un adjectif' : t.tag === 'N' ? 'un nom' : t.tag === 'V' ? 'un verbe' : t.tag === 'D' ? 'un déterminant' : 'un pronom'}. ${tip(t.tag)}`,
        };
      }
    }
    const t = pick(candidates);
    return {
      prompt: 'Quelle est la nature du mot surligné ?',
      lang: 'fr',
      input: 'choice',
      choices: tags.map((tg) => ({ label: TAG_NAMES[tg], value: tg })),
      cols: 2,
      answer: t.tag,
      data: { words, idx: t.i },
      explain: `« ${t.w} » est ${TAG_NAMES[t.tag].toLowerCase()}. ${tip(t.tag)}`,
    };
  },
  Visual: NatureVisual,
  Interactive: NatureInteractive,
};
function tip(tag: string) {
  return (
    {
      N: 'Un nom désigne une personne, un animal, une chose (on peut mettre « le », « la » ou « un » devant).',
      V: 'Le verbe dit ce que l’on fait ; il change avec le temps (hier, demain).',
      A: 'L’adjectif dit comment est le nom (sa couleur, sa taille…).',
      D: 'Le déterminant est le petit mot devant le nom (le, la, un, des, mon…).',
      P: 'Le pronom remplace un nom (je, tu, il, elle, nous, vous, ils).',
    } as Record<string, string>
  )[tag];
}

/* ---------------- Conjugaison ---------------- */
const TENSE_NAME = { pres: 'au présent', fut: 'au futur', pc: 'au passé composé', imp: "à l'imparfait" } as const;
const VOWEL = /^[aeéèêiîoôuh]/i;

function withPronoun(p: string, form: string) {
  if (p === 'je' && VOWEL.test(form)) return `j’${form}`;
  return `${p} ${form}`;
}
export const frConj: SkillDef = {
  id: 'fr-conjugaison',
  subject: 'fr',
  title: { fr: 'Conjugaison', ar: 'التَّصْرِيفُ' },
  icon: '⏳',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'CE1', 'defi', 'defi'],
  why: 'Être, avoir, aller, faire… et les verbes en -er au présent, puis futur, passé composé et imparfait. Les mauvaises réponses proposées sont les autres personnes du verbe : il faut vraiment regarder le pronom.',
  make(level, ctx) {
    let verb: string;
    let tense: 'pres' | 'fut' | 'pc' | 'imp' = 'pres';
    if (level === 1) verb = pick(['être', 'avoir']);
    else if (level === 2) verb = pick(GROUP1);
    else if (level === 3) verb = pick(['aller', 'faire', 'dire', 'venir', 'être', 'avoir']);
    else if (level === 4) verb = pick(['pouvoir', 'voir', 'vouloir', 'prendre', ...sample(GROUP1, 2)]);
    else if (level === 5) {
      verb = pick([...sample(GROUP1, 3), 'être', 'avoir', 'aller', 'faire']);
      tense = 'fut';
    } else if (level === 6) {
      verb = pick([...sample(GROUP1, 3), 'être', 'avoir', 'faire', 'aller', 'prendre']);
      tense = 'pc';
    } else {
      verb = pick([...sample(GROUP1, 3), 'être', 'avoir', 'faire', 'aller']);
      tense = 'imp';
    }
    const forms = (IRREG[verb] ? IRREG[verb][tense] : conj1(verb, tense)).slice() as string[];
    const etre = IRREG[verb]?.etre && tense === 'pc';
    const pi = rand(0, 5);
    const fem = pi === 0 || pi === 1 ? ctx.gender === 'f' : pi === 2 || pi === 5 ? Math.random() < 0.5 : false;
    const pron = fem && (pi === 2 || pi === 5) ? PERSONS_F[pi] : PERSONS[pi];
    const agree = (f: string, i: number) => {
      if (!etre) return f;
      const isFem = i === pi ? fem : false;
      return isFem ? (f.endsWith('s') ? f.slice(0, -1) + 'es' : f + 'e') : f;
    };
    const correct = withPronoun(pron, agree(forms[pi], pi));
    const wrong = forms.map((f, i) => withPronoun(pron, agree(f, i))).filter((x) => x !== correct);
    return {
      prompt: `Conjugue « ${verb} » ${TENSE_NAME[tense]}.`,
      lang: 'fr',
      input: 'choice',
      choices: ch(choicesFrom(correct, wrong)),
      cols: 1,
      answer: correct,
      data: { pron },
      explain: `Bonne réponse : ${correct}.\nTout le verbe : ${forms.map((f, i) => withPronoun(PERSONS[i], f)).join(', ')}.`,
    };
  },
  Visual: ({ q }) => <div className="big-pron">{q.data.pron} …</div>,
};

/* ---------------- Homophones ---------------- */
const HOMO_TIPS: Record<string, string> = {
  'a|à': '« a » est le verbe avoir : on peut dire « avait ». Sinon, on écrit « à ».',
  'et|est': '« est » est le verbe être : on peut dire « était ». « et » veut dire « et puis ».',
  'son|sont': '« sont » est le verbe être : on peut dire « étaient ». « son » = « le sien » (on peut dire « mon »).',
  'on|ont': '« ont » est le verbe avoir : on peut dire « avaient ». « on » peut être remplacé par « il ».',
  'ou|où': '« ou » = « ou bien ». « où » indique le lieu (la question « où ? »).',
};
export const frHomo: SkillDef = {
  id: 'fr-homophones',
  subject: 'fr',
  title: { fr: 'Homophones', ar: 'الْمُتَجَانِسَاتُ' },
  icon: '👂',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi', 'defi'],
  why: 'a/à, et/est, son/sont, on/ont, ou/où : ces mots se prononcent pareil. L’astuce de remplacement (« avait », « était »…) est donnée à chaque erreur : c’est elle qui rend autonome.',
  make(level) {
    const group = level <= 5 ? HOMO[level - 1] : pick(HOMO);
    const [sentence, ans] = pick(group.items);
    const cap = ans[0] !== ans[0].toLowerCase();
    const opts = group.pair.map((p) => (cap ? p[0].toUpperCase() + p.slice(1) : p));
    return {
      prompt: 'Complète avec le bon mot.',
      lang: 'fr',
      input: 'choice',
      choices: ch(opts),
      cols: 2,
      answer: ans,
      data: { sentence },
      explain: HOMO_TIPS[group.pair.join('|')],
      speak: sentence.replace('___', ans),
    };
  },
  Visual: ({ q, revealed }) => <div className="sentence big">{q.data.sentence.replace('___', revealed ? `【${q.answer}】` : '____')}</div>,
};

/* ---------------- Accords ---------------- */
export const frAccords: SkillDef = {
  id: 'fr-accords',
  subject: 'fr',
  title: { fr: 'Singulier, pluriel, féminin', ar: 'الْمُفْرَدُ وَالْجَمْعُ' },
  icon: '👯',
  levels: ['CP', 'CE1', 'CE1', 'CE1', 'defi'],
  why: 'Pluriels en -s et en -x (bateaux, chevaux), féminins (lionne, boulangère) et accord de l’adjectif avec le nom : l’orthographe grammaticale du CE1.',
  make(level) {
    const kind = level === 5 ? pick(['pl', 'fem', 'adj']) : level === 1 || level === 2 ? 'pl' : level === 3 ? 'fem' : 'adj';
    if (kind === 'pl') {
      const pool = PLURALS.filter(([, , d]) => (level === 1 ? d === 1 : level === 2 ? d <= 2 : d >= 2));
      const [sg, pl] = pick(pool);
      const noun = sg.split(' ').slice(1).join(' ');
      const plNoun = pl.split(' ').slice(1).join(' ');
      const wrong = [noun, noun + 's', noun + 'x', plNoun.endsWith('x') ? plNoun.slice(0, -1) + 's' : noun + 'es'].filter((w) => w !== plNoun);
      return {
        prompt: 'Mets au pluriel.',
        lang: 'fr',
        input: 'choice',
        choices: ch(choicesFrom(plNoun, wrong)),
        cols: 2,
        answer: plNoun,
        data: { from: sg, to: 'des …' },
        explain: `${sg} → ${pl}. ${plNoun.endsWith('x') ? 'Les mots en -eau, -eu et la plupart en -al prennent un x (ou font -aux).' : plNoun === noun ? 'Les mots qui finissent déjà par s, x ou z ne changent pas.' : 'Au pluriel, on ajoute souvent un s.'}`,
      };
    }
    if (kind === 'fem') {
      const [m, f] = pick(FEM);
      const mn = m.split(' ')[1];
      const fn = f.split(' ')[1];
      const wrong = [mn + 'e', mn + 'esse', fn + 's', mn].filter((w) => w !== fn);
      return {
        prompt: 'Trouve le féminin.',
        lang: 'fr',
        input: 'choice',
        choices: ch(choicesFrom(fn, wrong)),
        cols: 2,
        answer: fn,
        data: { from: m, to: 'une …' },
        explain: `${m} → ${f}.`,
      };
    }
    const [np, g, plural] = pick(NOUNS_ACC);
    const adjKey = pick(Object.keys(ADJ));
    const forms = ADJ[adjKey];
    const idx = (g === 'f' ? 1 : 0) + (plural ? 2 : 0);
    const right = forms[idx];
    const [det, ...rest] = np.split(' ');
    const noun = rest.join(' ');
    const before = ADJ_BEFORE.has(adjKey);
    const fixedDet = adjKey === 'beau' && !plural && g === 'm' && /^[aeiouh]/.test(noun) ? det : det;
    return {
      prompt: `Accorde l'adjectif « ${adjKey} ».`,
      lang: 'fr',
      input: 'choice',
      choices: ch(choicesFrom(right, Array.from(new Set(forms)).filter((x) => x !== right))),
      cols: 2,
      answer: right,
      data: { phrase: before ? `${fixedDet} ___ ${noun}` : `${fixedDet} ${noun} ___` },
      explain: `« ${noun} » est ${g === 'f' ? 'féminin' : 'masculin'} ${plural ? 'pluriel' : 'singulier'} : on écrit « ${right} ». L’adjectif s’accorde avec le nom.`,
    };
  },
  Visual: ({ q, revealed }) =>
    q.data.phrase ? (
      <div className="sentence big">{q.data.phrase.replace('___', revealed ? `【${q.answer}】` : '____')}</div>
    ) : (
      <div className="transform">
        <span>{q.data.from}</span>
        <span className="arrow">→</span>
        <span>{q.data.to.replace('…', revealed ? q.answer : '…')}</span>
      </div>
    ),
};

/* ---------------- Vocabulaire ---------------- */
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const frVocab: SkillDef = {
  id: 'fr-vocab',
  subject: 'fr',
  title: { fr: 'Vocabulaire', ar: 'الْمُفْرَدَاتُ' },
  icon: '💬',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi'],
  why: 'Contraires, intrus, synonymes, ordre alphabétique (pour utiliser un dictionnaire) : le vocabulaire est le meilleur prédicteur de la compréhension en lecture.',
  make(level) {
    if (level === 1) {
      const [a, b] = pick(ANTONYMS);
      const [w, ans] = Math.random() < 0.5 ? [a, b] : [b, a];
      const wrong = sample(ANTONYMS.flat().filter((x) => x !== w && x !== ans), 3);
      return { prompt: `Quel est le contraire de « ${w} » ?`, lang: 'fr', input: 'choice', choices: ch(choicesFrom(ans, wrong)), cols: 2, answer: ans, explain: `Le contraire de « ${w} » est « ${ans} ».` };
    }
    if (level === 2) {
      const [c1, c2] = sample(CATEGORIES, 2);
      const good = sample(c1.words, 3);
      const intrus = pick(c2.words.filter((w) => !c1.words.includes(w)));
      return {
        prompt: 'Trouve l’intrus (le mot qui n’est pas de la même famille).',
        lang: 'fr',
        input: 'choice',
        choices: ch(shuffle([...good, intrus])),
        cols: 2,
        answer: intrus,
        explain: `${good.join(', ')} sont des ${c1.name}. « ${intrus} » fait partie des ${c2.name}.`,
      };
    }
    if (level === 3) {
      const [a, b] = pick(SYNONYMS);
      const [w, ans] = Math.random() < 0.5 ? [a, b] : [b, a];
      const wrong = sample(SYNONYMS.flat().filter((x) => x !== w && x !== ans), 3);
      return { prompt: `Quel mot veut dire presque la même chose que « ${w} » ?`, lang: 'fr', input: 'choice', choices: ch(choicesFrom(ans, wrong)), cols: 2, answer: ans, explain: `« ${w} » et « ${ans} » sont des synonymes.` };
    }
    let words: string[];
    if (level === 4) {
      const byFirst: Record<string, string[]> = {};
      ALPHA_WORDS.forEach((w) => (byFirst[norm(w)[0]] ||= []).push(w));
      words = sample(Object.keys(byFirst), 4).map((k) => pick(byFirst[k]));
    } else {
      const byFirst: Record<string, string[]> = {};
      ALPHA_WORDS.forEach((w) => (byFirst[norm(w)[0]] ||= []).push(w));
      const groups = Object.values(byFirst).filter((g) => g.length >= 2);
      const g = pick(groups);
      words = sample(g, Math.min(3, g.length));
      while (words.length < 4) {
        const extra = pick(ALPHA_WORDS);
        if (!words.includes(extra)) words.push(extra);
      }
    }
    const first = [...words].sort((a, b) => norm(a).localeCompare(norm(b)))[0];
    return {
      prompt: 'Quel mot vient en premier dans le dictionnaire ?',
      lang: 'fr',
      input: 'choice',
      choices: ch(shuffle(words)),
      cols: 2,
      answer: first,
      explain: `On regarde la première lettre${level > 4 ? ', puis la deuxième si elles sont pareilles' : ''} : « ${first} » vient en premier dans l’ordre alphabétique.`,
    };
  },
};

/* ---------------- Dictée ---------------- */
function spellTip(w: string) {
  if (w.includes('ph')) return '« ph » se prononce [f].';
  if (w.includes('eau')) return 'Ici, le son [o] s’écrit « eau ».';
  if (w.includes('ç')) return 'Le « ç » fait [s] devant a, o, u.';
  if (w.includes('ill')) return '« ill » fait le son [ij] comme dans « fille ».';
  if (w.includes('gn')) return '« gn » fait le son de « montagne ».';
  if (w.includes('h') && w.indexOf('h') <= 1 && !w.startsWith('ch')) return 'Attention à la lettre muette « h ».';
  if (/[aeiouéè]s[aeiouéè]/.test(w)) return 'Un « s » entre deux voyelles fait le son [z].';
  if (w.includes('mm') || w.includes('ll') || w.includes('ss') || w.includes('ff') || w.includes('rr')) return 'Attention à la lettre doublée.';
  if (/[^aeiou]e$/.test(w)) return 'Le « e » final ne s’entend pas, mais il s’écrit.';
  return 'Regarde bien chaque son du mot.';
}
export const frDictee: SkillDef = {
  id: 'fr-dictee',
  subject: 'fr',
  title: { fr: 'Dictée de mots', ar: 'الْإِمْلَاءُ' },
  icon: '✍️',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi'],
  why: 'Écouter un mot et reconnaître la bonne orthographe parmi des erreurs plausibles (« maizon », « éléfant ») : cela fixe l’image orthographique des mots.',
  make(level) {
    const pool = DICTEE.filter(([, , d]) => d === level);
    const [w, wrong] = pick(pool.length ? pool : DICTEE);
    return {
      prompt: 'Écoute le mot et choisis celui qui est bien écrit.',
      lang: 'fr',
      input: 'choice',
      choices: ch(choicesFrom(w, wrong)),
      cols: 2,
      answer: w,
      speak: w,
      autoSpeak: true,
      data: { word: w },
      explain: `On écrit « ${w} ». ${spellTip(w)}`,
    };
  },
  Visual: ({ q }) => (
    <div className="listen-box">
      <SpeakButton text={q.data.word} lang="fr" />
      <span>Touche pour réécouter</span>
    </div>
  ),
};

export const FR_SKILLS = [frComprehension, frNature, frConj, frHomo, frAccords, frVocab, frDictee];
