import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import { useNav } from '../nav';
import { ensureMission, timeLeftSec } from '../engine/mission';
import { SKILL_MAP } from '../skills';
import Turtle, { type Mood } from '../components/Turtle';
import { Bubble } from '../components/ui';
import { GARDEN_ITEMS, FACTS } from '../data/garden';
import { pick } from '../lib/random';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';
import { gx } from '../lib/i18n';

export function GardenScene({ sleeping, compact }: { sleeping?: boolean; compact?: boolean }) {
  const garden = useStore((s) => s.garden);
  const hearts = useStore((s) => s.hearts);
  const [bubble, setBubble] = useState<{ who: 'zitoune' | 'kiki'; text: string } | null>(null);
  const [moods, setMoods] = useState<{ zitoune: Mood; kiki: Mood }>({ zitoune: 'happy', kiki: 'happy' });
  useEffect(() => {
    if (!bubble) return;
    const t = setTimeout(() => setBubble(null), 6000);
    return () => clearTimeout(t);
  }, [bubble]);
  const tap = (who: 'zitoune' | 'kiki') => {
    if (sleeping) return;
    sfx.pop();
    const text = pick(FACTS);
    setBubble({ who, text });
    speak(text, 'fr');
    setMoods((m) => ({ ...m, [who]: 'cheer' }));
    setTimeout(() => setMoods((m) => ({ ...m, [who]: 'happy' })), 1500);
  };
  const scale = (h: number) => 1 + Math.min(h, 100) / 400;
  return (
    <div className={`garden ${sleeping ? 'night' : ''} ${compact ? 'compact' : ''}`}>
      <div className="sky-sun">{sleeping ? '🌙' : '☀️'}</div>
      {sleeping && <div className="stars-bg">✦ ✧ ✦ ✧ ✦</div>}
      <div className="hill back" />
      <div className="hill front" />
      <div className="olive-tree">
        <svg viewBox="0 0 100 120" width="96">
          <rect x="44" y="60" width="12" height="55" rx="5" fill="#8a6d3b" />
          <path d="M50 70 Q30 60 34 44" stroke="#8a6d3b" strokeWidth="6" fill="none" />
          <ellipse cx="50" cy="40" rx="42" ry="30" fill="#7a9a3a" />
          <ellipse cx="30" cy="46" rx="22" ry="16" fill="#8fae45" />
          <ellipse cx="70" cy="34" rx="22" ry="16" fill="#8fae45" />
          {[
            [30, 40],
            [55, 28],
            [70, 46],
            [44, 52],
            [62, 58],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="3.5" ry="5" fill="#3F4A1A" />
          ))}
        </svg>
      </div>
      {GARDEN_ITEMS.filter((g) => garden.includes(g.id)).map((g) => (
        <span key={g.id} className={`deco deco-${g.id}`} style={{ left: `${g.x}%`, top: `${g.y}%`, fontSize: g.size }}>
          {g.e}
        </span>
      ))}
      <div className="turtle-walk z" style={{ ['--s' as any]: scale(hearts.zitoune) }}>
        <Turtle who="zitoune" mood={sleeping ? 'sleep' : moods.zitoune} size={compact ? 110 : 130} onClick={() => tap('zitoune')} />
      </div>
      <div className="turtle-walk k" style={{ ['--s' as any]: scale(hearts.kiki) }}>
        <Turtle who="kiki" mood={sleeping ? 'sleep' : moods.kiki} size={compact ? 78 : 92} onClick={() => tap('kiki')} />
      </div>
      {bubble && (
        <div className={`garden-bubble ${bubble.who}`}>
          <Bubble>{bubble.text}</Bubble>
        </div>
      )}
    </div>
  );
}

const SUBJ_ICON: Record<string, string> = { math: '🔢', fr: '📘', ar: '📗' };

