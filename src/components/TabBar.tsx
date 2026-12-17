import { useStore } from '../store';
import { useNav, type Route } from '../nav';
import { timeLeftSec } from '../engine/mission';
import { sfx } from '../lib/sfx';
import { IconHome, IconStar, IconTurtle } from './Icons';

/** Lance (ou reprend) la mission du jour. Renvoie false s'il n'y a rien à faire. */
export function startMission(): boolean {
  const { daily } = useStore.getState();
  const next = daily.mission.findIndex((m) => !m.done);
  if (next < 0 || timeLeftSec() <= 0) return false;
  goTop({ name: 'activity', skill: daily.mission[next].skill, mission: next });
  return true;
}

/** Va vers un écran « de premier niveau » (juste au-dessus de l'accueil). */
export function goTop(r: Route) {
  const nav = useNav.getState();
  const n = nav.stack.length;
  if (r.name === 'home') return nav.home();
  if (n === 1) return nav.go(r);
  if (n === 2) return nav.replace(r);
  window.addEventListener('popstate', () => setTimeout(() => useNav.getState().go(r), 0), { once: true });
  nav.home();
}

export default function TabBar({ current }: { current?: 'home' | 'garden' }) {
  const daily = useStore((s) => s.daily);
  const missionLeft = daily.mission.some((m) => !m.done);
  return (
    <nav className="tabbar" aria-label="Navigation">
      <button
        className={`tab ${current === 'home' ? 'on' : ''}`}
        onClick={() => {
          sfx.tap();
          goTop({ name: 'home' });
        }}
      >
        <IconHome size={30} active={current === 'home'} />
        <span>Accueil</span>
      </button>
      <button
        className={`tab ${missionLeft ? '' : 'done'}`}
        onClick={() => {
          sfx.tap();
          if (!startMission()) goTop({ name: 'home' });
        }}
      >
        <IconStar size={30} active={!missionLeft} />
        <span>Mission</span>
      </button>
      <button
        className={`tab ${current === 'garden' ? 'on' : ''}`}
        onClick={() => {
          sfx.tap();
          goTop({ name: 'garden' });
        }}
      >
        <IconTurtle size={30} active={current === 'garden'} />
        <span>Jardin</span>
      </button>
    </nav>
  );
}
