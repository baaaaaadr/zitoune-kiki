import type { Subject as Subj } from '../engine/types';
import { SKILLS } from '../skills';
import { useStore, newSkillState, maxLevel } from '../store';
import { useNav } from '../nav';
import { TopBar } from '../components/ui';
import { sfx } from '../lib/sfx';

const TITLES: Record<Subj, string> = { math: '🔢 Maths', fr: '📘 Français', ar: '📗 العربية' };

export default function Subject({ subject }: { subject: Subj }) {
  const nav = useNav();
  const skills = useStore((s) => s.skills);
  const profile = useStore((s) => s.profile);
  const list = SKILLS.filter((s) => s.subject === subject);
  return (
    <div className={`screen subject subj-${subject}`}>
      <TopBar onBack={nav.back} title={TITLES[subject]} lang={subject === 'ar' ? 'ar' : 'fr'} />
      {subject === 'math' && (
        <button className="card lab-promo" onClick={() => nav.go({ name: 'lab' })}>
          <span className="big-emoji">🧊</span>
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
          return (
            <button
              key={sk.id}
              className="skill-card"
              onClick={() => {
                sfx.tap();
                nav.go({ name: 'activity', skill: sk.id });
              }}
            >
              <span className="skill-icon">{sk.icon}</span>
              <span className="skill-main">
                <span className={`skill-title ${subject === 'ar' ? 'ar' : ''}`}>{subject === 'ar' ? sk.title.ar : sk.title.fr}</span>
                <span className="skill-bar">
                  <span style={{ width: `${pct}%` }} />
                </span>
              </span>
              <span className="skill-level">
                {'★'.repeat(Math.min(st.level, 7))}
                <small>
                  {st.level}/{sk.levels.length}
                  {st.level >= max && st.level < sk.levels.length ? ' 🔒' : ''}
                </small>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
