import { tx } from '../components/Emo';
import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { useNav } from '../nav';
import Turtle from '../components/Turtle';
import { Confetti, BerryChip } from '../components/ui';
import { sfx } from '../lib/sfx';
import { gx } from '../lib/i18n';

export default function MissionDone() {
  const nav = useNav();
  const daily = useStore((s) => s.daily);
  const profile = useStore((s) => s.profile);
  const [fire, setFire] = useState(0);
  const [bonus, setBonus] = useState(0);
  useEffect(() => {
    const st = useStore.getState();
    if (!st.daily.missionRewarded && st.daily.missionDone) {
      st.addBerries(5);
      st.rewardMission();
      setBonus(5);
    }
    sfx.fanfare();
    setFire(1);
  }, []);
  const total = daily.mission.reduce((a, m) => a + (m.score || 0), 0);
  const of = daily.mission.reduce((a, m) => a + (m.total || 0), 0);
  return (
    <div className="screen done-screen">
      <Confetti fire={fire} />
      <div className="done-card pop-in">
        <h2>{tx('🎉 Mission accomplie !')}</h2>
        <div className="done-turtles">
          <Turtle who="zitoune" mood="cheer" size={140} />
          <Turtle who="kiki" mood="cheer" size={84} />
        </div>
        <p className="done-msg">
          {gx(profile.gender, 'Bravo', 'Bravo')} {profile.name} ! {total} bonnes réponses sur {of}.
        </p>
        {bonus > 0 && <BerryChip big plus n={bonus} />}
        <p className="sub">Tu peux nourrir Zitoune et Kiki, décorer ton jardin ou colorier un dessin.</p>
        <div className="col">
          <button className="btn primary wide big" onClick={() => nav.replace({ name: 'garden' })}>
            {tx('🌷 Mon jardin')}
          </button>
          <button className="btn ghost wide" onClick={() => nav.replace({ name: 'atelier' })}>
            {tx('🎨 Coloriage')}
          </button>
          <button className="btn ghost wide" onClick={() => nav.home()}>
            {tx('🏠 Accueil')}
          </button>
        </div>
      </div>
    </div>
  );
}
