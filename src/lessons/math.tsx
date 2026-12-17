/* Leçons de maths (sans 3D) : numération, comparer, droite numérique, calcul mental,
   problèmes, multiplication, partage, monnaie, heure, logique */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lang } from '../engine/types';
import type { Lesson, StageProps } from './types';
import { T, lr, Big, scenes, useTimers, useDemo, useSeq, ActionBtn, SLOW } from './kit';
import { sfx } from '../lib/sfx';
import { Balance, NumberLine, TenFrame, ClockFace, Money, BarModel, Pyramid, Groups } from '../components/MathVisuals';
import { PLACE_COLORS, type Place } from '../three/BlocksScene';
import { placeName } from '../components/PlaceTable';
import Turtle from '../components/Turtle';

const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`l-card ${className}`}>{children}</div>;

/* ================================================================== */
/* 1. La valeur des chiffres                                           */
/* ================================================================== */
const COLS: Place[] = ['h', 't', 'u'];

function PVTable({ digits, lang, values = 0 }: { digits: number[]; lang: Lang; values?: number }) {
  return (
    <div className="pv-tab" dir="ltr">
      {COLS.map((p, i) => (
        <div key={p} className="pv-col">
          <div className={`pv-head ${lang === 'ar' ? 'ar' : ''}`} style={{ background: PLACE_COLORS[p] }}>
            {placeName(p, lang)}
          </div>
          <div className="pv-digit" style={{ color: PLACE_COLORS[p] }}>
            {digits[i]}
          </div>
          <div className={`pv-val ${i < values ? 'pop-in' : 'hide'}`}>{digits[i] * [100, 10, 1][i]}</div>
        </div>
      ))}
    </div>
  );
}

const Colored = ({ n }: { n: string }) => (
  <>
    {n.split('').map((d, i) => (
      <span key={i} style={{ color: PLACE_COLORS[COLS[3 - n.length + i]] }}>
        {d}
      </span>
    ))}
  </>
);

const ValueStage = scenes([
  () => (
    <Card>
      <div className="digit-row" dir="ltr">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="pop-in" style={{ animationDelay: `${i * 0.12}s` }}>
            {i}
          </span>
        ))}
      </div>
    </Card>
  ),
  () => (
    <Card>
      <Big className="huge pop-in">
        <Colored n="347" />
      </Big>
    </Card>
  ),
  ({ lang }) => <PVTable digits={[3, 4, 7]} lang={lang} />,
  ({ lang }) => {
    const k = useSeq(3, 900, 300);
    return <PVTable digits={[3, 4, 7]} lang={lang} values={k} />;
  },
  () => (
    <Card>
      <Big className="pop-in">
        <Colored n="347" /> = <span style={{ color: PLACE_COLORS.h }}>300</span> + <span style={{ color: PLACE_COLORS.t }}>40</span> + <span style={{ color: PLACE_COLORS.u }}>7</span>
      </Big>
    </Card>
  ),
  ({ lang }) => {
    const k = useSeq(2, 1400, 300);
    return (
      <Card>
        <div className={`trap ${k >= 1 ? 'on' : ''}`}>
          <div className="l-big" dir="ltr">
            3<span className="circ">4</span>7
          </div>
          <span className={lang === 'ar' ? 'ar' : ''}>{T(lang, 'le chiffre des dizaines : 4', 'رَقْمُ الْعَشَرَاتِ: 4')}</span>
        </div>
        <div className={`trap ${k >= 2 ? 'on' : ''}`}>
          <div className="l-big" dir="ltr">
            <span className="ul">34</span>
            <span className="faded">7</span>
          </div>
          <span className={lang === 'ar' ? 'ar' : ''}>{T(lang, 'le nombre de dizaines : 34', 'عَدَدُ الْعَشَرَاتِ: 34')}</span>
        </div>
      </Card>
    );
  },
  ({ lang }) => (
    <>
      <PVTable digits={[3, 0, 5]} lang={lang} values={3} />
      <Big className="sm pop-in">305 ≠ 35</Big>
    </>
  ),
]);

export const mValue: Lesson = {
  id: 'm-value',
  subject: 'math',
  bilingual: true,
  icon: '🔢',
  title: { fr: 'Chiffres et nombres', ar: 'الرَّقْمُ وَالْعَدَدُ' },
  skills: ['place-value', 'blocks-read'],
  steps: [
    {
      fr: 'Pour écrire tous les nombres, il suffit de **10 chiffres** : 0, 1, 2, 3, 4, 5, 6, 7, 8 et 9.',
      ar: 'لِنَكْتُبَ كُلَّ الْأَعْدَادِ، تَكْفِينَا **عَشَرَةُ أَرْقَامٍ**: 0، 1، 2، 3، 4، 5، 6، 7، 8، 9.',
    },
    {
      fr: 'Avec les chiffres, on écrit les nombres, comme on écrit les mots avec les lettres. Le nombre **347** s’écrit avec 3 chiffres.',
      ar: 'بِالْأَرْقَامِ نَكْتُبُ الْأَعْدَادَ، كَمَا نَكْتُبُ الْكَلِمَاتِ بِالْحُرُوفِ. الْعَدَدُ **347** يُكْتَبُ بِثَلَاثَةِ أَرْقَامٍ.',
    },
    {
      fr: 'Chaque chiffre a sa **place** : les centaines, les dizaines, les unités. C’est la place qui donne sa valeur au chiffre !',
      ar: 'لِكُلِّ رَقْمٍ **خَانَتُهُ**: الْمِئَاتُ، الْعَشَرَاتُ، الْوَحَدَاتُ. الْخَانَةُ هِيَ الَّتِي تُعْطِي الرَّقْمَ قِيمَتَهُ!',
    },
    {
      fr: 'Le 3 est chez les centaines : il vaut **300**. Le 4 est chez les dizaines : il vaut **40**. Le 7 est chez les unités : il vaut **7**.',
      ar: 'الرَّقْمُ 3 فِي خَانَةِ الْمِئَاتِ: قِيمَتُهُ **300**. وَالرَّقْمُ 4 فِي خَانَةِ الْعَشَرَاتِ: قِيمَتُهُ **40**. وَالرَّقْمُ 7 فِي خَانَةِ الْوَحَدَاتِ: قِيمَتُهُ **7**.',
    },
    { fr: 'Donc 347 = 300 + 40 + 7. On dit qu’on **décompose** le nombre.', ar: `إِذَنْ ${lr('347 = 300 + 40 + 7')}. نَقُولُ إِنَّنَا **نُفَكِّكُ** الْعَدَدَ.` },
    {
      fr: 'Attention au piège ! Le **chiffre** des dizaines de 347, c’est 4. Mais le **nombre** de dizaines, c’est 34 : on cache les unités et on lit ce qui reste.',
      ar: '[[اِنْتَبِهِي|اِنْتَبِهْ]] لِلْفَخِّ! **رَقْمُ** الْعَشَرَاتِ فِي 347 هُوَ 4. لَكِنَّ **عَدَدَ** الْعَشَرَاتِ هُوَ 34: نُخْفِي الْوَحَدَاتِ وَنَقْرَأُ مَا بَقِيَ.',
    },
    {
      fr: 'Et le **zéro** ? Dans 305, il n’y a aucune dizaine. Le 0 garde la place vide : sans lui, on lirait 35 !',
      ar: 'وَ**الصِّفْرُ**؟ فِي 305 لَا تُوجَدُ أَيُّ عَشَرَةٍ. الصِّفْرُ يَحْفَظُ الْخَانَةَ الْفَارِغَةَ: بِدُونِهِ سَنَقْرَأُ 35!',
    },
  ],
  Stage: ValueStage,
  quiz: (lang) => [
    {
      prompt: T(lang, 'Dans 482, quel est le chiffre des dizaines ?', 'مَا رَقْمُ الْعَشَرَاتِ فِي الْعَدَدِ 482؟'),
      choices: ['8', '4', '2', '48'],
      answer: '8',
      explain: lang === 'ar' ? lr('482 = 400 + 80 + 2') : '482 = 400 + 80 + 2.',
    },
    {
      prompt: T(lang, 'Combien vaut le 6 dans 645 ?', 'كَمْ قِيمَةُ الرَّقْمِ 6 فِي الْعَدَدِ 645؟'),
      choices: ['600', '6', '60', '645'],
      answer: '600',
      explain: T(lang, 'Le 6 est chez les centaines : il vaut 600.', 'الرَّقْمُ 6 فِي خَانَةِ الْمِئَاتِ: قِيمَتُهُ 600.'),
    },
    {
      prompt: T(lang, 'Quel nombre est égal à 200 + 7 ?', `مَا الْعَدَدُ الَّذِي يُسَاوِي ${lr('200 + 7')}؟`),
      choices: ['207', '27', '270', '2007'],
      answer: '207',
      explain: T(lang, 'Il n’y a pas de dizaines : on écrit un 0 à leur place.', 'لَا تُوجَدُ عَشَرَاتٌ: نَكْتُبُ 0 فِي خَانَتِهَا.'),
    },
  ],
};

/* ================================================================== */
/* 2. Comparer les nombres                                             */
/* ================================================================== */
function BalanceScene({ l, r, tilt }: { l: string; r: string; tilt: -1 | 0 | 1 }) {
  const later = useTimers();
  const [rev, setRev] = useState(false);
  useEffect(() => later(() => setRev(true), 600), [later]);
  return <Balance left={l} right={r} tilt={tilt} revealed={rev} />;
}

function SignCard({ a, sign, b, lang }: { a: number; sign: '>' | '<'; b: number; lang: Lang }) {
  const big = T(lang, 'plus grand', 'الْأَكْبَرُ');
  const small = T(lang, 'plus petit', 'الْأَصْغَرُ');
  return (
    <Card>
      <div className="sign-row" dir="ltr">
        <span>{a}</span>
        <span className="sign pop-in">{sign}</span>
        <span>{b}</span>
      </div>
      <div className={`sign-labels ${lang === 'ar' ? 'ar' : ''}`} dir="ltr">
        <span className={sign === '>' ? 'g' : 's'}>{sign === '>' ? big : small}</span>
        <span />
        <span className={sign === '>' ? 's' : 'g'}>{sign === '>' ? small : big}</span>
      </div>
    </Card>
  );
}

