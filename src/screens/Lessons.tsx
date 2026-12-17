import type { Subject } from '../engine/types';
import { LESSONS } from '../lessons';
import { useStore } from '../store';
import { useNav } from '../nav';
import { TopBar } from '../components/ui';
import Turtle from '../components/Turtle';
import { sfx } from '../lib/sfx';

const SECTIONS: { subject: Subject; title: string; ar?: boolean }[] = [
  { subject: 'math', title: '🔢 Maths' },
  { subject: 'fr', title: '📘 Français' },
  { subject: 'ar', title: '📗 العربية', ar: true },
];

export default function Lessons({ subject }: { subject?: Subject }) {
  const nav = useNav();
  const seen = useStore((s) => s.lessons);
  const mathLang = useStore((s) => s.profile.mathLang);
  const sections = subject ? SECTIONS.filter((s) => s.subject === subject) : SECTIONS;
  const total = LESSONS.length;
  const nDone = LESSONS.filter((l) => seen[l.id]).length;
  return (
    <div className="screen lessons">
      <TopBar onBack={nav.back} title="📖 L’école des tortues" />
      <div className="card lessons-hero">
        <Turtle who="zitoune" mood="happy" size={86} />
        <div>
          <strong>On comprend d’abord, on s’entraîne ensuite !</strong>
          <div className="sub">
            Leçons comprises : {nDone} / {total}
          </div>
        </div>
      </div>
      {sections.map((sec) => {
        const list = LESSONS.filter((l) => l.subject === sec.subject);
        if (!list.length) return null;
        return (
          <section key={sec.subject}>
            <h3 className={`section-title ${sec.ar ? 'ar' : ''}`}>{sec.title}</h3>
            <div className="lesson-grid">
              {list.map((l) => {
                const ar = l.subject === 'ar' || (l.bilingual && mathLang === 'ar');
                return (
                  <button
                    key={l.id}
                    className={`lesson-card ${seen[l.id] ? 'seen' : ''}`}
                    onClick={() => {
                      sfx.tap();
                      nav.go({ name: 'lesson', id: l.id });
                    }}
                  >
                    <span className="lc-icon">{l.icon}</span>
                    <span className={`lc-title ${ar ? 'ar' : ''}`}>{ar ? l.title.ar : l.title.fr}</span>
                    {seen[l.id] ? <span className="lc-badge">✓</span> : <span className="lc-badge new">NEW</span>}
                  </button>
                );
              })}
              {sec.subject === 'math' && (
                <button className="lesson-card lab" onClick={() => nav.go({ name: 'lab' })}>
                  <span className="lc-icon">🧪</span>
                  <span className="lc-title">Labo 3D libre</span>
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
