import type { CSSProperties, ReactNode } from 'react';

// Icônes dessinées à la main, style « carnet d'images » : aplats doux et
// contour plus foncé aux bouts arrondis.
type P = { size?: number; className?: string; style?: CSSProperties };

function Svg({ size = 48, className = '', style, children, label }: P & { children: ReactNode; label?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={`ico ${className}`} style={style} aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}>
      <g strokeLinejoin="round" strokeLinecap="round">{children}</g>
    </svg>
  );
}

const T: CSSProperties = { fontFamily: 'var(--font)', fontWeight: 700 };

export function IconSchool(p: P) {
  return (
    <Svg {...p}>
      <path d="M5 20 L5 53 Q19 48 32 54 Q45 48 59 53 L59 20" fill="#A88BDC" stroke="#6E54A8" strokeWidth="2.5" />
      <path d="M32 18 Q20 10 8 14 L8 47 Q20 43 32 50 Z" fill="#FFF8EC" stroke="#6E54A8" strokeWidth="2.5" />
      <path d="M32 18 Q44 10 56 14 L56 47 Q44 43 32 50 Z" fill="#FFF8EC" stroke="#6E54A8" strokeWidth="2.5" />
      <path d="M13 36 Q13 27 20 27 Q27 27 27 36 Z" fill="#93A944" stroke="#55661F" strokeWidth="1.8" />
      <circle cx="28.4" cy="31.5" r="2.8" fill="#A9C25C" stroke="#55661F" strokeWidth="1.4" />
      <path d="M36 36 Q36 28.5 42 28.5 Q48 28.5 48 36 Z" fill="#F4AEC1" stroke="#C25A79" strokeWidth="1.8" />
      <circle cx="49.3" cy="32" r="2.6" fill="#67CCC4" stroke="#2E8C86" strokeWidth="1.4" />
      <path d="M47.6 27.5 l0.8 -2.2 l1.2 1.4 l1.2 -1.4 l0.8 2.2 z" fill="#F6C24A" stroke="#C48A1C" strokeWidth="0.8" />
    </Svg>
  );
}

function cube(cx: number, cy: number, a: number, k: string) {
  const w = a * 0.866;
  const top = `${cx},${cy - a} ${cx + w},${cy - a / 2} ${cx},${cy} ${cx - w},${cy - a / 2}`;
  const left = `${cx - w},${cy - a / 2} ${cx},${cy} ${cx},${cy + a} ${cx - w},${cy + a / 2}`;
  const right = `${cx},${cy} ${cx + w},${cy - a / 2} ${cx + w},${cy + a / 2} ${cx},${cy + a}`;
  return (
    <g key={k} stroke="#3E78B5" strokeWidth="2">
      <polygon points={top} fill="#D3EAFB" />
      <polygon points={left} fill="#93C6EF" />
      <polygon points={right} fill="#66A7DE" />
    </g>
  );
}

export function IconLab(p: P) {
  return <Svg {...p}>{[cube(19, 41, 15, 'a'), cube(45, 41, 15, 'b'), cube(32, 18.5, 15, 'c')]}</Svg>;
}