function DigitBoxes({ n, lang }: { n: string; lang: Lang }) {
  return (
    <div className="dbox-row" dir="ltr">
      <span className="dboxes">
        {n.split('').map((d, i) => (
          <span key={i} className="dbox">
            {d}
          </span>
        ))}
      </span>
      <span className={`dcount ${lang === 'ar' ? 'ar' : ''}`}>{T(lang, `${n.length} chiffres`, n.length === 3 ? 'ثَلَاثَةُ أَرْقَامٍ' : 'رَقْمَانِ')}</span>
    </div>
  );
}

const CompareStage = scenes([
  () => <BalanceScene l="8" r="5" tilt={-1} />,
  ({ lang }) => <SignCard a={8} sign=">" b={5} lang={lang} />,
  ({ lang }) => <SignCard a={5} sign="<" b={8} lang={lang} />,
  ({ lang }) => {
    const k = useSeq(1, 0, 1500);
    return (
      <Card>
        <DigitBoxes n="125" lang={lang} />
        <DigitBoxes n="98" lang={lang} />
        {k > 0 && <Big className="pop-in">125 &gt; 98</Big>}
      </Card>
    );
  },
  () => {
    const k = useSeq(3, 1300, 500);
    const a = '352';
    const b = '347';
    return (
      <Card>
        <div className="col-cmp" dir="ltr">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`cc-col ${k === i + 1 ? 'cur' : ''} ${k > i && i < 2 ? 'seen' : ''}`}>
              <span>{a[i]}</span>
              <span className="cc-sign">{k > i && i < 2 ? (a[i] === b[i] ? '=' : '>') : ''}</span>
              <span>{b[i]}</span>
            </div>
          ))}
        </div>
        {k >= 3 && <Big className="pop-in">352 &gt; 347</Big>}
      </Card>
    );
  },
  () => (
    <>
      <BalanceScene l="47" r="47" tilt={0} />
      <Big className="pop-in">47 = 47</Big>
    </>
  ),
]);

export const mCompare: Lesson = {
  id: 'm-compare',
  subject: 'math',
  bilingual: true,
  icon: '⚖️',
  title: { fr: 'Comparer les nombres', ar: 'مُقَارَنَةُ الْأَعْدَادِ' },
  skills: ['compare'],
  steps: [
    {
      fr: 'Comparer, c’est trouver le nombre **le plus grand**. Sur la balance, le côté le plus lourd descend : 8 est plus grand que 5.',
      ar: 'الْمُقَارَنَةُ هِيَ أَنْ نَجِدَ **الْعَدَدَ الْأَكْبَرَ**. فِي الْمِيزَانِ تَنْزِلُ الْكِفَّةُ الْأَثْقَلُ: 8 أَكْبَرُ مِنْ 5.',
    },
    {
      fr: 'On écrit **8 > 5** : « 8 est plus grand que 5 ». Le signe est comme une bouche de crocodile : elle s’ouvre toujours vers le plus grand !',
      ar: `نَكْتُبُ **${lr('8 > 5')}**: «8 أَكْبَرُ مِنْ 5». الْعَلَامَةُ مِثْلُ فَمِ التِّمْسَاحِ: يَنْفَتِحُ دَائِمًا نَحْوَ الْعَدَدِ الْأَكْبَرِ!`,
    },
    {
      fr: 'Dans l’autre sens, on écrit **5 < 8** : « 5 est plus petit que 8 ». La pointe montre toujours le plus petit.',
      ar: `وَفِي الِاتِّجَاهِ الْآخَرِ نَكْتُبُ **${lr('5 < 8')}**: «5 أَصْغَرُ مِنْ 8». الرَّأْسُ الْمُدَبَّبُ يُشِيرُ دَائِمًا إِلَى الْأَصْغَرِ.`,
    },
    {
      fr: 'Un nombre qui a **plus de chiffres** est plus grand : 125 a 3 chiffres, 98 n’en a que 2. Donc 125 > 98.',
      ar: `الْعَدَدُ الَّذِي لَهُ **أَرْقَامٌ أَكْثَرُ** هُوَ الْأَكْبَرُ: 125 لَهُ ثَلَاثَةُ أَرْقَامٍ، وَ98 لَهُ رَقْمَانِ فَقَطْ. إِذَنْ ${lr('125 > 98')}.`,
    },
    {
      fr: 'Même nombre de chiffres ? On compare **de gauche à droite** : d’abord les centaines (3 = 3), puis les dizaines : 5 > 4. Donc 352 > 347 !',
      ar: `نَفْسُ عَدَدِ الْأَرْقَامِ؟ نُقَارِنُ **مِنَ الْيَسَارِ إِلَى الْيَمِينِ**: أَوَّلًا الْمِئَاتُ (${lr('3 = 3')})، ثُمَّ الْعَشَرَاتُ: ${lr('5 > 4')}. إِذَنْ ${lr('352 > 347')}!`,
    },
    {
      fr: 'Si les deux nombres sont pareils, la balance est en équilibre et on écrit le signe **=** : 47 = 47.',
      ar: `إِذَا كَانَ الْعَدَدَانِ مُتَسَاوِيَيْنِ، يَتَوَازَنُ الْمِيزَانُ وَنَكْتُبُ الْعَلَامَةَ **${lr('=')}**: ${lr('47 = 47')}.`,
    },
  ],
  Stage: CompareStage,
  quiz: (lang) => [
    {
      prompt: T(lang, 'Quel signe faut-il mettre ? 63 … 36', `أَيُّ عَلَامَةٍ نَضَعُ؟ ${lr('63 … 36')}`),
      choices: ['>', '<', '='],
      answer: '>',
      explain: T(lang, '6 dizaines, c’est plus que 3 dizaines : 63 > 36.', `سِتُّ عَشَرَاتٍ أَكْثَرُ مِنْ ثَلَاثِ عَشَرَاتٍ: ${lr('63 > 36')}.`),
    },
    {
      prompt: T(lang, 'Quel est le plus grand nombre ?', 'مَا هُوَ الْعَدَدُ الْأَكْبَرُ؟'),
      choices: ['490', '409', '94', '399'],
      answer: '490',
      explain: T(lang, '490 et 409 ont 4 centaines, mais 490 a 9 dizaines.', 'فِي 490 وَ409 أَرْبَعُ مِئَاتٍ، لَكِنَّ 490 فِيهِ تِسْعُ عَشَرَاتٍ.'),
    },
    {
      prompt: T(lang, 'Quel signe faut-il mettre ? 120 … 99', `أَيُّ عَلَامَةٍ نَضَعُ؟ ${lr('120 … 99')}`),
      choices: ['>', '<', '='],
      answer: '>',
      explain: T(lang, '120 a 3 chiffres, 99 n’en a que 2.', '120 لَهُ ثَلَاثَةُ أَرْقَامٍ، وَ99 لَهُ رَقْمَانِ.'),
    },
  ],
};

/* ================================================================== */
/* 3. La droite des nombres                                            */
/* ================================================================== */
interface Hop {
  a: number;
  b: number;
}
function HopLine({ min, max, pos, hops, every = 1 }: { min: number; max: number; pos: number; hops: Hop[]; every?: number }) {
  const W = 340;
  const pad = 20;
  const x = (v: number) => pad + ((v - min) / (max - min)) * (W - pad * 2);
  const vals: number[] = [];
  for (let v = min; v <= max; v += every) vals.push(v);
  return (
    <div className="hop-wrap" dir="ltr">
      <svg viewBox={`0 0 ${W} 130`} style={{ width: '100%' }}>
        {hops.map((h, i) => {
          const fw = h.b > h.a;
          const y = fw ? 78 : 92;
          const cy = fw ? 44 : 126;
          const d = h.b - h.a;
          return (
            <g key={i} className="hop-arc">
              <path d={`M${x(h.a)} ${y} Q${(x(h.a) + x(h.b)) / 2} ${cy} ${x(h.b)} ${y}`} fill="none" stroke={fw ? '#5DBB63' : '#FF6B6B'} strokeWidth="3" strokeDasharray="5 4" />
              <text x={(x(h.a) + x(h.b)) / 2} y={fw ? 58 : 124} textAnchor="middle" className="hop-lab" fill={fw ? '#3d8f43' : '#c33'}>
                {fw ? `+${d}` : `−${-d}`}
              </text>
            </g>
          );
        })}
        <line x1={pad - 12} y1="85" x2={W - pad + 10} y2="85" stroke="#3D3D3D" strokeWidth="4" strokeLinecap="round" />
        <path d={`M${W - pad + 8} 77 L${W - pad + 18} 85 L${W - pad + 8} 93 Z`} fill="#3D3D3D" />
        {vals.map((v) => (
          <g key={v}>
            <line x1={x(v)} y1="77" x2={x(v)} y2="93" stroke="#3D3D3D" strokeWidth="3" />
            <text x={x(v)} y="112" textAnchor="middle" className={`nl-label ${v === pos ? 'cur' : ''}`} style={{ fontSize: max - min > 10 * every ? 12 : 15 }}>
              {v}
            </text>
          </g>
        ))}
      </svg>
      <div className="hop-turtle" style={{ left: `${(x(pos) / W) * 100}%` }}>
        <Turtle who="kiki" size={46} />
      </div>
    </div>
  );
}

