import { useState } from 'react';
import { useStore } from '../store';
import { useNav } from '../nav';
import { TopBar, BerryChip } from '../components/ui';
import { Emo, tx } from '../components/Emo';
import TabBar from '../components/TabBar';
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
    <div className="screen garden-screen has-tabbar">
      <TopBar onBack={nav.back} title="🌷 Mon jardin" right={<BerryChip n={berries} />} />
      <GardenScene compact />
      {msg && <div className="toast pop-in">{tx(msg)}</div>}
      <div className="feed-row">
        {(['zitoune', 'kiki'] as const).map((who) => (
          <button key={who} className={`feed-btn ${eating === who ? 'eating' : ''}`} onClick={() => feed(who)}>
            <Turtle who={who} mood={eating === who ? 'eat' : 'happy'} size={who === 'zitoune' ? 84 : 52} />
            <span>
              Nourrir {who === 'zitoune' ? 'Zitoune' : 'Kiki'}
              <b className="feed-price">
                2 <Emo e="🍓" />
              </b>
            </span>
            <small>
              <Emo e="❤️" /> {hearts[who]}
            </small>
            {eating === who && (
              <span className="hearts-fly">
                <Emo e="❤️" />
              </span>
            )}
          </button>
        ))}
      </div>
      <h3 className="section-title">Décorer le jardin</h3>
      <div className="shop">
        {GARDEN_ITEMS.map((g) => {
          const has = owned.includes(g.id);
          return (
            <button key={g.id} className={`shop-item ${has ? 'owned' : ''}`} disabled={has} onClick={() => buy(g.id, g.price)}>
              <span className="shop-emoji">
                <Emo e={g.e} size={40} />
              </span>
              <span className="shop-name">{g.name}</span>
              <span className="shop-price">
                {has ? (
                  '✓'
                ) : (
                  <>
                    {g.price} <Emo e="🍓" />
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <TabBar current="garden" />
    </div>
  );
}