export function IconGarden(p: P) {
  const petals = Array.from({ length: 9 }, (_, i) => {
    const a = (i * 360) / 9;
    return <ellipse key={i} cx="18" cy="21" rx="3.6" ry="6.5" fill="#F7C744" stroke="#C99520" strokeWidth="1.4" transform={`rotate(${a} 18 28) translate(0 0)`} />;
  });
  return (
    <Svg {...p}>
      <path d="M18 34 L18 57" stroke="#5E9A3A" strokeWidth="3" />
      <path d="M18 48 Q10 44 8 38 Q16 38 18 46" fill="#7DB84E" stroke="#4E8A2E" strokeWidth="1.6" />
      <path d="M30 57 L30 45" stroke="#5E9A3A" strokeWidth="2.6" />
      {petals}
      <circle cx="18" cy="28" r="5.6" fill="#9A6A2E" stroke="#6B4520" strokeWidth="1.5" />
      <circle cx="30" cy="42" r="4.2" fill="#F49AB4" stroke="#C25A79" strokeWidth="1.4" />
      <circle cx="30" cy="42" r="1.6" fill="#F7C744" />
      <path d="M8 57 Q20 53 32 57 Q44 53 56 57" fill="none" stroke="#7DB84E" strokeWidth="2.4" />
      <path d="M40 14 L56 14 Q58 14 58 16 L58 28 Q58 31 55 31 L42 31 Q39 31 39 28 Z" fill="#F2C14E" stroke="#C48A1C" strokeWidth="2.2" />
      <path d="M41 19 L30 26" stroke="#C48A1C" strokeWidth="5" />
      <path d="M41 19 L30 26" stroke="#F2C14E" strokeWidth="2.4" />
      <path d="M44 14 Q48 6 54 14" fill="none" stroke="#C48A1C" strokeWidth="2.4" />
      <g fill="#6FB6E8">
        <path d="M27 31 q-1.6 2.6 0 3.4 q1.6 -0.8 0 -3.4 z" />
        <path d="M31 33 q-1.6 2.6 0 3.4 q1.6 -0.8 0 -3.4 z" />
        <path d="M25 36 q-1.6 2.6 0 3.4 q1.6 -0.8 0 -3.4 z" />
      </g>
    </Svg>
  );
}

export function IconBrush(p: P) {
  return (
    <Svg {...p}>
      <path d="M54 8 L31 33" stroke="#B4506B" strokeWidth="10" />
      <path d="M54 8 L31 33" stroke="#F5A9BF" strokeWidth="6" />
      <path d="M32 32 L26 38" stroke="#7D8694" strokeWidth="12" strokeLinecap="butt" />
      <path d="M32 32 L26 38" stroke="#C7CDD6" strokeWidth="8" strokeLinecap="butt" />
      <path d="M27 36 Q19 37 13 47 Q9 56 17 54 Q27 50 30 41 Z" fill="#E8657F" stroke="#A8445C" strokeWidth="2.2" />
      <path d="M15 51 Q19 46 22 44" stroke="#FFC7D3" strokeWidth="1.8" fill="none" />
    </Svg>
  );
}

function block(x: number, y: number, n: string, fill: string, stroke: string) {
  return (
    <g key={n}>
      <rect x={x} y={y} width="20" height="20" rx="4" fill={fill} stroke={stroke} strokeWidth="2.2" />
      <text x={x + 10} y={y + 15.5} textAnchor="middle" fontSize="15" fill="#4A3424" style={T}>
        {n}
      </text>
    </g>
  );
}

export function IconMaths(p: P) {
  return <Svg {...p}>{[block(22, 10, '2', '#F7D06B', '#C99A28'), block(10, 32, '1', '#F6A08F', '#C8604E'), block(34, 32, '3', '#8FD3D8', '#3C9AA3')]}</Svg>;
}

function letter(x: number, y: number, c: string, fill: string, stroke: string, size = 22) {
  return (
    <text key={c} x={x} y={y} textAnchor="middle" fontSize={size} fill={fill} stroke={stroke} strokeWidth="2.4" paintOrder="stroke" style={T}>
      {c}
    </text>
  );
}

export function IconABC(p: P) {
  return <Svg {...p}>{[letter(30, 26, 'A', '#EF7D8E', '#B84A5E'), letter(19, 52, 'B', '#5FC1C8', '#2E8C93'), letter(44, 54, 'C', '#F4BB4C', '#B9861E')]}</Svg>;
}

export function IconArabic(p: P) {
  return (
    <Svg {...p}>
      <path d="M17 46 L12 60 M47 46 L52 60" stroke="#8A6230" strokeWidth="3" />
      <rect x="6" y="10" width="52" height="38" rx="5" fill="#D3A566" stroke="#8A6230" strokeWidth="2.4" />
      <rect x="11" y="15" width="42" height="28" rx="2.5" fill="#FFF6E3" stroke="#B8894A" strokeWidth="1.4" />
      <text x="32" y="34" textAnchor="middle" fontSize="12.5" fill="#6B3E1E" style={{ fontFamily: 'var(--ar-ui)', fontWeight: 600 }} direction="rtl">
        العربية
      </text>
      <rect x="40" y="44" width="9" height="3" rx="1.5" fill="#fff" stroke="#B8894A" strokeWidth="1" />
    </Svg>
  );
}

