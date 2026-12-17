import type { GenCtx, Q, SkillDef, VisualProps } from '../../engine/types';
import { BarModel, BigExpr, Groups, Pyramid, type BarSpec } from '../../components/MathVisuals';
import { rand, pick, shuffle } from '../../lib/random';
import { arCount, type ArNoun } from '../../lib/numwords';
import { fill } from '../../lib/i18n';
import { L, E } from '../common';

/* ---------------- Word problems with bar model ---------------- */
const N = {
  apple: { sg: 'تُفَّاحَة', sgAcc: 'تُفَّاحَةً', sgGen: 'تُفَّاحَةٍ', plGen: 'تُفَّاحَاتٍ' },
  rose: { sg: 'وَرْدَة', sgAcc: 'وَرْدَةً', sgGen: 'وَرْدَةٍ', plGen: 'وَرَدَاتٍ' },
  berry: { sg: 'حَبَّة فَرَاوِلَة', sgAcc: 'حَبَّةَ فَرَاوِلَةٍ', sgGen: 'حَبَّةِ فَرَاوِلَةٍ', plGen: 'حَبَّاتِ فَرَاوِلَةٍ' },
  leaf: { sg: 'وَرَقَة خَسّ', sgAcc: 'وَرَقَةَ خَسٍّ', sgGen: 'وَرَقَةِ خَسٍّ', plGen: 'وَرَقَاتِ خَسٍّ' },
  bead: { sg: 'خَرَزَة', sgAcc: 'خَرَزَةً', sgGen: 'خَرَزَةٍ', plGen: 'خَرَزَاتٍ' },
  page: { sg: 'صَفْحَة', sgAcc: 'صَفْحَةً', sgGen: 'صَفْحَةٍ', plGen: 'صَفَحَاتٍ' },
  plate: { sg: 'صَحْن', sgAcc: 'صَحْنًا', sgGen: 'صَحْنٍ', plGen: 'صُحُونٍ' },
  dh: { sg: 'دِرْهَم', sgAcc: 'دِرْهَمًا', sgGen: 'دِرْهَمٍ', plGen: 'دَرَاهِمَ' },
  candy: { sg: 'قِطْعَة حَلْوَى', sgAcc: 'قِطْعَةَ حَلْوَى', sgGen: 'قِطْعَةِ حَلْوَى', plGen: 'قِطَعِ حَلْوَى' },
} satisfies Record<string, ArNoun>;

const C = (n: number, k: keyof typeof N) => arCount(n, N[k]);

interface Prob {
  fr: string;
  ar: string;
  ans: number;
  eq: string;
  bar: BarSpec;
}

type Maker = (max: number, ctx: GenCtx) => Prob;

