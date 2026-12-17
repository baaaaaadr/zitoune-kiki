import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useStore } from '../store';
import { useNav } from '../nav';
import { ensureMission, timeLeftSec } from '../engine/mission';
import { SKILL_MAP } from '../skills';
import Turtle, { type Mood } from '../components/Turtle';
import { GARDEN_ITEMS, FACTS } from '../data/garden';
import { pick } from '../lib/random';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';
import { gx, nb } from '../lib/i18n';
import { Emo, tx } from '../components/Emo';
import { BerryChip } from '../components/ui';
import { GardenBackdrop, Fountain } from '../components/GardenArt';
import TabBar, { startMission } from '../components/TabBar';
import { IconABC, IconArabic, IconBrush, IconGarden, IconGear, IconLab, IconMaths, IconSchool } from '../components/Icons';

export function GardenScene({ sleeping, compact, hero, say }: { sleeping?: boolean; compact?: boolean; hero?: boolean; say?: { fr: string; ar?: string } }) {
  const garden = useStore((s) => s.garden);
  const hearts = useStore((s) => s.hearts);
  const [fact, setFact] = useState<{ who: 'zitoune' | 'kiki'; text: string } | null>(null);
  const [moods, setMoods] = useState<{ zitoune: Mood; kiki: Mood }>({ zitoune: 'happy', kiki: 'happy' });
  useEffect(() => {
    if (!fact) return;
    const t = setTimeout(() => setFact(null), 6000);
    return () => clearTimeout(t);
  }, [fact]);
  const tap = (who: 'zitoune' | 'kiki') => {
    if (sleeping) return;
    sfx.pop();
    const text = pick(FACTS);
    setFact({ who, text });
    speak(text, 'fr');
    setMoods((m) => ({ ...m, [who]: 'cheer' }));
    setTimeout(() => setMoods((m) => ({ ...m, [who]: 'happy' })), 1500);
  };
  const scale = (h: number) => 1 + Math.min(h, 100) / 400;
  // Zitoune est la grande, Kiki la petite (environ 60 % de Zitoune)
  const zSize = hero ? 164 : compact ? 128 : 136;
  const kSize = Math.round(zSize * 0.6);
  return (
    <div className={`garden ${sleeping ? 'night' : ''} ${compact ? 'compact' : ''} ${hero ? 'hero' : ''}`}>
      <GardenBackdrop />
      {sleeping && (
        <div className="night-sky">
          <Emo e="🌙" className="moon" />
          <span className="stars-bg">✦ ✧ ✦ ✧ ✦</span>
        </div>
      )}
      {GARDEN_ITEMS.filter((g) => garden.includes(g.id)).map((g) => (
        <span key={g.id} className={`deco deco-${g.id}`} style={{ left: `${g.x}%`, top: `${g.y}%` }}>
          {g.id === 'fontaine' ? <Fountain size={g.size * 2} /> : <Emo e={g.e} size={g.size} />}
        </span>
      ))}
      <div className="turtle-walk z" style={{ ['--s' as any]: scale(hearts.zitoune) }}>
        <Turtle who="zitoune" mood={sleeping ? 'sleep' : moods.zitoune} size={zSize} onClick={() => tap('zitoune')} />
      </div>
      <div className="turtle-walk k" style={{ ['--s' as any]: scale(hearts.kiki) }}>
        <Turtle who="kiki" mood={sleeping ? 'sleep' : moods.kiki} size={kSize} onClick={() => tap('kiki')} />
      </div>
      {fact ? (
        <div className={`scene-bubble ${fact.who}`}>
          <p>{tx(nb(fact.text))}</p>
        </div>
      ) : (
        say && (
          <div className="scene-bubble">
            <p>{tx(nb(say.fr))}</p>
            {say.ar && (
              <p className="ar-ui" dir="rtl">
                {say.ar}
              </p>
            )}
          </div>
        )
      )}
    </div>
  );
}

