import { useMemo } from 'react';
import type { Q, SkillDef } from '../engine/types';
import { useStore } from '../store';
import { useNav } from '../nav';
import Activity from './Activity';
import { shuffle } from '../lib/random';

export default function Photo({ id }: { id: string }) {
  const m = useStore((s) => s.photoMissions.find((x) => x.id === id));
  const nav = useNav();
  const skill = useMemo<SkillDef | null>(() => {
    if (!m) return null;
    const qs: Q[] = m.exercises.map((e, i) => ({
      prompt: e.question,
      lang: m.lang,
      input: e.type === 'number' ? 'number' : 'choice',
      choices: e.choices ? shuffle(e.choices).map((c) => ({ label: c, value: c, lang: m.lang })) : undefined,
      cols: e.choices && e.choices.some((c) => c.length > 12) ? 1 : 2,
      answer: e.answer,
      explain: e.explanation,
      key: `${m.id}-${i}`,
    }));
    return {
      id: `photo-${m.id}`,
      subject: m.lang === 'ar' ? 'ar' : 'fr',
      title: { fr: m.title, ar: m.title },
      icon: '📸',
      levels: ['CP'],
      why: '',
      session: () => qs,
    };
  }, [m]);
  if (!m || !skill)
    return (
      <div className="screen">
        <p>Mission introuvable.</p>
        <button className="btn primary" onClick={nav.back}>
          Retour
        </button>
      </div>
    );
  return (
    <Activity
      custom={skill}
      ephemeral
      onFinish={(score, total) => {
        const st = useStore.getState();
        st.updatePhotoMission(m.id, { done: true, best: Math.max(m.best || 0, score) });
        st.addBerries(3);
        void total;
      }}
    />
  );
}