function useHops(start: number, moves: number[], gap = 600, delay = 400) {
  const later = useTimers();
  const [st, setSt] = useState<{ pos: number; hops: Hop[] }>({ pos: start, hops: [] });
  useEffect(() => {
    let p = start;
    moves.forEach((m, i) => {
      const a = p;
      p += m;
      const b = p;
      later(() => {
        sfx.pop();
        setSt((s) => ({ pos: b, hops: [...s.hops, { a, b }] }));
      }, delay + i * gap);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return st;
}

const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => ({ a: a + i, b: a + i + 1 }));

function LineDiff({ lang }: { lang: Lang }) {
  return (
    <div className={`line-dir ${lang === 'ar' ? 'ar' : ''}`} dir="ltr">
      <span>{T(lang, '◀ plus petit', '◀ أَصْغَرُ')}</span>
      <span>{T(lang, 'plus grand ▶', 'أَكْبَرُ ▶')}</span>
    </div>
  );
}

const LineStage = scenes([
  () => (
    <Card>
      <HopLine min={0} max={10} pos={0} hops={[]} />
    </Card>
  ),
  () => {
    const s = useHops(0, [1, 1, 1]);
    return (
      <Card>
        <HopLine min={0} max={10} pos={s.pos} hops={s.hops} />
      </Card>
    );
  },
  ({ lang, done, demo }) => {
    const later = useTimers();
    const [pos, setPos] = useState(3);
    const ref = useRef(3);
    const hop = () => {
      if (ref.current >= 7) return;
      ref.current += 1;
      sfx.pop();
      setPos(ref.current);
      if (ref.current === 7) later(done, 300);
    };
    useDemo(demo, () => {
      for (let i = 0; i < 4; i++) later(hop, 200 + i * 550);
    });
    return (
      <Card>
        <HopLine min={0} max={10} pos={pos} hops={range(0, pos)} />
        <ActionBtn lang={lang} fr="🐢 +1" ar="🐢 +1" onClick={hop} disabled={pos >= 7} />
      </Card>
    );
  },
  ({ lang }) => (
    <Card>
      <HopLine min={0} max={10} pos={7} hops={range(0, 7)} />
      <LineDiff lang={lang} />
    </Card>
  ),
  () => {
    const s = useHops(0, Array(10).fill(10), 380);
    return (
      <Card>
        <HopLine min={0} max={100} pos={s.pos} hops={s.hops} every={10} />
      </Card>
    );
  },
  () => {
    const k = useSeq(1, 0, 1200);
    return (
      <Card>
        <NumberLine start={0} step={10} ticks={10} labels={[0, 50, 100]} target={60} revealed={k > 0} />
      </Card>
    );
  },
  () => {
    const s = useHops(5, [1, 1, 1, -1, -1], 650);
    return (
      <Card>
        <HopLine min={0} max={10} pos={s.pos} hops={s.hops} />
        {s.hops.length >= 3 && <Big className="sm pop-in">5 + 3 = 8</Big>}
        {s.hops.length >= 5 && <Big className="sm pop-in">8 − 2 = 6</Big>}
      </Card>
    );
  },
]);

export const mLine: Lesson = {
  id: 'm-line',
  subject: 'math',
  bilingual: true,
  icon: '📏',
  title: { fr: 'La droite des nombres', ar: 'الْمُسْتَقِيمُ الْعَدَدِيُّ' },
  skills: ['number-line'],
  steps: [
    {
      fr: 'Voici la **droite des nombres**. Les nombres y sont rangés dans l’ordre, comme des pierres sur un chemin.',
      ar: 'هَذَا هُوَ **الْمُسْتَقِيمُ الْعَدَدِيُّ**. الْأَعْدَادُ مُرَتَّبَةٌ عَلَيْهِ، مِثْلَ أَحْجَارٍ عَلَى طَرِيقٍ.',
    },
    { fr: 'Kiki part de 0 et fait 3 bonds : 1, 2, 3. Elle arrive sur 3 !', ar: 'تَنْطَلِقُ كِيكِي مِنْ 0 وَتَقْفِزُ ثَلَاثَ قَفَزَاتٍ: 1، 2، 3. وَصَلَتْ إِلَى 3!' },
    {
      fr: 'Chaque bond **+1** avance d’une pierre. Aide Kiki à aller jusqu’à 7 !',
      ar: `كُلُّ قَفْزَةٍ **${lr('+1')}** تَتَقَدَّمُ حَجَرًا وَاحِدًا. [[سَاعِدِي|سَاعِدْ]] كِيكِي لِتَصِلَ إِلَى 7!`,
      wait: { fr: '👆 Appuie sur « +1 » jusqu’à 7', ar: `👆 [[اِضْغَطِي|اِضْغَطْ]] عَلَى ${lr('+1')} حَتَّى 7` },
    },
    {
      fr: 'Plus on va vers la **droite**, plus les nombres sont **grands**. 7 est après 3, donc 7 > 3.',
      ar: `كُلَّمَا ذَهَبْنَا نَحْوَ **الْيَمِينِ** تَكْبُرُ الْأَعْدَادُ. 7 بَعْدَ 3، إِذَنْ ${lr('7 > 3')}.`,
    },
    { fr: 'On peut aussi faire des bonds de **10** : 10, 20, 30… jusqu’à 100 !', ar: 'يُمْكِنُ أَيْضًا أَنْ نَقْفِزَ **عَشَرَةً عَشَرَةً**: 10، 20، 30… حَتَّى 100!' },
    {
      fr: 'Où est la flèche ? On part de 50 et on avance d’un bond de 10 : c’est **60**.',
      ar: 'أَيْنَ السَّهْمُ؟ نَنْطَلِقُ مِنْ 50 وَنَتَقَدَّمُ قَفْزَةً وَاحِدَةً مِنْ 10: إِنَّهُ **60**.',
    },
    {
      fr: 'Additionner, c’est **avancer** ; soustraire, c’est **reculer**. 5 + 3 = 8, puis 8 − 2 = 6.',
      ar: `الْجَمْعُ هُوَ أَنْ **نَتَقَدَّمَ**، وَالطَّرْحُ هُوَ أَنْ **نَرْجِعَ**. ${lr('5 + 3 = 8')}، ثُمَّ ${lr('8 − 2 = 6')}.`,
    },
  ],
  Stage: LineStage,
  quiz: (lang) => [
    { prompt: T(lang, 'Quel nombre vient juste après 39 ?', 'مَا الْعَدَدُ الَّذِي يَأْتِي مُبَاشَرَةً بَعْدَ 39؟'), choices: ['40', '38', '30', '49'], answer: '40' },
    {
      prompt: T(lang, 'Kiki est sur 9. Elle recule de 4 bonds. Où arrive-t-elle ?', 'كِيكِي عَلَى 9. تَرْجِعُ أَرْبَعَ قَفَزَاتٍ. أَيْنَ تَصِلُ؟'),
      choices: ['5', '13', '4', '6'],
      answer: '5',
      explain: lang === 'ar' ? lr('9 − 4 = 5') : '9 − 4 = 5.',
    },
    { prompt: T(lang, 'Quel nombre est pile au milieu entre 70 et 90 ?', 'مَا الْعَدَدُ الَّذِي فِي الْوَسَطِ تَمَامًا بَيْنَ 70 وَ90؟'), choices: ['80', '75', '85', '160'], answer: '80' },
  ],
};

/* ================================================================== */
/* 4. Les amis de 10 (calcul mental)                                   */
/* ================================================================== */
function TwoFrames({ a, aExtra = 0, b }: { a: number; aExtra?: number; b: number }) {
  return (
    <div className="tf-pair">
      <TenFrame filled={a} revealedFill={aExtra} />
      <TenFrame filled={0} revealedFill={b} />
    </div>
  );
}

const Lines = ({ items, k }: { items: string[]; k: number }) => (
  <div className="l-lines" dir="ltr">
    {items.slice(0, k).map((t, i) => (
      <div key={i} className="pop-in">
        {t}
      </div>
    ))}
  </div>
);

const Make10Stage = scenes([
  () => {
    const [k, setK] = useState(1);
    useEffect(() => {
      const id = setInterval(() => setK((x) => (x % 9) + 1), 1300 * SLOW);
      return () => clearInterval(id);
    }, []);
    return (
      <Card>
        <TenFrame filled={k} revealedFill={10 - k} key={k} />
        <Big>
          <span style={{ color: '#FF6B6B' }}>{k}</span> + <span style={{ color: '#4D96FF' }}>{10 - k}</span> = 10
        </Big>
      </Card>
    );
  },
  () => (
    <Card>
      <TwoFrames a={8} b={5} />
      <Big>8 + 5 = ?</Big>
    </Card>
  ),
  ({ lang, done, demo }) => {
    const [moved, setMoved] = useState(false);
    const go = () => {
      if (moved) return;
      setMoved(true);
      sfx.pop();
      done();
    };
    useDemo(demo, go);
    return (
      <Card>
        <TwoFrames a={8} aExtra={moved ? 2 : 0} b={moved ? 3 : 5} />
        {moved ? <Big className="pop-in">8 + 2 = 10</Big> : <ActionBtn lang={lang} fr="➡️ Faire 10" ar="➡️ أُكْمِلُ الْعَشَرَةَ" onClick={go} />}
      </Card>
    );
  },
  () => (
    <Card>
      <TwoFrames a={8} aExtra={2} b={3} />
      <Lines items={['10 + 3 = 13', '8 + 5 = 13 ✓']} k={2} />
    </Card>
  ),
  () => {
    const k = useSeq(3, 1300, 700);
    return (
      <Card>
        <div className="tf-pair">
          <TenFrame filled={k >= 2 ? 8 : 10} />
          <TenFrame filled={0} revealedFill={k >= 1 ? 0 : 3} />
        </div>
        <Lines items={['13 − 3 = 10', '10 − 2 = 8', '13 − 5 = 8 ✓']} k={k} />
      </Card>
    );
  },
  () => {
    const k = useSeq(3, 1200, 300);
    return (
      <Card>
        <Big>24 + 9 = ?</Big>
        <Lines items={['24 + 10 = 34', '34 − 1 = 33', '24 + 9 = 33 ✓']} k={k} />
      </Card>
    );
  },
]);

export const mMake10: Lesson = {
  id: 'm-make10',
  subject: 'math',
  bilingual: true,
  icon: '🔟',
  title: { fr: 'Les amis de 10', ar: 'أَصْدِقَاءُ الْعَشَرَةِ' },
  skills: ['mental'],
  steps: [
    {
      fr: 'Les **amis de 10**, ce sont deux nombres qui font 10 ensemble : 1 + 9, 2 + 8, 3 + 7… Il faut les connaître par cœur !',
      ar: `**أَصْدِقَاءُ الْعَشَرَةِ** عَدَدَانِ مَجْمُوعُهُمَا 10: ${lr('1 + 9')}، ${lr('2 + 8')}، ${lr('3 + 7')}… يَجِبُ أَنْ نَحْفَظَهَا جَيِّدًا!`,
    },
    { fr: 'Calculons **8 + 5**. Voici 8 jetons rouges et 5 jetons bleus.', ar: `نَحْسُبُ **${lr('8 + 5')}**. هَذِهِ ثَمَانِي قِطَعٍ حَمْرَاءَ وَخَمْسُ قِطَعٍ زَرْقَاءَ.` },
    {
      fr: 'Le premier cadre a 8 jetons : il en manque **2** pour faire 10. On y déplace 2 jetons bleus !',
      ar: 'فِي الْإِطَارِ الْأَوَّلِ ثَمَانِي قِطَعٍ: تَنْقُصُهُ **قِطْعَتَانِ** لِيَصِيرَ 10. نَنْقُلُ إِلَيْهِ قِطْعَتَيْنِ زَرْقَاوَيْنِ!',
      wait: { fr: '👆 Appuie sur « Faire 10 »', ar: '👆 [[اِضْغَطِي|اِضْغَطْ]] عَلَى «أُكْمِلُ الْعَشَرَةَ»' },
    },
    { fr: 'Maintenant on a 10, et encore 3 : 10 + 3 = 13. Donc **8 + 5 = 13** !', ar: `الْآنَ عِنْدَنَا 10، وَبَقِيَتْ 3: ${lr('10 + 3 = 13')}. إِذَنْ **${lr('8 + 5 = 13')}**!` },
    {
      fr: 'Pour soustraire, on passe aussi par 10. 13 − 5 : on enlève d’abord 3 pour arriver à 10, puis encore 2. Il reste **8**.',
      ar: `فِي الطَّرْحِ نَمُرُّ أَيْضًا بِالْعَشَرَةِ. ${lr('13 − 5')}: نَنْزِعُ أَوَّلًا 3 لِنَصِلَ إِلَى 10، ثُمَّ 2. يَبْقَى **8**.`,
    },
    {
      fr: 'Astuce de champion : pour ajouter 9, on ajoute 10 puis on enlève 1. 24 + 10 = 34, et 34 − 1 = **33**.',
      ar: `حِيلَةُ الْأَبْطَالِ: لِنُضِيفَ 9، نُضِيفُ 10 ثُمَّ نَنْزِعُ 1. ${lr('24 + 10 = 34')}، وَ${lr('34 − 1 = 33')}.`,
    },
  ],
  Stage: Make10Stage,
  quiz: (lang) => [
    { prompt: T(lang, 'Combien faut-il ajouter à 7 pour faire 10 ?', 'كَمْ نُضِيفُ إِلَى 7 لِنَحْصُلَ عَلَى 10؟'), choices: ['3', '4', '2', '17'], answer: '3' },
    {
      prompt: T(lang, 'Combien font 7 + 6 ?', `كَمْ يُسَاوِي ${lr('7 + 6')}؟`),
      choices: ['13', '12', '14', '76'],
      answer: '13',
      explain: T(lang, '7 + 3 = 10, puis 10 + 3 = 13.', `${lr('7 + 3 = 10')}، ثُمَّ ${lr('10 + 3 = 13')}.`),
    },
    {
      prompt: T(lang, 'Combien font 35 + 9 ?', `كَمْ يُسَاوِي ${lr('35 + 9')}؟`),
      choices: ['44', '34', '45', '43'],
      answer: '44',
      explain: T(lang, '35 + 10 = 45, puis 45 − 1 = 44.', `${lr('35 + 10 = 45')}، ثُمَّ ${lr('45 − 1 = 44')}.`),
    },
  ],
};

/* ================================================================== */
/* 5. Résoudre un problème avec des barres                             */
/* ================================================================== */
const BarsStage = scenes([
  () => (
    <Card>
      <div className="emo-row big">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="pop-in" style={{ animationDelay: `${i * 0.1}s` }}>
            🌹
          </span>
        ))}
      </div>
      <div className="emo-row big">
        {Array.from({ length: 3 }, (_, i) => (
          <span key={i} className="pop-in" style={{ animationDelay: `${0.6 + i * 0.1}s` }}>
            🌼
          </span>
        ))}
      </div>
    </Card>
  ),
  ({ lang }) => (
    <Card>
      <BarModel spec={{ kind: 'part', a: 5, b: 3, total: '?', ratio: 5 / 8 }} lang={lang} />
    </Card>
  ),
  ({ lang }) => (
    <Card>
      <BarModel spec={{ kind: 'part', a: 5, b: 3, total: 8, ratio: 5 / 8 }} lang={lang} />
      <Big className="sm pop-in">5 + 3 = 8</Big>
    </Card>
  ),
  ({ lang }) => (
    <Card>
      <BarModel spec={{ kind: 'part', a: 5, b: '?', total: 8, ratio: 5 / 8 }} lang={lang} />
      <Big className="sm pop-in">8 − 5 = 3</Big>
    </Card>
  ),
  ({ lang }) => (
    <Card>
      <BarModel spec={{ kind: 'compare', big: 12, small: 7, diff: '?', ratio: 7 / 12, labels: [T(lang, 'Zitoune', 'زِيتُون'), T(lang, 'Kiki', 'كِيكِي')] }} lang={lang} />
    </Card>
  ),
  ({ lang }) => (
    <Card>
      <BarModel spec={{ kind: 'compare', big: 12, small: 7, diff: 5, ratio: 7 / 12, labels: [T(lang, 'Zitoune', 'زِيتُون'), T(lang, 'Kiki', 'كِيكِي')] }} lang={lang} />
      <Big className="sm pop-in">12 − 7 = 5</Big>
    </Card>
  ),
  ({ lang }) => {
    const k = useSeq(4, 800, 300);
    const items =
      lang === 'ar'
        ? ['📖 أَقْرَأُ الْقِصَّةَ', '❓ أَجِدُ السُّؤَالَ', '✏️ أَرْسُمُ', '✅ أَحْسُبُ وَأَتَحَقَّقُ']
        : ['📖 Je lis l’histoire', '❓ Je trouve la question', '✏️ Je dessine', '✅ Je calcule et je vérifie'];
    return (
      <div className={`checklist ${lang === 'ar' ? 'ar' : ''}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {items.map((t, i) => (
          <div key={i} className={i < k ? 'on pop-in' : ''}>
            <b>{i + 1}</b> {t}
          </div>
        ))}
      </div>
    );
  },
]);

export const mBars: Lesson = {
  id: 'm-bars',
  subject: 'math',
  bilingual: true,
  icon: '🕵️',
  title: { fr: 'Résoudre un problème', ar: 'حَلُّ الْمَسْأَلَةِ' },
  skills: ['problems'],
  steps: [
    {
      fr: 'Un problème, c’est une petite histoire avec des nombres. {name} a 5 fleurs rouges et 3 fleurs jaunes. Combien a-t-[[elle|il]] de fleurs ?',
      ar: 'الْمَسْأَلَةُ قِصَّةٌ صَغِيرَةٌ فِيهَا أَعْدَادٌ. عِنْدَ {nameAr} خَمْسُ وَرْدَاتٍ حَمْرَاءَ وَثَلَاثُ وَرْدَاتٍ صَفْرَاءَ. كَمْ وَرْدَةً عِنْدَ[[هَا|هُ]]؟',
    },
    {
      fr: 'On dessine une **barre** pour chaque partie : 5 en jaune, 3 en bleu. Le **tout**, c’est l’accolade au-dessus.',
      ar: 'نَرْسُمُ **شَرِيطًا** لِكُلِّ جُزْءٍ: 5 بِالْأَصْفَرِ، وَ3 بِالْأَزْرَقِ. وَ**الْكُلُّ** هُوَ الْقَوْسُ الَّذِي فَوْقَهُمَا.',
    },
    { fr: 'On cherche le tout : on **additionne** les parties. 5 + 3 = 8 fleurs.', ar: `نَبْحَثُ عَنِ الْكُلِّ: **نَجْمَعُ** الْأَجْزَاءَ. ${lr('5 + 3 = 8')}: ثَمَانِي وَرْدَاتٍ.` },
    {
      fr: 'Si on connaît le tout et une partie, on trouve l’autre partie avec une **soustraction** : 8 − 5 = 3.',
      ar: `إِذَا عَرَفْنَا الْكُلَّ وَجُزْءًا وَاحِدًا، نَجِدُ الْجُزْءَ الْآخَرَ بِـ**الطَّرْحِ**: ${lr('8 − 5 = 3')}.`,
    },
    {
      fr: 'Pour **comparer**, on dessine deux barres. Zitoune a 12 fraises, Kiki en a 7. Zitoune en a combien de plus ?',
      ar: 'لِلْمُقَارَنَةِ نَرْسُمُ **شَرِيطَيْنِ**. عِنْدَ زِيتُون 12 حَبَّةً مِنَ الْفَرَاوِلَةِ، وَعِنْدَ كِيكِي 7 حَبَّاتٍ. كَمْ حَبَّةً زِيَادَةً عِنْدَ زِيتُون؟',
    },
    {
      fr: 'La différence, c’est le morceau en pointillés : 12 − 7 = 5. Zitoune a **5 fraises de plus**.',
      ar: `الْفَرْقُ هُوَ الْجُزْءُ الْمُنَقَّطُ: ${lr('12 − 7 = 5')}. عِنْدَ زِيتُون **خَمْسُ حَبَّاتٍ زِيَادَةً**.`,
    },
    {
      fr: 'Les 4 étapes du détective : je lis l’histoire, je trouve la question, je dessine, puis je calcule et je vérifie !',
      ar: 'خُطُوَاتُ الْمُحَقِّقِ الْأَرْبَعُ: أَقْرَأُ الْقِصَّةَ، أَجِدُ السُّؤَالَ، أَرْسُمُ، ثُمَّ أَحْسُبُ وَأَتَحَقَّقُ!',
    },
  ],
  Stage: BarsStage,
  quiz: (lang) => [
    {
      prompt: T(lang, 'Kiki a 6 feuilles. Elle en trouve 5 autres. Combien en a-t-elle maintenant ?', 'عِنْدَ كِيكِي 6 أَوْرَاقٍ. وَجَدَتْ 5 أَوْرَاقٍ أُخْرَى. كَمْ وَرَقَةً عِنْدَهَا الْآنَ؟'),
      choices: ['11', '1', '10', '65'],
      answer: '11',
      explain: T(lang, 'On cherche le tout : 6 + 5 = 11.', `نَبْحَثُ عَنِ الْكُلِّ: ${lr('6 + 5 = 11')}.`),
    },
    {
      prompt: T(lang, 'Il y a 15 oiseaux sur l’arbre. 6 s’envolent. Combien en reste-t-il ?', 'عَلَى الشَّجَرَةِ 15 عُصْفُورًا. طَارَتْ 6 عَصَافِيرَ. كَمْ عُصْفُورًا بَقِيَ؟'),
      choices: ['9', '21', '11', '8'],
      answer: '9',
      explain: T(lang, 'On enlève : 15 − 6 = 9.', `نَطْرَحُ: ${lr('15 − 6 = 9')}.`),
    },
    {
      prompt: T(lang, 'Zitoune a 9 fraises et Kiki en a 4. Quelle est la différence ?', 'عِنْدَ زِيتُون 9 حَبَّاتٍ وَعِنْدَ كِيكِي 4. مَا الْفَرْقُ؟'),
      choices: ['5', '13', '4', '94'],
      answer: '5',
      explain: lang === 'ar' ? lr('9 − 4 = 5') : '9 − 4 = 5.',
    },
  ],
};

/* ================================================================== */
/* 6. La multiplication                                                */
/* ================================================================== */
const MultStage = scenes([
  () => (
    <Card>
      <Groups groups={3} each={4} emoji="🍓" />
    </Card>
  ),
  () => {
    const k = useSeq(1, 0, 600);
    return (
      <Card>
        <Groups groups={3} each={4} emoji="🍓" />
        {k > 0 && <Big className="pop-in">4 + 4 + 4 = 12</Big>}
      </Card>
    );
  },
  () => (
    <Card>
      <Groups groups={3} each={4} emoji="🍓" />
      <Big className="pop-in">3 × 4 = 12</Big>
    </Card>
  ),
  () => (
    <Card>
      <Groups groups={3} each={4} emoji="🍓" array />
    </Card>
  ),
  ({ lang, done, demo }) => {
    const later = useTimers();
    const [st, setSt] = useState<0 | 1 | 2>(0);
    const go = () => {
      if (st) return;
      sfx.whoosh();
      setSt(1);
      later(() => (setSt(2), done()), 850);
    };
    useDemo(demo, go);
    return (
      <Card>
        <div className={`rot-box ${st === 1 ? 'turning' : ''}`}>
          <Groups groups={st === 2 ? 4 : 3} each={st === 2 ? 3 : 4} emoji="🍓" array />
        </div>
        {st === 2 ? <Big className="sm pop-in">3 × 4 = 4 × 3 = 12</Big> : <ActionBtn lang={lang} fr="🔄 Tourner" ar="🔄 أُدِيرُ" onClick={go} disabled={st > 0} />}
      </Card>
    );
  },
  () => (
    <Card>
      <div className="emo-row big" dir="ltr">
        <span className="pop-in">✋</span>
        <span className="pop-in" style={{ animationDelay: '0.3s' }}>
          🤚
        </span>
      </div>
      <Big className="sm">5 × 2 = 5 + 5 = 10</Big>
    </Card>
  ),
]);

export const mMult: Lesson = {
  id: 'm-mult',
  subject: 'math',
  bilingual: true,
  icon: '✖️',
  title: { fr: 'La multiplication', ar: 'الضَّرْبُ' },
  skills: ['multiplication'],
  steps: [
    {
      fr: 'Voici **3 assiettes**. Sur chaque assiette, il y a **4 fraises**. Combien de fraises en tout ?',
      ar: 'هَذِهِ **ثَلَاثَةُ صُحُونٍ**، وَفِي كُلِّ صَحْنٍ **أَرْبَعُ حَبَّاتٍ** مِنَ الْفَرَاوِلَةِ. كَمْ حَبَّةً فِي الْمَجْمُوعِ؟',
    },
    { fr: 'On peut additionner : 4 + 4 + 4 = 12.', ar: `يُمْكِنُ أَنْ نَجْمَعَ: ${lr('4 + 4 + 4 = 12')}.` },
    {
      fr: 'C’est plus rapide d’écrire **3 × 4 = 12**. Le signe × se lit « fois » : 3 fois le nombre 4.',
      ar: `مِنَ الْأَسْرَعِ أَنْ نَكْتُبَ **${lr('3 × 4 = 12')}**. نَقْرَأُ الْعَلَامَةَ ${lr('×')} «ضَرْبَ»: نُكَرِّرُ الْعَدَدَ 4 ثَلَاثَ مَرَّاتٍ.`,
    },
    { fr: 'On peut aussi ranger les fraises en **rangées** : 3 rangées de 4. Ça fait un rectangle !', ar: 'يُمْكِنُ أَيْضًا أَنْ نُرَتِّبَ الْحَبَّاتِ فِي **صُفُوفٍ**: ثَلَاثَةُ صُفُوفٍ، فِي كُلِّ صَفٍّ أَرْبَعُ حَبَّاتٍ. إِنَّهُ مُسْتَطِيلٌ!' },
    {
      fr: 'Et si on tourne le rectangle ? 4 rangées de 3 : toujours 12 ! Donc 3 × 4 = 4 × 3.',
      ar: `وَإِذَا أَدَرْنَا الْمُسْتَطِيلَ؟ أَرْبَعَةُ صُفُوفٍ، فِي كُلِّ صَفٍّ ثَلَاثٌ: دَائِمًا 12! إِذَنْ ${lr('3 × 4 = 4 × 3')}.`,
      wait: { fr: '👆 Appuie sur « Tourner »', ar: '👆 [[اِضْغَطِي|اِضْغَطْ]] عَلَى «أُدِيرُ»' },
    },
    { fr: 'Multiplier par 2, c’est faire le **double** : 5 × 2 = 5 + 5 = 10. Comme nos deux mains !', ar: `الضَّرْبُ فِي 2 هُوَ **الضِّعْفُ**: ${lr('5 × 2 = 5 + 5 = 10')}. مِثْلَ يَدَيْنَا!` },
  ],
  Stage: MultStage,
  quiz: (lang) => [
    { prompt: T(lang, 'Quelle multiplication est égale à 5 + 5 + 5 ?', `أَيُّ عَمَلِيَّةِ ضَرْبٍ تُسَاوِي ${lr('5 + 5 + 5')}؟`), choices: ['3 × 5', '5 × 5', '3 + 5', '15 × 3'], answer: '3 × 5' },
    {
      prompt: T(lang, 'Combien font 2 × 6 ?', `كَمْ يُسَاوِي ${lr('2 × 6')}؟`),
      choices: ['12', '8', '26', '10'],
      answer: '12',
      explain: T(lang, 'Le double de 6 : 6 + 6 = 12.', `ضِعْفُ 6: ${lr('6 + 6 = 12')}.`),
    },
    {
      prompt: T(lang, '4 rangées de 5 chaises. Combien de chaises en tout ?', 'أَرْبَعَةُ صُفُوفٍ، فِي كُلِّ صَفٍّ خَمْسَةُ كَرَاسِيَّ. كَمْ كُرْسِيًّا فِي الْمَجْمُوعِ؟'),
      choices: ['20', '9', '45', '15'],
      answer: '20',
      explain: lang === 'ar' ? lr('4 × 5 = 5 + 5 + 5 + 5 = 20') : '4 × 5 = 5 + 5 + 5 + 5 = 20.',
    },
  ],
};

/* ================================================================== */
/* 7. Partager équitablement                                           */
/* ================================================================== */
function Plates({ counts, pile, extra = false }: { counts: number[]; pile: number; extra?: boolean }) {
  return (
    <div className="share">
      <div className={`pile ${extra ? 'extra' : ''}`}>
        {Array.from({ length: pile }, (_, i) => (
          <span key={i}>🍬</span>
        ))}
      </div>
      <div className="groups">
        {counts.map((c, g) => (
          <div key={g} className="group-plate">
            {Array.from({ length: c }, (_, i) => (
              <span key={i} className="pop-in">
                🍬
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const ShareStage = scenes([
  () => (
    <Card>
      <Plates counts={[0, 0, 0]} pile={12} />
    </Card>
  ),
  ({ lang, done, demo }) => {
    const later = useTimers();
    const [n, setN] = useState(0);
    const [busy, setBusy] = useState(false);
    const go = () => {
      if (busy) return;
      setBusy(true);
      for (let i = 1; i <= 12; i++)
        later(() => {
          sfx.pop();
          setN(i);
          if (i === 12) done();
        }, i * 260);
    };
    useDemo(demo, go);
    const counts = [0, 1, 2].map((g) => Math.floor(n / 3) + (n % 3 > g ? 1 : 0));
    return (
      <Card>
        <Plates counts={counts} pile={12 - n} />
        {!busy && <ActionBtn lang={lang} fr="🍬 Distribuer" ar="🍬 أُوَزِّعُ" onClick={go} />}
      </Card>
    );
  },
  () => (
    <Card>
      <Plates counts={[4, 4, 4]} pile={0} />
      <Big className="pop-in">12 ÷ 3 = 4</Big>
    </Card>
  ),
  () => (
    <Card>
      <Plates counts={[4, 4, 4]} pile={0} />
      <Big className="pop-in">3 × 4 = 12 ✓</Big>
    </Card>
  ),
  () => (
    <Card>
      <Plates counts={[4, 4, 4]} pile={1} extra />
      <Big className="sm pop-in">13 = 3 × 4 + 1</Big>
    </Card>
  ),
]);

export const mShare: Lesson = {
  id: 'm-share',
  subject: 'math',
  bilingual: true,
  icon: '🍬',
  title: { fr: 'Partager équitablement', ar: 'الْقِسْمَةُ بِالتَّسَاوِي' },
  skills: ['multiplication'],
  steps: [
    {
      fr: 'Partager, c’est donner **la même part** à chacun. Voici 12 bonbons pour 3 assiettes.',
      ar: 'الْقِسْمَةُ هِيَ أَنْ نُعْطِيَ كُلَّ وَاحِدٍ **نَفْسَ النَّصِيبِ**. هَذِهِ 12 قِطْعَةَ حَلْوَى لِثَلَاثَةِ صُحُونٍ.',
    },
    {
      fr: 'On distribue **un par un**, chacun son tour, jusqu’à ce qu’il n’en reste plus.',
      ar: 'نُوَزِّعُ **قِطْعَةً قِطْعَةً**، كُلُّ صَحْنٍ فِي دَوْرِهِ، حَتَّى لَا يَبْقَى شَيْءٌ.',
      wait: { fr: '👆 Appuie sur « Distribuer »', ar: '👆 [[اِضْغَطِي|اِضْغَطْ]] عَلَى «أُوَزِّعُ»' },
    },
    {
      fr: 'Chaque assiette a **4 bonbons**. On écrit 12 ÷ 3 = 4. Le signe ÷ veut dire « partagé en ».',
      ar: `فِي كُلِّ صَحْنٍ **أَرْبَعُ قِطَعٍ**. نَكْتُبُ ${lr('12 ÷ 3 = 4')}. الْعَلَامَةُ ${lr('÷')} تَعْنِي «مَقْسُومٌ عَلَى».`,
    },
    { fr: 'Pour vérifier, on multiplie : 3 assiettes de 4 bonbons, 3 × 4 = 12 ✓', ar: `لِلتَّحَقُّقِ نَضْرِبُ: ثَلَاثَةُ صُحُونٍ فِي كُلٍّ مِنْهَا أَرْبَعُ قِطَعٍ، ${lr('3 × 4 = 12')} ✓` },
    {
      fr: 'Et avec 13 bonbons ? Chaque assiette en a 4, et il en **reste 1** : on ne peut pas le partager en 3 !',
      ar: 'وَإِذَا كَانَتْ 13 قِطْعَةً؟ فِي كُلِّ صَحْنٍ أَرْبَعُ قِطَعٍ، وَ**تَبْقَى قِطْعَةٌ وَاحِدَةٌ**: لَا يُمْكِنُ قِسْمَتُهَا عَلَى ثَلَاثَةٍ!',
    },
  ],
  Stage: ShareStage,
  quiz: (lang) => [
    {
      prompt: T(lang, 'On partage 10 pommes entre 2 amis. Combien de pommes chacun reçoit-il ?', 'نُوَزِّعُ 10 تُفَّاحَاتٍ عَلَى صَدِيقَيْنِ بِالتَّسَاوِي. كَمْ تُفَّاحَةً يَأْخُذُ كُلُّ وَاحِدٍ؟'),
      choices: ['5', '8', '12', '20'],
      answer: '5',
      explain: T(lang, '10 ÷ 2 = 5, car 2 × 5 = 10.', `${lr('10 ÷ 2 = 5')}، لِأَنَّ ${lr('2 × 5 = 10')}.`),
    },
    { prompt: T(lang, 'Combien font 8 ÷ 4 ?', `كَمْ يُسَاوِي ${lr('8 ÷ 4')}؟`), choices: ['2', '4', '12', '32'], answer: '2', explain: lang === 'ar' ? lr('4 × 2 = 8') : '4 × 2 = 8.' },
    {
      prompt: T(lang, 'On partage 7 billes entre 2 enfants. Combien de billes reste-t-il ?', 'نُوَزِّعُ 7 كُرَيَّاتٍ عَلَى طِفْلَيْنِ بِالتَّسَاوِي. كَمْ كُرَيَّةً تَبْقَى؟'),
      choices: ['1', '0', '3', '2'],
      answer: '1',
      explain: T(lang, 'Chacun en a 3 (3 + 3 = 6), et il en reste 1.', `كُلُّ طِفْلٍ يَأْخُذُ 3 (${lr('3 + 3 = 6')})، وَتَبْقَى وَاحِدَةٌ.`),
    },
  ],
};

/* ================================================================== */
/* 8. La monnaie                                                       */
/* ================================================================== */
const MoneyLine = ({ vals, delay = 0 }: { vals: number[]; delay?: number }) => (
  <div className="money-row">
    {vals.map((v, i) => (
      <span key={i} className="pop-in" style={{ animationDelay: `${delay + i * 0.15}s` }}>
        <Money v={v} />
      </span>
    ))}
  </div>
);

const MoneyStage = scenes([
  () => <MoneyLine vals={[1, 2, 5, 10]} />,
  () => <MoneyLine vals={[20, 50, 100, 200]} />,
  () => {
    const k = useSeq(2, 1100, 600);
    return (
      <div className="money-eq">
        <MoneyLine vals={[10]} />
        {k >= 1 && (
          <>
            <b className="pop-in">=</b>
            <MoneyLine vals={[5, 5]} />
          </>
        )}
        {k >= 2 && (
          <>
            <b className="pop-in">=</b>
            <MoneyLine vals={[2, 2, 2, 2, 2]} />
          </>
        )}
      </div>
    );
  },
  () => {
    const k = useSeq(4, 900, 300);
    const vals = [10, 5, 2, 1];
    let t = 0;
    return (
      <div className="money-row count" dir="ltr">
        {vals.map((v, i) => {
          t += v;
          return (
            <div key={i} className={`mcount ${i < k ? 'on' : ''}`}>
              <Money v={v} />
              <b>{i < k ? t : ''}</b>
            </div>
          );
        })}
      </div>
    );
  },
  ({ lang, done, demo }) => {
    const later = useTimers();
    const [tray, setTray] = useState<number[]>([]);
    const [ok, setOk] = useState(false);
    const [bad, setBad] = useState(false);
    const ref = useRef({ tray: [] as number[], ok: false, bad: false });
    const sum = tray.reduce((a, b) => a + b, 0);
    const add = (v: number) => {
      const r = ref.current;
      if (r.ok || r.bad) return;
      r.tray = [...r.tray, v];
      setTray(r.tray);
      const s = r.tray.reduce((a, b) => a + b, 0);
      if (s > 17) {
        sfx.wrong();
        r.bad = true;
        setBad(true);
        later(() => {
          r.tray = [];
          r.bad = false;
          setTray([]);
          setBad(false);
        }, 700);
      } else if (s === 17) {
        r.ok = true;
        setOk(true);
        later(done, 250);
      } else sfx.pop();
    };
    useDemo(demo, () => {
      if (ref.current.bad) return;
      ref.current.tray = [];
      setTray([]);
      [10, 5, 2].forEach((v, i) => later(() => add(v), 300 + i * 500));
    });
    return (
      <Card>
        <div className={`price-tag ${lang === 'ar' ? 'ar' : ''}`}>{T(lang, '🧸 Prix : 17 DH', '🧸 الثَّمَنُ: 17 دِرْهَمًا')}</div>
        <div className={`tray ${bad ? 'shake' : ''} ${ok ? 'ok' : ''}`} dir="ltr">
          {tray.map((v, i) => (
            <span key={i} className="pop-in">
              <Money v={v} small />
            </span>
          ))}
          <b className="tray-sum">{sum} DH</b>
        </div>
        <div className="coin-btns" dir="ltr">
          {[1, 2, 5, 10].map((v) => (
            <button key={v} className="coin-btn" onClick={() => add(v)} aria-label={`${v} DH`}>
              <Money v={v} />
            </button>
          ))}
        </div>
      </Card>
    );
  },
  ({ lang }) => {
    const k = useSeq(2, 1000, 500);
    return (
      <Card>
        <div className={`price-tag ${lang === 'ar' ? 'ar' : ''}`}>{T(lang, '📕 Prix : 15 DH', '📕 الثَّمَنُ: 15 دِرْهَمًا')}</div>
        <div className="change-row" dir="ltr">
          <Money v={20} />
          {k >= 1 && <span className="pop-in arrow">➡️</span>}
          {k >= 1 && (
            <span className="pop-in">
              <Money v={5} />
            </span>
          )}
        </div>
        {k >= 2 && <Big className="sm pop-in">20 − 15 = 5</Big>}
      </Card>
    );
  },
]);

export const mMoney: Lesson = {
  id: 'm-money',
  subject: 'math',
  bilingual: true,
  icon: '🪙',
  title: { fr: 'La monnaie', ar: 'النُّقُودُ' },
  skills: ['money'],
  steps: [
    {
      fr: 'Au Maroc, on paie avec des **dirhams** (DH). Voici les pièces : 1, 2, 5 et 10 dirhams.',
      ar: 'فِي الْمَغْرِبِ نَدْفَعُ بِـ**الدِّرْهَمِ**. هَذِهِ هِيَ الْقِطَعُ النَّقْدِيَّةُ: 1 وَ2 وَ5 وَ10 دَرَاهِمَ.',
    },
    { fr: 'Et voici les billets : 20, 50, 100 et 200 dirhams.', ar: 'وَهَذِهِ هِيَ الْأَوْرَاقُ النَّقْدِيَّةُ: 20 وَ50 وَ100 وَ200 دِرْهَمٍ.' },
    {
      fr: 'Une pièce de 10 DH vaut autant que **2 pièces de 5 DH**, ou que **5 pièces de 2 DH** !',
      ar: 'قِطْعَةٌ مِنْ 10 دَرَاهِمَ تُسَاوِي **قِطْعَتَيْنِ مِنْ 5 دَرَاهِمَ**، أَوْ **خَمْسَ قِطَعٍ مِنْ دِرْهَمَيْنِ**!',
    },
    {
      fr: 'Pour compter son argent, on commence par la plus grosse pièce : 10, 15, 17, 18. Il y a **18 DH**.',
      ar: 'لِنَحْسُبَ نُقُودَنَا نَبْدَأُ بِأَكْبَرِ قِطْعَةٍ: 10، 15، 17، 18. الْمَجْمُوعُ **18 دِرْهَمًا**.',
    },
    {
      fr: 'À toi ! Paie **17 DH** avec des pièces.',
      ar: '[[دَوْرُكِ|دَوْرُكَ]]! [[اِدْفَعِي|اِدْفَعْ]] **17 دِرْهَمًا** بِالْقِطَعِ النَّقْدِيَّةِ.',
      wait: { fr: '👆 Touche les pièces pour faire 17 DH', ar: '👆 [[اِلْمِسِي|اِلْمِسِ]] الْقِطَعَ [[لِتَجْمَعِي|لِتَجْمَعَ]] 17 دِرْهَمًا' },
    },
    {
      fr: 'Rendre la monnaie : un livre coûte 15 DH, et on donne un billet de 20 DH. Le vendeur rend 20 − 15 = **5 DH**.',
      ar: `بَاقِي النُّقُودِ: ثَمَنُ الْكِتَابِ 15 دِرْهَمًا، وَنُعْطِي وَرَقَةً مِنْ 20 دِرْهَمًا. يُرْجِعُ الْبَائِعُ ${lr('20 − 15 = 5')}: **خَمْسَةَ دَرَاهِمَ**.`,
    },
  ],
  Stage: MoneyStage,
  quiz: (lang) => [
    {
      prompt: T(lang, 'Une pièce de 10 DH et deux pièces de 2 DH : combien de dirhams en tout ?', 'قِطْعَةٌ مِنْ 10 دَرَاهِمَ وَقِطْعَتَانِ مِنْ دِرْهَمَيْنِ: كَمْ دِرْهَمًا فِي الْمَجْمُوعِ؟'),
      choices: ['14', '12', '22', '4'],
      answer: '14',
      explain: lang === 'ar' ? lr('10 + 2 + 2 = 14') : '10 + 2 + 2 = 14.',
    },
    {
      prompt: T(lang, 'Combien de pièces de 5 DH faut-il pour faire 20 DH ?', 'كَمْ قِطْعَةً مِنْ 5 دَرَاهِمَ نَحْتَاجُ لِنَجْمَعَ 20 دِرْهَمًا؟'),
      choices: ['4', '5', '2', '15'],
      answer: '4',
      explain: lang === 'ar' ? lr('5 + 5 + 5 + 5 = 20') : '5 + 5 + 5 + 5 = 20.',
    },
    {
      prompt: T(lang, 'Un jus coûte 8 DH. On donne 10 DH. Combien le vendeur rend-il ?', 'ثَمَنُ الْعَصِيرِ 8 دَرَاهِمَ. نُعْطِي 10 دَرَاهِمَ. كَمْ يُرْجِعُ الْبَائِعُ؟'),
      choices: ['2', '18', '8', '3'],
      answer: '2',
      explain: lang === 'ar' ? lr('10 − 8 = 2') : '10 − 8 = 2.',
    },
  ],
};

/* ================================================================== */
/* 9. Lire l'heure                                                     */
/* ================================================================== */
const AR_HOURS = ['', 'الْوَاحِدَةُ', 'الثَّانِيَةُ', 'الثَّالِثَةُ', 'الرَّابِعَةُ', 'الْخَامِسَةُ'];
const pad2 = (m: number) => String(m).padStart(2, '0');

function HourChip({ h, lang }: { h: number; lang: Lang }) {
  return <div className={`hour-chip pop-in ${lang === 'ar' ? 'ar' : ''}`}>{lang === 'ar' ? `السَّاعَةُ ${AR_HOURS[h]}` : `${h} heures`}</div>;
}

const ClockStage = scenes([
  ({ lang }) => (
    <Card>
      <ClockFace h={3} m={0} size={190} />
      <div className={`clock-legend ${lang === 'ar' ? 'ar' : ''}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <span>
          <i style={{ background: '#FF6B6B' }} /> {T(lang, 'petite aiguille : les heures', 'الْعَقْرَبُ الصَّغِيرُ: السَّاعَاتُ')}
        </span>
        <span>
          <i style={{ background: '#4D96FF' }} /> {T(lang, 'grande aiguille : les minutes', 'الْعَقْرَبُ الْكَبِيرُ: الدَّقَائِقُ')}
        </span>
      </div>
    </Card>
  ),
  ({ lang }) => (
    <Card>
      <ClockFace h={3} m={0} size={200} />
      <HourChip h={3} lang={lang} />
    </Card>
  ),
  ({ lang }) => {
    const [m, setM] = useState(0);
    useEffect(() => {
      const t0 = performance.now() + 700 * SLOW;
      let raf = 0;
      const tick = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - t0) / (4200 * SLOW)));
        setM(p * 60);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, []);
    return (
      <Card>
        <ClockFace h={3} m={m} size={200} />
        {m >= 60 ? <HourChip h={4} lang={lang} /> : <HourChip h={3} lang={lang} />}
      </Card>
    );
  },
  () => (
    <Card>
      <ClockFace h={4} m={0} size={230} minutes />
    </Card>
  ),
  ({ lang }) => (
    <div className="clock-pair">
      {[15, 30].map((m) => (
        <Card key={m}>
          <ClockFace h={4} m={m} size={130} />
          <b className={lang === 'ar' ? 'ar' : ''}>
            {lang === 'ar' ? (m === 15 ? 'الرَّابِعَةُ وَالرُّبُعُ' : 'الرَّابِعَةُ وَالنِّصْفُ') : m === 15 ? '4 h et quart' : '4 h et demie'}
          </b>
        </Card>
      ))}
    </div>
  ),
  ({ lang, done, demo }) => {
    const later = useTimers();
    const [m, setM] = useState(0);
    const [ok, setOk] = useState(false);
    const ref = useRef({ m: 0, ok: false });
    const change = (d: number) => {
      const r = ref.current;
      if (r.ok) return;
      r.m = (r.m + d + 60) % 60;
      sfx.tap();
      setM(r.m);
      if (r.m === 15) {
        r.ok = true;
        setOk(true);
        later(done, 300);
      }
    };
    useDemo(demo, () => {
      ref.current.m = 0;
      setM(0);
      [1, 2, 3].forEach((i) => later(() => change(5), i * 500));
    });
    return (
      <Card>
        <ClockFace h={5} m={m} size={180} />
        <div className={`lcd ${ok ? 'ok' : ''}`}>5:{pad2(m)}</div>
        <div className="l-btns" dir="ltr">
          <button className="btn" onClick={() => change(-5)} disabled={ok}>
            − 5 min
          </button>
          <button className="btn primary" onClick={() => change(5)} disabled={ok}>
            + 5 min
          </button>
        </div>
      </Card>
    );
  },
  () => (
    <Card>
      <ClockFace h={5} m={15} size={170} />
      <div className="lcd big pop-in">5:15</div>
    </Card>
  ),
]);

