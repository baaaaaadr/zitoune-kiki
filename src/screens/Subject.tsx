import type { Subject as Subj } from '../engine/types';
import { SKILLS } from '../skills';
import { useStore, newSkillState, maxLevel } from '../store';
import { useNav } from '../nav';
import { TopBar } from '../components/ui';
import { sfx } from '../lib/sfx';
import { LESSONS, lessonsForSkill } from '../lessons';
import { Emo } from '../components/Emo';
import TabBar from '../components/TabBar';
import { IconABC, IconArabic, IconLab, IconMaths } from '../components/Icons';

const TITLES: Record<Subj, string> = { math: 'Maths', fr: 'Français', ar: 'العربية' };
const ICONS = { math: IconMaths, fr: IconABC, ar: IconArabic };

export default function Subject({ subject }: { subject: Subj }) {
  const nav = useNav();
  const skills = useStore((s) => s.skills);
  const profile = useStore((s) => s.profile);
  const list = SKILLS.filter((s) => s.subject === subject);
  const seen = useStore((s) => s.lessons);
  const lessons = LESSONS.filter((l) => l.subject === subject);
  const arT = subject === 'ar' || (subject === 'math' && profile.mathLang === 'ar');
  const Icon = ICONS[subject];
  return (
    <div className={`screen subject subj-${subject} has-tabbar`}>
      <TopBar
        onBack={nav.back}
        title={
          <span className="title-with-icon">
            <Icon size={36} />
            {TITLES[subject]}
          </span>
        }
        lang={subject === 'ar' ? 'ar' : 'fr'}
      />
      {lessons.length > 0 && (
        <div className="lesson-strip-wrap">
          <div className="lesson-strip-head">
            <strong>
              <Emo e="📖" /> Comprendre
            </strong>
            <button className="link-btn" onClick={() => nav.go({ name: 'lessons', subject })}>
              Tout voir →
            </button>
          </div>
          <div className="lesson-strip">
            {lessons.map((l) => (
              <button key={l.id} className={`lesson-chip ${seen[l.id] ? 'seen' : ''}`} onClick={() => nav.go({ name: 'lesson', id: l.id })}>
                <Emo e={l.icon} />
                <span className={arT ? 'ar-ui' : ''}>{arT ? l.title.ar : l.title.fr}</span>
                {seen[l.id] && <span className="tick">✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
      {subject === 'math' && (
        <button className="card lab-promo" onClick={() => nav.go({ name: 'lab' })}>
          <IconLab size={52} />
          <div>
            <strong>Labo 3D des nombres</strong>
            <div className="sub">Construis, casse et regroupe les blocs librement</div>
          </div>
          <span className="go">→</span>
        </button>
      )}
      <div className="skill-list">
        {list.map((sk) => {
          const st = skills[sk.id] || newSkillState(sk, profile);
          const max = maxLevel(sk, profile);
          const pct = Math.round((st.level / sk.levels.length) * 100);
          const lsn = lessonsForSkill(sk.id)[0];
          return (
            <div key={sk.id} className="skill-row">
            <button
              className="skill-card"
              onClick={() => {
                sfx.tap();
                nav.go({ name: 'activity', skill: sk.id });
              }}
            >
              <span className="skill-icon">
                <Emo e={sk.icon} />
              </span>
              <span className="skill-main">
                <span className={`skill-title ${subject === 'ar' ? 'ar-ui' : ''}`}>{subject === 'ar' ? sk.title.ar : sk.title.fr}</span>
                <span className="skill-progress">
                  <span className="skill-bar">
                    <span style={{ width: `${pct}%` }} />
                  </span>
                  <small className="skill-count">
                    <i>★</i> {st.level}/{sk.levels.length}
                    {st.level >= max && st.level < sk.levels.length ? <Emo e="🔒" /> : null}
                  </small>
                </span>
              </span>
            </button>
            {lsn && (
              <button className={`skill-lesson ${seen[lsn.id] ? 'seen' : ''}`} aria-label="Leçon" onClick={() => nav.go({ name: 'lesson', id: lsn.id })}>
                <Emo e="📖" />
              </button>
            )}
            </div>
          );
        })}
      </div>
      <TabBar />
    </div>
  );
}
