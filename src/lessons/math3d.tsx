/* Leçons de maths en 3D : unités / dizaines / centaines, addition avec retenue, soustraction avec emprunt */
import type { Lesson, StageProps } from './types';
import { T, lr, useBlockScript, Scene3D, CountsBar, ColumnOp, Big, useLater, type Beat } from './kit';
import { sfx } from '../lib/sfx';
import { useEffect, useState } from 'react';

const addMany = (k: 'u' | 't' | 'h', n: number, gap = 230) => (api: Parameters<NonNullable<Beat['run']>>[0], later: (fn: () => void, ms: number) => void) => {
  for (let i = 0; i < n; i++)
    later(() => {
      api.add(k);
      sfx.pop();
    }, 150 + i * gap);
};

/* ------------------------------------------------------------------ */
/* 1. Unités, dizaines, centaines, milliers                            */
/* ------------------------------------------------------------------ */
const BLOCK_BEATS: Beat[] = [
  { counts: { u: 1 } },
  { counts: { u: 10 }, run: addMany('u', 9) },
  { counts: { t: 1 }, run: (api) => (sfx.levelUp(), api.group('u')) },
  { counts: { t: 10 }, run: addMany('t', 9, 260) },
  { counts: { h: 1 }, run: (api) => (sfx.levelUp(), api.group('t')) },
  { counts: { h: 10 }, run: addMany('h', 9, 280) },
  { counts: { th: 1 }, run: (api) => (sfx.levelUp(), api.group('h')) },
  { counts: { h: 1 } },
  { counts: { t: 10 }, tap: 'h' },
  { counts: { t: 9, u: 10 }, tap: 't' },
  { counts: { t: 9, u: 10 } },
  { counts: { h: 2, t: 3, u: 5 } },
];

function BlocksStage({ step, lang, done, demo }: StageProps) {
  const { api, onTapBlock } = useBlockScript(BLOCK_BEATS, step, demo, done);
  return (
    <div className="l3d">
      <Scene3D blocks={api.blocks} onTapBlock={onTapBlock} />
      <CountsBar counts={api.counts} lang={lang} />
    </div>
  );
}

