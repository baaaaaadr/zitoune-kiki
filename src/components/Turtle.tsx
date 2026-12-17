import { useId, type CSSProperties } from 'react';

export type Mood = 'happy' | 'sleep' | 'cheer' | 'think' | 'eat';

// Style « livre d'images » : carapace à écailles hexagonales, grands yeux,
// joues roses. Zitoune : grande, vert olive. Kiki : petite, peau turquoise,
// carapace rose et couronne dorée.
const PAL = {
  zitoune: {
    skin: '#A9C25C',
    skinD: '#6C8530',
    far: '#8FA947',
    shell: '#7E9336',
    shellD: '#55661F',
    scute: '#93A944',
    scuteL: '#ABBF5F',
    rim: '#EED8A6',
    rimD: '#B99A5E',
  },
  kiki: {
    skin: '#67CCC4',
    skinD: '#2E8C86',
    far: '#4DB3AB',
    shell: '#EE97AF',
    shellD: '#C25A79',
    scute: '#F4AEC1',
    scuteL: '#FAD0DC',
    rim: '#F7E2B6',
    rimD: '#C9A56A',
  },
};

const INK = '#3A2A1E';

// hexagone « à plat » : sommets à gauche et à droite
const hex = (cx: number, cy: number, w: number, h: number) =>
  `${cx - w},${cy} ${cx - w / 2},${cy - h} ${cx + w / 2},${cy - h} ${cx + w},${cy} ${cx + w / 2},${cy + h} ${cx - w / 2},${cy + h}`;

// nid d'abeille qui couvre le dôme
const W = 23;
const H = 18;
const CELLS: [number, number][] = [];
for (let c = 0; c < 6; c++) {
  const x = 27 + c * 1.5 * W;
  for (let r = 0; r < 3; r++) CELLS.push([x, (c % 2 ? 58 : 40) + r * 2 * H]);
}

const DOME = 'M18 108 C18 62 50 30 96 30 C142 30 174 62 174 108 Z';

function Mouth({ mood, x, y }: { mood: Mood; x: number; y: number }) {
  if (mood === 'think') return <path d={`M${x - 6} ${y + 2} Q${x} ${y - 1} ${x + 6} ${y + 2}`} stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />;
  if (mood === 'sleep') return <path d={`M${x - 6} ${y} Q${x} ${y + 4} ${x + 6} ${y}`} stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />;
  if (mood === 'eat')
    return (
      <g>
        <ellipse cx={x + 1} cy={y + 3} rx="5.5" ry="6.5" fill="#7A2E36" stroke={INK} strokeWidth="2" />
        <ellipse cx={x + 1} cy={y + 6} rx="3.2" ry="2.2" fill="#F08A9C" />
      </g>
    );
  const big = mood === 'cheer' ? 1.35 : 1;
  const w = 10 * big;
  const d = 11 * big;
  return (
    <g>
      <path d={`M${x - w} ${y - 2} Q${x} ${y + d} ${x + w} ${y - 2} Q${x} ${y + 2} ${x - w} ${y - 2} Z`} fill="#7A2E36" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <ellipse cx={x + 1} cy={y + d * 0.55} rx={3.8 * big} ry={2.2 * big} fill="#F08A9C" />
    </g>
  );
}

function Eye({ x, y, rx, ry, mood }: { x: number; y: number; rx: number; ry: number; mood: Mood }) {
  if (mood === 'sleep') return <path d={`M${x - rx} ${y + 1} Q${x} ${y + ry * 0.7} ${x + rx} ${y + 1}`} stroke={INK} strokeWidth="2.8" fill="none" strokeLinecap="round" />;
  const up = mood === 'think' ? -ry * 0.3 : 0;
  const pr = rx * 0.66;
  return (
    <g className="eye">
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx={x + rx * 0.2} cy={y + ry * 0.12 + up} r={pr} fill="#2B1E16" />
      <circle cx={x + rx * 0.45} cy={y - ry * 0.22 + up} r={pr * 0.38} fill="#fff" />
      <circle cx={x - rx * 0.1} cy={y + ry * 0.38 + up} r={pr * 0.17} fill="#fff" />
    </g>
  );
}