const STEP_ICON = { math: IconMaths, fr: IconABC, ar: IconArabic } as const;
const STEP_LABEL = { math: 'Maths', fr: 'Français', ar: 'Arabe' } as const;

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
  const started = daily.mission.some((m) => m.done);
  const pendingPhoto = photoMissions.filter((m) => !m.done);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
  const g = profile.gender;

  const say = sleeping
    ? { fr: 'Chut… Zitoune et Kiki font dodo. À demain ! 😴' }
    : nextIdx < 0
      ? { fr: 'Bravo ! La mission du jour est réussie 🌟', ar: gx(g, 'أَحْسَنْتِ! أَتْمَمْتِ مُهِمَّةَ الْيَوْمِ', 'أَحْسَنْتَ! أَتْمَمْتَ مُهِمَّةَ الْيَوْمِ') }
      : started
        ? { fr: 'On continue la mission\u00a0?\u00a0🚀', ar: 'نُتَابِعُ الْمُهِمَّةَ؟' }
        : { fr: `${gx(g, 'Prête', 'Prêt')} pour la mission du jour\u00a0?\u00a0🚀`, ar: gx(g, 'جَاهِزَةٌ لِمُهِمَّةِ الْيَوْمِ؟', 'جَاهِزٌ لِمُهِمَّةِ الْيَوْمِ؟') };

  return (
    <div className="screen home has-tabbar">
      <header className="home-head">
        <h1 className="hello">
          {hello} {profile.name}&nbsp;! <Emo e="🌸" />
        </h1>
        <div className="head-right">
          <BerryChip n={berries} />
          <ParentButton />
        </div>
      </header>

      <GardenScene sleeping={sleeping} hero say={say} />

      {sleeping ? (
        <div className="mission-card sleep-card">
          <h2 className="mission-title">
            Zitoune et Kiki sont fatiguées <Emo e="💤" />
          </h2>
          <p>Tu as bien travaillé aujourd’hui ! Va jouer dehors, dessiner ou lire un livre. À demain !</p>
          <button className="btn ghost wide" onClick={() => nav.go({ name: 'atelier' })}>
            {tx('🎨 Voir mes coloriages')}
          </button>
        </div>
      ) : (
        <div className="mission-card">
          <h2 className="mission-title">
            La mission du jour&nbsp;! <Emo e="✨" />
          </h2>
          <div className="stepper">
            {daily.mission.map((m, i) => {
              const subj = (SKILL_MAP[m.skill]?.subject ?? 'math') as 'math' | 'fr' | 'ar';
              const Icon = STEP_ICON[subj];
              return (
                <div key={i} className={`step s-${subj} ${m.done ? 'done' : i === nextIdx ? 'cur' : ''}`}>
                  {i > 0 && <span className={`step-line ${daily.mission[i - 1].done ? 'on' : ''}`} />}
                  <span className="step-dot">
                    <Icon size={44} />
                    {m.done && (
                      <span className="step-check" aria-label="fait">
                        ✓
                      </span>
                    )}
                  </span>
                  <span className="step-label">{STEP_LABEL[subj]}</span>
                </div>
              );
            })}
          </div>
          {nextIdx >= 0 ? (
            <button
              className="btn primary wide big go-btn"
              onClick={() => {
                sfx.tap();
                startMission();
              }}
            >
              {tx(started ? 'On continue ! 🚀' : 'C’est parti ! 🚀')}
            </button>
          ) : (
            <div className="mission-done-note">{tx('Reviens demain pour une nouvelle mission 🌟')}</div>
          )}
        </div>
      )}

      {pendingPhoto.length > 0 && (
        <button className="card photo-card" onClick={() => nav.go({ name: 'photo', id: pendingPhoto[0].id })}>
          <Emo e="📸" size={40} />
          <div>
            <strong>Mission spéciale de Papa</strong>
            <div className="sub">{pendingPhoto[0].title}</div>
          </div>
          <span className="go">→</span>
        </button>
      )}

      <div className="home-grid">
        <Tile icon={<IconSchool size={58} />} label="L’école des tortues" onClick={() => nav.go({ name: 'lessons' })} />
        <Tile icon={<IconLab size={58} />} label="Le Labo 3D" onClick={() => nav.go({ name: 'lab' })} />
        <Tile icon={<IconGarden size={58} />} label="Mon jardin" onClick={() => nav.go({ name: 'garden' })} />
        <Tile icon={<IconBrush size={58} />} label="Coloriage" onClick={() => nav.go({ name: 'atelier' })} />
      </div>

      <h3 className="section-title practice-title">S’entraîner librement</h3>
      <div className="practice-row">
        <Tile small icon={<IconMaths size={42} />} label="Maths" onClick={() => nav.go({ name: 'subject', subject: 'math' })} />
        <Tile small icon={<IconABC size={42} />} label="Français" onClick={() => nav.go({ name: 'subject', subject: 'fr' })} />
        <Tile small icon={<IconArabic size={42} />} label="العربية" ar onClick={() => nav.go({ name: 'subject', subject: 'ar' })} />
      </div>

      <TabBar current="home" />
    </div>
  );
}

function Tile({ icon, label, onClick, ar, small }: { icon: ReactNode; label: string; onClick: () => void; ar?: boolean; small?: boolean }) {
  return (
    <button
      className={`tile ${small ? 'small' : ''}`}
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      <span className="tile-icon">{icon}</span>
      <span className={`tile-label ${ar ? 'ar-ui' : ''}`}>{label}</span>
    </button>
  );
}

export function ParentButton() {
  const nav = useNav();
  const [hold, setHold] = useState<number | null>(null);
  return (
    <button
      className="parent-btn"
      aria-label="Espace parent (appui long)"
      onPointerDown={() => setHold(window.setTimeout(() => nav.go({ name: 'parent' }), 700))}
      onPointerUp={() => hold && clearTimeout(hold)}
      onPointerLeave={() => hold && clearTimeout(hold)}
      onClick={(e) => e.preventDefault()}
    >
      <IconGear size={34} />
    </button>
  );
}