export const mBlocks: Lesson = {
  id: 'm-blocks',
  subject: 'math',
  bilingual: true,
  icon: '🧊',
  title: { fr: 'Unités, dizaines, centaines', ar: 'الْوَحَدَاتُ وَالْعَشَرَاتُ وَالْمِئَاتُ' },
  skills: ['blocks-build', 'blocks-read'],
  steps: [
    { fr: 'Voici une **unité** : un petit cube jaune. Elle vaut 1.', ar: 'هَذِهِ **وَحْدَةٌ**: مُكَعَّبٌ صَغِيرٌ أَصْفَرُ. قِيمَتُهَا 1.' },
    { fr: 'Comptons des unités : 1, 2, 3… jusqu’à 10 !', ar: 'نَعُدُّ الْوَحَدَاتِ: 1، 2، 3… حَتَّى 10!' },
    { fr: '10 unités se collent ensemble et forment une **dizaine** : une barre bleue. 10 unités = 1 dizaine.', ar: 'عَشْرُ وَحَدَاتٍ تَلْتَصِقُ مَعًا فَتُصْبِحُ **عَشَرَةً**: عَمُودًا أَزْرَقَ. عَشْرُ وَحَدَاتٍ = عَشَرَةٌ وَاحِدَةٌ.' },
    { fr: 'Et avec 10 dizaines ? 10, 20, 30… jusqu’à 100 !', ar: 'وَإِذَا جَمَعْنَا عَشْرَ عَشَرَاتٍ؟ 10، 20، 30… حَتَّى 100!' },
    { fr: '10 dizaines forment une **centaine** : une plaque verte. Elle vaut 100.', ar: 'عَشْرُ عَشَرَاتٍ تُصْبِحُ **مِائَةً**: صَفِيحَةً خَضْرَاءَ. قِيمَتُهَا 100.' },
    { fr: 'Et maintenant, 10 centaines…', ar: 'وَالْآنَ عَشْرُ مِئَاتٍ…' },
    { fr: '… forment un **millier** : le gros cube rouge. Il vaut 1000 !', ar: '… تُصْبِحُ **أَلْفًا**: الْمُكَعَّبَ الْأَحْمَرَ الْكَبِيرَ. قِيمَتُهُ 1000!' },
    { fr: 'Maintenant, faisons le **contraire** ! Voici une centaine.', ar: 'وَالْآنَ نَفْعَلُ **الْعَكْسَ**! هَذِهِ مِائَةٌ وَاحِدَةٌ.' },
    {
      fr: 'On casse la centaine : elle se divise en **10 dizaines** !',
      ar: 'نُفَكِّكُ الْمِائَةَ: تَنْقَسِمُ إِلَى **عَشْرِ عَشَرَاتٍ**!',
      wait: { fr: '👆 Touche la plaque verte', ar: '👆 [[اِلْمِسِي|اِلْمِسِ]] الصَّفِيحَةَ الْخَضْرَاءَ' },
    },
    {
      fr: 'On casse une dizaine : elle se divise en **10 unités** !',
      ar: 'نُفَكِّكُ عَشَرَةً وَاحِدَةً: تَنْقَسِمُ إِلَى **عَشْرِ وَحَدَاتٍ**!',
      wait: { fr: '👆 Touche une barre bleue', ar: '👆 [[اِلْمِسِي|اِلْمِسْ]] عَمُودًا أَزْرَقَ' },
    },
    {
      fr: 'Regarde : 9 dizaines et 10 unités, c’est toujours 100 ! Casser ne change pas le nombre, seulement les morceaux.',
      ar: 'أُلَاحِظُ: تِسْعُ عَشَرَاتٍ وَعَشْرُ وَحَدَاتٍ، مَا زَالَتْ 100! التَّفْكِيكُ لَا يُغَيِّرُ الْعَدَدَ، بَلْ يُغَيِّرُ الْقِطَعَ فَقَطْ.',
    },
    {
      fr: 'Avec ces blocs, on construit tous les nombres : 2 centaines, 3 dizaines et 5 unités, c’est **235**.',
      ar: 'بِهَذِهِ الْقِطَعِ نَبْنِي كُلَّ الْأَعْدَادِ: مِائَتَانِ وَثَلَاثُ عَشَرَاتٍ وَخَمْسُ وَحَدَاتٍ، هَذَا هُوَ **235**.',
    },
  ],
  Stage: BlocksStage,
  quiz: (lang) => [
    {
      prompt: T(lang, 'Combien d’unités faut-il pour faire une dizaine ?', 'كَمْ وَحْدَةً نَحْتَاجُ لِنَصْنَعَ عَشَرَةً؟'),
      choices: ['10', '100', '5', '1'],
      answer: '10',
      explain: T(lang, '10 unités = 1 dizaine.', 'عَشْرُ وَحَدَاتٍ = عَشَرَةٌ وَاحِدَةٌ.'),
    },
    {
      prompt: T(lang, 'Une centaine, c’est combien de dizaines ?', 'الْمِائَةُ تُسَاوِي كَمْ عَشَرَةً؟'),
      choices: ['10', '100', '1', '1000'],
      answer: '10',
      explain: T(lang, '10 dizaines = 1 centaine = 100.', 'عَشْرُ عَشَرَاتٍ = مِائَةٌ = 100.'),
    },
    {
      prompt: T(lang, '3 centaines, 0 dizaine et 4 unités, c’est…', 'ثَلَاثُ مِئَاتٍ وَصِفْرُ عَشَرَاتٍ وَأَرْبَعُ وَحَدَاتٍ، هِيَ…'),
      choices: ['304', '34', '340', '3004'],
      answer: '304',
      explain: lang === 'ar' ? lr('300 + 0 + 4 = 304') : '300 + 0 + 4 = 304.',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2. L'addition avec retenue (27 + 15)                                 */
/* ------------------------------------------------------------------ */
const ADD_BEATS: Beat[] = [
  { counts: { t: 2, u: 7 } },
  {
    counts: { t: 3, u: 12 },
    run: (api, later) => {
      later(() => (api.add('t'), sfx.pop()), 150);
      for (let i = 0; i < 5; i++) later(() => (api.add('u'), sfx.pop()), 600 + i * 230);
    },
  },
  { counts: { t: 3, u: 12 } },
  { counts: { t: 4, u: 2 }, button: { fr: '🔗 Regrouper 10 unités', ar: '🔗 أُجَمِّعُ عَشْرَ وَحَدَاتٍ', act: (api) => api.group('u') } },
  { counts: { t: 4, u: 2 } },
  { counts: { t: 4, u: 2 } },
];

function AddStage({ step, lang, done, demo }: StageProps) {
  const { api, onTapBlock, act, beat } = useBlockScript(ADD_BEATS, step, demo, done);
  const [pressed, setPressed] = useState(false);
  useEffect(() => setPressed(false), [step]);
  return (
    <div className="l3d">
      <div className="l3d-row">
        <Scene3D blocks={api.blocks} onTapBlock={onTapBlock} height="30vh" />
        <ColumnOp a={27} b={step >= 1 ? 15 : undefined} op="+" hlUnits={step === 2} carry={step >= 3 && (step > 3 || pressed)} result={{ u: step >= 4 || (step === 3 && pressed), t: step >= 4 }} />
      </div>
      <CountsBar counts={api.counts} lang={lang} />
      {beat.button && (
        <button
          className="btn primary l-action"
          disabled={pressed}
          onClick={() => {
            setPressed(true);
            act();
          }}
        >
          {T(lang, beat.button.fr, beat.button.ar)}
        </button>
      )}
    </div>
  );
}

export const mAdd: Lesson = {
  id: 'm-add',
  subject: 'math',
  bilingual: true,
  icon: '➕',
  title: { fr: 'L’addition avec retenue', ar: 'الْجَمْعُ بِالِاحْتِفَاظِ' },
  skills: ['mental'],
  steps: [
    { fr: 'Additionner, c’est **mettre ensemble**. Voici 27 : 2 dizaines et 7 unités.', ar: 'الْجَمْعُ هُوَ **أَنْ نَضُمَّ** الْأَشْيَاءَ مَعًا. هَذَا 27: عَشَرَتَانِ وَسَبْعُ وَحَدَاتٍ.' },
    { fr: 'On ajoute 15 : 1 dizaine et 5 unités.', ar: 'نُضِيفُ 15: عَشَرَةً وَاحِدَةً وَخَمْسَ وَحَدَاتٍ.' },
    { fr: 'On compte les unités : 7 + 5 = 12 unités. C’est plus que 10 !', ar: `نَعُدُّ الْوَحَدَاتِ: ${lr('7 + 5 = 12')}. هَذَا أَكْثَرُ مِنْ 10!` },
    {
      fr: 'Avec 10 unités, on fabrique une dizaine : c’est la **retenue** !',
      ar: 'بِعَشْرِ وَحَدَاتٍ نَصْنَعُ عَشَرَةً: هَذَا هُوَ **الِاحْتِفَاظُ**!',
      wait: { fr: '👆 Appuie sur « Regrouper »', ar: '👆 [[اِضْغَطِي|اِضْغَطْ]] عَلَى «أُجَمِّعُ»' },
    },
    { fr: 'Il reste 2 unités, et on a maintenant 4 dizaines : 27 + 15 = 42 !', ar: `بَقِيَتْ وَحْدَتَانِ، وَصَارَتْ عِنْدَنَا أَرْبَعُ عَشَرَاتٍ: ${lr('27 + 15 = 42')}!` },
    {
      fr: 'Quand on pose l’opération, on écrit la retenue (le petit 1) en haut de la colonne des dizaines.',
      ar: 'عِنْدَمَا نَكْتُبُ الْعَمَلِيَّةَ عَمُودِيًّا، نَكْتُبُ الْمُحْتَفَظَ بِهِ (1 الصَّغِيرَ) فَوْقَ عَمُودِ الْعَشَرَاتِ.',
    },
  ],
  Stage: AddStage,
  quiz: (lang) => [
    {
      prompt: T(lang, 'Combien font 38 + 25 ?', `كَمْ يُسَاوِي ${lr('38 + 25')}؟`),
      choices: ['63', '53', '513', '62'],
      answer: '63',
      explain: T(
        lang,
        '8 + 5 = 13 : j’écris 3 et je retiens 1. Puis 3 + 2 + 1 = 6. Résultat : 63.',
        `${lr('8 + 5 = 13')}: أَكْتُبُ 3 وَأَحْتَفِظُ بِـ 1. ثُمَّ ${lr('3 + 2 + 1 = 6')}. النَّتِيجَةُ: 63.`,
      ),
    },
    {
      prompt: T(lang, 'Que fait-on avec 10 unités ?', 'مَاذَا نَفْعَلُ بِعَشْرِ وَحَدَاتٍ؟'),
      choices: T(lang, 'On les échange contre 1 dizaine|On les jette|On les laisse comme ça', 'نُبَدِّلُهَا بِعَشَرَةٍ وَاحِدَةٍ|نَرْمِيهَا|نَتْرُكُهَا كَمَا هِيَ').split('|'),
      answer: T(lang, 'On les échange contre 1 dizaine', 'نُبَدِّلُهَا بِعَشَرَةٍ وَاحِدَةٍ'),
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3. La soustraction (enlever, l'écart, puis 42 − 17 en 3D)           */
/* ------------------------------------------------------------------ */
const SUB_BEATS: Beat[] = [
  { counts: { t: 4, u: 2 } },
  { counts: { t: 4, u: 2 } },
  { counts: { t: 4, u: 2 } },
  { counts: { t: 4, u: 2 } },
  { counts: { t: 4, u: 2 } },
  { counts: { t: 4, u: 2 } },
  { counts: { t: 3, u: 12 }, tap: 't' },
  { counts: { t: 3, u: 5 }, run: (api) => (sfx.whoosh(), api.takeAway('u', 7)) },
  { counts: { t: 2, u: 5 }, run: (api) => (sfx.whoosh(), api.takeAway('t', 1)) },
  { counts: { t: 2, u: 5 } },
];

function Berries({ n, eaten }: { n: number; eaten: number }) {
  return (
    <div className="emo-row big">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={i >= n - eaten ? 'eaten' : 'pop-in'} style={{ animationDelay: `${i * 0.06}s` }}>
          🍓
        </span>
      ))}
    </div>
  );
}

function SubStage({ step, lang, done, demo }: StageProps) {
  const { api, onTapBlock } = useBlockScript(SUB_BEATS, step, demo, done);
  const later = useLater(step);
  const [eaten, setEaten] = useState(step >= 2 ? 3 : 0);
  useEffect(() => {
    if (step === 1) {
      setEaten(0);
      later(() => (setEaten(3), sfx.munch()), 700);
    } else setEaten(step >= 2 ? 3 : 0);
  }, [step, later]);
  if (step <= 2)
    return (
      <div className="l-card">
        <Berries n={7} eaten={eaten} />
        {step === 2 && <Big className="pop-in">7 − 3 = 4</Big>}
      </div>
    );
  if (step === 3)
    return (
      <div className="l-card">
        <div className="cmp-rows">
          <div className="cmp-row">
            <span className="who">{T(lang, 'Zitoune', 'زِيتُون')}</span>
            <span className="emos">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className={i >= 6 ? 'extra' : ''}>
                  🍃
                </span>
              ))}
            </span>
          </div>
          <div className="cmp-row">
            <span className="who">{T(lang, 'Kiki', 'كِيكِي')}</span>
            <span className="emos">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i}>🍃</span>
              ))}
            </span>
          </div>
        </div>
        <Big className="pop-in">9 − 6 = 3</Big>
      </div>
    );
  return (
    <div className="l3d">
      <div className="l3d-row">
        <Scene3D blocks={api.blocks} onTapBlock={onTapBlock} height="30vh" />
        <ColumnOp a={42} b={17} op="−" hlUnits={step === 5} borrow={step >= 6} result={{ u: step >= 7, t: step >= 8 }} />
      </div>
      <CountsBar counts={api.counts} lang={lang} />
    </div>
  );
}

