import type { Lang } from '../engine/types';
import { tx } from './Emo';

/* ---------- Balance (compare) ---------- */
export function Balance({ left, right, tilt, revealed }: { left: string; right: string; tilt: -1 | 0 | 1; revealed: boolean }) {
  // tilt: -1 left heavier (down), 1 right heavier
  const ang = revealed ? tilt * 10 : 0;
  const rad = (ang * Math.PI) / 180;
  // Les plateaux restent suspendus à la verticale : on les translate au bout du fléau.
  const off = (dx: number) => `translate(${dx * (Math.cos(rad) - 1)}px, ${dx * Math.sin(rad)}px)`;
  const tr = 'transform 0.8s cubic-bezier(.5,1.8,.5,1)';
  const fs = (t: string) => (t.length > 7 ? 16 : t.length > 5 ? 18 : 22);
  const lw = (t: string) => Math.min(96, Math.max(40, t.length * fs(t) * 0.62 + 16));
  return (
    <svg viewBox="0 0 320 200" className="balance" style={{ width: '100%', maxWidth: 380 }}>
      <rect x="150" y="70" width="20" height="100" rx="6" fill="#C9A45C" stroke="#8a6d33" strokeWidth="3" />
      <path d="M110 180 L210 180 L190 160 L130 160 Z" fill="#C9A45C" stroke="#8a6d33" strokeWidth="3" />
      <rect x="30" y="64" width="260" height="12" rx="6" fill="#8a6d33" style={{ transform: `rotate(${ang}deg)`, transformOrigin: '160px 70px', transition: tr }} />
      <g style={{ transform: off(-110), transition: tr }}>
        <line x1="50" y1="70" x2="22" y2="112" stroke="#555" strokeWidth="2" />
        <line x1="50" y1="70" x2="78" y2="112" stroke="#555" strokeWidth="2" />
        <path d="M2 112 Q50 142 98 112 Z" fill="#7FC8F8" stroke="#3b7fb0" strokeWidth="3" />
        <rect x={50 - lw(left) / 2} y="80" width={lw(left)} height="32" rx="9" fill="#fff" stroke="#3b7fb0" strokeWidth="2.5" />
        <text x="50" y="103" textAnchor="middle" className="balance-txt" style={{ fontSize: fs(left) }}>
          {left}
        </text>
      </g>
      <g style={{ transform: off(110), transition: tr }}>
        <line x1="270" y1="70" x2="242" y2="112" stroke="#555" strokeWidth="2" />
        <line x1="270" y1="70" x2="298" y2="112" stroke="#555" strokeWidth="2" />
        <path d="M222 112 Q270 142 318 112 Z" fill="#FFB3C7" stroke="#c2577a" strokeWidth="3" />
        <rect x={270 - lw(right) / 2} y="80" width={lw(right)} height="32" rx="9" fill="#fff" stroke="#c2577a" strokeWidth="2.5" />
        <text x="270" y="103" textAnchor="middle" className="balance-txt" style={{ fontSize: fs(right) }}>
          {right}
        </text>
      </g>
      <circle cx="160" cy="70" r="9" fill="#FFD23F" stroke="#8a6d33" strokeWidth="3" />
    </svg>
  );
}

