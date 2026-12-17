import type { Lang, Q, SkillDef, VisualProps } from '../../engine/types';
import { Balance, BigExpr, NumberLine, TenFrame } from '../../components/MathVisuals';
import { rand, pick } from '../../lib/random';
import { L, E, ch } from '../common';

/* ---------------- Compare ---------------- */
function evalExpr(s: string): number {
  const m = s.match(/^(\d+)\s*([+−-])\s*(\d+)$/);
  if (!m) return parseInt(s, 10);
  return m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3];
}
function closePair(lo: number, hi: number): [number, number] {
  const a = rand(lo, hi);
  const r = Math.random();
  let b: number;
  if (r < 0.15) b = a;
  else if (r < 0.45 && a >= 10) {
    const s = String(a).split('').reverse().join('');
    b = parseInt(s, 10);
    if (b < lo || b > hi || b === a) b = a + pick([-1, 1, -10, 10]);
  } else b = a + pick([-1, 1, -2, 2, -10, 10, -9, 9]);
  if (b < lo) b = lo;
  if (b > hi) b = hi;
  return Math.random() < 0.5 ? [a, b] : [b, a];
}
function exprFor(v: number): string {
  if (v < 3) return String(v);
  if (Math.random() < 0.5) {
    const a = rand(1, v - 1);
    return `${a} + ${v - a}`;
  }
  const b = rand(1, 30);
  return `${v + b} − ${b}`;
}

function CompareVisual({ q, revealed }: VisualProps) {
  const { left, right, tilt } = q.data;
  return <Balance left={left} right={right} tilt={tilt} revealed={revealed} />;
}

export const compare: SkillDef = {
  id: 'compare',
  subject: 'math',
  title: { fr: 'Comparer', ar: 'أُقَارِنُ' },
  icon: '⚖️',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi'],
  bilingual: true,
  why: 'Comparer en regardant d’abord le chiffre le plus à gauche (le plus « lourd »). Les pièges inclus (47/74, 509/590) entraînent l’attention à la valeur de position. Les niveaux avancés comparent des calculs : on raisonne avant de calculer.',
  make(level, ctx) {
    const lang = ctx.lang;
    let left: string;
    let right: string;
    if (level === 1) [left, right] = closePair(0, 20).map(String) as [string, string];
    else if (level === 2) [left, right] = closePair(10, 99).map(String) as [string, string];
    else if (level === 3) [left, right] = closePair(100, 999).map(String) as [string, string];
    else if (level === 4) {
      const [a, b] = closePair(10, 60);
      left = exprFor(a);
      right = Math.random() < 0.5 ? String(b) : exprFor(b);
    } else {
      if (Math.random() < 0.5) [left, right] = closePair(1000, 9999).map(String) as [string, string];
      else {
        const [a, b] = closePair(100, 600);
        left = exprFor(a);
        right = exprFor(b);
      }
    }
    const a = evalExpr(left);
    const b = evalExpr(right);
    const sign = a < b ? '<' : a > b ? '>' : '=';
    const tilt = a > b ? -1 : a < b ? 1 : 0;
    const word = (s: string) =>
      lang === 'ar' ? (s === '<' ? 'أَصْغَرُ مِنْ' : s === '>' ? 'أَكْبَرُ مِنْ' : 'يُسَاوِي') : s === '<' ? 'est plus petit que' : s === '>' ? 'est plus grand que' : 'est égal à';
    const showVals = left !== String(a) || right !== String(b);
    return {
      prompt: L(lang, 'Quel signe faut-il mettre entre les deux plateaux ?', 'أَيُّ عَلَامَةٍ أَضَعُ بَيْنَ الْكِفَّتَيْنِ؟'),
      lang,
      input: 'choice',
      choices: ch(['<', '=', '>'], undefined, true),
      cols: 3,
      answer: sign,
      data: { left, right, tilt },
      explain:
        (showVals ? E(lang, `${left} = ${a}   ·   ${right} = ${b}`) + '\n' : '') +
        `${E(lang, a)} ${word(sign)} ${E(lang, b)} : ${E(lang, `${left} ${sign} ${right}`)}` +
        L(lang, '\nAstuce : la pointe du signe montre le plus petit.', '\nالرَّأْسُ الْمُدَبَّبُ لِلْعَلَامَةِ يُشِيرُ إِلَى الْأَصْغَرِ.'),
    };
  },
  Visual: CompareVisual,
};

