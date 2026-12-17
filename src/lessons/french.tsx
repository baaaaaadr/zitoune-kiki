/* Leçons de français : lire et comprendre, nature des mots, conjugaison, homophones,
   accords, vocabulaire, orthographe */
import { tx } from '../components/Emo';
import { Fragment, useState, type ReactNode } from 'react';
import type { Lesson } from './types';
import { scenes, useTimers, useDemo, useSeq } from './kit';
import { sfx } from '../lib/sfx';
import { nb } from '../lib/i18n';

const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`l-card ${className}`}>{children}</div>;

/** « chant[e]s » : les lettres entre crochets sont colorées */
function Mk({ t, color = 'var(--red)' }: { t: string; color?: string }) {
  const parts = t.split(/\[|\]/);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <b key={i} style={{ color }}>
            {p}
          </b>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

/** phrase à trou avec boutons de choix (étape interactive) */
function PickWord({ before, after, choices, answer, done, demo, tight }: { before: string; after: string; choices: string[]; answer: string; done: () => void; demo: number; tight?: boolean }) {
  const later = useTimers();
  const [ok, setOk] = useState(false);
  const [bad, setBad] = useState<string | null>(null);
  const pickW = (c: string) => {
    if (ok) return;
    if (c === answer) {
      setOk(true);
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
      <div className="fr-sent">
        {nb(before)}
        {tight ? '' : ' '}
        <span className={`blank ${ok ? 'ok pop-in' : ''} ${tight ? 'tight' : ''}`}>{ok ? answer : '…'}</span>
        {tight ? '' : ' '}
        {nb(after)}
      </div>
      <div className="pick-row">
        {choices.map((c) => (
          <button key={c} className={`choice ${bad === c ? 'is-wrong' : ''} ${ok && c === answer ? 'is-answer' : ''}`} onClick={() => pickW(c)}>
            {c}
          </button>
        ))}
      </div>
    </Card>
  );
}

function Checklist({ items }: { items: string[] }) {
  const k = useSeq(items.length, 700, 300);
  return (
    <div className="checklist">
      {items.map((t, i) => (
        <div key={i} className={i < k ? 'on pop-in' : ''}>
          <b>{i + 1}</b> {t}
        </div>
      ))}
    </div>
  );
}

/* ================================================================== */
/* 1. Lire et comprendre                                               */
/* ================================================================== */
const STORY_TITLE = 'La sieste de Zitoune';
const STORY = [
  'Il fait très chaud dans le jardin.',
  'Zitoune se cache sous le grand olivier, là où il y a de l’ombre.',
  'Elle ferme les yeux et s’endort.',
  'Soudain, poc ! Quelque chose tape sur sa carapace.',
  'Zitoune ouvre un œil : Kiki est là, avec une fraise.',
  '« Réveille-toi, c’est l’heure du goûter ! »',
];

function Story({ hlTitle, mark, onTap, good, wrong }: { hlTitle?: boolean; mark?: [number, string]; onTap?: (i: number) => void; good?: number; wrong?: number | null }) {
  return (
    <div className={`story ${onTap ? 'tappable' : ''}`}>
      <h3 className={hlTitle ? 'hl-title pop-in' : ''}>{STORY_TITLE}</h3>
      <p>
        {STORY.map((s, i) => {
          let body: ReactNode = nb(s);
          if (mark && mark[0] === i) {
            const [a, b] = s.split(mark[1]);
            body = (
              <>
                {a}
                <mark className="pop-in">{mark[1]}</mark>
                {b}
              </>
            );
          }
          return (
            <span key={i} className={`st-s ${good === i ? 'good' : ''} ${wrong === i ? 'bad' : ''}`} onClick={onTap ? () => onTap(i) : undefined}>
              {body}{' '}
            </span>
          );
        })}
      </p>
    </div>
  );
}

const ReadStage = scenes([
  () => <Story hlTitle />,
  () => {
    const k = useSeq(5, 650, 300);
    return (
      <>
        <div className="film">
          {['☀️', '🌳', '🐢', '😴', '🍓'].map((e, i) => (
            <span key={i} className={i < k ? 'on pop-in' : ''}>
              {e}
            </span>
          ))}
        </div>
        <Story />
      </>
    );
  },
  () => (
    <div className="qwords">
      {[
        ['Qui ?', '🧑', 'une personne, un animal'],
        ['Où ?', '📍', 'un lieu'],
        ['Quand ?', '⏰', 'un moment'],
        ['Pourquoi ?', '💡', 'une raison'],
      ].map(([q, e, d], i) => (
        <div key={q} className="qw pop-in" style={{ animationDelay: `${i * 0.25}s` }}>
          <span className="qw-e">{tx(e)}</span>
          <b>{nb(q)}</b>
          <small>{d}</small>
        </div>
      ))}
    </div>
  ),
  ({ done, demo }) => {
    const later = useTimers();
    const [good, setGood] = useState<number | undefined>();
    const [wrong, setWrong] = useState<number | null>(null);
    const tap = (i: number) => {
      if (good != null) return;
      if (i === 1) {
        setGood(1);
        later(done, 200);
      } else {
        sfx.wrong();
        setWrong(i);
        later(() => setWrong(null), 700);
      }
    };
    useDemo(demo, () => tap(1));
    return (
      <>
        <div className="qbox">{nb('❓ Où Zitoune fait-elle la sieste ?')}</div>
        <Story onTap={tap} good={good} wrong={wrong} mark={good === 1 ? [1, 'sous le grand olivier'] : undefined} />
      </>
    );
  },
  () => (
    <>
      <div className="qbox">{nb('❓ Pourquoi Zitoune va-t-elle à l’ombre ?')}</div>
      <Story mark={[0, 'très chaud']} />
      <div className="clue pop-in" style={{ animationDelay: '0.8s' }}>
        {nb('🔎 Indice : « très chaud » → Zitoune a chaud !')}
      </div>
    </>
  ),
  () => <Checklist items={['🏷️ Je lis le titre', '🎬 Je fais le film dans ma tête', '❓ Je repère le mot question', '🔎 Je cherche dans le texte', '🔁 Je relis si besoin']} />,
]);

export const fRead: Lesson = {
  id: 'f-read',
  subject: 'fr',
  icon: '📖',
  title: { fr: 'Bien comprendre une histoire', ar: 'فَهْمُ الْقِصَّةِ' },
  skills: ['fr-comprehension'],
  steps: [
    { fr: 'Avant de lire, on regarde le **titre** : il dit de quoi parle l’histoire. « La sieste de Zitoune »… Zitoune va sûrement dormir !' },
    { fr: 'Pendant la lecture, on fait **un film dans sa tête** : on imagine le soleil, le jardin, l’olivier, Zitoune qui dort…' },
    { fr: 'Pour répondre à une question, on repère le **mot question**. Qui ? une personne ou un animal. Où ? un lieu. Quand ? un moment. Pourquoi ? une raison.' },
    {
      fr: '« **Où** Zitoune fait-elle la sieste ? » Où demande un lieu. On cherche dans le texte la phrase qui le dit.',
      wait: { fr: '👆 Touche la phrase qui répond' },
    },
    { fr: 'Parfois, la réponse n’est pas écrite : on la **devine avec des indices**. Pourquoi Zitoune va-t-elle à l’ombre ? Le texte dit « très chaud » : elle a chaud !' },
    { fr: 'Les 5 réflexes du bon lecteur. Et quand on ne sait plus, on **relit** : la réponse est dans le texte… ou dans les indices !' },
  ],
  Stage: ReadStage,
  quiz: () => [
    { prompt: 'Dans l’histoire, qui réveille Zitoune ?', choices: ['Kiki', 'le soleil', 'un oiseau'], answer: 'Kiki' },
    { prompt: 'Le mot « Où » demande…', choices: ['un lieu', 'une personne', 'un moment'], answer: 'un lieu' },
    {
      prompt: 'Pourquoi Kiki réveille-t-elle Zitoune ?',
      choices: ['C’est l’heure du goûter.', 'Il commence à pleuvoir.', 'Elle a peur du noir.'],
      answer: 'C’est l’heure du goûter.',
      explain: 'Kiki le dit à la fin : « Réveille-toi, c’est l’heure du goûter ! »',
    },
  ],
};

/* ================================================================== */
/* 2. La nature des mots                                               */
/* ================================================================== */
type Tag = 'N' | 'V' | 'A' | 'D' | 'P' | 'X';
const TAG_COL: Record<Tag, string> = { N: '#4D96FF', V: '#FF6B6B', A: '#5DBB63', D: '#FFB84D', P: '#B388EB', X: '#bbb' };
const TAG_FR: Record<Tag, string> = { N: 'nom', V: 'verbe', A: 'adjectif', D: 'déterminant', P: 'pronom', X: '' };
const CAT: [string, Tag][] = [
  ['Le', 'D'],
  ['petit', 'A'],
  ['chat', 'N'],
  ['noir', 'A'],
  ['mange', 'V'],
  ['une', 'D'],
  ['souris.', 'N'],
];

function Words({ words, show, onTap, flash }: { words: [string, Tag][]; show: Tag[]; onTap?: (i: number) => void; flash?: { i: number; ok: boolean } | null }) {
  return (
    <div className={`wchips ${onTap ? 'tappable' : ''}`}>
      {words.map(([w, t], i) => {
        const on = show.includes(t);
        return (
          <span
            key={i}
            className={`wchip ${on ? 'on pop-in' : ''} ${flash?.i === i ? (flash.ok ? 'good' : 'bad') : ''}`}
            style={on ? { background: TAG_COL[t], borderColor: TAG_COL[t] } : undefined}
            onClick={onTap ? () => onTap(i) : undefined}
          >
            {w}
            {on && <small>{TAG_FR[t]}</small>}
          </span>
        );
      })}
    </div>
  );
}

const NatureStage = scenes([
  () => (
    <Card>
      <Words words={CAT} show={[]} />
    </Card>
  ),
  () => (
    <Card>
      <Words words={CAT} show={['N']} />
    </Card>
  ),
  () => (
    <Card>
      <Words words={CAT} show={['N', 'D']} />
    </Card>
  ),
  () => (
    <Card>
      <Words words={CAT} show={['N', 'D', 'A']} />
    </Card>
  ),
  () => {
    const k = useSeq(3, 900, 500);
    return (
      <Card>
        <Words words={CAT} show={['N', 'D', 'A', 'V']} />
        <div className="tense-rows">
          {[
            ['Aujourd’hui', 'il [mange]'],
            ['Hier', 'il [mangeait]'],
            ['Demain', 'il [mangera]'],
          ].map(([w, f], i) => (
            <div key={w} className={i < k ? 'pop-in' : 'hide'}>
              <span>{w}</span>
              <b>
                <Mk t={f} />
              </b>
            </div>
          ))}
        </div>
      </Card>
    );
  },
  () => {
    const k = useSeq(1, 0, 1000);
    return (
      <Card>
        <div className="fr-sent">
          <span className="wchip on" style={{ background: TAG_COL.D }}>
            Le
          </span>{' '}
          <span className="wchip on" style={{ background: TAG_COL.N }}>
            chat
          </span>{' '}
          mange.
        </div>
        {k > 0 && (
          <>
            <div className="arrow-down pop-in">⬇️</div>
            <div className="fr-sent pop-in">
              <span className="wchip on" style={{ background: TAG_COL.P }}>
                Il
              </span>{' '}
              mange.
            </div>
          </>
        )}
      </Card>
    );
  },
  ({ done, demo }) => {
    const later = useTimers();
    const words: [string, Tag][] = [
      ['Kiki', 'N'],
      ['dessine', 'V'],
      ['une', 'D'],
      ['belle', 'A'],
      ['princesse.', 'N'],
    ];
    const [flash, setFlash] = useState<{ i: number; ok: boolean } | null>(null);
    const tap = (i: number) => {
      if (flash?.ok) return;
      const ok = words[i][1] === 'V';
      setFlash({ i, ok });
      if (ok) later(done, 200);
      else {
        sfx.wrong();
        later(() => setFlash(null), 700);
      }
    };
    useDemo(demo, () => tap(1));
    return (
      <Card>
        <Words words={words} show={flash?.ok ? ['V'] : []} onTap={tap} flash={flash} />
      </Card>
    );
  },
]);

export const fNature: Lesson = {
  id: 'f-nature',
  subject: 'fr',
  icon: '🏷️',
  title: { fr: 'La nature des mots', ar: 'أَنْوَاعُ الْكَلِمَاتِ' },
  skills: ['fr-nature'],
  steps: [
    { fr: 'Dans une phrase, chaque mot a un **métier**, comme les gens ! On l’appelle la **nature** du mot. Regarde cette phrase.' },
    { fr: 'Le **nom** désigne une personne, un animal ou une chose : chat, souris. On peut mettre « le » ou « un » devant.' },
    { fr: 'Le **déterminant** est le petit mot juste devant le nom : le, la, les, un, une, des, mon… Ici : Le et une.' },
    { fr: 'L’**adjectif** dit comment est le nom : sa taille, sa couleur… Ici : petit et noir.' },
    { fr: 'Le **verbe** dit ce que l’on fait : mange. Pour le trouver, on change le temps : hier, il mangeait ; demain, il mangera. Le mot qui change, c’est le verbe !' },
    { fr: 'Le **pronom** remplace un nom : « Le chat mange » devient « Il mange ». Les pronoms : je, tu, il, elle, nous, vous, ils, elles.' },
    { fr: 'À toi ! Trouve le **verbe** dans cette phrase. Astuce : dis « hier » ou « demain » devant.', wait: { fr: '👆 Touche le verbe' } },
  ],
  Stage: NatureStage,
  quiz: () => [
    { prompt: 'Dans « La girafe mange des feuilles », quel mot est le verbe ?', choices: ['mange', 'girafe', 'feuilles', 'des'], answer: 'mange', explain: 'Hier, la girafe mangeait : « mange » change avec le temps.' },
    { prompt: 'Dans « une fraise rouge », quel mot est l’adjectif ?', choices: ['rouge', 'fraise', 'une'], answer: 'rouge', explain: '« rouge » dit comment est la fraise.' },
    { prompt: 'Quel pronom peut remplacer « Kiki » ?', choices: ['elle', 'nous', 'une', 'tu'], answer: 'elle' },
  ],
};

/* ================================================================== */
/* 3. Conjuguer                                                        */
/* ================================================================== */
function ConjTable({ rows, k = 6 }: { rows: [string, string][]; k?: number }) {
  return (
    <div className="conj">
      {rows.map(([p, f], i) => (
        <div key={i} className={i < k ? 'pop-in' : 'hide'}>
          <span className="pr">{p}</span>
          <span>
            <Mk t={f} />
          </span>
        </div>
      ))}
    </div>
  );
}

const ConjStage = scenes([
  () => (
    <div className="pron-grid">
      {[
        ['je', '🙋'],
        ['tu', '👉'],
        ['il / elle', '🧒'],
        ['nous', '👫'],
        ['vous', '👨‍👩‍👧'],
        ['ils / elles', '👥'],
      ].map(([p, e], i) => (
        <div key={p} className="pop-in" style={{ animationDelay: `${i * 0.15}s` }}>
          <span>{tx(e)}</span>
          <b>{p}</b>
        </div>
      ))}
    </div>
  ),
  () => {
    const k = useSeq(6, 650, 300);
    return (
      <Card>
        <ConjTable
          k={k}
          rows={[
            ['je', 'chant[e]'],
            ['tu', 'chant[es]'],
            ['il, elle', 'chant[e]'],
            ['nous', 'chant[ons]'],
            ['vous', 'chant[ez]'],
            ['ils, elles', 'chant[ent]'],
          ]}
        />
      </Card>
    );
  },
  () => (
    <Card>
      <div className="silent">
        {['il chante', 'tu chante[s]', 'ils chante[nt]'].map((f) => (
          <div key={f} className="pop-in">
            🔊 <Mk t={f} color="#bbb" />
          </div>
        ))}
      </div>
      <div className="clue">🤫 -s et -nt : on ne les entend pas, mais on les écrit !</div>
    </Card>
  ),
  () => {
    const k = useSeq(3, 800, 300);
    return (
      <div className="timeline">
        {[
          ['⬅️ Hier', 'passé', 'j’ai chanté'],
          ['⏺️ Aujourd’hui', 'présent', 'je chante'],
          ['➡️ Demain', 'futur', 'je chanterai'],
        ].map(([w, t, f], i) => (
          <div key={t} className={`tl-stop ${i < k ? 'on pop-in' : ''}`}>
            <small>{w}</small>
            <b>{t}</b>
            <span>{f}</span>
          </div>
        ))}
      </div>
    );
  },
  () => {
    const k = useSeq(6, 600, 300);
    return (
      <Card>
        <ConjTable
          k={k}
          rows={[
            ['je', 'chanter[ai]'],
            ['tu', 'chanter[as]'],
            ['il, elle', 'chanter[a]'],
            ['nous', 'chanter[ons]'],
            ['vous', 'chanter[ez]'],
            ['ils, elles', 'chanter[ont]'],
          ]}
        />
      </Card>
    );
  },
  () => (
    <div className="two-tabs">
      <Card>
        <b className="tab-title">être</b>
        <ConjTable
          rows={[
            ['je', 'suis'],
            ['tu', 'es'],
            ['il', 'est'],
            ['nous', 'sommes'],
            ['vous', 'êtes'],
            ['ils', 'sont'],
          ]}
        />
      </Card>
      <Card>
        <b className="tab-title">avoir</b>
        <ConjTable
          rows={[
            ['j’', 'ai'],
            ['tu', 'as'],
            ['il', 'a'],
            ['nous', 'avons'],
            ['vous', 'avez'],
            ['ils', 'ont'],
          ]}
        />
      </Card>
    </div>
  ),
  ({ done, demo }) => <PickWord before="Nous" after="une chanson." choices={['chantez', 'chantons', 'chantent']} answer="chantons" done={done} demo={demo} />,
]);

export const fConj: Lesson = {
  id: 'f-conj',
  subject: 'fr',
  icon: '⏳',
  title: { fr: 'Conjuguer les verbes', ar: 'تَصْرِيفُ الْأَفْعَالِ' },
  skills: ['fr-conjugaison'],
  steps: [
    { fr: 'Un verbe change selon **qui** fait l’action. Ces petits mots s’appellent les **pronoms personnels**.' },
    { fr: 'Les verbes en **-er**, comme chanter, ont des **terminaisons** qui changent : je chante, tu chantes, nous chantons, vous chantez, ils chantent.' },
    { fr: 'Attention, oreilles ! chante, chantes et chantent se disent **pareil**. Le -s et le -nt sont **muets** : on ne les entend pas, mais il faut les écrire !' },
    { fr: 'Le **temps** du verbe dit **quand** ça se passe. Hier, c’est le **passé**. Aujourd’hui, c’est le **présent**. Demain, c’est le **futur**.' },
    { fr: 'Au **futur**, on garde le verbe entier et on ajoute : -ai, -as, -a, -ons, -ez, -ont. Je chanterai, tu chanteras…' },
    { fr: 'Deux verbes très importants ne suivent pas la règle : **être** et **avoir**. On les apprend par cœur, comme une chanson !' },
    { fr: 'À toi ! Choisis la bonne forme du verbe chanter.', wait: { fr: '👆 Choisis le bon mot' } },
  ],
  Stage: ConjStage,
  quiz: () => [
    { prompt: 'Tu … (danser, au présent)', choices: ['danses', 'danse', 'dansent', 'dansez'], answer: 'danses', explain: 'Avec « tu », on écrit -s : tu danses.' },
    { prompt: 'Demain, je … (jouer)', choices: ['jouerai', 'joue', 'jouais', 'jouent'], answer: 'jouerai', explain: 'Demain → futur : je jouerai.' },
    { prompt: 'Ils … contents. (être)', choices: ['sont', 'ont', 'est', 'son'], answer: 'sont', explain: 'Être : ils sont.' },
  ],
};

/* ================================================================== */
/* 4. Les homophones                                                   */
/* ================================================================== */
function HomoCard({ word, other, tests }: { word: [string, string]; other?: string; tests: { s: string; t: string; ok: boolean }[] }) {
  const k = useSeq(tests.length * 2, 800, 400);
  return (
    <Card>
      <div className="homo-pair">
        <b>{word[0]}</b>
        <span>ou</span>
        <b>{word[1]}</b>
      </div>
      {other && <div className="clue">{nb(other)}</div>}
      {tests.map((x, i) => (
        <div key={i} className={`homo-test ${2 * i < k ? 'pop-in' : 'hide'}`}>
          <div className="fr-sent sm">
            <Mk t={x.s} color="var(--blue)" />
          </div>
          <div className={`ht ${2 * i + 1 < k ? 'pop-in' : 'hide'} ${x.ok ? 'ok' : 'ko'}`}>
            → <Mk t={x.t} color="var(--olive-d)" /> {x.ok ? '✅' : '❌'}
          </div>
        </div>
      ))}
    </Card>
  );
}

const HomoStage = scenes([
  () => (
    <div className="homo-grid">
      {['a / à', 'et / est', 'son / sont', 'on / ont'].map((p, i) => (
        <div key={p} className="pop-in" style={{ animationDelay: `${i * 0.2}s` }}>
          {p}
        </div>
      ))}
    </div>
  ),
  () => (
    <HomoCard
      word={['a', 'à']}
      tests={[
        { s: 'Kiki [a] faim.', t: 'Kiki [avait] faim.', ok: true },
        { s: 'Je vais [à] l’école.', t: 'Je vais [avait] l’école.', ok: false },
      ]}
    />
  ),
  () => (
    <HomoCard
      word={['et', 'est']}
      tests={[
        { s: 'Zitoune [est] grande.', t: 'Zitoune [était] grande.', ok: true },
        { s: 'Kiki [et] Zitoune', t: 'Kiki [et puis] Zitoune', ok: true },
      ]}
    />
  ),
  () => (
    <HomoCard
      word={['son', 'sont']}
      tests={[
        { s: 'Elles [sont] contentes.', t: 'Elles [étaient] contentes.', ok: true },
        { s: 'Il prend [son] sac.', t: 'Il prend [mon] sac.', ok: true },
      ]}
    />
  ),
  () => (
    <HomoCard
      word={['on', 'ont']}
      tests={[
        { s: 'Elles [ont] faim.', t: 'Elles [avaient] faim.', ok: true },
        { s: '[On] joue dehors.', t: '[Il] joue dehors.', ok: true },
      ]}
    />
  ),
  ({ done, demo }) => <PickWord before="Kiki" after="une fraise." choices={['à', 'a']} answer="a" done={done} demo={demo} />,
]);

export const fHomo: Lesson = {
  id: 'f-homo',
  subject: 'fr',
  icon: '👂',
  title: { fr: 'Les mots qui sonnent pareil', ar: 'كَلِمَاتٌ مُتَشَابِهَةُ النُّطْقِ' },
  skills: ['fr-homophones'],
  steps: [
    { fr: 'Certains mots se disent **pareil** mais ne s’écrivent pas pareil ! Pour choisir, on a une astuce de détective : on **remplace** le mot.' },
    { fr: '**a** ou **à** ? Si on peut dire « **avait** », on écrit **a**, sans accent (c’est le verbe avoir). Sinon, on écrit **à**.' },
    { fr: '**est** ou **et** ? Si on peut dire « **était** », on écrit **est**. Si on peut dire « **et puis** », on écrit **et**.' },
    { fr: '**sont** ou **son** ? Si on peut dire « **étaient** », on écrit **sont**. Si on peut dire « **mon** », on écrit **son**.' },
    { fr: '**ont** ou **on** ? Si on peut dire « **avaient** », on écrit **ont**. Si on peut dire « **il** », on écrit **on**.' },
    { fr: 'À toi ! « Kiki … une fraise. » Essaie avec « avait » !', wait: { fr: '👆 Choisis a ou à' } },
  ],
  Stage: HomoStage,
  quiz: () => [
    { prompt: 'Zitoune … dans le jardin.', choices: ['est', 'et'], answer: 'est', explain: 'Zitoune était dans le jardin : on écrit « est ».' },
    { prompt: 'Les tortues … faim.', choices: ['ont', 'on'], answer: 'ont', explain: 'Les tortues avaient faim : on écrit « ont ».' },
    { prompt: 'Je vais … la plage.', choices: ['a', 'à'], answer: 'à', explain: 'On ne peut pas dire « je vais avait la plage » : on écrit « à ».' },
  ],
};

/* ================================================================== */
/* 5. Les accords                                                      */
/* ================================================================== */
const AccStage = scenes([
  () => {
    const k = useSeq(1, 0, 900);
    return (
      <Card>
        <div className="acc-row">
          <div>
            <span className="emo">🌸</span>
            <b>une fleur</b>
          </div>
          {k > 0 && <span className="pop-in">➡️</span>}
          {k > 0 && (
            <div className="pop-in">
              <span className="emo">🌸🌸🌸</span>
              <b>
                <Mk t="des fleur[s]" />
              </b>
            </div>
          )}
        </div>
      </Card>
    );
  },
  () => (
    <Card>
      <div className="silent">
        {['[les] chat[s]', '[des] lapin[s]', '[mes] crayon[s]'].map((f) => (
          <div key={f} className="pop-in">
            <Mk t={f} color="var(--red)" />
          </div>
        ))}
      </div>
      <div className="clue">👀 les, des, mes… annoncent le pluriel !</div>
    </Card>
  ),
  () => {
    const k = useSeq(2, 1100, 400);
    return (
      <Card>
        <div className="chain">
          <span>une</span>
          <span>petite</span>
          <span>tortue</span>
          <span>verte</span>
        </div>
        {k >= 1 && <div className="arrow-down pop-in">⬇️</div>}
        {k >= 1 && (
          <div className="chain on pop-in">
            <span>
              <Mk t="de[s]" />
            </span>
            <span>
              <Mk t="petite[s]" />
            </span>
            <span>
              <Mk t="tortue[s]" />
            </span>
            <span>
              <Mk t="verte[s]" />
            </span>
          </div>
        )}
        {k >= 2 && <div className="clue pop-in">🔗 Tout le groupe s’accorde !</div>}
      </Card>
    );
  },
  () => (
    <Card>
      <div className="fr-sent">elle mange</div>
      <div className="arrow-down">⬇️</div>
      <div className="fr-sent pop-in">
        <Mk t="elles mange[nt]" />
      </div>
    </Card>
  ),
  () => (
    <Card>
      <div className="silent">
        {['un jeu → des jeu[x]', 'un gâteau → des gâteau[x]', 'un cheval → des chev[aux]'].map((f, i) => (
          <div key={f} className="pop-in" style={{ animationDelay: `${i * 0.4}s` }}>
            <Mk t={f} />
          </div>
        ))}
      </div>
    </Card>
  ),
  () => (
    <Card>
      <div className="silent">
        {['un ami → une ami[e]', 'grand → grand[e]', 'un lion → une lio[nne]', 'beau → [belle]'].map((f, i) => (
          <div key={f} className="pop-in" style={{ animationDelay: `${i * 0.4}s` }}>
            <Mk t={f} color="#d94f8a" />
          </div>
        ))}
      </div>
    </Card>
  ),
  ({ done, demo }) => <PickWord before="Les fleurs" after="sentent bon." choices={['jolie', 'jolies', 'joli']} answer="jolies" done={done} demo={demo} />,
]);

export const fAccords: Lesson = {
  id: 'f-accords',
  subject: 'fr',
  icon: '🔗',
  title: { fr: 'Singulier, pluriel, féminin', ar: 'الْمُفْرَدُ وَالْجَمْعُ' },
  skills: ['fr-accords'],
  steps: [
    { fr: 'Quand il y en a **plusieurs**, c’est le **pluriel**. On ajoute souvent un **-s** à la fin du nom : une fleur → des fleurs.' },
    { fr: 'Le -s ne s’entend pas, mais il se voit ! Les petits mots **les, des, mes** annoncent le pluriel : c’est le signal pour ajouter le -s.' },
    { fr: 'Dans le groupe du nom, **tout le monde s’accorde** : le déterminant, le nom et l’adjectif passent au pluriel ensemble. Des petites tortues vertes !' },
    { fr: 'Et le verbe ? Avec **ils** ou **elles**, il prend **-nt** : elle mange → elles mangent.' },
    { fr: 'Certains noms prennent un **-x** au pluriel : des jeux, des gâteaux. Et un cheval devient des chevaux !' },
    { fr: 'Le **féminin** : on ajoute souvent un **-e** : un ami → une amie, grand → grande. Mais attention aux surprises : une lionne, belle !' },
    { fr: 'À toi ! « Les fleurs … sentent bon. » Choisis le bon adjectif.', wait: { fr: '👆 Choisis le mot bien accordé' } },
  ],
  Stage: AccStage,
  quiz: () => [
    { prompt: 'Quel groupe est bien accordé ?', choices: ['des chats noirs', 'des chat noirs', 'des chats noir'], answer: 'des chats noirs', explain: 'Le nom et l’adjectif prennent un -s.' },
    { prompt: 'Les oiseaux …', choices: ['chantent', 'chante', 'chantes'], answer: 'chantent', explain: 'Les oiseaux = ils → -nt.' },
    { prompt: 'Un cadeau, des …', choices: ['cadeaux', 'cadeaus', 'cadeau'], answer: 'cadeaux' },
  ],
};

/* ================================================================== */
/* 6. Vocabulaire : ordre alphabétique, synonymes, contraires          */
/* ================================================================== */
function Sorter({ words, pos }: { words: string[]; pos: number }) {
  const k = useSeq(1, 0, 1400);
  const sorted = [...words].sort((a, b) => a.localeCompare(b, 'fr'));
  const list = k ? sorted : words;
  return (
    <div className="sorter">
      {list.map((w) => (
        <div key={w} className={`sort-w ${k ? 'sorted' : ''}`}>
          {w.slice(0, pos)}
          <b>{w[pos]}</b>
          {w.slice(pos + 1)}
        </div>
      ))}
    </div>
  );
}

const Pairs = ({ pairs, sign }: { pairs: [string, string][]; sign: string }) => (
  <div className="pairs">
    {pairs.map(([a, b], i) => (
      <div key={a} className="pop-in" style={{ animationDelay: `${i * 0.35}s` }}>
        <span>{a}</span>
        <b>{sign}</b>
        <span>{b}</span>
      </div>
    ))}
  </div>
);

const VocabStage = scenes([
  () => (
    <div className="alpha">
      {'abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => (
        <span key={c} className="pop-in" style={{ animationDelay: `${i * 0.05}s` }}>
          {c}
        </span>
      ))}
    </div>
  ),
  () => <Sorter words={['zèbre', 'chat', 'lapin']} pos={0} />,
  () => <Sorter words={['bus', 'bol', 'bateau']} pos={1} />,
  () => (
    <Pairs
      sign="="
      pairs={[
        ['content', 'joyeux'],
        ['rapide', 'vite'],
        ['joli', 'beau'],
      ]}
    />
  ),
  () => (
    <Pairs
      sign="↔"
      pairs={[
        ['grand 🦒', '🐭 petit'],
        ['chaud 🔥', '❄️ froid'],
        ['jour ☀️', '🌙 nuit'],
      ]}
    />
  ),
  () => (
    <div className="cats">
      <Card>
        <b>🐾 animaux</b>
        <span>chat · chien · lapin</span>
      </Card>
      <Card>
        <b>🍎 fruits</b>
        <span>pomme · banane · fraise</span>
      </Card>
    </div>
  ),
  ({ done, demo }) => <PickWord before="Le premier mot du dictionnaire :" after="" choices={['souris', 'arbre', 'maison']} answer="arbre" done={done} demo={demo} />,
]);