const join: Maker[] = [
  (max) => {
    const a = rand(3, Math.floor(max * 0.6));
    const b = rand(3, max - a);
    return {
      fr: `{name} a ${a} fraises. Maman lui en donne ${b} autres. Combien de fraises a-t-[[elle|il]] maintenant ?`,
      ar: `عِنْدَ {nameAr} ${C(a, 'berry')}، وَأَعْطَتْ[[هَا|هُ]] أُمُّ[[هَا|هُ]] ${C(b, 'berry')} أُخْرَى. كَمْ حَبَّةَ فَرَاوِلَةٍ أَصْبَحَ عِنْدَ[[هَا|هُ]]؟`,
      ans: a + b,
      eq: `${a} + ${b} = ${a + b}`,
      bar: { kind: 'part', a, b, total: '?', ratio: a / (a + b) },
    };
  },
  (max) => {
    const a = rand(3, Math.floor(max * 0.6));
    const b = rand(3, max - a);
    return {
      fr: `Zitoune mange ${a} feuilles de salade le matin et ${b} l'après-midi. Combien de feuilles mange-t-elle dans la journée ?`,
      ar: `أَكَلَتْ زِيتُونُ فِي الصَّبَاحِ ${C(a, 'leaf')}، وَفِي الْمَسَاءِ ${C(b, 'leaf')}. كَمْ وَرَقَةَ خَسٍّ أَكَلَتْ فِي الْيَوْمِ كُلِّهِ؟`,
      ans: a + b,
      eq: `${a} + ${b} = ${a + b}`,
      bar: { kind: 'part', a, b, total: '?', ratio: a / (a + b) },
    };
  },
];
const separate: Maker[] = [
  (max) => {
    const c = rand(8, max);
    const b = rand(3, c - 3);
    return {
      fr: `Il y a ${c} fleurs dans le jardin. Kiki en mange ${b}. Combien de fleurs reste-t-il ?`,
      ar: `فِي الْحَدِيقَةِ ${C(c, 'rose')}، أَكَلَتْ كِيكِي مِنْهَا ${C(b, 'rose')}. كَمْ وَرْدَةً بَقِيَتْ؟`,
      ans: c - b,
      eq: `${c} − ${b} = ${c - b}`,
      bar: { kind: 'part', a: b, b: '?', total: c, ratio: b / c },
    };
  },
  (max) => {
    const c = rand(8, max);
    const b = rand(3, c - 3);
    return {
      fr: `{name} a ${c} pommes. [[Elle|Il]] en donne ${b} à ses amis. Combien de pommes lui reste-t-il ?`,
      ar: `عِنْدَ {nameAr} ${C(c, 'apple')}، [[أَعْطَتْ|أَعْطَى]] مِنْهَا ${C(b, 'apple')} لِأَصْدِقَائِ[[هَا|هِ]]. كَمْ تُفَّاحَةً بَقِيَتْ عِنْدَ[[هَا|هُ]]؟`,
      ans: c - b,
      eq: `${c} − ${b} = ${c - b}`,
      bar: { kind: 'part', a: b, b: '?', total: c, ratio: b / c },
    };
  },
];
const missing: Maker[] = [
  (max) => {
    const c = rand(9, max);
    const a = rand(3, c - 3);
    return {
      fr: `Dans une boîte, il y a ${c} perles. ${a} sont roses, les autres sont bleues. Combien de perles bleues y a-t-il ?`,
      ar: `فِي عُلْبَةٍ ${C(c, 'bead')}، مِنْهَا ${E('ar', a)} وَرْدِيَّةٌ وَالْبَاقِي زَرْقَاءُ. كَمْ خَرَزَةً زَرْقَاءَ فِي الْعُلْبَةِ؟`,
      ans: c - a,
      eq: `${a} + ${c - a} = ${c}`,
      bar: { kind: 'part', a, b: '?', total: c, ratio: a / c },
    };
  },
  (max) => {
    const c = rand(9, max);
    const a = rand(3, c - 3);
    return {
      fr: `Kiki a déjà mangé ${a} fraises. Elle veut en manger ${c} en tout. Combien de fraises doit-elle encore manger ?`,
      ar: `أَكَلَتْ كِيكِي ${C(a, 'berry')}، وَتُرِيدُ أَنْ تَأْكُلَ ${C(c, 'berry')} فِي الْمَجْمُوعِ. كَمْ حَبَّةَ فَرَاوِلَةٍ بَقِيَ لَهَا؟`,
      ans: c - a,
      eq: `${a} + ${c - a} = ${c}`,
      bar: { kind: 'part', a, b: '?', total: c, ratio: a / c },
    };
  },
];
const comparison: Maker[] = [
  (max) => {
    const a = rand(5, Math.floor(max * 0.7));
    const d = rand(3, max - a);
    return {
      fr: `Kiki a ${a} fraises. Zitoune en a ${d} de plus que Kiki. Combien de fraises a Zitoune ?`,
      ar: `عِنْدَ كِيكِي ${C(a, 'berry')}، وَعِنْدَ زِيتُونَ أَكْثَرُ مِنْهَا بِـ${E('ar', d)}. كَمْ حَبَّةَ فَرَاوِلَةٍ عِنْدَ زِيتُونَ؟`,
      ans: a + d,
      eq: `${a} + ${d} = ${a + d}`,
      bar: { kind: 'compare', big: '?', small: a, diff: d, ratio: a / (a + d), labels: ['Zitoune', 'Kiki'] },
    };
  },
  (max) => {
    const big = rand(12, max);
    const small = rand(4, big - 3);
    return {
      fr: `{name} a lu ${big} pages. Son amie a lu ${small} pages. Combien de pages {name} a-t-[[elle|il]] lu de plus ?`,
      ar: `[[قَرَأَتْ|قَرَأَ]] {nameAr} ${C(big, 'page')}، وَقَرَأَتْ صَدِيقَتُ[[هَا|هُ]] ${C(small, 'page')}. كَمْ صَفْحَةً [[قَرَأَتْ|قَرَأَ]] {nameAr} أَكْثَرَ مِنْهَا؟`,
      ans: big - small,
      eq: `${big} − ${small} = ${big - small}`,
      bar: { kind: 'compare', big, small, diff: '?', ratio: small / big, labels: ['{name}', '👧'] },
    };
  },
];
const groups: Maker[] = [
  () => {
    const g = rand(3, 6);
    const k = rand(2, 6);
    return {
      fr: `Il y a ${g} assiettes avec ${k} fraises dans chaque assiette. Combien de fraises y a-t-il en tout ?`,
      ar: `عِنْدَنَا ${C(g, 'plate')}، وَفِي كُلِّ صَحْنٍ ${C(k, 'berry')}. كَمْ حَبَّةَ فَرَاوِلَةٍ فِي الصُّحُونِ كُلِّهَا؟`,
      ans: g * k,
      eq: `${g} × ${k} = ${g * k}`,
      bar: { kind: 'groups', groups: g, each: k, total: '?' },
    };
  },
  () => {
    const g = rand(3, 5);
    const k = rand(3, 6);
    return {
      fr: `{name} partage ${g * k} biscuits entre ${g} amis. Chacun en reçoit le même nombre. Combien de biscuits reçoit chaque ami ?`,
      ar: `[[وَزَّعَتْ|وَزَّعَ]] {nameAr} ${C(g * k, 'candy')} عَلَى ${E('ar', g)} أَصْدِقَاءَ بِالتَّسَاوِي. كَمْ قِطْعَةً يَأْخُذُ كُلُّ صَدِيقٍ؟`,
      ans: k,
      eq: `${g * k} ÷ ${g} = ${k}  (${g} × ${k} = ${g * k})`,
      bar: { kind: 'groups', groups: g, each: '?', total: g * k },
    };
  },
];
const twoStep: Maker[] = [
  () => {
    const total = pick([50, 100]);
    const b = rand(12, Math.floor(total * 0.45));
    const c = rand(5, Math.floor(total * 0.35));
    return {
      fr: `{name} a ${total} DH. [[Elle|Il]] achète un livre à ${b} DH et un stylo à ${c} DH. Combien d'argent lui reste-t-il ?`,
      ar: `مَعَ {nameAr} ${C(total, 'dh')}. [[اِشْتَرَتْ|اِشْتَرَى]] كِتَابًا بِـ${C(b, 'dh')} وَقَلَمًا بِـ${C(c, 'dh')}. كَمْ دِرْهَمًا بَقِيَ مَعَ[[هَا|هُ]]؟`,
      ans: total - b - c,
      eq: `${b} + ${c} = ${b + c}  ·  ${total} − ${b + c} = ${total - b - c}`,
      bar: { kind: 'part', a: b + c, b: '?', total, ratio: (b + c) / total },
    };
  },
  () => {
    const r = rand(3, 5);
    const k = rand(4, 6);
    const x = rand(3, r * k - 3);
    return {
      fr: `Dans la classe, il y a ${r} rangées de ${k} chaises. ${x} chaises sont occupées. Combien de chaises sont libres ?`,
      ar: `فِي الْقِسْمِ ${E('ar', r)} صُفُوفٍ، فِي كُلِّ صَفٍّ ${E('ar', k)} كَرَاسِيَّ. جَلَسَ التَّلَامِيذُ عَلَى ${E('ar', x)} مِنْهَا. كَمْ كُرْسِيًّا بَقِيَ فَارِغًا؟`,
      ans: r * k - x,
      eq: `${r} × ${k} = ${r * k}  ·  ${r * k} − ${x} = ${r * k - x}`,
      bar: { kind: 'part', a: x, b: '?', total: r * k, ratio: x / (r * k) },
    };
  },
];