export const mClock: Lesson = {
  id: 'm-clock',
  subject: 'math',
  bilingual: true,
  icon: '🕒',
  title: { fr: 'Lire l’heure', ar: 'قِرَاءَةُ السَّاعَةِ' },
  skills: ['clock'],
  steps: [
    {
      fr: 'Voici une horloge. La **petite aiguille** rouge montre les **heures**. La **grande aiguille** bleue montre les **minutes**.',
      ar: 'هَذِهِ سَاعَةٌ. **الْعَقْرَبُ الصَّغِيرُ** الْأَحْمَرُ يُشِيرُ إِلَى **السَّاعَاتِ**، وَ**الْعَقْرَبُ الْكَبِيرُ** الْأَزْرَقُ يُشِيرُ إِلَى **الدَّقَائِقِ**.',
    },
    {
      fr: 'Quand la grande aiguille est sur le **12**, c’est l’heure pile. La petite est sur le 3 : il est **3 heures**.',
      ar: 'عِنْدَمَا يَكُونُ الْعَقْرَبُ الْكَبِيرُ عَلَى **12** تَكُونُ السَّاعَةُ بِالضَّبْطِ. وَالصَّغِيرُ عَلَى 3: إِنَّهَا **السَّاعَةُ الثَّالِثَةُ**.',
    },
    {
      fr: 'La grande aiguille fait **un tour complet** en une heure. Pendant ce temps, la petite avance d’un seul chiffre : il est 4 heures !',
      ar: 'يَدُورُ الْعَقْرَبُ الْكَبِيرُ **دَوْرَةً كَامِلَةً** فِي سَاعَةٍ وَاحِدَةٍ. وَفِي هَذَا الْوَقْتِ يَتَقَدَّمُ الصَّغِيرُ رَقْمًا وَاحِدًا فَقَطْ: إِنَّهَا السَّاعَةُ الرَّابِعَةُ!',
    },
    {
      fr: 'Pour la grande aiguille, chaque chiffre compte **5 minutes** : 5, 10, 15, 20… jusqu’à 60. Une heure, c’est 60 minutes.',
      ar: 'بِالنِّسْبَةِ لِلْعَقْرَبِ الْكَبِيرِ، كُلُّ رَقْمٍ يَعْنِي **5 دَقَائِقَ**: 5، 10، 15، 20… حَتَّى 60. فِي السَّاعَةِ 60 دَقِيقَةً.',
    },
    {
      fr: 'Grande aiguille sur le 3 : 15 minutes, on dit « 4 heures et **quart** ». Sur le 6 : 30 minutes, on dit « 4 heures et **demie** ».',
      ar: 'الْعَقْرَبُ الْكَبِيرُ عَلَى 3: 15 دَقِيقَةً، نَقُولُ «الرَّابِعَةُ وَ**الرُّبُعُ**». وَعَلَى 6: 30 دَقِيقَةً، نَقُولُ «الرَّابِعَةُ وَ**النِّصْفُ**».',
    },
    {
      fr: 'À toi ! Règle l’horloge sur **5 heures et quart**.',
      ar: '[[دَوْرُكِ|دَوْرُكَ]]! [[اِضْبِطِي|اِضْبِطِ]] السَّاعَةَ عَلَى **الْخَامِسَةِ وَالرُّبُعِ**.',
      wait: { fr: '👆 Appuie sur « + 5 min » jusqu’à 5:15', ar: `👆 [[اِضْغَطِي|اِضْغَطْ]] عَلَى ${lr('+ 5 min')} حَتَّى ${lr('5:15')}` },
    },
    {
      fr: 'Sur une montre numérique, 5 heures et quart s’écrit **5:15** : les heures avant les deux points, les minutes après.',
      ar: `فِي السَّاعَةِ الرَّقْمِيَّةِ نَكْتُبُ الْخَامِسَةَ وَالرُّبُعَ هَكَذَا: **${lr('5:15')}**. السَّاعَاتُ قَبْلَ النُّقْطَتَيْنِ، وَالدَّقَائِقُ بَعْدَهُمَا.`,
    },
  ],
  Stage: ClockStage,
  quiz: (lang) => [
    {
      prompt: T(lang, 'La grande aiguille est sur le 12 et la petite sur le 8. Quelle heure est-il ?', 'الْعَقْرَبُ الْكَبِيرُ عَلَى 12 وَالصَّغِيرُ عَلَى 8. كَمِ السَّاعَةُ؟'),
      choices: ['8:00', '12:00', '8:30', '12:40'],
      answer: '8:00',
    },
    { prompt: T(lang, 'Combien de minutes y a-t-il dans une heure ?', 'كَمْ دَقِيقَةً فِي السَّاعَةِ؟'), choices: ['60', '100', '12', '30'], answer: '60' },
    {
      prompt: T(lang, 'Il est 4 heures et demie. Comment l’écrit-on ?', 'إِنَّهَا الرَّابِعَةُ وَالنِّصْفُ. كَيْفَ نَكْتُبُهَا؟'),
      choices: ['4:30', '4:15', '4:50', '3:30'],
      answer: '4:30',
      explain: T(lang, 'Et demie = 30 minutes.', 'النِّصْفُ = 30 دَقِيقَةً.'),
    },
  ],
};