export function IconHome({ active, ...p }: P & { active?: boolean }) {
  const f = active ? '#7A9A3A' : '#F6E9D2';
  const s = active ? '#56701F' : '#C9AE86';
  return (
    <Svg {...p}>
      <path d="M12 30 L12 54 Q12 56 14 56 L50 56 Q52 56 52 54 L52 30" fill={f} stroke={s} strokeWidth="3" />
      <path d="M6 32 L32 10 L58 32" fill="none" stroke={s} strokeWidth="4" />
      <path d="M26 56 L26 42 Q26 38 30 38 L34 38 Q38 38 38 42 L38 56" fill={active ? '#FFFCF3' : '#FFFDF8'} stroke={s} strokeWidth="2.6" />
      <path d="M40 15 Q46 6 55 8 Q52 17 42 18 Z" fill={active ? '#A9C25C' : '#E9D9BC'} stroke={s} strokeWidth="2" />
    </Svg>
  );
}

const STAR = 'M32 7 L39.2 22.6 L56 24.6 L43.6 36 L47 53 L32 44.6 L17 53 L20.4 36 L8 24.6 L24.8 22.6 Z';
export function IconStar({ active, ...p }: P & { active?: boolean }) {
  return (
    <Svg {...p}>
      <path d={STAR} fill={active ? '#F6C24A' : '#F6E3C3'} stroke={active ? '#C48A1C' : '#C9AE86'} strokeWidth="3" />
    </Svg>
  );
}

export function IconTurtle({ active, ...p }: P & { active?: boolean }) {
  const f = active ? '#93A944' : '#F3E1C2';
  const s = active ? '#55661F' : '#C9AE86';
  return (
    <Svg {...p}>
      <path d="M14 44 L14 52 M24 46 L24 53 M40 46 L40 53 M50 44 L50 52" stroke={s} strokeWidth="5" />
      <circle cx="55" cy="36" r="5.5" fill={f} stroke={s} strokeWidth="2.6" />
      <path d="M6 44 Q6 20 30 20 Q52 20 52 44 Z" fill={f} stroke={s} strokeWidth="3" />
      <path d="M20 26 L24 34 L36 34 L40 26 M24 34 L20 44 M36 34 L40 44 M11 36 L22 36 M38 36 L49 36" fill="none" stroke={s} strokeWidth="2" />
      <path d="M4 45 Q29 50 54 45" fill="none" stroke={s} strokeWidth="3" />
    </Svg>
  );
}

export function IconGear(p: P) {
  const teeth = Array.from({ length: 8 }, (_, i) => <rect key={i} x="28" y="5" width="8" height="12" rx="2.5" transform={`rotate(${i * 45} 32 32)`} fill="#FBE3CF" stroke="#D08455" strokeWidth="3" />);
  return (
    <Svg {...p}>
      {teeth}
      <circle cx="32" cy="32" r="17" fill="#FBE3CF" stroke="#D08455" strokeWidth="3" />
      <circle cx="32" cy="32" r="7" fill="#FFFCF3" stroke="#D08455" strokeWidth="3" />
    </Svg>
  );
}

export function IconSpeaker(p: P) {
  return (
    <Svg {...p}>
      <path d="M10 25 L20 25 L33 13 L33 51 L20 39 L10 39 Z" fill="#F6C24A" stroke="#9A6A2E" strokeWidth="3" />
      <path d="M41 24 Q46 32 41 40" fill="none" stroke="#9A6A2E" strokeWidth="3.6" />
      <path d="M47 17 Q57 32 47 47" fill="none" stroke="#9A6A2E" strokeWidth="3.6" />
    </Svg>
  );
}

export function IconReplay(p: P) {
  return (
    <Svg {...p}>
      <path d="M48 22 A19 19 0 1 0 51 36" fill="none" stroke="#C76A3A" strokeWidth="5" />
      <path d="M50 8 L50 24 L34 24" fill="none" stroke="#C76A3A" strokeWidth="5" />
    </Svg>
  );
}