function BarVisual({ q, revealed }: VisualProps) {
  if (!q.data.showBar && !revealed) return null;
  const spec = { ...q.data.bar } as any;
  if (revealed) for (const k of ['a', 'b', 'total', 'big', 'small', 'diff', 'each']) if (spec[k] === '?') spec[k] = Number(q.answer);
  if (spec.labels) spec.labels = spec.labels.map((l: string) => l.replace('{name}', q.data.name));
  return (
    <div className="bar-wrap">
      <BarModel spec={spec} lang={q.lang} />
    </div>
  );
}

export const problems: SkillDef = {
  id: 'problems',
  subject: 'math',
  title: { fr: 'Problèmes', ar: 'الْمَسَائِلُ' },
  icon: '🧩',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'CE1', 'defi'],
  bilingual: true,
  why: 'Le « modèle en barres » de Singapour transforme un énoncé en dessin : on voit le tout et les parties, ou la différence. Aux niveaux avancés, le dessin n’apparaît qu’en cas d’erreur pour qu’elle apprenne à le faire dans sa tête.',
  make(level, ctx) {
    const lang = ctx.lang;
    let mk: Maker;
    let max = 20;
    let showBar = true;
    if (level === 1) mk = pick([...join, ...separate]);
    else if (level === 2) mk = pick([...join, ...separate, ...missing]);
    else if (level === 3) {
      mk = pick([...join, ...separate, ...missing]);
      max = 99;
      showBar = false;
    } else if (level === 4) {
      mk = pick(comparison);
      max = 99;
      showBar = Math.random() < 0.4;
    } else if (level === 5) {
      mk = pick(groups);
      showBar = Math.random() < 0.4;
    } else {
      mk = pick([...twoStep, ...comparison]);
      max = 99;
      showBar = false;
    }
    const p = mk(max, ctx);
    const text = fill(lang === 'ar' ? p.ar : p.fr, ctx);
    return {
      prompt: text,
      lang,
      input: 'number',
      answer: String(p.ans),
      data: { bar: p.bar, showBar, name: ctx.name },
      explain: L(lang, `On dessine le problème, puis on calcule : ${p.eq}.`, `أَرْسُمُ الْمَسْأَلَةَ ثُمَّ أَحْسُبُ: ${E('ar', p.eq)}`),
    };
  },
  Visual: BarVisual,
};

