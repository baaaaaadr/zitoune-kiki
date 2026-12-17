import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Lang } from '../engine/types';
import { LESSON_MAP } from '../lessons';
import { Rich, speechText } from '../lessons/kit';
import type { QuizQ } from '../lessons/types';
import { useStore } from '../store';
import { useNav } from '../nav';
import { fill, gx, nb, praise, oops } from '../lib/i18n';
import { speak, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { shuffle } from '../lib/random';
import { BerryChip, ChoiceGrid, Confetti, SpeakButton } from '../components/ui';
import { Emo, tx } from '../components/Emo';
import { IconReplay } from '../components/Icons';
import Turtle from '../components/Turtle';

const hasArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

export default function LessonScreen({ id }: { id: string }) {
  const lesson = LESSON_MAP[id];
  const nav = useNav();
  const profile = useStore((s) => s.profile);
  const finishLesson = useStore((s) => s.finishLesson);
  const [lang, setLang] = useState<Lang>(() => (lesson?.subject === 'ar' ? 'ar' : lesson?.subject === 'fr' ? 'fr' : profile.mathLang === 'ar' ? 'ar' : 'fr'));
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState<Record<number, boolean>>({});
  const [demo, setDemo] = useState(0);
  const [replay, setReplay] = useState(0);
  const [phase, setPhase] = useState<'learn' | 'quiz' | 'done'>('learn');
  const [help, setHelp] = useState(true);
  const [reward, setReward] = useState(false);
  const ctx = { name: profile.name || '', nameAr: profile.nameAr || profile.name || '', gender: profile.gender };

  const done = useCallback(() => {
    sfx.correct();
    setReady((r) => ({ ...r, [step]: true }));
  }, [step]);

  useEffect(() => () => stopSpeech(), []);

  if (!lesson)
    return (
      <div className="screen">
        <p>Leçon introuvable.</p>
        <button className="btn primary" onClick={nav.back}>
          Retour
        </button>
      </div>
    );

  const s = lesson.steps[step];
  const rtl = lang === 'ar';
  const text = fill(rtl ? s.ar ?? s.fr : s.fr, ctx);
  const helper = lesson.subject === 'ar' && help && s.ar ? fill(s.fr, ctx) : null;
  const waitText = s.wait ? fill(rtl ? s.wait.ar ?? s.wait.fr : s.wait.fr, ctx) : '';
  const blocked = !!s.wait && !ready[step];
  const last = step === lesson.steps.length - 1;
  const Stage = lesson.Stage;
  const title = rtl ? lesson.title.ar : lesson.title.fr;

  const go = (n: number) => {
    stopSpeech();
    sfx.tap();
    setStep(n);
  };

  return (
    <div className={`screen lesson subj-${lesson.subject}`}>
      <div className="topbar">
        <button className="icon-btn" onClick={nav.back} aria-label="Retour">
          ←
        </button>
        <div className={`topbar-title small ${rtl ? 'ar-ui' : ''}`}>
          <Emo e={lesson.icon} /> {title}
        </div>
        <div className="topbar-right">
          {lesson.bilingual && phase !== 'done' && (
            <button
              className="lang-toggle"
              onClick={() => {
                stopSpeech();
                setLang((l) => (l === 'fr' ? 'ar' : 'fr'));
              }}
            >
              {lang === 'fr' ? 'FR' : 'ع'}
            </button>
          )}
          {lesson.subject === 'ar' && (
            <button className={`lang-toggle ${help ? '' : 'off'}`} onClick={() => setHelp((h) => !h)} title="Aide en français">
              FR
            </button>
          )}
        </div>
      </div>

      {phase === 'learn' && (
        <>
          <div className="progress lesson-progress">
            {lesson.steps.map((_, i) => (
              <span key={i} className={i < step ? 'done' : i === step ? 'cur' : ''} />
            ))}
          </div>
          <div className="lstage">
            <Stage key={`${lang}-${replay}`} step={step} lang={lang} done={done} demo={demo} name={rtl ? ctx.nameAr : ctx.name} />
          </div>
          <Narration
            key={`${step}-${lang}-${replay}`}
            text={text}
            lang={lang}
            helper={helper}
            onReplay={() => {
              stopSpeech();
              sfx.tap();
              setReplay((r) => r + 1);
            }}
          />
          {s.wait && (
            <div className={`l-wait ${ready[step] ? 'ok' : ''} ${rtl ? 'ar' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
              <span className="l-wait-txt">{tx(ready[step] ? (rtl ? gx(profile.gender, 'أَحْسَنْتِ! 👏', 'أَحْسَنْتَ! 👏') : 'Bravo ! 👏') : nb(waitText))}</span>
              {!ready[step] && (
                <button className="btn ghost small show-me" onClick={() => setDemo((d) => d + 1)}>
                  <Emo e="👀" /> {rtl ? 'أَرِنِي' : 'Montre-moi'}
                </button>
              )}
            </div>
          )}
          <div className="l-nav" dir="ltr">
            {step > 0 ? (
              <button className="btn ghost" onClick={() => go(step - 1)} aria-label="Précédent">
                ←
              </button>
            ) : (
              <span />
            )}
            <button
              className={`btn primary wide ${blocked ? '' : 'pulse-soft'} ${rtl ? 'ar' : ''}`}
              disabled={blocked}
              onClick={() => {
                if (last) {
                  stopSpeech();
                  sfx.whoosh();
                  setPhase('quiz');
                } else go(step + 1);
              }}
            >
              {last ? (rtl ? 'تَحَدٍّ صَغِيرٌ ✨' : 'Petit défi ✨') : rtl ? 'التَّالِي ←' : 'Suivant →'}
            </button>
          </div>
        </>
      )}

      {phase === 'quiz' && (
        <Quiz
          qs={lesson.quiz(lang)}
          lang={lang}
          onDone={() => {
            const first = finishLesson(lesson.id);
            sfx.fanfare();
            setPhase('done');
            setReward(first);
          }}
        />
      )}

      {phase === 'done' && <LessonDone lessonId={lesson.id} lang={lang} reward={reward} onReplay={() => (setStep(0), setReady({}), setPhase('learn'))} />}
    </div>
  );
}

function Narration({ text, lang, helper, onReplay }: { text: string; lang: Lang; helper: string | null; onReplay: () => void }) {
  const rtl = lang === 'ar';
  useEffect(() => {
    const t = setTimeout(() => speak(speechText(text, lang), lang), 350);
    return () => clearTimeout(t);
  }, [text, lang]);
  return (
    <div className={`l-narr pop-in ${rtl ? 'ar' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
      <Turtle who="zitoune" mood="happy" size={58} flip={rtl} />
      <div className="l-narr-text">
        <p>
          <Rich text={nb(text)} />
        </p>
        {helper && (
          <p className="l-helper" dir="ltr">
            🇫🇷 <Rich text={nb(helper)} />
          </p>
        )}
      </div>
      <div className="l-narr-btns">
        <SpeakButton text={speechText(text, lang)} lang={lang} small />
        <button className="speak-btn small replay-btn" onClick={onReplay} aria-label={rtl ? 'أُعِيدُ' : 'Revoir'} title={rtl ? 'أُعِيدُ' : 'Revoir'}>
          <IconReplay size={24} />
        </button>
      </div>
    </div>
  );
}

function Quiz({ qs, lang, onDone }: { qs: QuizQ[]; lang: Lang; onDone: () => void }) {
  const profile = useStore((s) => s.profile);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [boom, setBoom] = useState(0);
  const q = qs[i];
  const rtl = lang === 'ar';
  const choices = useMemo(() => {
    const keepOrder = q.choices.every((c) => c.length <= 1);
    return (keepOrder ? q.choices : shuffle(q.choices)).map((c) => ({ label: c, value: c, lang: hasArabic(c) ? ('ar' as Lang) : undefined }));
  }, [q]);
  useEffect(() => {
    const t = setTimeout(() => speak(speechText(q.prompt, lang), lang), 300);
    return () => clearTimeout(t);
  }, [q, lang]);
  const ok = picked === q.answer;
  return (
    <div className="l-quiz">
      <Confetti fire={boom} />
      <div className={`l-quiz-head ${rtl ? 'ar' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
        <span className="l-quiz-n">
          {i + 1} / {qs.length}
        </span>
        <p className="prompt">{tx(nb(q.prompt))}</p>
        <SpeakButton text={speechText(q.prompt, lang)} lang={lang} small />
      </div>
      <ChoiceGrid
        key={i}
        choices={choices}
        onPick={(v) => {
          if (picked) return;
          setPicked(v);
          if (v === q.answer) {
            sfx.correct();
            setBoom((b) => b + 1);
          } else sfx.wrong();
        }}
        disabled={!!picked}
        reveal={!!picked}
        answer={q.answer}
        picked={picked}
        cols={q.choices.some((c) => c.length > 12) ? 1 : 2}
      />
      {picked && (
        <div className={`l-quiz-fb pop-in ${ok ? 'ok' : 'ko'} ${rtl ? 'ar' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
          <Turtle who={ok ? 'kiki' : 'zitoune'} mood={ok ? 'cheer' : 'think'} size={ok ? 42 : 54} flip={rtl} />
          <div>
            <strong>{ok ? praise(lang, profile.gender) : oops(lang, profile.gender)}</strong>
            {q.explain && <p>{tx(nb(q.explain))}</p>}
          </div>
        </div>
      )}
      {picked && (
        <button
          className={`btn primary wide ${rtl ? 'ar' : ''}`}
          onClick={() => {
            stopSpeech();
            if (i + 1 >= qs.length) onDone();
            else {
              setI(i + 1);
              setPicked(null);
            }
          }}
        >
          {i + 1 >= qs.length ? (rtl ? 'إِنْهَاءٌ ✓' : 'Terminer ✓') : rtl ? 'التَّالِي ←' : 'Suivant →'}
        </button>
      )}
    </div>
  );
}

function LessonDone({ lessonId, lang, reward, onReplay }: { lessonId: string; lang: Lang; reward: boolean; onReplay: () => void }) {
  const lesson = LESSON_MAP[lessonId];
  const nav = useNav();
  const stack = useNav((s) => s.stack);
  const profile = useStore((s) => s.profile);
  const rtl = lang === 'ar';
  const skill = lesson.skills[0];
  const prev = stack[stack.length - 2];
  const fromActivity = prev && prev.name === 'activity' && lesson.skills.includes(prev.skill);
  useEffect(() => {
    const msg = rtl ? gx(profile.gender, 'رَائِعٌ! فَهِمْتِ الدَّرْسَ.', 'رَائِعٌ! فَهِمْتَ الدَّرْسَ.') : `Bravo ! Tu as compris la leçon.`;
    const t = setTimeout(() => speak(msg, lang), 300);
    return () => clearTimeout(t);
  }, [lang, rtl, profile.gender]);
  return (
    <div className="done-card pop-in lesson-done">
      <Confetti fire={1} />
      <div className="done-turtles">
        <Turtle who="zitoune" mood="cheer" size={120} />
        <Turtle who="kiki" mood="cheer" size={72} />
      </div>
      <h2 className={rtl ? 'ar' : ''}>{tx(rtl ? gx(profile.gender, 'فَهِمْتِ الدَّرْسَ! 🎓', 'فَهِمْتَ الدَّرْسَ! 🎓') : 'Leçon comprise ! 🎓')}</h2>
      {reward && <BerryChip big plus n={2} />}
      {skill && (
        <button
          className={`btn primary wide big ${rtl ? 'ar' : ''}`}
          onClick={() => {
            if (fromActivity) nav.back();
            else nav.replace({ name: 'activity', skill });
          }}
        >
          {tx(fromActivity ? (rtl ? 'أَعُودُ إِلَى التَّمَارِينِ 💪' : 'Je retourne aux exercices 💪') : rtl ? 'أَتَمَرَّنُ الْآنَ 💪' : 'Je m’entraîne 💪')}
        </button>
      )}
      <button className="btn ghost wide" onClick={onReplay}>
        ↺ {rtl ? 'أُعِيدُ الدَّرْسَ' : 'Revoir la leçon'}
      </button>
      {!fromActivity && (
        <button className="btn ghost wide" onClick={nav.back}>
          {rtl ? 'رُجُوعٌ' : 'Retour'}
        </button>
      )}
    </div>
  );
}