export default function Home() {
  const profile = useStore((s) => s.profile);
  const berries = useStore((s) => s.berries);
  const daily = useStore((s) => s.daily);
  const photoMissions = useStore((s) => s.photoMissions);
  const nav = useNav();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    ensureMission();
    const t = setInterval(() => setTick((x) => x + 1), 15000);
    return () => clearInterval(t);
  }, []);
  const left = useMemo(() => timeLeftSec(), [tick, daily.seconds]);
  const sleeping = left <= 0;
  const nextIdx = daily.mission.findIndex((m) => !m.done);
  const pendingPhoto = photoMissions.filter((m) => !m.done);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  const start = () => {
    sfx.tap();
    if (nextIdx >= 0) nav.go({ name: 'activity', skill: daily.mission[nextIdx].skill, mission: nextIdx });
  };

  return (
    <div className="screen home">
      <header className="home-head">
        <div>
          <div className="hello">
            {hello} {profile.name} !
          </div>
          <div className="sub">{sleeping ? 'Les tortues font dodo 😴' : daily.missionDone ? 'Mission du jour réussie ✅' : 'Prête pour la mission du jour\u00a0?'.replace('Prête', gx(profile.gender, 'Prête', 'Prêt'))}</div>
        </div>
        <div className="head-right">
          <span className="berry-chip big">🍓 {berries}</span>
          <ParentButton />
        </div>
      </header>

      <GardenScene sleeping={sleeping} />

      {sleeping ? (
        <div className="card sleep-card">
          <h3>Zitoune et Kiki sont fatiguées 💤</h3>
          <p>Tu as bien travaillé aujourd’hui ! Va jouer dehors, dessiner ou lire un livre. À demain !</p>
          <button className="btn ghost" onClick={() => nav.go({ name: 'atelier' })}>
            🎨 Voir mes coloriages
          </button>
        </div>
      ) : (
        <>
          <div className="card mission-card">
            <div className="mission-title">
              <span>🎯 Mission du jour</span>
              <span className="time-left">⏱️ {Math.max(0, Math.ceil(left / 60))} min</span>
            </div>
            <div className="mission-steps">
              {daily.mission.map((m, i) => {
                const sk = SKILL_MAP[m.skill];
                if (!sk) return null;
                return (
                  <div key={i} className={`mstep ${m.done ? 'done' : i === nextIdx ? 'cur' : ''} subj-${sk.subject}`}>
                    <span className="mstep-icon">{m.done ? '✅' : sk.icon}</span>
                    <span className="mstep-subj">{SUBJ_ICON[sk.subject]}</span>
                    <span className={`mstep-name ${sk.subject === 'ar' ? 'ar' : ''}`}>{sk.subject === 'ar' ? sk.title.ar : sk.title.fr}</span>
                  </div>
                );
              })}
            </div>
            {nextIdx >= 0 ? (
              <button className="btn primary wide big pulse" onClick={start}>
                {daily.mission.some((m) => m.done) ? 'On continue ! →' : 'C’est parti ! 🚀'}
              </button>
            ) : (
              <div className="mission-done-note">Bravo ! Reviens demain pour une nouvelle mission 🌟</div>
            )}
          </div>

          {pendingPhoto.length > 0 && (
            <button className="card photo-card" onClick={() => nav.go({ name: 'photo', id: pendingPhoto[0].id })}>
              <span className="big-emoji">📸</span>
              <div>
                <strong>Mission spéciale de Papa</strong>
                <div className="sub">{pendingPhoto[0].title}</div>
              </div>
              <span className="go">→</span>
            </button>
          )}

          <div className="tiles">
            <Tile icon="🔢" label="Maths" color="#4D96FF" onClick={() => nav.go({ name: 'subject', subject: 'math' })} />
            <Tile icon="📘" label="Français" color="#FF6B6B" onClick={() => nav.go({ name: 'subject', subject: 'fr' })} />
            <Tile icon="📗" label="العربية" color="#5DBB63" ar onClick={() => nav.go({ name: 'subject', subject: 'ar' })} />
            <Tile icon="📖" label="Leçons" color="#B388EB" onClick={() => nav.go({ name: 'lessons' })} />
            <Tile icon="🎨" label="Coloriage" color="#FF8FAB" onClick={() => nav.go({ name: 'atelier' })} />
            <Tile icon="🌷" label="Mon jardin" color="#FFC93C" onClick={() => nav.go({ name: 'garden' })} />
          </div>
        </>
      )}
    </div>
  );
}

function Tile({ icon, label, color, onClick, ar }: { icon: string; label: string; color: string; onClick: () => void; ar?: boolean }) {
  return (
    <button
      className="tile"
      style={{ ['--tc' as any]: color }}
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      <span className="tile-icon">{icon}</span>
      <span className={`tile-label ${ar ? 'ar' : ''}`}>{label}</span>
    </button>
  );
}

export function ParentButton() {
  const nav = useNav();
  const [hold, setHold] = useState<number | null>(null);
  return (
    <button
      className="parent-btn"
      aria-label="Espace parent"
      onPointerDown={() => setHold(window.setTimeout(() => nav.go({ name: 'parent' }), 700))}
      onPointerUp={() => hold && clearTimeout(hold)}
      onPointerLeave={() => hold && clearTimeout(hold)}
      onClick={(e) => e.preventDefault()}
    >
      ⚙️
    </button>
  );
}
