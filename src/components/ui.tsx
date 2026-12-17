import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Choice, Lang } from '../engine/types';
import { speak } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { ui, nb } from '../lib/i18n';
import { Emo, tx } from './Emo';
import { IconSpeaker } from './Icons';

export function SpeakButton({ text, lang, small }: { text: string; lang: Lang; small?: boolean }) {
  return (
    <button
      className={`speak-btn ${small ? 'small' : ''}`}
      aria-label="Écouter"
      onClick={(e) => {
        e.stopPropagation();
        speak(text, lang);
      }}
    >
      <IconSpeaker size={small ? 24 : 28} />
    </button>
  );
}

export function BerryChip({ n, big, plus }: { n: number | string; big?: boolean; plus?: boolean }) {
  return (
    <span className={`berry-chip ${big ? 'big' : ''}`}>
      <Emo e="🍓" />
      {plus ? '+' : ''}
      {n}
    </span>
  );
}

export function ChoiceGrid({
  choices,
  onPick,
  disabled,
  cols,
  reveal,
  answer,
  picked,
}: {
  choices: Choice[];
  onPick: (v: string) => void;
  disabled?: boolean;
  cols?: number;
  reveal?: boolean;
  answer?: string;
  picked?: string | null;
}) {
  const n = cols || (choices.length <= 2 ? 2 : choices.some((c) => c.label.length > 14) ? 1 : 2);
  return (
    <div className="choice-grid" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
      {choices.map((c) => {
        const isAns = reveal && c.value === answer;
        const isWrong = picked === c.value && c.value !== answer;
        return (
          <button
            key={c.value}
            className={`choice ${c.big ? 'big' : ''} ${isAns ? 'is-answer' : ''} ${isWrong ? 'is-wrong' : ''} ${c.lang === 'ar' ? 'ar' : ''}`}
            dir={c.lang === 'ar' ? 'rtl' : undefined}
            disabled={disabled}
            onClick={() => {
              sfx.tap();
              onPick(c.value);
            }}
          >
            {tx(nb(c.label))}
          </button>
        );
      })}
    </div>
  );
}

export function Numpad({ onSubmit, disabled, lang, maxLen = 5, allowNeg }: { onSubmit: (v: string) => void; disabled?: boolean; lang: Lang; maxLen?: number; allowNeg?: boolean }) {
  const [v, setV] = useState('');
  const press = (d: string) => {
    if (disabled) return;
    sfx.tap();
    setV((s) => (s.length >= maxLen ? s : s === '0' ? d : s + d));
  };
  return (
    <div className="numpad-wrap">
      <div className={`numpad-display ${v ? '' : 'empty'}`}>{v || '?'}</div>
      <div className="numpad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} onClick={() => press(d)} disabled={disabled}>
            {d}
          </button>
        ))}
        <button className="np-del" onClick={() => setV((s) => s.slice(0, -1))} disabled={disabled} aria-label="Effacer">
          ⌫
        </button>
        <button onClick={() => press('0')} disabled={disabled}>
          0
        </button>
        <button
          className="np-ok"
          disabled={disabled || !v}
          onClick={() => {
            onSubmit(String(parseInt(v, 10)));
          }}
        >
          ✓
        </button>
      </div>
      {allowNeg && null}
      <span className="sr-only">{ui(lang).check}</span>
    </div>
  );
}

export function Confetti({ fire }: { fire: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!fire) return;
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;
    const W = (cv.width = window.innerWidth);
    const H = (cv.height = window.innerHeight);
    const colors = ['#FF6B6B', '#FFC93C', '#5DBB63', '#4D96FF', '#FF8FAB', '#B388EB'];
    const parts = Array.from({ length: 90 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * 80,
      y: H * 0.45,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 14 - 4,
      r: Math.random() * 6 + 4,
      c: colors[Math.floor(Math.random() * colors.length)],
      a: Math.random() * Math.PI,
      va: (Math.random() - 0.5) * 0.3,
    }));
    let raf = 0;
    let t = 0;
    const step = () => {
      t++;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.vy += 0.38;
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        ctx.restore();
      }
      if (t < 110) raf = requestAnimationFrame(step);
      else ctx.clearRect(0, 0, W, H);
    };
    step();
    return () => cancelAnimationFrame(raf);
  }, [fire]);
  return <canvas ref={ref} className="confetti" />;
}

export function Bubble({ children, side = 'left', lang }: { children: ReactNode; side?: 'left' | 'right'; lang?: Lang }) {
  return (
    <div className={`bubble bubble-${side} ${lang === 'ar' ? 'ar' : ''}`} dir={lang === 'ar' ? 'rtl' : undefined}>
      {tx(children)}
    </div>
  );
}

export function Stars({ n, of = 3 }: { n: number; of?: number }) {
  return (
    <div className="stars">
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? 'on' : 'off'} style={{ animationDelay: `${i * 0.25}s` }}>
          ★
        </span>
      ))}
    </div>
  );
}

export function TopBar({ onBack, title, right, lang }: { onBack?: () => void; title?: ReactNode; right?: ReactNode; lang?: Lang }) {
  return (
    <div className="topbar">
      {onBack ? (
        <button className="icon-btn" onClick={onBack} aria-label="Retour">
          ←
        </button>
      ) : (
        <span style={{ width: 44 }} />
      )}
      <div className={`topbar-title ${lang === 'ar' ? 'ar-ui' : ''}`}>{tx(title)}</div>
      <div className="topbar-right">{right}</div>
    </div>
  );
}