export default function Turtle({
  who,
  mood = 'happy',
  size = 160,
  flip = false,
  className = '',
  style,
  onClick,
}: {
  who: 'zitoune' | 'kiki';
  mood?: Mood;
  size?: number;
  flip?: boolean;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}) {
  const p = PAL[who];
  const clip = `shell${useId().replace(/:/g, '')}`;
  const kiki = who === 'kiki';
  const leg = (x: number, fill: string, cls?: string) => (
    <g className={cls}>
      <path d={`M${x} 102 L${x + 28} 102 L${x + 29} 134 Q${x + 29} 143 ${x + 21} 143 L${x + 8} 143 Q${x - 1} 143 ${x - 1} 134 Z`} fill={fill} stroke={p.skinD} strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${x + 6} 143 v-4 M${x + 14} 143 v-4 M${x + 22} 143 v-4`} stroke={p.rim} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
  return (
    <svg
      viewBox="0 0 220 160"
      width={size}
      height={(size * 160) / 220}
      className={`turtle ${className} mood-${mood}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, ...style }}
      onClick={onClick}
      role="img"
      aria-label={kiki ? 'Kiki' : 'Zitoune'}
    >
      <defs>
        <clipPath id={clip}>
          <path d={DOME} />
        </clipPath>
      </defs>
      {/* ombre */}
      <ellipse cx="100" cy="147" rx="84" ry="8" fill="rgba(70,50,20,0.16)" />
      {/* pattes du fond */}
      {leg(56, p.far)}
      {leg(140, p.far)}
      {/* queue */}
      <path d="M24 104 Q8 106 4 118 Q16 117 28 114 Z" fill={p.skin} stroke={p.skinD} strokeWidth="3" strokeLinejoin="round" />
      {/* pattes de devant */}
      <g className="legs">
        {leg(34, p.skin, 'leg leg-b')}
        {leg(122, p.skin, 'leg leg-f')}
      </g>
      {/* tête */}
      <g className="head">
        <path d="M154 100 Q170 92 178 74" stroke={p.skinD} strokeWidth="31" strokeLinecap="round" fill="none" />
        <path d="M154 100 Q170 92 178 74" stroke={p.skin} strokeWidth="25" strokeLinecap="round" fill="none" />
        <ellipse cx={kiki ? 186 : 188} cy="64" rx={kiki ? 31 : 32} ry={kiki ? 28 : 28} fill={p.skin} stroke={p.skinD} strokeWidth="3" />
        {kiki ? (
          <>
            <ellipse cx="169" cy="76" rx="6.5" ry="4" fill="#FF8FA8" opacity="0.75" />
            <ellipse cx="205" cy="75" rx="6.5" ry="4" fill="#FF8FA8" opacity="0.75" />
            <Eye x={176} y={60} rx={8.5} ry={10} mood={mood} />
            <Eye x={198} y={59} rx={9} ry={10.5} mood={mood} />
            <Mouth mood={mood} x={188} y={78} />
            <g className="crown">
              <path d="M170 42 L167 24 L177 32 L185 18 L193 32 L203 24 L200 42 Z" fill="#F6C24A" stroke="#C48A1C" strokeWidth="2.5" strokeLinejoin="round" />
              <rect x="169" y="38" width="32" height="6" rx="3" fill="#F9D677" stroke="#C48A1C" strokeWidth="2" />
              <circle cx="185" cy="33" r="3.2" fill="#E8577B" />
              <circle cx="167" cy="24" r="2.6" fill="#FBE29A" stroke="#C48A1C" strokeWidth="1.5" />
              <circle cx="185" cy="18" r="2.6" fill="#FBE29A" stroke="#C48A1C" strokeWidth="1.5" />
              <circle cx="203" cy="24" r="2.6" fill="#FBE29A" stroke="#C48A1C" strokeWidth="1.5" />
            </g>
          </>
        ) : (
          <>
            <ellipse cx="188" cy="77" rx="8" ry="4.8" fill="#FF8FA8" opacity="0.8" />
            <path d="M186 38 Q196 33 207 38" stroke={p.skinD} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <Eye x={198} y={55} rx={11.5} ry={13} mood={mood} />
            <circle cx="217" cy="61" r="1.8" fill={p.skinD} />
            <Mouth mood={mood} x={204} y={77} />
          </>
        )}
      </g>
      {/* carapace */}
      <g className="shell">
        <path d={DOME} fill={p.shell} />
        <g clipPath={`url(#${clip})`}>
          {CELLS.map(([x, y], i) => (
            <g key={i}>
              <polygon points={hex(x, y, W, H)} fill={p.scute} stroke={p.shellD} strokeWidth="2.6" strokeLinejoin="round" />
              <polygon points={hex(x, y + 1, W * 0.55, H * 0.55)} fill={p.scuteL} stroke={p.shellD} strokeOpacity="0.35" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          ))}
          <path d="M0 92 Q96 102 220 92 L220 130 L0 130 Z" fill={p.shell} stroke={p.shellD} strokeWidth="2.6" />
          {[30, 50, 72, 96, 120, 142, 162].map((x) => (
            <path key={x} d={`M${x} 97 L${x + (x - 96) / 14} 109`} stroke={p.shellD} strokeWidth="2.4" strokeLinecap="round" />
          ))}
          <ellipse cx="66" cy="40" rx="20" ry="7" fill="#fff" opacity="0.22" transform="rotate(-28 66 40)" />
        </g>
        <path d={DOME} fill="none" stroke={p.shellD} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M13 104 Q96 118 179 104 L178 111 Q96 127 14 111 Z" fill={p.rim} stroke={p.rimD} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      {mood === 'sleep' && (
        <g className="zzz" fill="#6A6FB8" style={{ fontFamily: "var(--font)", fontWeight: 700 }}>
          <text x="204" y="34" fontSize="18">
            z
          </text>
          <text x="212" y="18" fontSize="14">
            z
          </text>
        </g>
      )}
      {mood === 'cheer' && (
        <g className="sparkles" fill="#F6C24A">
          <path d="M14 30 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" />
          <path d="M150 4 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z" />
        </g>
      )}
    </svg>
  );
}
