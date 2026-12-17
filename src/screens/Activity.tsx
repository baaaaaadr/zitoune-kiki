import { useEffect, useMemo, useRef, useState } from 'react';
import type { GenCtx, Lang, Q, SkillDef } from '../engine/types';
import { SKILL_MAP } from '../skills';
import { useStore, skillLevel, maxLevel } from '../store';
import { useNav } from '../nav';
import { pick } from '../lib/random';
import { speak, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { praise, oops, ui, gx, nb } from '../lib/i18n';
import { ChoiceGrid, Numpad, SpeakButton, Confetti, Stars, BerryChip } from '../components/ui';
import { Emo, tx } from '../components/Emo';
import Turtle from '../components/Turtle';
import { lessonsForSkill } from '../lessons';

export interface ActivityProps {
  skillId?: string;
  custom?: SkillDef;
  mission?: number;
  ephemeral?: boolean;
  onFinish?: (score: number, total: number) => void;
}

function qKey(q: Q) {
  return q.key || `${q.prompt}|${q.answer}|${JSON.stringify(q.data ?? '')}`;
}

export default function Activity({ skillId, custom, mission, ephemeral, onFinish }: ActivityProps) {
  const skill = custom || SKILL_MAP[skillId!];
  const profile = useStore((s) => s.profile);
  const berries = useStore((s) => s.berries);
  const nav = useNav();
  const lang: Lang = useMemo(() => {
    if (skill.bilingual) return profile.mathLang === 'mix' ? pick(['fr', 'ar'] as Lang[]) : profile.mathLang;
    return skill.subject === 'ar' ? 'ar' : 'fr';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ctx = useMemo<GenCtx>(
    () => ({ lang, name: profile.name || 'Lina', nameAr: profile.nameAr || profile.name || 'لِينَا', gender: profile.gender, seen: new Set() }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const sessionQs = useMemo<Q[] | null>(() => (skill.session ? skill.session(ephemeral ? 1 : skillLevel(skill), ctx) : null), [skill, ctx, ephemeral]);
  const total = sessionQs ? sessionQs.length : skill.questions ?? 5;

  const gen = (i: number): Q => {
    if (sessionQs) return sessionQs[i];
    let q = skill.make!(skillLevel(skill), ctx);
    for (let k = 0; k < 10 && ctx.seen.has(qKey(q)); k++) q = skill.make!(skillLevel(skill), ctx);
    ctx.seen.add(qKey(q));
    return q;
  };

  const [idx, setIdx] = useState(0);
  const [q, setQ] = useState<Q>(() => gen(0));
  const [phase, setPhase] = useState<'ask' | 'right' | 'wrong' | 'reveal'>('ask');
  const [attempt, setAttempt] = useState(1);
  const [picked, setPicked] = useState<string | null>(null);
  const [inputKey, setInputKey] = useState(0);
  const [confetti, setConfetti] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);
  const [quitAsk, setQuitAsk] = useState(false);
  const score = useRef(0);
  const earned = useRef(0);
  const levelStart = useRef(skillLevel(skill));

  const st = useStore.getState;

  // Nouvelle notion : on propose d'abord la leçon (une seule fois, tant qu'elle n'est pas faite)
  const lessonOffer = useMemo(() => {
    if (ephemeral || custom) return null;
    const ss = st().skills[skill.id];
    if (ss && ss.attempts > 0) return null;
    return lessonsForSkill(skill.id).find((l) => !st().lessons[l.id]) || null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [offer, setOffer] = useState(!!lessonOffer);

  useEffect(() => {
    if (offer) return;
    if (q.autoSpeak || (profile.autoSpeak && !q.passage)) {
      const t = setTimeout(() => speak(q.speak ?? q.prompt, q.lang), 250);
      return () => clearTimeout(t);
    }
  }, [q, profile.autoSpeak, offer]);
  useEffect(() => () => stopSpeech(), []);

  const answer = (v: string) => {
    if (phase !== 'ask') return;
    const ok = skill.check ? skill.check(q, v) : v.trim() === q.answer.trim();
    setPicked(v);
    if (ok) {
      sfx.correct();
      setConfetti((c) => c + 1);
      setFeedback(praise(q.lang, profile.gender));
      if (attempt === 1) {
        score.current += 1;
        earned.current += 1;
        st().addBerries(1);
        if (!ephemeral) {
          const r = st().recordAnswer(skill, true);
          if (r.levelUp) {
            sfx.levelUp();
            setBanner(q.lang === 'ar' ? '⭐ مُسْتَوًى جَدِيدٌ!' : '⭐ Niveau supérieur !');
          }
        }
      } else setFeedback(q.lang === 'ar' ? gx(profile.gender, 'أَحْسَنْتِ التَّصْحِيحَ!', 'أَحْسَنْتَ التَّصْحِيحَ!') : 'Bien rattrapé !');
      setPhase('right');
    } else {
      sfx.wrong();
      setFeedback(oops(q.lang, profile.gender));
      if (attempt === 1) {
        if (!ephemeral) st().recordAnswer(skill, false);
        setPhase('wrong');
      } else setPhase('reveal');
    }
  };
  const retry = () => {
    setAttempt(2);
    setPhase('ask');
    setPicked(null);
    if (q.input !== 'custom') setInputKey((k) => k + 1);
  };
  const next = () => {
    stopSpeech();
    setBanner(null);
    if (idx + 1 >= total) {
      if (!ephemeral) st().finishActivity(skill, score.current, total);
      if (mission != null) st().completeMissionItem(mission, score.current, total);
      onFinish?.(score.current, total);
      sfx.fanfare();
      setDone(true);
      return;
    }
    const ni = idx + 1;
    setIdx(ni);
    setQ(gen(ni));
    setAttempt(1);
    setPhase('ask');
    setPicked(null);
    setInputKey((k) => k + 1);
  };

  if (import.meta.env.DEV) Object.assign(window, { __q: q, __phase: phase, __answer: answer });

  if (done) return <Done skill={skill} score={score.current} total={total} earned={earned.current} mission={mission} levelFrom={levelStart.current} lang={q.lang} />;

  const rtl = q.lang === 'ar';
  const revealed = phase === 'right' || phase === 'reveal';
  const Visual = skill.Visual;
  const Interactive = skill.Interactive;
  const showInput = phase === 'ask';
  const L = ui(q.lang);

  return (
    <div className={`screen activity subj-${skill.subject}`}>
      <Confetti fire={confetti} />
      <div className="topbar">
        <button className="icon-btn" onClick={() => (idx > 0 || phase !== 'ask' ? setQuitAsk(true) : nav.back())} aria-label="Quitter">
          ✕
        </button>
        <div className="progress">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={i < idx ? 'done' : i === idx ? 'cur' : ''} />
          ))}
        </div>
        <BerryChip n={berries} />
      </div>
      {banner && <div className="banner pop-in">{tx(banner)}</div>}

      <div className="act-body">
        {q.passage && <Passage p={q.passage} />}
        <div className={`prompt-row ${rtl ? 'ar' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
          <p className="prompt">{tx(nb(q.prompt))}</p>
          <SpeakButton text={q.speak && !q.autoSpeak ? q.speak : q.prompt} lang={q.lang} small />
        </div>
        {Visual && !(q.input === 'custom' && Interactive) && <Visual q={q.data ? q : { ...q, data: {} }} revealed={revealed} />}
        {Visual && q.input === 'custom' && Interactive && null}

        <div className="act-input">
          {q.input === 'custom' && Interactive ? (
            <Interactive key={`${idx}-${inputKey}`} q={q} onSubmit={answer} disabled={!showInput} />
          ) : q.input === 'choice' && q.choices ? (
            <ChoiceGrid key={inputKey} choices={q.choices} onPick={answer} disabled={!showInput} cols={q.cols} reveal={revealed} answer={q.answer} picked={picked} />
          ) : (
            showInput && <Numpad key={inputKey} onSubmit={answer} lang={q.lang} />
          )}
        </div>
      </div>

      {phase !== 'ask' && (
        <div className={`feedback ${phase}`} dir={rtl ? 'rtl' : 'ltr'}>
          <div className="fb-head">
            <Turtle who={phase === 'right' ? 'kiki' : 'zitoune'} mood={phase === 'right' ? 'cheer' : 'think'} size={phase === 'right' ? 56 : 72} flip={rtl} />
            <div className={`fb-text ${rtl ? 'ar' : ''}`}>
              <strong>{tx(feedback)}</strong>
              {phase === 'reveal' && (
                <div className="fb-answer">
                  {L.answerWas} <b dir="auto">{q.input === 'custom' && q.data?.target != null ? q.data.target : q.answer}</b>
                </div>
              )}
              {phase === 'right' && q.input === 'number' && <div className="fb-answer">= {q.answer}</div>}
            </div>
          </div>
          {(phase === 'wrong' || phase === 'reveal') && q.explain && (
            <div className={`fb-explain ${rtl ? 'ar' : ''}`}>
              {q.explain.split('\n').map((l, i) => (
                <p key={i}>{tx(nb(l))}</p>
              ))}
              <SpeakButton text={q.explain} lang={q.lang} small />
            </div>
          )}
          <div className="fb-btns">
            {phase === 'wrong' ? (
              <button className="btn primary wide" onClick={retry}>
                {L.retry} ↻
              </button>
            ) : (
              <button className="btn primary wide" onClick={next}>
                {idx + 1 >= total ? L.finish : L.next} {rtl ? '←' : '→'}
              </button>
            )}
          </div>
        </div>
      )}

      {offer && lessonOffer && (
        <div className="modal-bg">
          <div className={`modal lesson-offer ${rtl ? 'ar' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
            <Turtle who="zitoune" mood="happy" size={110} />
            <p>
              <b>{tx(rtl ? 'دَرْسٌ جَدِيدٌ! 📖' : 'Nouvelle notion ! 📖')}</b>
              <br />
              {rtl ? gx(profile.gender, 'تَشْرَحُ لَكِ زِيتُون أَوَّلًا فِي دَقِيقَةٍ وَاحِدَةٍ.', 'تَشْرَحُ لَكَ زِيتُون أَوَّلًا فِي دَقِيقَةٍ وَاحِدَةٍ.') : 'Zitoune t’explique d’abord, en une minute.'}
            </p>
            <div className="col">
              <button className="btn primary wide" onClick={() => nav.go({ name: 'lesson', id: lessonOffer.id })}>
                {rtl ? 'أُشَاهِدُ الدَّرْسَ' : 'Voir la leçon'} <Emo e={lessonOffer.icon} />
              </button>
              <button className="btn ghost wide" onClick={() => setOffer(false)}>
                {rtl ? 'أَعْرِفُ هَذَا ←' : 'Je connais déjà →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {quitAsk && (
        <div className="modal-bg" onClick={() => setQuitAsk(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <Turtle who="kiki" mood="think" size={84} />
            <p className={rtl ? 'ar' : ''}>{rtl ? gx(profile.gender, 'هَلْ تُرِيدِينَ التَّوَقُّفَ حَقًّا؟', 'هَلْ تُرِيدُ التَّوَقُّفَ حَقًّا؟') : 'Tu veux vraiment arrêter\u00a0?'}</p>
            <div className="row">
              <button className="btn ghost" onClick={() => nav.back()}>
                {rtl ? 'أَتَوَقَّفُ' : 'Arrêter'}
              </button>
              <button className="btn primary" onClick={() => setQuitAsk(false)}>
                {rtl ? 'أُتَابِعُ' : 'Continuer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Passage({ p }: { p: { text: string; lang: Lang; title?: string } }) {
  const [open, setOpen] = useState(true);
  const rtl = p.lang === 'ar';
  return (
    <div className={`passage ${rtl ? 'ar' : ''} ${open ? '' : 'closed'}`} dir={rtl ? 'rtl' : 'ltr'}>
      <div className="passage-head">
        <strong>{p.title}</strong>
        <SpeakButton text={p.text} lang={p.lang} small />
        <button className="icon-btn small" onClick={() => setOpen((o) => !o)} aria-label="Afficher/masquer">
          {open ? '▴' : '▾'}
        </button>
      </div>
      {open && <div className="passage-text">{tx(nb(p.text))}</div>}
    </div>
  );
}

function Done({ skill, score, total, earned, mission, levelFrom, lang }: { skill: SkillDef; score: number; total: number; earned: number; mission?: number; levelFrom: number; lang: Lang }) {
  const nav = useNav();
  const daily = useStore((s) => s.daily);
  const profile = useStore((s) => s.profile);
  const lvl = skillLevel(skill);
  const max = maxLevel(skill, profile);
  const ratio = score / total;
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
  const [fire] = useState(1);
  const nextMission = mission != null ? daily.mission.findIndex((m) => !m.done) : -1;
  const goNext = () => {
    if (mission != null) {
      if (nextMission >= 0) nav.replace({ name: 'activity', skill: daily.mission[nextMission].skill, mission: nextMission });
      else nav.replace({ name: 'missionDone' });
    } else nav.back();
  };
  const g = profile.gender;
  const ar = lang === 'ar';
  const msg = ar
    ? stars === 3
      ? gx(g, 'رَائِعٌ! أَنْتِ بَطَلَةٌ حَقِيقِيَّةٌ!', 'رَائِعٌ! أَنْتَ بَطَلٌ حَقِيقِيٌّ!')
      : stars === 2
        ? gx(g, 'أَحْسَنْتِ! قَلِيلٌ مِنَ الْجُهْدِ وَيَصِيرُ كَامِلًا.', 'أَحْسَنْتَ! قَلِيلٌ مِنَ الْجُهْدِ وَيَصِيرُ كَامِلًا.')
        : gx(g, 'بُورِكْتِ عَلَى الْمُثَابَرَةِ! نَتَعَلَّمُ مِنْ أَخْطَائِنَا.', 'بُورِكْتَ عَلَى الْمُثَابَرَةِ! نَتَعَلَّمُ مِنْ أَخْطَائِنَا.')
    : stars === 3
      ? gx(g, 'Incroyable\u00a0! Tu es une vraie championne\u00a0!', 'Incroyable\u00a0! Tu es un vrai champion\u00a0!')
      : stars === 2
        ? 'Très bien\u00a0! Encore un petit effort et ce sera parfait.'
        : 'Bravo d’avoir persévéré\u00a0! C’est en se trompant qu’on apprend.';
  const btn = mission != null ? (nextMission >= 0 ? (ar ? 'النَّشَاطُ التَّالِي ←' : 'Activité suivante →') : ar ? 'أَرَى مُكَافَأَتِي 🎁' : 'Voir ma récompense 🎁') : ar ? 'أُتَابِعُ ←' : 'Continuer →';
  return (
    <div className="screen done-screen">
      <Confetti fire={fire} />
      <div className="done-card pop-in">
        <div className="done-turtles">
          <Turtle who="zitoune" mood="cheer" size={130} />
          <Turtle who="kiki" mood="cheer" size={78} />
        </div>
        <Stars n={stars} />
        <h2>
          {score} / {total}
        </h2>
        <p className={`done-msg ${ar ? 'ar' : ''}`} dir={ar ? 'rtl' : undefined}>
          {msg}
        </p>
        <div className="done-stats">
          <BerryChip big plus n={earned} />
          {lvl > levelFrom && (
            <span className="lvl-chip">
              <Emo e="⭐" /> {lang === 'ar' ? 'مُسْتَوًى' : 'Niveau'} {lvl}
            </span>
          )}
          {lvl === max && lvl > 1 && (
            <span className="lvl-chip gold">
              <Emo e="🏆" /> {ar ? 'أَعْلَى مُسْتَوًى' : 'Niveau max'}
            </span>
          )}
        </div>
        <button className={`btn primary wide big ${ar ? 'ar' : ''}`} onClick={goNext}>
          {tx(btn)}
        </button>
      </div>
    </div>
  );
}