/* ---------------- Number line ---------------- */
function NLVisual({ q, revealed }: VisualProps) {
  const d = q.data;
  return <NumberLine start={d.start} step={d.step} ticks={d.ticks} labels={d.labels} target={d.target} revealed={revealed} />;
}

export const numberLine: SkillDef = {
  id: 'number-line',
  subject: 'math',
  title: { fr: 'La droite graduée', ar: 'الْمُسْتَقِيمُ الْمُدَرَّجُ' },
  icon: '📏',
  levels: ['CP', 'CP', 'CP', 'CE1', 'CE1', 'defi'],
  bilingual: true,
  why: 'La droite graduée construit le « sens du nombre » : chaque nombre a une place, et on raisonne sur l’écart entre graduations (de 1 en 1, de 2 en 2, de 10 en 10, de 100 en 100).',
  make(level, ctx) {
    const lang = ctx.lang;
    let start = 0;
    let step = 1;
    let ticks = 10;
    let labels: number[] = [];
    switch (level) {
      case 1:
        ticks = 10;
        labels = [0, 5, 10];
        break;
      case 2:
        ticks = 20;
        labels = [0, 10, 20];
        break;
      case 3:
        step = 10;
        ticks = 10;
        labels = [0, 50, 100];
        break;
      case 4:
        if (Math.random() < 0.5) {
          start = rand(2, 8) * 10;
          step = 1;
          ticks = 10;
        } else {
          start = rand(1, 6) * 10;
          step = 2;
          ticks = 10;
        }
        labels = [start, start + step * ticks];
        break;
      case 5:
        start = rand(1, 8) * 100;
        step = 10;
        ticks = 10;
        labels = [start, start + 100];
        break;
      default: {
        const v = pick([0, 1, 2]);
        if (v === 0) {
          step = 100;
          ticks = 10;
          labels = [0, 1000];
        } else if (v === 1) {
          step = 5;
          ticks = 10;
          start = rand(0, 5) * 50;
          labels = [start, start + 50];
        } else {
          step = 25;
          ticks = 8;
          labels = [0, 200];
        }
      }
    }
    const k = rand(1, ticks - 1);
    const target = start + k * step;
    if (labels.includes(target)) return numberLine.make!(level, ctx);
    const nearest = labels.reduce((best, l) => (Math.abs(l - target) < Math.abs(best - target) ? l : best), labels[0]);
    const diff = target - nearest;
    const nTicks = Math.abs(diff) / step;
    return {
      prompt: L(lang, 'Quel nombre la flèche montre-t-elle ?', 'مَا الْعَدَدُ الَّذِي يُشِيرُ إِلَيْهِ السَّهْمُ؟'),
      lang,
      input: 'number',
      answer: String(target),
      data: { start, step, ticks, labels, target },
      explain: L(
        lang,
        `Chaque graduation vaut ${step}. Depuis ${nearest}, on ${diff > 0 ? 'avance' : 'recule'} de ${nTicks} graduation${nTicks > 1 ? 's' : ''} : ${nearest} ${diff > 0 ? '+' : '−'} ${Math.abs(diff)} = ${target}.`,
        `كُلُّ تَدْرِيجَةٍ تُسَاوِي ${E('ar', step)}. ${E('ar', `${nearest} ${diff > 0 ? '+' : '−'} ${Math.abs(diff)} = ${target}`)}`,
      ),
    };
  },
  Visual: NLVisual,
};

/* ---------------- Mental maths ---------------- */
function MentalVisual({ q, revealed }: VisualProps) {
  return (
    <div className="mental-visual">
      {q.data.frame != null && <TenFrame filled={q.data.frame} revealedFill={revealed ? 10 - q.data.frame : undefined} />}
      <BigExpr text={q.data.expr.replace('?', revealed ? q.answer : '?')} />
    </div>
  );
}

