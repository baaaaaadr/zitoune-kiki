import { IconBrush } from '../components/Icons';
import TabBar from '../components/TabBar';
import { Emo, tx } from '../components/Emo';
import { useState } from 'react';
import { PAGES, renderShape } from '../data/coloring';
import { useStore } from '../store';
import { useNav } from '../nav';
import { TopBar, BerryChip } from '../components/ui';
import { sfx } from '../lib/sfx';

export function PageSvg({ id, onTap, className }: { id: string; onTap?: (region: string) => void; className?: string }) {
  const page = PAGES.find((p) => p.id === id)!;
  const fills = useStore((s) => s.coloring.fills[id] || {});
  return (
    <svg viewBox="0 0 300 300" className={className}>
      {page.shapes.map((s, i) => renderShape(s, s.id ? fills[s.id] : undefined, s.id && onTap ? () => onTap(s.id!) : undefined, i))}
    </svg>
  );
}

export default function Atelier() {
  const nav = useNav();
  const unlocked = useStore((s) => s.coloring.unlocked);
  const berries = useStore((s) => s.berries);
  const [msg, setMsg] = useState('');
  return (
    <div className="screen atelier has-tabbar">
      <TopBar
        onBack={nav.back}
        title={
          <span className="title-with-icon">
            <IconBrush size={36} />
            Coloriage
          </span>
        }
        right={<BerryChip n={berries} />}
      />
      {msg && <div className="toast pop-in">{tx(msg)}</div>}
      <div className="page-grid">
        {PAGES.map((p) => {
          const open = unlocked.includes(p.id) || p.price === 0;
          return (
            <button
              key={p.id}
              className={`page-thumb ${open ? '' : 'locked'}`}
              onClick={() => {
                if (open) return nav.go({ name: 'color', page: p.id });
                if (useStore.getState().unlockColoring(p.id, p.price)) {
                  sfx.levelUp();
                  setMsg('Nouveau dessin débloqué ! 🎉');
                } else {
                  sfx.wrong();
                  setMsg(`Il te faut ${p.price} 🍓 (tu en as ${berries}).`);
                }
              }}
            >
              <PageSvg id={p.id} />
              <span className="page-title">{p.title}</span>
              {!open && (
                <span className="lock">
                  <Emo e="🔒" /> {p.price} <Emo e="🍓" />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <TabBar />
    </div>
  );
}