/* ---------- Number line ---------- */
export function NumberLine({
  start,
  step,
  ticks,
  labels,
  target,
  revealed,
}: {
  start: number;
  step: number;
  ticks: number;
  labels: number[];
  target: number;
  revealed: boolean;
}) {
  const W = 340;
  const pad = 22;
  const span = W - pad * 2;
  const xOf = (v: number) => pad + ((v - start) / (step * ticks)) * span;
  const tx = xOf(target);
  return (
    <svg viewBox={`0 0 ${W} 120`} className="numline" style={{ width: '100%' }}>
      <line x1={pad - 10} y1="70" x2={W - pad + 12} y2="70" stroke="#3D3D3D" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${W - pad + 12} 62 L${W - pad + 22} 70 L${W - pad + 12} 78 Z`} fill="#3D3D3D" />
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const v = start + i * step;
        const x = xOf(v);
        const lab = labels.includes(v);
        return (
          <g key={i}>
            <line x1={x} y1={lab ? 56 : 61} x2={x} y2={lab ? 84 : 79} stroke="#3D3D3D" strokeWidth={lab ? 3.5 : 2.5} />
            {lab && (
              <text x={x} y="106" textAnchor="middle" className="nl-label">
                {v}
              </text>
            )}
          </g>
        );
      })}
      <g className="nl-arrow" style={{ transform: `translateX(${tx}px)` }}>
        <path d="M0 52 L-11 30 L11 30 Z" fill="#FF6B6B" stroke="#b33" strokeWidth="2" />
        <rect x="-5" y="8" width="10" height="24" rx="4" fill="#FF6B6B" />
        {revealed && (
          <g>
            <rect x="-24" y="-18" width="48" height="26" rx="10" fill="#5DBB63" />
            <text x="0" y="1" textAnchor="middle" fill="#fff" className="nl-label" style={{ fontSize: 18 }}>
              {target}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

/* ---------- Ten frame ---------- */
export function TenFrame({ filled, revealedFill }: { filled: number; revealedFill?: number }) {
  return (
    <svg viewBox="0 0 260 110" style={{ width: '100%', maxWidth: 300 }}>
      {Array.from({ length: 10 }, (_, i) => {
        const x = 10 + (i % 5) * 48;
        const y = 8 + Math.floor(i / 5) * 48;
        const on = i < filled;
        const extra = !on && revealedFill != null && i < filled + revealedFill;
        return (
          <g key={i}>
            <rect x={x} y={y} width="46" height="46" rx="6" fill="#fff" stroke="#3D3D3D" strokeWidth="3" />
            {on && <circle cx={x + 23} cy={y + 23} r="16" fill="#FF6B6B" />}
            {extra && <circle cx={x + 23} cy={y + 23} r="16" fill="#4D96FF" className="pop-in" />}
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Clock ---------- */
export function ClockFace({ h, m, size = 220, minutes }: { h: number; m: number; size?: number; minutes?: boolean }) {
  const ha = ((h % 12) + m / 60) * 30;
  const ma = m * 6;
  return (
    <svg viewBox={minutes ? '-26 -26 272 272' : '0 0 220 220'} width={size} height={size} className="clock">
      {minutes &&
        Array.from({ length: 12 }, (_, i) => {
          const a = ((i + 1) * 30 * Math.PI) / 180;
          return (
            <text key={i} x={110 + 122 * Math.sin(a)} y={110 - 122 * Math.cos(a) + 5} textAnchor="middle" className="clock-min">
              {(i + 1) * 5}
            </text>
          );
        })}
      <circle cx="110" cy="110" r="102" fill="#fff" stroke="#4D96FF" strokeWidth="10" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i * 6 * Math.PI) / 180;
        const r1 = i % 5 === 0 ? 84 : 89;
        return (
          <line
            key={i}
            x1={110 + r1 * Math.sin(a)}
            y1={110 - r1 * Math.cos(a)}
            x2={110 + 94 * Math.sin(a)}
            y2={110 - 94 * Math.cos(a)}
            stroke="#3D3D3D"
            strokeWidth={i % 5 === 0 ? 3.5 : 1.5}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text key={n} x={110 + 68 * Math.sin(a)} y={110 - 68 * Math.cos(a) + 8} textAnchor="middle" className="clock-num">
            {n}
          </text>
        );
      })}
      <line x1="110" y1="110" x2={110 + 50 * Math.sin((ha * Math.PI) / 180)} y2={110 - 50 * Math.cos((ha * Math.PI) / 180)} stroke="#FF6B6B" strokeWidth="9" strokeLinecap="round" />
      <line x1="110" y1="110" x2={110 + 80 * Math.sin((ma * Math.PI) / 180)} y2={110 - 80 * Math.cos((ma * Math.PI) / 180)} stroke="#4D96FF" strokeWidth="6" strokeLinecap="round" />
      <circle cx="110" cy="110" r="8" fill="#3D3D3D" />
    </svg>
  );
}

/* ---------- Money ---------- */
export const COINS = [1, 2, 5, 10];
export const BILLS = [20, 50, 100, 200];
const BILL_COL: Record<number, string> = { 20: '#9b7fd1', 50: '#5DBB63', 100: '#d9a05b', 200: '#4D96FF' };

export function Money({ v, onClick, small }: { v: number; onClick?: () => void; small?: boolean }) {
  if (v >= 20) {
    const w = small ? 64 : 84;
    return (
      <svg viewBox="0 0 84 46" width={w} height={(w * 46) / 84} className="money bill" onClick={onClick}>
        <rect x="2" y="2" width="80" height="42" rx="6" fill={BILL_COL[v]} stroke="rgba(0,0,0,0.35)" strokeWidth="2.5" />
        <rect x="8" y="8" width="68" height="30" rx="4" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="62" cy="23" r="10" fill="rgba(255,255,255,0.35)" />
        <text x="30" y="30" textAnchor="middle" className="money-txt" fill="#fff">
          {v}
        </text>
        <text x="62" y="27" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">
          DH
        </text>
      </svg>
    );
  }
  const r = { 1: 17, 2: 19, 5: 21, 10: 23 }[v as 1 | 2 | 5 | 10] || 18;
  const bi = v >= 5;
  const s = small ? 0.8 : 1;
  return (
    <svg viewBox="0 0 50 50" width={50 * s * (r / 21)} height={50 * s * (r / 21)} className="money coin" onClick={onClick}>
      <circle cx="25" cy="25" r="23" fill={bi ? '#E7C35A' : '#D7DCE2'} stroke="rgba(0,0,0,0.3)" strokeWidth="2.5" />
      {bi && <circle cx="25" cy="25" r="15" fill="#D7DCE2" stroke="rgba(0,0,0,0.2)" strokeWidth="1.5" />}
      <text x="25" y="31" textAnchor="middle" className="money-txt" fill="#444" style={{ fontSize: v >= 10 ? 17 : 19 }}>
        {v}
      </text>
    </svg>
  );
}

export function MoneyRow({ values }: { values: number[] }) {
  return (
    <div className="money-row">
      {values.map((v, i) => (
        <Money key={i} v={v} />
      ))}
    </div>
  );
}

/* ---------- Bar model (Singapore) ---------- */
export type BarSpec =
  | { kind: 'part'; a: number | '?'; b: number | '?'; total: number | '?'; ratio: number }
  | { kind: 'compare'; big: number | '?'; small: number | '?'; diff: number | '?'; ratio: number; labels: [string, string] }
  | { kind: 'groups'; groups: number; each: number | '?'; total: number | '?' };

export function BarModel({ spec, lang }: { spec: BarSpec; lang: Lang }) {
  const W = 320;
  const x0 = 60;
  const full = W - x0 - 10;
  const lab = (v: number | '?') => String(v);
  if (spec.kind === 'part') {
    const wa = Math.max(40, Math.min(full - 40, full * spec.ratio));
    return (
      <svg viewBox={`0 0 ${W} 110`} className="barmodel" style={{ width: '100%' }}>
        <path d={`M${x0} 22 L${x0} 14 L${x0 + full} 14 L${x0 + full} 22`} fill="none" stroke="#3D3D3D" strokeWidth="2.5" />
        <text x={x0 + full / 2} y="10" textAnchor="middle" className="bm-txt">
          {lab(spec.total)}
        </text>
        <rect x={x0} y="30" width={wa} height="40" rx="6" fill="#FFC93C" stroke="#3D3D3D" strokeWidth="2.5" />
        <rect x={x0 + wa} y="30" width={full - wa} height="40" rx="6" fill="#7FC8F8" stroke="#3D3D3D" strokeWidth="2.5" />
        <text x={x0 + wa / 2} y="57" textAnchor="middle" className="bm-txt">
          {lab(spec.a)}
        </text>
        <text x={x0 + wa + (full - wa) / 2} y="57" textAnchor="middle" className="bm-txt">
          {lab(spec.b)}
        </text>
        <text x="8" y="57" className="bm-side">
          {lang === 'ar' ? '' : ''}
        </text>
      </svg>
    );
  }
  if (spec.kind === 'compare') {
    const ws = Math.max(40, full * spec.ratio);
    return (
      <svg viewBox={`0 0 ${W} 130`} className="barmodel" style={{ width: '100%' }}>
        <text x="4" y="40" className="bm-side">
          {spec.labels[0]}
        </text>
        <rect x={x0} y="16" width={full} height="36" rx="6" fill="#FFC93C" stroke="#3D3D3D" strokeWidth="2.5" />
        <text x={x0 + full / 2} y="41" textAnchor="middle" className="bm-txt">
          {lab(spec.big)}
        </text>
        <text x="4" y="96" className="bm-side">
          {spec.labels[1]}
        </text>
        <rect x={x0} y="72" width={ws} height="36" rx="6" fill="#7FC8F8" stroke="#3D3D3D" strokeWidth="2.5" />
        <text x={x0 + ws / 2} y="97" textAnchor="middle" className="bm-txt">
          {lab(spec.small)}
        </text>
        <rect x={x0 + ws} y="72" width={full - ws} height="36" rx="6" fill="none" stroke="#FF6B6B" strokeWidth="2.5" strokeDasharray="6 4" />
        <text x={x0 + ws + (full - ws) / 2} y="97" textAnchor="middle" className="bm-txt" fill="#d33">
          {lab(spec.diff)}
        </text>
      </svg>
    );
  }
  const g = spec.groups;
  const w = full / g;
  return (
    <svg viewBox={`0 0 ${W} 100`} className="barmodel" style={{ width: '100%' }}>
      <path d={`M${x0} 22 L${x0} 14 L${x0 + full} 14 L${x0 + full} 22`} fill="none" stroke="#3D3D3D" strokeWidth="2.5" />
      <text x={x0 + full / 2} y="10" textAnchor="middle" className="bm-txt">
        {lab(spec.total)}
      </text>
      {Array.from({ length: g }, (_, i) => (
        <g key={i}>
          <rect x={x0 + i * w} y="30" width={w} height="40" rx="5" fill={i % 2 ? '#FFC93C' : '#FFD86B'} stroke="#3D3D3D" strokeWidth="2.5" />
          <text x={x0 + i * w + w / 2} y="56" textAnchor="middle" className="bm-txt" style={{ fontSize: g > 6 ? 14 : 18 }}>
            {lab(spec.each)}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ---------- Pyramid ---------- */
export function Pyramid({ rows, revealed, answer }: { rows: (number | null)[][]; revealed: boolean; answer: number }) {
  // rows[0] = top
  const n = rows.length;
  const bw = 70;
  const bh = 44;
  const W = n * bw + 20;
  return (
    <svg viewBox={`0 0 ${W} ${n * bh + 10}`} style={{ width: '100%', maxWidth: 320 }}>
      {rows.map((r, ri) =>
        r.map((v, ci) => {
          const x = 10 + (n - r.length) * (bw / 2) + ci * bw;
          const y = 5 + ri * bh;
          const missing = v == null;
          return (
            <g key={`${ri}-${ci}`}>
              <rect x={x + 2} y={y + 2} width={bw - 4} height={bh - 4} rx="8" fill={missing ? '#fff' : ['#FFC93C', '#7FC8F8', '#FFB3C7', '#A8DE8A'][ri % 4]} stroke="#3D3D3D" strokeWidth="2.5" strokeDasharray={missing ? '6 4' : undefined} />
              <text x={x + bw / 2} y={y + bh / 2 + 8} textAnchor="middle" className="bm-txt">
                {missing ? (revealed ? answer : '?') : v}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );
}

/* ---------- Groups / arrays ---------- */
export function Groups({ groups, each, emoji, array }: { groups: number; each: number; emoji: string; array?: boolean }) {
  if (array) {
    return (
      <div className="array-grid" style={{ gridTemplateColumns: `repeat(${each}, 1fr)` }}>
        {Array.from({ length: groups * each }, (_, i) => (
          <span key={i}>{tx(emoji)}</span>
        ))}
      </div>
    );
  }
  return (
    <div className="groups">
      {Array.from({ length: groups }, (_, g) => (
        <div key={g} className="group-plate">
          {Array.from({ length: each }, (_, i) => (
            <span key={i}>{tx(emoji)}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- PV chips ---------- */
export function PVChips({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="pv-chips">
      {items.map((it, i) => (
        <span key={i} className="pv-chip" style={{ background: it.color }}>
          {it.label}
        </span>
      ))}
    </div>
  );
}

export function BigExpr({ text }: { text: string }) {
  return (
    <div className="big-expr" dir="ltr">
      {text}
    </div>
  );
}
