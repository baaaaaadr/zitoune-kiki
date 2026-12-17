import { useId } from 'react';

// Décor du jardin, façon livre d'images : ciel doux, collines et cyprès,
// grand arbre, buissons fleuris, fraisiers dans les coins.
function Strawberry({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 Q-10 -1 -9 9 Q-5 18 0 20 Q5 18 9 9 Q10 -1 0 0 Z" fill="#E8484F" stroke="#B0303A" strokeWidth="1.6" />
      {[
        [-4, 5],
        [3, 4],
        [-1, 10],
        [5, 11],
        [-5, 12],
        [1, 16],
      ].map(([a, b], i) => (
        <ellipse key={i} cx={a} cy={b} rx="0.9" ry="1.3" fill="#FCE38A" />
      ))}
      <path d="M-6 -1 L-2 -3 L0 -7 L2 -3 L6 -1 L2 0 L0 2 L-2 0 Z" fill="#5E9A3A" stroke="#3F7428" strokeWidth="1" />
    </g>
  );
}

function Leaf({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 Q-11 -10 0 -26 Q11 -10 0 0 Z" fill="#62A043" stroke="#3F7428" strokeWidth="1.6" />
      <path d="M0 -2 L0 -22 M0 -9 L-5 -14 M0 -9 L5 -14 M0 -16 L-3 -19 M0 -16 L3 -19" stroke="#3F7428" strokeWidth="1" fill="none" />
    </g>
  );
}

