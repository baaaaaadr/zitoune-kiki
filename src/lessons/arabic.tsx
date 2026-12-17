/* Leçons d'arabe : les harakat, lam solaire / lunaire, masculin / féminin, singulier / duel / pluriel.
   Le texte principal est en arabe (avec harakat), la ligne d'aide en français s'affiche en dessous. */
import { tx } from '../components/Emo';
import { useRef, useState, type ReactNode } from 'react';
import type { Lesson } from './types';
import { scenes, useTimers, useDemo, useSeq } from './kit';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';
import { SUN_LETTERS } from '../data/ar';

const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`l-card ${className}`}>{children}</div>;

/** mot arabe qu'on peut toucher pour l'entendre */
function Say({ w, big, className = '' }: { w: string; big?: boolean; className?: string }) {
  return (
    <button
      className={`say ${big ? 'big' : ''} ${className}`}
      onClick={() => {
        sfx.tap();
        speak(w, 'ar');
      }}
    >
      {w}
    </button>
  );
}

/** « مُفْرَدٌ ← مُثَنًّى » : lignes de transformation */
function Transform({ rows, note }: { rows: [string, string, string?][]; note?: string }) {
  const k = useSeq(rows.length, 900, 300);
  return (
    <Card>
      <div className="ar-rows" dir="rtl">
        {rows.map(([a, b, e], i) => (
          <div key={a} className={i < k ? 'pop-in' : 'hide'}>
            {e && <span className="ar-emo">{tx(e)}</span>}
            <Say w={a} />
            <span className="ar-arrow">←</span>
            <Say w={b} className="hl" />
          </div>
        ))}
      </div>
      {note && <div className="clue ar">{note}</div>}
    </Card>
  );
}