export const fVocab: Lesson = {
  id: 'f-vocab',
  subject: 'fr',
  icon: '🔤',
  title: { fr: 'Les mots et l’alphabet', ar: 'الْكَلِمَاتُ وَالْحُرُوفُ' },
  skills: ['fr-vocab'],
  steps: [
    { fr: 'L’**alphabet** a **26 lettres**, toujours rangées dans le même ordre : a, b, c, d… jusqu’à z.' },
    { fr: 'Pour ranger des mots dans l’**ordre alphabétique**, on regarde la **première lettre** : c (chat) vient avant l (lapin), qui vient avant z (zèbre).' },
    { fr: 'Même première lettre ? On regarde la **deuxième** : bateau, bol, bus. Le a vient avant le o, qui vient avant le u.' },
    { fr: 'Les **synonymes** sont des mots qui veulent dire **presque la même chose** : content et joyeux, rapide et vite.' },
    { fr: 'Les **contraires** veulent dire **l’opposé** : grand et petit, chaud et froid, le jour et la nuit.' },
    { fr: 'On range aussi les mots par **familles de sens** : chat, chien, lapin sont des animaux ; pomme, banane, fraise sont des fruits.' },
    { fr: 'À toi ! Quel mot vient en **premier** dans le dictionnaire ?', wait: { fr: '👆 Choisis le premier mot' } },
  ],
  Stage: VocabStage,
  quiz: () => [
    { prompt: 'Quel est le contraire de « lourd » ?', choices: ['léger', 'gros', 'fort'], answer: 'léger' },
    { prompt: 'Quel mot veut dire presque la même chose que « content » ?', choices: ['joyeux', 'triste', 'fâché'], answer: 'joyeux' },
    { prompt: 'Quel mot vient en premier : pomme, poire ou prune ?', choices: ['poire', 'pomme', 'prune'], answer: 'poire', explain: 'po… et po… : on regarde la 3e lettre. i vient avant m.' },
  ],
};