function strategy(lang: Lang, a: number, op: '+' | '−', b: number, r: number): string {
  if (op === '+') {
    if (b === 9) return L(lang, `Astuce : + 9, c'est + 10 puis − 1 : ${a} + 10 = ${a + 10}, puis ${a + 10} − 1 = ${r}.`, `${E('ar', `${a} + 10 = ${a + 10}`)}، ثُمَّ ${E('ar', `${a + 10} − 1 = ${r}`)}`);
    if (a === b) return L(lang, `C'est un double : ${a} + ${a} = ${r}.`, `ضِعْفُ ${E('ar', a)} = ${E('ar', r)}`);
    const ua = a % 10;
    if (b < 10 && ua + b > 10) {
      const toTen = 10 - ua;
      return L(lang, `On passe par la dizaine : ${a} + ${toTen} = ${a + toTen}, puis + ${b - toTen} = ${r}.`, `${E('ar', `${a} + ${toTen} = ${a + toTen}`)}، ثُمَّ ${E('ar', `${a + toTen} + ${b - toTen} = ${r}`)}`);
    }
    if (b >= 10) {
      const tb = Math.floor(b / 10) * 10;
      return L(lang, `D'abord les dizaines : ${a} + ${tb} = ${a + tb}, puis les unités : ${a + tb} + ${b - tb} = ${r}.`, `${E('ar', `${a} + ${tb} = ${a + tb}`)}، ثُمَّ ${E('ar', `${a + tb} + ${b - tb} = ${r}`)}`);
    }
    return E(lang, `${a} + ${b} = ${r}`);
  }
  const ua = a % 10;
  if (b < 10 && ua === 0 && a >= 20) {
    return L(lang, `${a} − 10 = ${a - 10}, puis on rajoute ${10 - b} (car on a enlevé ${10 - b} de trop) : ${r}.`, `${E('ar', `${a} − 10 = ${a - 10}`)}، ثُمَّ ${E('ar', `${a - 10} + ${10 - b} = ${r}`)}`);
  }
  if (b < 10 && b > ua && a > 10) {
    return L(lang, `On passe par la dizaine : ${a} − ${ua} = ${a - ua}, puis − ${b - ua} = ${r}.`, `${E('ar', `${a} − ${ua} = ${a - ua}`)}، ثُمَّ ${E('ar', `${a - ua} − ${b - ua} = ${r}`)}`);
  }
  if (b >= 10) {
    const tb = Math.floor(b / 10) * 10;
    return L(lang, `D'abord les dizaines : ${a} − ${tb} = ${a - tb}, puis ${a - tb} − ${b - tb} = ${r}.`, `${E('ar', `${a} − ${tb} = ${a - tb}`)}، ثُمَّ ${E('ar', `${a - tb} − ${b - tb} = ${r}`)}`);
  }
  return L(lang, `Pense à l'addition : ${r} + ${b} = ${a}.`, E('ar', `${r} + ${b} = ${a}`));
}