export const mSub: Lesson = {
  id: 'm-sub',
  subject: 'math',
  bilingual: true,
  icon: '➖',
  title: { fr: 'La soustraction', ar: 'الطَّرْحُ' },
  skills: ['mental'],
  steps: [
    { fr: 'Soustraire, c’est **enlever**. Kiki a 7 fraises…', ar: 'الطَّرْحُ هُوَ **أَنْ نَنْزِعَ**. عِنْدَ كِيكِي سَبْعُ حَبَّاتٍ مِنَ الْفَرَاوِلَةِ…' },
    { fr: '… elle en mange 3. Miam ! Combien en reste-t-il ?', ar: '… أَكَلَتْ ثَلَاثًا مِنْهَا. لَذِيذٌ! كَمْ بَقِيَ؟' },
    { fr: 'Il en reste 4. On écrit 7 − 3 = 4. Le signe − se lit « moins ».', ar: `بَقِيَتْ أَرْبَعٌ. نَكْتُبُ ${lr('7 − 3 = 4')}. الْعَلَامَةُ ${lr('−')} تُقْرَأُ «نَاقِصُ».` },
    {
      fr: 'Soustraire, c’est aussi trouver **l’écart** : Zitoune a 9 feuilles, Kiki en a 6. Zitoune en a 3 de plus : 9 − 6 = 3.',
      ar: `وَالطَّرْحُ يُعْطِينَا أَيْضًا **الْفَرْقَ**: عِنْدَ زِيتُون 9 أَوْرَاقٍ، وَعِنْدَ كِيكِي 6. الْفَرْقُ: ${lr('9 − 6 = 3')}.`,
    },
    {
      fr: 'Avec de grands nombres, on utilise les blocs. Calculons 42 − 17. Voici 42 : 4 dizaines et 2 unités.',
      ar: `مَعَ الْأَعْدَادِ الْكَبِيرَةِ نَسْتَعْمِلُ الْمُكَعَّبَاتِ. نَحْسُبُ ${lr('42 − 17')}. هَذَا 42: أَرْبَعُ عَشَرَاتٍ وَوَحْدَتَانِ.`,
    },
    { fr: 'Il faut enlever 7 unités… mais il n’y en a que 2 ! Comment faire ?', ar: 'يَجِبُ أَنْ نَنْزِعَ سَبْعَ وَحَدَاتٍ… لَكِنْ عِنْدَنَا وَحْدَتَانِ فَقَطْ! مَاذَا نَفْعَلُ؟' },
    {
      fr: 'On **casse une dizaine** en 10 unités ! Maintenant, il y a 12 unités.',
      ar: '**نُفَكِّكُ عَشَرَةً** إِلَى عَشْرِ وَحَدَاتٍ! صَارَتْ عِنْدَنَا 12 وَحْدَةً.',
      wait: { fr: '👆 Touche une barre bleue', ar: '👆 [[اِلْمِسِي|اِلْمِسْ]] عَمُودًا أَزْرَقَ' },
    },
    { fr: 'On enlève 7 unités : 12 − 7 = 5. Il en reste 5.', ar: `نَنْزِعُ سَبْعَ وَحَدَاتٍ: ${lr('12 − 7 = 5')}. بَقِيَتْ خَمْسُ وَحَدَاتٍ.` },
    { fr: 'On enlève 1 dizaine : il reste 2 dizaines.', ar: 'نَنْزِعُ عَشَرَةً وَاحِدَةً: بَقِيَتْ عَشَرَتَانِ.' },
    { fr: 'Résultat : 42 − 17 = 25. Pour vérifier, on fait l’inverse : 25 + 17 = 42 ✓', ar: `النَّتِيجَةُ: ${lr('42 − 17 = 25')}. لِلتَّحَقُّقِ نَعْمَلُ الْعَكْسَ: ${lr('25 + 17 = 42')} ✓` },
  ],
  Stage: SubStage,
  quiz: (lang) => [
    { prompt: T(lang, 'Combien font 9 − 4 ?', `كَمْ يُسَاوِي ${lr('9 − 4')}؟`), choices: ['5', '4', '6', '13'], answer: '5' },
    {
      prompt: T(lang, 'Combien font 53 − 28 ?', `كَمْ يُسَاوِي ${lr('53 − 28')}؟`),
      choices: ['25', '35', '31', '81'],
      answer: '25',
      explain: T(
        lang,
        '3 − 8, c’est impossible : je casse une dizaine → 13 − 8 = 5. Puis 4 − 2 = 2. Résultat : 25.',
        `${lr('3 − 8')} غَيْرُ مُمْكِنٍ: أُفَكِّكُ عَشَرَةً ← ${lr('13 − 8 = 5')}. ثُمَّ ${lr('4 − 2 = 2')}. النَّتِيجَةُ: 25.`,
      ),
    },
    {
      prompt: T(lang, 'Pour vérifier une soustraction, on fait…', 'لِلتَّحَقُّقِ مِنَ الطَّرْحِ نَقُومُ بِـ…'),
      choices: T(lang, 'une addition|une autre soustraction|un dessin', 'عَمَلِيَّةِ جَمْعٍ|طَرْحٍ آخَرَ|رَسْمٍ').split('|'),
      answer: T(lang, 'une addition', 'عَمَلِيَّةِ جَمْعٍ'),
    },
  ],
};