/** choix d'un mot arabe (étape interactive) */
function ArPick({ before = '', after = '', choices, answer, emoji, done, demo }: { before?: string; after?: string; choices: string[]; answer: string; emoji?: string; done: () => void; demo: number }) {
  const later = useTimers();
  const [ok, setOk] = useState(false);
  const [bad, setBad] = useState<string | null>(null);
  const pickW = (c: string) => {
    if (ok) return;
    if (c === answer) {
      setOk(true);
      speak(`${before} ${answer} ${after}`.trim(), 'ar');
      later(done, 200);
    } else {
      sfx.wrong();
      setBad(c);
      later(() => setBad(null), 700);
    }
  };
  useDemo(demo, () => pickW(answer));
  return (
    <Card>
      {emoji && <div className="ar-big-emo">{tx(emoji)}</div>}
      <div className="ar-sent" dir="rtl">
        {before} <span className={`blank ${ok ? 'ok pop-in' : ''}`}>{ok ? answer : '…'}</span> {after}
      </div>
      <div className="pick-row" dir="rtl">
        {choices.map((c) => (
          <button key={c} className={`choice ar ${bad === c ? 'is-wrong' : ''} ${ok && c === answer ? 'is-answer' : ''}`} onClick={() => pickW(c)}>
            {c}
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ================================================================== */
/* 1. Les harakat                                                      */
/* ================================================================== */
function Haraka({ mark, name, fr, examples, color }: { mark: string; name: string; fr: string; examples: string[]; color: string }) {
  return (
    <Card>
      <div className="haraka">
        <span className="h-mark" style={{ color }}>
          {mark}
        </span>
        <div>
          <b className="ar">{name}</b>
          <small>{fr}</small>
        </div>
      </div>
      <div className="say-row" dir="rtl">
        {examples.map((e, i) => (
          <span key={e} className="pop-in" style={{ animationDelay: `${0.3 + i * 0.3}s` }}>
            <Say w={e} big={e.length <= 2} />
          </span>
        ))}
      </div>
      <small className="tap-hint">👆 touche pour écouter</small>
    </Card>
  );
}

const HarakatStage = scenes([
  () => (
    <Card>
      <div className="ar-giant">ب</div>
    </Card>
  ),
  () => <Haraka mark="بَ" name="الْفَتْحَةُ" fr="fatha → « a »" examples={['بَ', 'تَ', 'سَ', 'مَ']} color="#FF6B6B" />,
  () => <Haraka mark="بُ" name="الضَّمَّةُ" fr="damma → « ou »" examples={['بُ', 'تُ', 'سُ', 'مُ']} color="#4D96FF" />,
  () => <Haraka mark="بِ" name="الْكَسْرَةُ" fr="kasra → « i »" examples={['بِ', 'تِ', 'سِ', 'مِ']} color="#5DBB63" />,
  () => <Haraka mark="بْ" name="السُّكُونُ" fr="soukoun → silence" examples={['مِنْ', 'لَمْ', 'قُلْ']} color="#B388EB" />,
  () => <Haraka mark="بٌ" name="التَّنْوِينُ" fr="tanwin → « oun, an, in »" examples={['كِتَابٌ', 'كِتَابًا', 'كِتَابٍ']} color="#FFB84D" />,
  () => <Haraka mark="بَّ" name="الشَّدَّةُ" fr="chadda → lettre doublée" examples={['جَدَّةٌ', 'أُمٌّ', 'قِطٌّ']} color="#d94f8a" />,
  ({ done, demo }) => {
    const later = useTimers();
    const all = ['بَ', 'بُ', 'بِ', 'بْ'];
    const [heard, setHeard] = useState<string[]>([]);
    const ref = useRef<string[]>([]);
    const hear = (w: string) => {
      speak(w, 'ar');
      sfx.tap();
      if (ref.current.includes(w)) return;
      ref.current = [...ref.current, w];
      setHeard(ref.current);
      if (ref.current.length === all.length) later(done, 600);
    };
    useDemo(demo, () => all.forEach((w, i) => later(() => hear(w), 200 + i * 700)));
    return (
      <Card>
        <div className="say-row" dir="rtl">
          {all.map((w) => (
            <button key={w} className={`say big ${heard.includes(w) ? 'heard' : ''}`} onClick={() => hear(w)}>
              {w}
            </button>
          ))}
        </div>
      </Card>
    );
  },
]);

export const aHarakat: Lesson = {
  id: 'a-harakat',
  subject: 'ar',
  icon: '🎵',
  title: { fr: 'Les voyelles arabes (harakat)', ar: 'الْحَرَكَاتُ' },
  skills: ['ar-reading', 'ar-flash', 'ar-listen'],
  steps: [
    {
      ar: 'هَذَا حَرْفُ **الْبَاءِ**. وَحْدَهُ لَا نَعْرِفُ كَيْفَ نَقْرَؤُهُ. نَضَعُ عَلَيْهِ **حَرَكَةً**، فَيُغَنِّي!',
      fr: 'Voici la lettre **ba**. Seule, on ne sait pas comment la lire. On lui met une **haraka** (une voyelle) et elle chante !',
    },
    {
      ar: '**الْفَتْحَةُ** خَطٌّ صَغِيرٌ فَوْقَ الْحَرْفِ. بَ تُقْرَأُ «بَ». الْفَمُ يَنْفَتِحُ!',
      fr: 'La **fatha** est un petit trait au-dessus de la lettre. بَ se lit « ba ». La bouche s’ouvre !',
    },
    {
      ar: '**الضَّمَّةُ** وَاوٌ صَغِيرَةٌ فَوْقَ الْحَرْفِ. بُ تُقْرَأُ «بُ». الشَّفَتَانِ تَسْتَدِيرَانِ!',
      fr: 'La **damma** est un petit waw au-dessus. بُ se lit « bou ». Les lèvres font un rond !',
    },
    {
      ar: '**الْكَسْرَةُ** خَطٌّ صَغِيرٌ تَحْتَ الْحَرْفِ. بِ تُقْرَأُ «بِ». نَبْتَسِمُ!',
      fr: 'La **kasra** est un petit trait sous la lettre. بِ se lit « bi ». On sourit !',
    },
    {
      ar: '**السُّكُونُ** دَائِرَةٌ صَغِيرَةٌ: الْحَرْفُ يَسْكُتُ، لَا يُغَنِّي وَحْدَهُ. مِنْ، لَمْ، قُلْ.',
      fr: 'Le **soukoun** est un petit rond : la lettre se tait, elle ne chante pas seule. مِنْ se lit « min ».',
    },
    {
      ar: '**التَّنْوِينُ** حَرَكَتَانِ مَعًا فِي آخِرِ الْكَلِمَةِ: نَسْمَعُ «نْ». كِتَابٌ، كِتَابًا، كِتَابٍ.',
      fr: 'Le **tanwin**, c’est une voyelle doublée à la fin du mot : on entend « n ». كِتَابٌ se lit « kitâboun ».',
    },
    {
      ar: '**الشَّدَّةُ** تُشْبِهُ «w» صَغِيرَةً: نَقْرَأُ الْحَرْفَ **مَرَّتَيْنِ**. جَدَّةٌ = جَدْ + دَةٌ.',
      fr: 'La **chadda** ressemble à un petit w : on lit la lettre **deux fois**. جَدَّةٌ = jad + datoun.',
    },
    {
      ar: '[[دَوْرُكِ|دَوْرُكَ]]! [[اِلْمِسِي|اِلْمِسْ]] كُلَّ حَرْفٍ وَ[[اسْتَمِعِي|اسْتَمِعْ]]: بَ، بُ، بِ، بْ.',
      fr: 'À toi ! Touche chaque lettre pour l’écouter : ba, bou, bi, b.',
      wait: { ar: '👆 [[اِلْمِسِي|اِلْمِسِ]] الْحُرُوفَ الْأَرْبَعَةَ', fr: '👆 Touche les 4 lettres' },
    },
  ],
  Stage: HarakatStage,
  quiz: () => [
    { prompt: 'أَيُّ حَرْفٍ عَلَيْهِ ضَمَّةٌ؟', choices: ['تُ', 'تَ', 'تِ', 'تْ'], answer: 'تُ', explain: 'الضَّمَّةُ وَاوٌ صَغِيرَةٌ فَوْقَ الْحَرْفِ: تُ.' },
    { prompt: 'كَيْفَ نَقْرَأُ «سِ»؟', choices: ['« si »', '« sa »', '« sou »'], answer: '« si »', explain: 'الْكَسْرَةُ تَحْتَ الْحَرْفِ: «سِ».' },
    { prompt: 'مَاذَا تَفْعَلُ الشَّدَّةُ؟', choices: ['نَقْرَأُ الْحَرْفَ مَرَّتَيْنِ', 'الْحَرْفُ يَسْكُتُ', 'نَسْمَعُ «نْ»'], answer: 'نَقْرَأُ الْحَرْفَ مَرَّتَيْنِ' },
  ],
};

/* ================================================================== */
/* 2. Lam solaire et lam lunaire                                       */
/* ================================================================== */
const ALEPH_BA = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');

function SunMoonWord({ w, sun, say }: { w: string; sun: boolean; say: string }) {
  return (
    <Card className={sun ? 'sun-card' : 'moon-card'}>
      <div className="sm-icon">{sun ? '☀️' : '🌙'}</div>
      <Say w={w} big />
      <div className={`sm-chip ${sun ? 'sun' : 'moon'}`}>{sun ? 'اللَّامُ لَا تُنْطَقُ 🤫' : 'اللَّامُ تُنْطَقُ 👂'}</div>
      <small className="tap-hint">{say}</small>
    </Card>
  );
}

const SORT_WORDS: [string, boolean][] = [
  ['الْبَابُ', false],
  ['النَّجْمُ', true],
  ['الْوَرْدَةُ', false],
  ['السَّمَكَةُ', true],
];

const SunMoonStage = scenes([
  () => <Transform rows={[['بَابٌ', 'الْبَابُ', '🚪'], ['قَمَرٌ', 'الْقَمَرُ', '🌙'], ['شَمْسٌ', 'الشَّمْسُ', '☀️']]} />,
  () => <SunMoonWord w="الْقَمَرُ" sun={false} say="« al-qamarou »" />,
  () => <SunMoonWord w="الشَّمْسُ" sun say="« ach-chamsou »" />,
  () => (
    <div className="ar-letters" dir="rtl">
      {ALEPH_BA.map((c, i) => (
        <span key={c} className={`pop-in ${SUN_LETTERS.has(c) ? 'sun' : 'moon'}`} style={{ animationDelay: `${i * 0.04}s` }}>
          {c}
        </span>
      ))}
    </div>
  ),
  ({ done, demo }) => {
    const later = useTimers();
    const [i, setI] = useState(0);
    const [bad, setBad] = useState(false);
    const ref = useRef({ i: 0, bad: false });
    const cur = SORT_WORDS[Math.min(i, SORT_WORDS.length - 1)];
    const answer = (sun: boolean) => {
      const r = ref.current;
      if (r.i >= SORT_WORDS.length || r.bad) return;
      if (sun === SORT_WORDS[r.i][1]) {
        sfx.pop();
        r.i += 1;
        setI(r.i);
        const n = r.i;
        if (n < SORT_WORDS.length) later(() => speak(SORT_WORDS[n][0], 'ar'), 300);
        else later(done, 300);
      } else {
        sfx.wrong();
        r.bad = true;
        setBad(true);
        later(() => {
          r.bad = false;
          setBad(false);
        }, 700);
      }
    };
    useDemo(demo, () => {
      const start = ref.current.i;
      SORT_WORDS.forEach((w, k) => k >= start && later(() => answer(w[1]), 300 + (k - start) * 800));
    });
    const finished = i >= SORT_WORDS.length;
    return (
      <Card>
        <div className="sm-bins" dir="rtl">
          <div className="sm-bin sun">
            ☀️
            {SORT_WORDS.slice(0, i)
              .filter((w) => w[1])
              .map((w) => (
                <span key={w[0]} className="pop-in ar">
                  {w[0]}
                </span>
              ))}
          </div>
          <div className="sm-bin moon">
            🌙
            {SORT_WORDS.slice(0, i)
              .filter((w) => !w[1])
              .map((w) => (
                <span key={w[0]} className="pop-in ar">
                  {w[0]}
                </span>
              ))}
          </div>
        </div>
        {!finished && (
          <>
            <Say w={cur[0]} big className={bad ? 'shake' : ''} key={cur[0]} />
            <div className="l-btns">
              <button className="btn sm-btn sun" onClick={() => answer(true)}>
                ☀️
              </button>
              <button className="btn sm-btn moon" onClick={() => answer(false)}>
                🌙
              </button>
            </div>
          </>
        )}
      </Card>
    );
  },
]);

export const aSunMoon: Lesson = {
  id: 'a-sunmoon',
  subject: 'ar',
  icon: '☀️',
  title: { fr: 'Lam solaire et lam lunaire', ar: 'اللَّامُ الشَّمْسِيَّةُ وَالْقَمَرِيَّةُ' },
  skills: ['ar-sunmoon'],
  steps: [
    {
      ar: 'نُضِيفُ **«الْ»** قَبْلَ الِاسْمِ لِنَتَكَلَّمَ عَنْ شَيْءٍ مَعْرُوفٍ: بَابٌ ← الْبَابُ.',
      fr: 'On ajoute **« al »** (الْ) devant un nom pour parler d’une chose connue : « une porte » → « la porte ».',
    },
    {
      ar: 'فِي «الْقَمَرُ» نَسْمَعُ اللَّامَ، وَعَلَيْهَا سُكُونٌ. هَذِهِ **اللَّامُ الْقَمَرِيَّةُ** 🌙.',
      fr: 'Dans « al-qamar » (la lune), on entend le L, qui porte un soukoun. C’est le **L lunaire** 🌙.',
    },
    {
      ar: 'فِي «الشَّمْسُ» اللَّامُ **تَخْتَفِي** فِي النُّطْقِ، وَالْحَرْفُ الَّذِي بَعْدَهَا يَأْخُذُ **شَدَّةً**. هَذِهِ **اللَّامُ الشَّمْسِيَّةُ** ☀️.',
      fr: 'Dans « ach-chams » (le soleil), le L **disparaît** à l’oral et la lettre suivante prend une **chadda**. C’est le **L solaire** ☀️.',
    },
    {
      ar: 'الْحُرُوفُ الشَّمْسِيَّةُ **أَرْبَعَةَ عَشَرَ** حَرْفًا، وَهِيَ بِالْأَصْفَرِ. وَالْبَاقِي حُرُوفٌ قَمَرِيَّةٌ.',
      fr: 'Il y a **14 lettres solaires**, ici en jaune. Toutes les autres sont lunaires.',
    },
    {
      ar: '[[دَوْرُكِ|دَوْرُكَ]]! [[اِسْتَمِعِي|اِسْتَمِعْ]] إِلَى كُلِّ كَلِمَةٍ: هَلِ اللَّامُ شَمْسِيَّةٌ ☀️ أَمْ قَمَرِيَّةٌ 🌙؟',
      fr: 'À toi ! Écoute chaque mot : le L est-il solaire ☀️ ou lunaire 🌙 ?',
      wait: { ar: '👆 [[صَنِّفِي|صَنِّفِ]] الْكَلِمَاتِ الْأَرْبَعَ', fr: '👆 Classe les 4 mots' },
    },
  ],
  Stage: SunMoonStage,
  quiz: () => [
    { prompt: 'فِي «الشَّجَرَةُ»، اللَّامُ…', choices: ['شَمْسِيَّةٌ ☀️', 'قَمَرِيَّةٌ 🌙'], answer: 'شَمْسِيَّةٌ ☀️', explain: 'نَقُولُ «أَشَّجَرَةُ»: لَا نَسْمَعُ اللَّامَ، وَعَلَى الشِّينِ شَدَّةٌ.' },
    { prompt: 'فِي «الْكِتَابُ»، اللَّامُ…', choices: ['شَمْسِيَّةٌ ☀️', 'قَمَرِيَّةٌ 🌙'], answer: 'قَمَرِيَّةٌ 🌙', explain: 'نَسْمَعُ اللَّامَ: «اَلْكِتَابُ».' },
    { prompt: 'كَمْ عَدَدُ الْحُرُوفِ الشَّمْسِيَّةِ؟', choices: ['14', '28', '10'], answer: '14' },
  ],
};

/* ================================================================== */
/* 3. Masculin et féminin                                              */
/* ================================================================== */
const GenderStage = scenes([
  () => (
    <div className="g-boxes" dir="rtl">
      <Card className="masc">
        <span className="g-emo">👦</span>
        <b className="ar">مُذَكَّرٌ</b>
        <small>masculin</small>
      </Card>
      <Card className="fem">
        <span className="g-emo">👧</span>
        <b className="ar">مُؤَنَّثٌ</b>
        <small>féminin</small>
      </Card>
    </div>
  ),
  () => (
    <Transform
      rows={[
        ['قِطٌّ', 'قِطَّةٌ', '🐱'],
        ['مُعَلِّمٌ', 'مُعَلِّمَةٌ', '🧑‍🏫'],
        ['صَدِيقٌ', 'صَدِيقَةٌ', '🤝'],
      ]}
      note="ة = التَّاءُ الْمَرْبُوطَةُ"
    />
  ),
  () => (
    <div className="g-boxes" dir="rtl">
      <Card className="masc">
        <span className="g-emo">✏️</span>
        <Say w="هَذَا قَلَمٌ" />
      </Card>
      <Card className="fem">
        <span className="g-emo">🌹</span>
        <Say w="هَذِهِ وَرْدَةٌ" />
      </Card>
    </div>
  ),
  () => (
    <Card>
      <div className="ar-rows" dir="rtl">
        <div className="pop-in">
          <span className="ar-emo">🐈</span>
          <Say w="قِطٌّ صَغِيرٌ" />
        </div>
        <div className="pop-in" style={{ animationDelay: '0.6s' }}>
          <span className="ar-emo">🐈</span>
          <Say w="قِطَّةٌ صَغِيرَةٌ" className="hl" />
        </div>
      </div>
    </Card>
  ),
  () => (
    <div className="ar-chips" dir="rtl">
      {[
        ['☀️', 'الشَّمْسُ'],
        ['🌍', 'الْأَرْضُ'],
        ['✋', 'الْيَدُ'],
        ['🔥', 'النَّارُ'],
      ].map(([e, w], i) => (
        <Card key={w} className="pop-in fem">
          <span className="g-emo" style={{ animationDelay: `${i * 0.3}s` }}>
            {e}
          </span>
          <Say w={w} />
        </Card>
      ))}
    </div>
  ),
  ({ done, demo }) => <ArPick after="سَمَكَةٌ" emoji="🐟" choices={['هَذَا', 'هَذِهِ']} answer="هَذِهِ" done={done} demo={demo} />,
]);

export const aGender: Lesson = {
  id: 'a-gender',
  subject: 'ar',
  icon: '👧',
  title: { fr: 'Masculin et féminin', ar: 'الْمُذَكَّرُ وَالْمُؤَنَّثُ' },
  skills: ['ar-grammar', 'ar-vocab'],
  steps: [
    { ar: 'فِي اللُّغَةِ الْعَرَبِيَّةِ، كُلُّ اسْمٍ إِمَّا **مُذَكَّرٌ** وَإِمَّا **مُؤَنَّثٌ**.', fr: 'En arabe, chaque nom est soit **masculin**, soit **féminin**.' },
    {
      ar: 'عَلَامَةُ الْمُؤَنَّثِ غَالِبًا هِيَ **التَّاءُ الْمَرْبُوطَةُ** (ة) فِي آخِرِ الْكَلِمَةِ: قِطٌّ ← قِطَّةٌ.',
      fr: 'Le signe du féminin est souvent le **ta marbouta** (ة) à la fin du mot : قِطٌّ (un chat) → قِطَّةٌ (une chatte).',
    },
    {
      ar: 'نُشِيرُ إِلَى الْمُذَكَّرِ بِـ**هَذَا**، وَإِلَى الْمُؤَنَّثِ بِـ**هَذِهِ**: هَذَا قَلَمٌ، هَذِهِ وَرْدَةٌ.',
      fr: 'Pour montrer, on dit **هَذَا** (hâdhâ) au masculin et **هَذِهِ** (hâdhihi) au féminin : هَذَا قَلَمٌ (c’est un crayon), هَذِهِ وَرْدَةٌ (c’est une rose).',
    },
    { ar: 'الصِّفَةُ **تَتْبَعُ** الِاسْمَ: قِطٌّ صَغِيرٌ، قِطَّةٌ صَغِيرَةٌ.', fr: 'L’adjectif **suit** le nom : قِطٌّ صَغِيرٌ (un petit chat), قِطَّةٌ صَغِيرَةٌ (une petite chatte).' },
    {
      ar: '[[اِنْتَبِهِي|اِنْتَبِهْ]]! بَعْضُ الْأَسْمَاءِ مُؤَنَّثَةٌ **بِدُونِ** ة: الشَّمْسُ، الْأَرْضُ، الْيَدُ، النَّارُ.',
      fr: 'Attention ! Certains noms sont féminins **sans** ة : الشَّمْسُ (le soleil), الْأَرْضُ (la terre), الْيَدُ (la main), النَّارُ (le feu).',
    },
    {
      ar: '[[دَوْرُكِ|دَوْرُكَ]]! «سَمَكَةٌ»: هَلْ نَقُولُ هَذَا أَمْ هَذِهِ؟',
      fr: 'À toi ! « samakatoun » (un poisson) : هَذَا ou هَذِهِ ?',
      wait: { ar: '👆 [[اِخْتَارِي|اِخْتَرِ]] الْكَلِمَةَ الْمُنَاسِبَةَ', fr: '👆 Choisis le bon mot' },
    },
  ],
  Stage: GenderStage,
  quiz: () => [
    { prompt: 'أَيُّ كَلِمَةٍ مُؤَنَّثَةٌ؟', choices: ['شَجَرَةٌ', 'بَابٌ', 'قَلَمٌ'], answer: 'شَجَرَةٌ', explain: 'فِي آخِرِهَا تَاءٌ مَرْبُوطَةٌ: شَجَرَةٌ.' },
    { prompt: 'أُكْمِلُ: … كِتَابٌ', choices: ['هَذَا', 'هَذِهِ'], answer: 'هَذَا', explain: 'كِتَابٌ مُذَكَّرٌ: هَذَا كِتَابٌ.' },
    { prompt: 'أُكْمِلُ: بِنْتٌ …', choices: ['جَمِيلَةٌ', 'جَمِيلٌ'], answer: 'جَمِيلَةٌ', explain: 'بِنْتٌ مُؤَنَّثٌ، وَالصِّفَةُ تَتْبَعُهَا: بِنْتٌ جَمِيلَةٌ.' },
  ],
};

/* ================================================================== */
/* 4. Singulier, duel, pluriel                                         */
/* ================================================================== */
const NumberStage = scenes([
  () => {
    const k = useSeq(3, 900, 300);
    return (
      <div className="num-boxes" dir="rtl">
        {[
          ['🍎', 'الْمُفْرَدُ', '1'],
          ['🍎🍎', 'الْمُثَنَّى', '2'],
          ['🍎🍎🍎', 'الْجَمْعُ', '3+'],
        ].map(([e, n, c], i) => (
          <Card key={n} className={i < k ? 'pop-in' : 'hide'}>
            <span className="g-emo">{tx(e)}</span>
            <b className="ar">{n}</b>
            <small dir="ltr">{c}</small>
          </Card>
        ))}
      </div>
    );
  },
  () => (
    <Transform
      rows={[
        ['كِتَابٌ', 'كِتَابَانِ', '📚'],
        ['قَلَمٌ', 'قَلَمَانِ', '✏️'],
        ['وَرْدَةٌ', 'وَرْدَتَانِ', '🌹'],
      ]}
      note="ـَانِ"
    />
  ),
  () => (
    <Transform
      rows={[
        ['مُعَلِّمَةٌ', 'مُعَلِّمَاتٌ', '👩‍🏫'],
        ['شَجَرَةٌ', 'شَجَرَاتٌ', '🌳'],
      ]}
      note="ـَاتٌ"
    />
  ),
  () => (
    <Transform
      rows={[
        ['مُعَلِّمٌ', 'مُعَلِّمُونَ', '👨‍🏫'],
        ['فَلَّاحٌ', 'فَلَّاحُونَ', '👨‍🌾'],
      ]}
      note="ـُونَ"
    />
  ),
  () => (
    <Transform
      rows={[
        ['وَلَدٌ', 'أَوْلَادٌ', '👦'],
        ['كِتَابٌ', 'كُتُبٌ', '📚'],
        ['قَلَمٌ', 'أَقْلَامٌ', '✏️'],
      ]}
    />
  ),
  ({ done, demo }) => <ArPick emoji="🐱🐱" choices={['قِطَطٌ', 'قِطَّتَانِ', 'قِطَّةٌ']} answer="قِطَّتَانِ" done={done} demo={demo} />,
]);

export const aNumber: Lesson = {
  id: 'a-number',
  subject: 'ar',
  icon: '🍎',
  title: { fr: 'Singulier, duel, pluriel', ar: 'الْمُفْرَدُ وَالْمُثَنَّى وَالْجَمْعُ' },
  skills: ['ar-grammar'],
  steps: [
    {
      ar: '**الْمُفْرَدُ** لِوَاحِدٍ، وَ**الْمُثَنَّى** لِاثْنَيْنِ، وَ**الْجَمْعُ** لِثَلَاثَةٍ أَوْ أَكْثَرَ.',
      fr: 'Le **singulier** pour un, le **duel** pour deux (ça n’existe pas en français !), et le **pluriel** pour trois ou plus.',
    },
    {
      ar: 'لِلْمُثَنَّى نُضِيفُ **ـَانِ**: كِتَابٌ ← كِتَابَانِ. وَالتَّاءُ الْمَرْبُوطَةُ تَصِيرُ تَاءً مَفْتُوحَةً: وَرْدَةٌ ← وَرْدَتَانِ.',
      fr: 'Pour le duel, on ajoute **-âni** : كِتَابٌ (un livre) → كِتَابَانِ (deux livres). Le ة devient ت : وَرْدَتَانِ (deux roses).',
    },
    { ar: '**جَمْعُ الْمُؤَنَّثِ السَّالِمُ**: نُضِيفُ **ـَاتٌ**: مُعَلِّمَةٌ ← مُعَلِّمَاتٌ.', fr: 'Pluriel féminin régulier : on ajoute **-âtoun** : مُعَلِّمَاتٌ (des maîtresses).' },
    { ar: '**جَمْعُ الْمُذَكَّرِ السَّالِمُ**: نُضِيفُ **ـُونَ**: مُعَلِّمٌ ← مُعَلِّمُونَ.', fr: 'Pluriel masculin régulier : on ajoute **-ouna** : مُعَلِّمُونَ (des maîtres).' },
    {
      ar: 'وَهُنَاكَ **جَمْعُ التَّكْسِيرِ**: الْكَلِمَةُ تَتَغَيَّرُ مِنَ الدَّاخِلِ! وَلَدٌ ← أَوْلَادٌ، كِتَابٌ ← كُتُبٌ.',
      fr: 'Et il y a le **pluriel brisé** : le mot change de l’intérieur ! وَلَدٌ (un garçon) → أَوْلَادٌ (des garçons).',
    },
    {
      ar: '[[دَوْرُكِ|دَوْرُكَ]]! قِطَّتَانِ أَمْ قِطَطٌ؟ [[اِخْتَارِي|اِخْتَرِ]] الْمُثَنَّى.',
      fr: 'À toi ! Deux chattes 🐱🐱 : choisis le duel.',
      wait: { ar: '👆 [[اِخْتَارِي|اِخْتَرِ]] الْمُثَنَّى', fr: '👆 Choisis le duel' },
    },
  ],
  Stage: NumberStage,
  quiz: () => [
    { prompt: 'مَا مُثَنَّى «بَابٌ»؟', choices: ['بَابَانِ', 'أَبْوَابٌ', 'بَابَاتٌ'], answer: 'بَابَانِ' },
    { prompt: 'مَا جَمْعُ «مُعَلِّمَةٌ»؟', choices: ['مُعَلِّمَاتٌ', 'مُعَلِّمَتَانِ', 'مُعَلِّمُونَ'], answer: 'مُعَلِّمَاتٌ' },
    { prompt: '«أَوْلَادٌ» جَمْعُ…', choices: ['وَلَدٍ', 'بِنْتٍ', 'قَلَمٍ'], answer: 'وَلَدٍ', explain: 'وَلَدٌ ← أَوْلَادٌ: جَمْعُ تَكْسِيرٍ.' },
  ],
};
