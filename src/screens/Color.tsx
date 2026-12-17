import { Emo } from '../components/Emo';
import { useState } from 'react';
import { PAGES } from '../data/coloring';
import { useStore } from '../store';
import { useNav } from '../nav';
import { TopBar } from '../components/ui';
import { PageSvg } from './Atelier';
import { sfx } from '../lib/sfx';

const PALETTE = ['#FF6B6B', '#FF9F43', '#FFC93C', '#FFE66D', '#A8E063', '#5DBB63', '#2E8B57', '#7FC8F8', '#4D96FF', '#3D5A98', '#B388EB', '#FF8FAB', '#F8C8DC', '#C08552', '#8D6E63', '#9E9E9E', '#3D3D3D', '#FFFFFF'];

export default function Color({ page }: { page: string }) {
  const nav = useNav();
  const p = PAGES.find((x) => x.id === page)!;
  const [color, setColor] = useState(PALETTE[0]);
  const setFill = useStore((s) => s.setFill);
  const clear = useStore((s) => s.clearFills);
  return (
    <div className="screen color-screen">
      <TopBar
        onBack={nav.back}
        title={p.title}
        right={
          <button className="icon-btn" onClick={() => clear(page)} aria-label="Effacer">
            <Emo e="🧽" size={28} />
          </button>
        }
      />
      <div className="color-canvas">
        <PageSvg
          id={page}
          onTap={(r) => {
            sfx.pop();
            setFill(page, r, color);
          }}
        />
      </div>
      <div className="palette">
        {PALETTE.map((c) => (
          <button key={c} className={`swatch ${c === color ? 'on' : ''}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />
        ))}
      </div>
      <p className="hint">Choisis une couleur puis touche une zone du dessin. Tout est sauvegardé automatiquement.</p>
    </div>
  );
}