/* ---------------- Logic & puzzles ---------------- */
function LogicVisual({ q, revealed }: VisualProps) {
  if (!q.data) return null;
  if (q.data.pyramid) return <Pyramid rows={q.data.pyramid} revealed={revealed} answer={Number(q.answer)} />;
  if (q.data.seq) return <BigExpr text={q.data.seq.map((x: number | null) => (x == null ? (revealed ? q.answer : '?') : x)).join(' , ')} />;
  if (q.data.digits) return <div className="digit-cards">{q.data.digits.map((d: number, i: number) => <span key={i}>{d}</span>)}</div>;
  return null;
}

export const logic: SkillDef = {
  id: 'logic',
  subject: 'math',
  title: { fr: 'Défis logiques', ar: 'تَحَدِّيَاتُ الْمَنْطِقِ' },
  icon: '🦉',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'CE1', 'defi'],
  bilingual: true,
  why: 'Suites, nombres mystères, pyramides : ce sont des problèmes « ouverts » comme au concours Kangourou. Ils développent le raisonnement, au-delà du calcul.',
  make(level, ctx): Q {
    const lang = ctx.lang;
    if (level <= 2 || (level === 6 && Math.random() < 0.35)) {
      let seq: number[];
      if (level === 1) {
        const st = pick([1, 2, 5, 10]);
        const a = rand(0, 10) * (st === 1 ? 1 : st);
        seq = [0, 1, 2, 3, 4].map((i) => a + i * st);
      } else if (level === 2) {
        const st = pick([-1, -2, -10, 3, 2]);
        const a = st < 0 ? rand(30, 60) : rand(1, 20);
        seq = [0, 1, 2, 3, 4].map((i) => a + i * st);
      } else {
        const v = pick([0, 1, 2]);
        const a = rand(1, 5);
        if (v === 0) seq = [a, a + 1, a + 3, a + 6, a + 10];
        else if (v === 1) seq = [a, a * 2, a * 4, a * 8, a * 16];
        else {
          const s0 = rand(2, 9);
          const st = pick([4, 6, 7, 9]);
          seq = [0, 1, 2, 3, 4].map((i) => s0 + i * st);
        }
      }
      const hole = level === 1 ? 4 : rand(1, 4);
      const shown = seq.map((x, i) => (i === hole ? null : x));
      const diffs = seq.slice(1).map((x, i) => x - seq[i]);
      const same = diffs.every((d) => d === diffs[0]);
      return {
        prompt: L(lang, 'Quel nombre manque dans la suite ?', 'مَا الْعَدَدُ النَّاقِصُ فِي الْمُتَتَالِيَةِ؟'),
        lang,
        input: 'number',
        answer: String(seq[hole]),
        data: { seq: shown },
        explain: same
          ? L(lang, `On ${diffs[0] > 0 ? 'ajoute' : 'enlève'} ${Math.abs(diffs[0])} à chaque fois.`, `${diffs[0] > 0 ? 'نُضِيفُ' : 'نَطْرَحُ'} ${E('ar', Math.abs(diffs[0]))} فِي كُلِّ مَرَّةٍ.`)
          : L(lang, `Regarde les écarts : ${diffs.join(', ')}.`, `أُلَاحِظُ الْفُرُوقَ: ${E('ar', diffs.join(', '))}`),
      };
    }
    if (level === 3) {
      const t = rand(2, 9);
      const u = rand(0, 9);
      const n = t * 10 + u;
      const v = pick([0, 1, 2]);
      const fr = [
        `Je suis entre ${t * 10} et ${t * 10 + 10}. Mon chiffre des unités est ${u}. Qui suis-je ?`,
        `J'ai ${t} dizaines et ${u} unités. Qui suis-je ?`,
        `Mon chiffre des dizaines est ${t}. Mon chiffre des unités est ${u === 0 ? 'zéro' : u}. Qui suis-je ?`,
      ][v];
      const ar = [
        `أَنَا عَدَدٌ بَيْنَ ${E('ar', t * 10)} وَ${E('ar', t * 10 + 10)}، وَرَقْمُ وَحَدَاتِي ${E('ar', u)}. مَنْ أَنَا؟`,
        `رَقْمُ عَشَرَاتِي ${E('ar', t)}، وَرَقْمُ وَحَدَاتِي ${E('ar', u)}. مَنْ أَنَا؟`,
        `رَقْمُ وَحَدَاتِي ${E('ar', u)}، وَرَقْمُ عَشَرَاتِي ${E('ar', t)}. مَنْ أَنَا؟`,
      ][v];
      return { prompt: lang === 'ar' ? ar : fr, lang, input: 'number', answer: String(n), explain: E(lang, `${t * 10} + ${u} = ${n}`) };
    }
    if (level === 4 || (level === 6 && Math.random() < 0.5)) {
      const b = [rand(1, 9), rand(1, 9), rand(1, 9)];
      const m = [b[0] + b[1], b[1] + b[2]];
      const top = m[0] + m[1];
      if (level === 6) {
        // missing bottom brick
        const rows = [[top], m, [b[0], null, b[2]]];
        return {
          prompt: L(lang, 'Chaque brique est la somme des deux briques en dessous. Quel nombre manque ?', 'كُلُّ لَبِنَةٍ تُسَاوِي مَجْمُوعَ اللَّبِنَتَيْنِ تَحْتَهَا. مَا الْعَدَدُ النَّاقِصُ؟'),
          lang,
          input: 'number',
          answer: String(b[1]),
          data: { pyramid: rows },
          explain: E(lang, `${b[0]} + ? = ${m[0]}  →  ? = ${b[1]}`),
        };
      }
      const rows = [[null], m, b];
      return {
        prompt: L(lang, 'Chaque brique est la somme des deux briques en dessous. Quel nombre va tout en haut ?', 'كُلُّ لَبِنَةٍ تُسَاوِي مَجْمُوعَ اللَّبِنَتَيْنِ تَحْتَهَا. مَا الْعَدَدُ فِي الْقِمَّةِ؟'),
        lang,
        input: 'number',
        answer: String(top),
        data: { pyramid: rows },
        explain: E(lang, `${m[0]} + ${m[1]} = ${top}`),
      };
    }
    // level 5: biggest / smallest number with digits
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
    const big = Math.random() < 0.5;
    const sorted = [...digits].sort((a, b) => (big ? b - a : a - b));
    const ans = Number(sorted.join(''));
    return {
      prompt: L(lang, `Avec ces 3 cartes, écris le plus ${big ? 'grand' : 'petit'} nombre possible.`, `بِهَذِهِ الْبِطَاقَاتِ الثَّلَاثِ، أَكْتُبُ ${big ? 'أَكْبَرَ' : 'أَصْغَرَ'} عَدَدٍ مُمْكِنٍ.`),
      lang,
      input: 'number',
      answer: String(ans),
      data: { digits },
      explain: L(lang, `On met le chiffre le plus ${big ? 'grand' : 'petit'} aux centaines : ${ans}.`, `أَضَعُ ${big ? 'أَكْبَرَ' : 'أَصْغَرَ'} رَقْمٍ فِي خَانَةِ الْمِئَاتِ: ${E('ar', ans)}`),
    };
  },
  Visual: LogicVisual,
};