/* ================================================================== */
/* 10. Logique : suites, pyramides, nombre mystère                     */
/* ================================================================== */
function SeqRow({ items, op, k = 99, hlLast }: { items: (number | string)[]; op: string; k?: number; hlLast?: boolean }) {
  return (
    <div className="seq-row" dir="ltr">
      {items.map((v, i) => (
        <span key={i} className="seq-cell">
          {i > 0 && <span className={`seq-op ${i <= k ? 'pop-in' : 'hide'}`}>{op}</span>}
          <span className={`seq-chip ${v === '?' ? 'q' : ''} ${hlLast && i === items.length - 1 ? 'hl pop-in' : ''}`}>{v}</span>
        </span>
      ))}
    </div>
  );
}

const LogicStage = scenes([
  () => {
    const k = useSeq(3, 700, 500);
    return (
      <Card>
        <SeqRow items={[2, 4, 6, 8, '?']} op="+2" k={k} />
      </Card>
    );
  },
  () => (
    <Card>
      <SeqRow items={[2, 4, 6, 8, 10]} op="+2" hlLast />
    </Card>
  ),
  () => {
    const k = useSeq(3, 700, 400);
    return (
      <Card>
        <SeqRow items={[50, 40, 30, k >= 3 ? 20 : '?']} op="−10" k={k} hlLast={k >= 3} />
      </Card>
    );
  },
  () => {
    const k = useSeq(1, 0, 1300);
    return (
      <Card>
        <Pyramid rows={[[null], [5, 7]]} revealed={k > 0} answer={12} />
      </Card>
    );
  },
  ({ lang, done, demo }) => {
    const later = useTimers();
    const [picked, setPicked] = useState<number | null>(null);
    const ok = picked === 47;
    const pickN = (n: number) => {
      if (ok) return;
      setPicked(n);
      if (n === 47) later(done, 200);
      else sfx.wrong();
    };
    useDemo(demo, () => pickN(47));
    return (
      <Card>
        <div className={`clues ${lang === 'ar' ? 'ar' : ''}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <div>🔎 {T(lang, 'Je suis entre 40 et 50.', 'أَنَا بَيْنَ 40 وَ50.')}</div>
          <div>🔎 {T(lang, 'Mon chiffre des unités est 7.', 'رَقْمُ وَحَدَاتِي هُوَ 7.')}</div>
        </div>
        <div className="mystery-btns" dir="ltr">
          {[37, 47, 57, 74].map((n) => (
            <button key={n} className={`choice ${picked === n ? (ok ? 'is-answer' : 'is-wrong') : ''}`} onClick={() => pickN(n)}>
              {n}
            </button>
          ))}
        </div>
      </Card>
    );
  },
  ({ lang }) => (
    <Card>
      <Big className="huge pop-in">47</Big>
      <div className={`clues ${lang === 'ar' ? 'ar' : ''}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div>✅ {T(lang, 'Entre 40 et 50', 'بَيْنَ 40 وَ50')}</div>
        <div>✅ {T(lang, 'Chiffre des unités : 7', 'رَقْمُ الْوَحَدَاتِ: 7')}</div>
      </div>
    </Card>
  ),
]);

export const mLogic: Lesson = {
  id: 'm-logic',
  subject: 'math',
  bilingual: true,
  icon: '🧩',
  title: { fr: 'Suites et énigmes', ar: 'الْمُتَتَالِيَاتُ وَالْأَلْغَازُ' },
  skills: ['logic'],
  steps: [
    {
      fr: 'Une **suite** de nombres suit une règle. Regarde : 2, 4, 6, 8… On ajoute **2** à chaque fois !',
      ar: '**الْمُتَتَالِيَةُ** أَعْدَادٌ تَتْبَعُ قَاعِدَةً. [[لَاحِظِي|لَاحِظْ]]: 2، 4، 6، 8… نُضِيفُ **2** فِي كُلِّ مَرَّةٍ!',
    },
    { fr: 'Le nombre suivant est donc 8 + 2 = **10**.', ar: `إِذَنِ الْعَدَدُ التَّالِي هُوَ ${lr('8 + 2 = 10')}.` },
    { fr: 'Une suite peut aussi **descendre** : 50, 40, 30… On enlève 10 à chaque fois : le suivant est **20**.', ar: 'وَقَدْ **تَنْزِلُ** الْمُتَتَالِيَةُ: 50، 40، 30… نَنْزِعُ 10 فِي كُلِّ مَرَّةٍ: الْعَدَدُ التَّالِي هُوَ **20**.' },
    {
      fr: 'La **pyramide** : chaque brique est la somme des deux briques en dessous. 5 + 7 = **12**.',
      ar: `**الْهَرَمُ**: كُلُّ قِطْعَةٍ هِيَ مَجْمُوعُ الْقِطْعَتَيْنِ اللَّتَيْنِ تَحْتَهَا. ${lr('5 + 7 = 12')}.`,
    },
    {
      fr: 'Le **nombre mystère** : « Je suis entre 40 et 50. Mon chiffre des unités est 7. » Qui suis-je ?',
      ar: '**الْعَدَدُ اللُّغْزُ**: «أَنَا بَيْنَ 40 وَ50، وَرَقْمُ وَحَدَاتِي هُوَ 7». مَنْ أَنَا؟',
      wait: { fr: '👆 Choisis le nombre mystère', ar: '👆 [[اِخْتَارِي|اِخْتَرِ]] الْعَدَدَ اللُّغْزَ' },
    },
    {
      fr: 'C’est **47** ! Pour une énigme, on vérifie chaque indice : 47 est bien entre 40 et 50, et il finit par 7.',
      ar: 'إِنَّهُ **47**! فِي اللُّغْزِ نَتَحَقَّقُ مِنْ كُلِّ قَرِينَةٍ: 47 بَيْنَ 40 وَ50، وَرَقْمُ وَحَدَاتِهِ 7.',
    },
  ],
  Stage: LogicStage,
  quiz: (lang) => [
    { prompt: T(lang, 'Quel nombre vient ensuite ? 5, 10, 15, …', `مَا الْعَدَدُ التَّالِي؟ ${lr('5, 10, 15, …')}`), choices: ['20', '16', '25', '30'], answer: '20', explain: T(lang, 'On ajoute 5 à chaque fois.', 'نُضِيفُ 5 فِي كُلِّ مَرَّةٍ.') },
    { prompt: T(lang, 'Quel nombre vient ensuite ? 30, 27, 24, …', `مَا الْعَدَدُ التَّالِي؟ ${lr('30, 27, 24, …')}`), choices: ['21', '20', '22', '23'], answer: '21', explain: T(lang, 'On enlève 3 à chaque fois.', 'نَنْزِعُ 3 فِي كُلِّ مَرَّةٍ.') },
    { prompt: T(lang, 'Je suis entre 20 et 30, et mon chiffre des unités est 5. Qui suis-je ?', 'أَنَا بَيْنَ 20 وَ30، وَرَقْمُ وَحَدَاتِي 5. مَنْ أَنَا؟'), choices: ['25', '35', '52', '20'], answer: '25' },
  ],
};
