import { useState } from 'react';
import { useStore } from '../store';
import { useNav } from '../nav';
import { TopBar } from '../components/ui';
import { GardenScene } from './Home';
import { GARDEN_ITEMS } from '../data/garden';
import { sfx } from '../lib/sfx';
import Turtle from '../components/Turtle';

export default function Garden() {
  const nav = useNav();
  const berries = useStore((s) => s.berries);
  const owned = useStore((s) => s.garden);
  const hearts = useStore((s) => s.hearts);
  const [eating, setEating] = useState<'zitoune' | 'kiki' | null>(null);
  const [msg, setMsg] = useState('');
  const feed = (who: 'zitoune' | 'kiki') => {
    if (useStore.getState().feed(who)) {
      sfx.munch();
      setEating(who);
      setMsg(`${who === 'zitoune' ? 'Zitoune' : 'Kiki'} dit merci ! ❤️`);
      setTimeout(() => setEating(null), 1600);
    } else {
      sfx.wrong();
      setMsg('Il faut 2 🍓. Gagne des fraises en faisant des exercices !');
    }
  };
  const buy = (id: string, price: number) => {
    if (useStore.getState().buyGarden(id, price)) {
      sfx.levelUp();
      setMsg('Ajouté au jardin ! 🌟');
    } else {
      sfx.wrong();
      setMsg(`Il te manque ${price - berries} 🍓.`);
    }
  };
  return (
    <div className="screen garden-screen">
      <TopBar onBack={nav.back} title="🌷 Mon jardin" right={<span className="berry-chip">🍓 {berries}</span>} />
      <GardenScene compact />
      {msg && <div className="toast pop-in">{msg}</div>}
      <div className="feed-row">
        {(['zitoune', 'kiki'] as const).map((who) => (
          <button key={who} className={`feed-btn ${eating === who ? 'eating' : ''}`} onClick={() => feed(who)}>
            <Turtle who={who} mood={eating === who ? 'eat' : 'happy'} size={who === 'zitoune' ? 80 : 64} />
            <span>
              Nourrir {who === 'zitoune' ? 'Zitoune' : 'Kiki'} <b style={{ display: 'block', whiteSpace: 'nowrap' }}>2&nbsp;🍓</b>
            </span>
            <small>❤️ {hearts[who]}</small>
            {eating === who && <span className="hearts-fly">❤️</span>}
          </button>
        ))}
      </div>
      <h3 className="section-title">Décorer le jardin</h3>
      <div className="shop">
        {GARDEN_ITEMS.map((g) => {
          const has = owned.includes(g.id);
          return (
            <button key={g.id} className={`shop-item ${has ? 'owned' : ''}`} disabled={has} onClick={() => buy(g.id, g.price)}>
              <span className="shop-emoji">{g.e}</span>
              <span className="shop-name">{g.name}</span>
              <span className="shop-price">{has ? '✓' : `${g.price} 🍓`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