export const mental: SkillDef = {
  id: 'mental',
  subject: 'math',
  title: { fr: 'Calcul mental', ar: 'الْحِسَابُ الذِّهْنِيُّ' },
  icon: '🧠',
  levels: ['CP', 'CP', 'CP', 'CE1', 'CE1', 'CE1', 'defi'],
  bilingual: true,
  why: 'Compléments à 10, doubles, passage de la dizaine, +9 = +10−1 : ce sont les stratégies des pays les plus performants (Singapour, Japon). Chaque erreur affiche la stratégie à utiliser, pas seulement la réponse.',
  make(level, ctx): Q {
    const lang = ctx.lang;
    const base = (expr: string, ans: number, explain: string, frame?: number): Q => ({
      prompt: L(lang, 'Calcule.', 'أَحْسُبُ.'),
      lang,
      input: 'number',
      answer: String(ans),
      data: { expr, frame },
      explain,
    });
    switch (level) {
      case 1: {
        const a = rand(1, 9);
        return Math.random() < 0.5
          ? base(`${a} + ? = 10`, 10 - a, L(lang, `Il y a ${a} jetons rouges, il manque ${10 - a} cases pour remplir la boîte de 10.`, `${E('ar', `${a} + ${10 - a} = 10`)}`), a)
          : base(`? + ${a} = 10`, 10 - a, E(lang, `${10 - a} + ${a} = 10`), a);
      }
      case 2: {
        if (Math.random() < 0.5) {
          const a = rand(3, 9);
          const b = rand(2, 9);
          return base(`${a} + ${b} = ?`, a + b, strategy(lang, a, '+', b, a + b));
        }
        const a = rand(8, 18);
        const b = rand(2, Math.min(9, a - 1));
        return base(`${a} − ${b} = ?`, a - b, strategy(lang, a, '−', b, a - b));
      }
      case 3: {
        const r = Math.random();
        if (r < 0.4) {
          const a = rand(3, 15);
          return base(L(lang, `double de ${a} = ?`, `${a} × 2 = ?`), a * 2, L(lang, `Le double, c'est ${a} + ${a} = ${a * 2}.`, E('ar', `${a} + ${a} = ${a * 2}`)));
        }
        if (r < 0.7) {
          const a = rand(2, 15) * 2;
          return base(L(lang, `moitié de ${a} = ?`, `${a} ÷ 2 = ?`), a / 2, L(lang, `La moitié de ${a} : ${a / 2} + ${a / 2} = ${a}.`, E('ar', `${a / 2} + ${a / 2} = ${a}`)));
        }
        const a = rand(2, 9);
        return base(`${a} + ${a + 1} = ?`, 2 * a + 1, L(lang, `Presque un double : ${a} + ${a} = ${2 * a}, puis + 1 = ${2 * a + 1}.`, E('ar', `${a} + ${a} + 1 = ${2 * a + 1}`)));
      }
      case 4: {
        const r = Math.random();
        if (r < 0.35) {
          const a = rand(11, 89);
          const plus = Math.random() < 0.6;
          return plus ? base(`${a} + 10 = ?`, a + 10, L(lang, `+ 10 : le chiffre des dizaines augmente de 1.`, E('ar', `${a} + 10 = ${a + 10}`))) : base(`${a} − 10 = ?`, a - 10, L(lang, `− 10 : le chiffre des dizaines diminue de 1.`, E('ar', `${a} − 10 = ${a - 10}`)));
        }
        if (r < 0.65) {
          const a = rand(11, 80);
          return base(`${a} + 9 = ?`, a + 9, strategy(lang, a, '+', 9, a + 9));
        }
        const a = rand(1, 8) * 10;
        const b = rand(1, 9 - a / 10) * 10;
        return base(`${a} + ${b} = ?`, a + b, L(lang, `${a / 10} dizaines + ${b / 10} dizaines = ${(a + b) / 10} dizaines = ${a + b}.`, E('ar', `${a / 10} + ${b / 10} = ${(a + b) / 10}  →  ${a + b}`)));
      }
      case 5: {
        if (Math.random() < 0.55) {
          const a = rand(1, 8) * 10 + rand(3, 9);
          const b = rand(11 - (a % 10), 9);
          return base(`${a} + ${b} = ?`, a + b, strategy(lang, a, '+', b, a + b));
        }
        let a = rand(21, 95);
        if (a % 10 === 9) a--;
        const b = rand((a % 10) + 1, 9);
        return base(`${a} − ${b} = ?`, a - b, strategy(lang, a, '−', b, a - b));
      }
      case 6: {
        const r = Math.random();
        if (r < 0.4) {
          const a = rand(12, 59);
          const b = rand(11, 39);
          return base(`${a} + ${b} = ?`, a + b, strategy(lang, a, '+', b, a + b));
        }
        if (r < 0.7) {
          const a = rand(40, 98);
          const b = rand(11, a - 10);
          return base(`${a} − ${b} = ?`, a - b, strategy(lang, a, '−', b, a - b));
        }
        const a = rand(1, 19) * 5;
        return base(`${a} + ? = 100`, 100 - a, L(lang, `Complément à 100 : ${a} + ${100 - a} = 100.`, E('ar', `${a} + ${100 - a} = 100`)));
      }
      default: {
        const r = Math.random();
        if (r < 0.35) {
          const t = pick([2, 5, 10]);
          const a = rand(2, 10);
          return base(`${a} × ${t} = ?`, a * t, L(lang, `${a} × ${t}, c'est ${a} fois ${t} : ${Array(a).fill(t).join(' + ')} = ${a * t}.`, E('ar', `${Array(a).fill(t).join(' + ')} = ${a * t}`)));
        }
        if (r < 0.65) {
          const a = rand(1, 7) * 100 + rand(1, 9) * 10;
          const b = rand(1, 9 - Math.floor(a / 100)) * 100;
          return base(`${a} + ${b} = ?`, a + b, L(lang, `On ajoute seulement les centaines : ${a} + ${b} = ${a + b}.`, E('ar', `${a} + ${b} = ${a + b}`)));
        }
        const b = rand(11, 89);
        return base(`100 − ${b} = ?`, 100 - b, L(lang, `${b} + ? = 100 : ${b} + ${100 - b} = 100.`, E('ar', `${b} + ${100 - b} = 100`)));
      }
    }
  },
  Visual: MentalVisual,
};