/* ================================================================== */
/* 7. Orthographe                                                      */
/* ================================================================== */
const Spell = ({ items, color = 'var(--red)' }: { items: string[]; color?: string }) => (
  <div className="silent">
    {items.map((f, i) => (
      <div key={f} className="pop-in" style={{ animationDelay: `${i * 0.35}s` }}>
        <Mk t={f} color={color} />
      </div>
    ))}
  </div>
);

const OrthoStage = scenes([
  () => (
    <Card>
      <Spell items={['ja[m]be', 'po[m]pe', 'o[m]bre', 'cha[m]p']} />
      <div className="clue">⭐ m devant m, b, p</div>
    </Card>
  ),
  () => (
    <Card>
      <Spell items={['🌹 une ro[s]e (z)', '🐟 un poi[ss]on (s)']} />
    </Card>
  ),
  () => (
    <Card>
      <Spell items={['🥕 [c]arotte  (k)', '🐦 [c]orbeau  (k)', '👦 un gar[ç]on  (s)', '📚 une le[ç]on  (s)']} />
    </Card>
  ),
  () => (
    <Card>
      <Spell items={['🦒 [g]irafe  (j)', '🦵 [g]enou  (j)', '🎂 [g]âteau  (g)', '🎸 une [gu]itare  (g)']} />
    </Card>
  ),
  () => (
    <Card>
      <Spell items={['gran[d] ← gran[d]e', 'peti[t] ← peti[t]e', 'un cha[t] ← une cha[t]te']} color="var(--blue)" />
      <div className="clue">🔎 La famille du mot fait chanter la lettre muette !</div>
    </Card>
  ),
  ({ done, demo }) => <PickWord before="une ja" after="be" choices={['n', 'm']} answer="m" done={done} demo={demo} tight />,
]);