/* ---------------- Multiplication (groups & arrays) ---------------- */
const EMO = ['🍓', '🐢', '🌸', '⭐', '🍎', '🦋', '🐟'];
function MultVisual({ q }: VisualProps) {
  if (!q.data.groups) return <BigExpr text={q.data.expr} />;
  return (
    <div>
      <Groups groups={q.data.groups} each={q.data.each} emoji={q.data.emoji} array={q.data.array} />
      {q.data.expr && <BigExpr text={q.data.expr} />}
    </div>
  );
}

export const multiplication: SkillDef = {
  id: 'multiplication',
  subject: 'math',
  title: { fr: 'Multiplier', ar: 'الضَّرْبُ' },
  icon: '✖️',
  levels: ['CP', 'CE1', 'CE1', 'CE1', 'defi', 'defi'],
  bilingual: true,
  why: 'La multiplication est d’abord vue comme des groupes égaux et des rangées (tableaux), avant les tables. « 4 rangées de 3 » = 3 + 3 + 3 + 3 = 4 × 3 : elle comprend avant de mémoriser.',
  make(level, ctx): Q {
    const lang = ctx.lang;
    const emoji = pick(EMO);
    if (level === 1) {
      const g = rand(3, 4);
      const k = rand(2, 5);
      return {
        prompt: L(lang, `Il y a ${g} groupes de ${k}. Combien y en a-t-il en tout ?`, `هُنَاكَ ${E('ar', g)} مَجْمُوعَاتٍ، فِي كُلِّ مَجْمُوعَةٍ ${E('ar', k)}. كَمِ الْعَدَدُ فِي الْمَجْمُوعِ؟`),
        lang,
        input: 'number',
        answer: String(g * k),
        data: { groups: g, each: k, emoji },
        explain: E(lang, `${Array(g).fill(k).join(' + ')} = ${g * k}`),
      };
    }
    if (level === 2) {
      const g = rand(3, 5);
      const k = rand(2, 6);
      return {
        prompt: L(lang, `${g} rangées de ${k}. Combien en tout ?`, `${E('ar', g)} صُفُوفٍ، فِي كُلِّ صَفٍّ ${E('ar', k)}. كَمْ فِي الْمَجْمُوعِ؟`),
        lang,
        input: 'number',
        answer: String(g * k),
        data: { groups: g, each: k, emoji, array: true, expr: `${g} × ${k} = ?` },
        explain: E(lang, `${g} × ${k} = ${Array(g).fill(k).join(' + ')} = ${g * k}`),
      };
    }
    const table = level === 3 ? pick([2, 5, 10]) : level === 4 ? pick([3, 4, 2, 5]) : rand(2, 9);
    const a = rand(1, 10);
    if (level === 5 && Math.random() < 0.5) {
      return {
        prompt: L(lang, 'Quel nombre manque ?', 'مَا الْعَدَدُ النَّاقِصُ؟'),
        lang,
        input: 'number',
        answer: String(a),
        data: { expr: `${table} × ? = ${table * a}` },
        explain: E(lang, `${table} × ${a} = ${table * a}`),
      };
    }
    if (level >= 6) {
      const g = rand(3, 5);
      const k = rand(2, 8);
      return {
        prompt: L(lang, `On partage ${g * k} fraises entre ${g} tortues, chacune la même quantité. Combien chaque tortue en reçoit-elle ?`, `نُوَزِّعُ ${C(g * k, 'berry')} عَلَى ${E('ar', g)} سَلَاحِفَ بِالتَّسَاوِي. كَمْ حَبَّةً تَأْخُذُ كُلُّ سُلَحْفَاةٍ؟`),
        lang,
        input: 'number',
        answer: String(k),
        data: { expr: `${g * k} ÷ ${g} = ?` },
        explain: E(lang, `${g} × ${k} = ${g * k}  →  ${g * k} ÷ ${g} = ${k}`),
      };
    }
    return {
      prompt: L(lang, 'Calcule.', 'أَحْسُبُ.'),
      lang,
      input: 'number',
      answer: String(a * table),
      data: { expr: `${a} × ${table} = ?` },
      explain: E(lang, `${a} × ${table} = ${Array(a).fill(table).join(' + ')} = ${a * table}`),
    };
  },
  Visual: MultVisual,
};