function StrawberryPlant({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 300) scale(${flip ? -1 : 1} 1)`}>
      <Leaf x={6} y={0} r={-40} s={1.3} />
      <Leaf x={14} y={-4} r={-8} s={1.4} />
      <Leaf x={22} y={0} r={30} s={1.2} />
      <Leaf x={40} y={2} r={50} s={1.1} />
      <path d="M14 -30 Q20 -44 30 -38" stroke="#4E8A2E" strokeWidth="1.6" fill="none" />
      <Strawberry x={30} y={-38} s={1} r={-10} />
      <Strawberry x={8} y={-22} s={0.9} r={12} />
      <Strawberry x={42} y={-16} s={1.05} r={-20} />
      <g transform="translate(24 -50)">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy="-3.5" rx="2.6" ry="3.6" fill="#fff" stroke="#E8DCC8" strokeWidth="0.6" transform={`rotate(${a})`} />
        ))}
        <circle r="2" fill="#F6C24A" />
      </g>
    </g>
  );
}

function Flower({ x, y, c = '#fff', s = 1 }: { x: number; y: number; c?: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-2.8" rx="2" ry="2.8" fill={c} transform={`rotate(${a})`} />
      ))}
      <circle r="1.6" fill="#F6C24A" />
    </g>
  );
}

const TUFTS: [number, number][] = [
  [118, 236],
  [160, 252],
  [205, 232],
  [238, 262],
  [280, 240],
  [330, 232],
  [100, 268],
  [190, 284],
  [262, 288],
  [146, 222],
];

export function GardenBackdrop() {
  const id = useId().replace(/:/g, '');
  return (
    <svg className="gb-svg" viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CBE5EC" />
          <stop offset="0.6" stopColor="#EEF3DC" />
        </linearGradient>
        <linearGradient id={`grass${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B2D172" />
          <stop offset="1" stopColor="#97BF57" />
        </linearGradient>
      </defs>
      <rect width="360" height="300" fill={`url(#sky${id})`} />
      <g fill="#fff" opacity="0.75">
        <ellipse cx="250" cy="44" rx="26" ry="8" />
        <ellipse cx="268" cy="38" rx="16" ry="9" />
        <ellipse cx="318" cy="70" rx="20" ry="6" />
      </g>
      {/* collines lointaines et cyprès */}
      <path d="M0 168 Q60 138 120 156 Q190 128 260 148 Q320 132 360 146 L360 300 L0 300 Z" fill="#CBDDA2" />
      <g fill="#95B06B">
        <ellipse cx="150" cy="138" rx="6" ry="21" />
        <ellipse cx="163" cy="146" rx="5" ry="15" />
        <ellipse cx="298" cy="128" rx="6" ry="19" />
        <circle cx="214" cy="146" r="10" fill="#A9C27D" />
        <circle cx="226" cy="150" r="8" fill="#A9C27D" />
      </g>
      <path d="M0 198 Q90 166 180 188 Q270 162 360 182 L360 300 L0 300 Z" fill="#B9D282" />
      {/* buissons fleuris */}
      <g>
        <circle cx="334" cy="180" r="24" fill="#9CC066" />
        <circle cx="304" cy="190" r="17" fill="#A8C972" />
        <circle cx="356" cy="196" r="18" fill="#8DB45A" />
        <Flower x={326} y={168} c="#F6A5BB" s={0.9} />
        <Flower x={342} y={186} c="#F6A5BB" s={0.8} />
        <Flower x={306} y={184} c="#fff" s={0.8} />
        <circle cx="20" cy="196" r="22" fill="#9CC066" />
        <circle cx="0" cy="206" r="18" fill="#8DB45A" />
        <Flower x={16} y={186} c="#fff" s={0.8} />
        <Flower x={28} y={200} c="#F6A5BB" s={0.8} />
      </g>
      {/* herbe */}
      <path d="M0 214 Q180 198 360 214 L360 300 L0 300 Z" fill={`url(#grass${id})`} />
      {/* grand arbre */}
      <g className="gb-tree">
        <ellipse cx="78" cy="236" rx="38" ry="7" fill="rgba(60,80,20,0.18)" />
        <path d="M60 236 Q68 196 62 156 Q58 126 70 104 L84 106 Q76 132 82 160 Q88 200 96 236 Z" fill="#8A5A35" stroke="#6A4226" strokeWidth="2" />
        <path d="M66 128 Q44 110 30 92" stroke="#8A5A35" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M78 120 Q102 98 120 92" stroke="#8A5A35" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M70 180 Q72 200 70 220" stroke="#6A4226" strokeWidth="1.5" fill="none" />
        <g fill="#86AE4F">
          <circle cx="38" cy="72" r="38" />
          <circle cx="86" cy="50" r="44" />
          <circle cx="128" cy="76" r="34" />
          <circle cx="16" cy="104" r="26" />
          <circle cx="72" cy="98" r="34" />
          <circle cx="114" cy="104" r="26" />
        </g>
        <g fill="#9FC266">
          <circle cx="72" cy="40" r="26" />
          <circle cx="112" cy="62" r="19" />
          <circle cx="34" cy="62" r="20" />
        </g>
        <g fill="#BBD681">
          <ellipse cx="62" cy="30" rx="7" ry="4" transform="rotate(-30 62 30)" />
          <ellipse cx="98" cy="40" rx="6" ry="3.5" transform="rotate(20 98 40)" />
          <ellipse cx="30" cy="56" rx="6" ry="3.5" transform="rotate(-20 30 56)" />
          <ellipse cx="120" cy="60" rx="6" ry="3.5" transform="rotate(30 120 60)" />
          <ellipse cx="80" cy="70" rx="6" ry="3.5" transform="rotate(-10 80 70)" />
        </g>
        <g fill="#6F9840" opacity="0.6">
          <circle cx="60" cy="112" r="20" />
          <circle cx="98" cy="116" r="16" />
        </g>
      </g>
      {/* touffes d'herbe et fleurs */}
      <g stroke="#7DA548" strokeWidth="1.8" fill="none" strokeLinecap="round">
        {TUFTS.map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l-3 -7 M${x} ${y} l0 -9 M${x} ${y} l3 -7`} />
        ))}
      </g>
      <Flower x={132} y={246} />
      <Flower x={226} y={248} c="#F6A5BB" />
      <Flower x={300} y={262} />
      <Flower x={176} y={272} c="#F9D56E" />
      <StrawberryPlant x={-6} />
      <StrawberryPlant x={366} flip />
    </svg>
  );
}

// Fontaine en zellige (décor « fontaine » du jardin)
export function Fountain({ size = 100 }: { size?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 100 86" width={size} height={(size * 86) / 100} className="fountain-svg" aria-hidden="true">
      <defs>
        <pattern id={`zl${id}`} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#FFF8EA" />
          <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="#3E7FC1" />
          <path d="M5 2.6 L7.4 5 L5 7.4 L2.6 5 Z" fill="#FFF8EA" />
          <circle cx="5" cy="5" r="1.1" fill="#3FA27A" />
          <circle cx="0" cy="0" r="1.4" fill="#E0884E" />
          <circle cx="10" cy="10" r="1.4" fill="#E0884E" />
          <circle cx="10" cy="0" r="1.4" fill="#E0884E" />
          <circle cx="0" cy="10" r="1.4" fill="#E0884E" />
        </pattern>
      </defs>
      <ellipse cx="50" cy="80" rx="48" ry="5" fill="rgba(60,80,20,0.18)" />
      <path d="M4 58 L4 72 Q50 86 96 72 L96 58 Z" fill={`url(#zl${id})`} stroke="#B79A6B" strokeWidth="2" strokeLinejoin="round" />
      <path d="M4 72 Q50 86 96 72" fill="none" stroke="#B79A6B" strokeWidth="2" />
      <ellipse cx="50" cy="58" rx="46" ry="10" fill="#E9D7B4" stroke="#B79A6B" strokeWidth="2" />
      <ellipse cx="50" cy="58" rx="40" ry="7" fill="#9BD6EC" />
      <path d="M28 58 Q34 55 40 58 M58 59 Q64 56 70 59" stroke="#E8F7FC" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <rect x="45" y="30" width="10" height="28" rx="2" fill="#E6D1A9" stroke="#B79A6B" strokeWidth="2" />
      <ellipse cx="50" cy="31" rx="17" ry="5" fill="#E9D7B4" stroke="#B79A6B" strokeWidth="2" />
      <ellipse cx="50" cy="30" rx="13" ry="3" fill="#9BD6EC" />
      <rect x="47.5" y="16" width="5" height="14" rx="2" fill="#E6D1A9" stroke="#B79A6B" strokeWidth="1.6" />
      <g className="fountain-water" stroke="#8ECFEA" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M50 14 Q50 4 50 2" />
        <path d="M49 10 Q40 10 36 30" />
        <path d="M51 10 Q60 10 64 30" />
        <path d="M34 32 Q30 42 28 56" />
        <path d="M66 32 Q70 42 72 56" />
      </g>
    </svg>
  );
}