export const fOrtho: Lesson = {
  id: 'f-ortho',
  subject: 'fr',
  icon: '✍️',
  title: { fr: 'Les secrets de l’orthographe', ar: 'أَسْرَارُ الْإِمْلَاءِ' },
  skills: ['fr-dictee'],
  steps: [
    { fr: 'Premier secret : devant **m**, **b** et **p**, on écrit **m** au lieu de **n** : une jambe, une pompe, une ombre, un champ.' },
    { fr: 'Entre deux voyelles, un seul **s** chante « z » : une rose. Pour entendre « s », on double le s : un poisson.' },
    { fr: 'Le **c** devant a, o, u chante « k » : carotte, corbeau. Pour qu’il chante « s », on lui met une **cédille** : un garçon, une leçon.' },
    { fr: 'Le **g** devant e et i chante « j » : girafe, genou. Devant a, o, u, il chante « g » : gâteau. Pour chanter « g » devant e ou i, on ajoute un **u** : une guitare.' },
    { fr: 'Les **lettres muettes** ne s’entendent pas. L’astuce : chercher un mot de la même **famille**. Grande → on entend le d, donc grand s’écrit avec un d !' },
    { fr: 'À toi ! « une ja…be » : faut-il un m ou un n ?', wait: { fr: '👆 Choisis la bonne lettre' } },
  ],
  Stage: OrthoStage,
  quiz: () => [
    { prompt: 'Quel mot est bien écrit ?', choices: ['une lampe', 'une lanpe'], answer: 'une lampe', explain: 'm devant p !' },
    { prompt: 'Quel mot est bien écrit ?', choices: ['un garçon', 'un garcon', 'un garsson'], answer: 'un garçon', explain: 'La cédille fait chanter le c « s » devant o.' },
    { prompt: 'Quelle lettre muette à la fin de « peti… » ? Pense à « petite ».', choices: ['t', 'd', 's'], answer: 't' },
  ],
};

