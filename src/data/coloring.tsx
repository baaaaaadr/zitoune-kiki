import type { ReactElement } from 'react';

type Shape = { id?: string; t: 'path' | 'circle' | 'ellipse' | 'rect' | 'polygon' | 'line'; a: Record<string, string | number>; fill?: string };

export interface ColoringPage {
  id: string;
  title: string;
  price: number;
  shapes: Shape[]; // in draw order; shapes with id are fillable
}

const R = (id: string, t: Shape['t'], a: Shape['a']): Shape => ({ id, t, a });
const D = (t: Shape['t'], a: Shape['a'], fill = 'none'): Shape => ({ t, a, fill });

const flower = (p: string, cx: number, cy: number, r = 9): Shape[] => [
  D('line', { x1: cx, y1: cy + 8, x2: cx, y2: cy + 40 }),
  ...[0, 72, 144, 216, 288].map((deg, i) =>
    R(`${p}p${i}`, 'circle', { cx: cx + Math.cos((deg * Math.PI) / 180) * r * 1.3, cy: cy + Math.sin((deg * Math.PI) / 180) * r * 1.3, r }),
  ),
  R(`${p}c`, 'circle', { cx, cy, r: r * 0.85 }),
];

const turtleShapes = (p: string, ox: number, oy: number, s: number): Shape[] => {
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy + y * s;
  const pts = (arr: number[][]) => arr.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
  return [
    R(`${p}tail`, 'polygon', { points: pts([[40, 205], [16, 214], [42, 220]]) }),
    R(`${p}leg1`, 'rect', { x: X(62), y: Y(200), width: 30 * s, height: 40 * s, rx: 13 * s }),
    R(`${p}leg2`, 'rect', { x: X(170), y: Y(200), width: 30 * s, height: 40 * s, rx: 13 * s }),
    R(`${p}head`, 'ellipse', { cx: X(248), cy: Y(160), rx: 36 * s, ry: 31 * s }),
    R(`${p}shell`, 'path', { d: `M${X(40)} ${Y(215)} Q${X(38)} ${Y(95)} ${X(140)} ${Y(88)} Q${X(232)} ${Y(92)} ${X(230)} ${Y(215)} Z` }),
    R(`${p}pc`, 'polygon', { points: pts([[112, 125], [168, 125], [186, 160], [168, 195], [112, 195], [94, 160]]) }),
    R(`${p}pt`, 'polygon', { points: pts([[104, 102], [176, 102], [168, 125], [112, 125]]) }),
    R(`${p}pl`, 'polygon', { points: pts([[58, 158], [94, 160], [112, 125], [104, 102], [74, 118]]) }),
    R(`${p}pr`, 'polygon', { points: pts([[220, 158], [186, 160], [168, 125], [176, 102], [206, 118]]) }),
    R(`${p}pbl`, 'polygon', { points: pts([[50, 205], [58, 158], [94, 160], [112, 195], [100, 207]]) }),
    R(`${p}pbr`, 'polygon', { points: pts([[226, 205], [220, 158], [186, 160], [168, 195], [180, 207]]) }),
    R(`${p}pb`, 'polygon', { points: pts([[112, 195], [168, 195], [180, 207], [100, 207]]) }),
    R(`${p}rim`, 'rect', { x: X(32), y: Y(204), width: 206 * s, height: 18 * s, rx: 9 * s }),
    D('circle', { cx: X(258), cy: Y(150), r: 10 * s }, '#fff'),
    D('circle', { cx: X(261), cy: Y(151), r: 5 * s }, '#222'),
    D('path', { d: `M${X(250)} ${Y(174)} Q${X(262)} ${Y(184)} ${X(274)} ${Y(172)}` }),
  ];
};

const rainbowBand = (i: number): Shape => {
  const ro = 130 - i * 14;
  const ri = ro - 14;
  return R(`band${i}`, 'path', { d: `M${150 - ro} 235 A${ro} ${ro} 0 0 1 ${150 + ro} 235 L${150 + ri} 235 A${ri} ${ri} 0 0 0 ${150 - ri} 235 Z` });
};

const star8 = (id: string, cx: number, cy: number, r: number): Shape => {
  const pts: string[] = [];
  for (let k = 0; k < 16; k++) {
    const rr = k % 2 ? r * 0.55 : r;
    const a = (k * Math.PI) / 8;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return R(id, 'polygon', { points: pts.join(' ') });
};

export const PAGES: ColoringPage[] = [
  {
    id: 'zitoune',
    title: 'Zitoune au soleil',
    price: 0,
    shapes: [
      R('sky', 'rect', { x: 0, y: 0, width: 300, height: 300 }),
      R('sun', 'circle', { cx: 255, cy: 50, r: 28 }),
      R('ground', 'path', { d: 'M0 215 Q150 185 300 215 L300 300 L0 300 Z' }),
      ...turtleShapes('t', 0, -10, 1),
      ...flower('f1', 40, 255),
      ...flower('f2', 270, 262, 8),
    ],
  },
  {
    id: 'papillon',
    title: 'Le papillon',
    price: 0,
    shapes: [
      R('bg', 'rect', { x: 0, y: 0, width: 300, height: 300 }),
      R('wul', 'path', { d: 'M150 150 C110 60 30 50 40 120 C45 150 110 160 150 150 Z' }),
      R('wur', 'path', { d: 'M150 150 C190 60 270 50 260 120 C255 150 190 160 150 150 Z' }),
      R('wll', 'path', { d: 'M150 155 C100 165 50 200 80 240 C105 265 140 215 150 155 Z' }),
      R('wlr', 'path', { d: 'M150 155 C200 165 250 200 220 240 C195 265 160 215 150 155 Z' }),
      R('s1', 'circle', { cx: 92, cy: 112, r: 18 }),
      R('s2', 'circle', { cx: 208, cy: 112, r: 18 }),
      R('s3', 'circle', { cx: 102, cy: 214, r: 12 }),
      R('s4', 'circle', { cx: 198, cy: 214, r: 12 }),
      R('s5', 'circle', { cx: 62, cy: 96, r: 8 }),
      R('s6', 'circle', { cx: 238, cy: 96, r: 8 }),
      R('body', 'ellipse', { cx: 150, cy: 168, rx: 11, ry: 56 }),
      R('head', 'circle', { cx: 150, cy: 106, r: 15 }),
      D('path', { d: 'M145 93 Q130 60 118 52' }),
      D('path', { d: 'M155 93 Q170 60 182 52' }),
      R('a1', 'circle', { cx: 117, cy: 50, r: 6 }),
      R('a2', 'circle', { cx: 183, cy: 50, r: 6 }),
      ...flower('fa', 40, 262, 8),
      ...flower('fb', 260, 262, 8),
    ],
  },
  {
    id: 'kiki',
    title: 'Kiki la princesse',
    price: 8,
    shapes: [
      R('sky', 'rect', { x: 0, y: 0, width: 300, height: 300 }),
      R('towerL', 'rect', { x: 20, y: 80, width: 50, height: 120 }),
      R('roofL', 'polygon', { points: '12,80 45,28 78,80' }),
      R('towerR', 'rect', { x: 230, y: 80, width: 50, height: 120 }),
      R('roofR', 'polygon', { points: '222,80 255,28 288,80' }),
      R('wall', 'rect', { x: 70, y: 115, width: 160, height: 85 }),
      R('door', 'path', { d: 'M130 200 L130 160 Q150 135 170 160 L170 200 Z' }),
      R('ground', 'path', { d: 'M0 200 Q150 185 300 200 L300 300 L0 300 Z' }),
      ...turtleShapes('k', 40, 85, 0.82),
      R('crown', 'polygon', { points: '222,196 228,162 240,178 248,152 256,178 268,162 272,196' }),
      R('gem1', 'circle', { cx: 248, cy: 180, r: 5 }),
      R('gem2', 'circle', { cx: 233, cy: 188, r: 4 }),
      R('gem3', 'circle', { cx: 263, cy: 188, r: 4 }),
      R('heart', 'path', { d: 'M40 240 C40 228 58 228 58 240 C58 228 76 228 76 240 C76 252 58 262 58 266 C58 262 40 252 40 240 Z' }),
    ],
  },
  {
    id: 'poisson',
    title: 'Le poisson',
    price: 8,
    shapes: [
      R('sea', 'rect', { x: 0, y: 0, width: 300, height: 300 }),
      R('sand', 'path', { d: 'M0 255 Q75 240 150 255 Q225 270 300 252 L300 300 L0 300 Z' }),
      R('weed1', 'path', { d: 'M250 255 Q235 220 255 190 Q270 165 255 130 Q275 160 268 195 Q258 225 268 255 Z' }),
      R('weed2', 'path', { d: 'M30 258 Q20 230 35 205 Q48 185 38 160 Q58 185 50 210 Q42 235 48 258 Z' }),
      R('finTop', 'path', { d: 'M115 92 Q150 35 195 98 Z' }),
      R('finBot', 'path', { d: 'M128 190 Q150 236 178 186 Z' }),
      R('tail', 'polygon', { points: '62,140 14,92 26,140 14,188' }),
      R('body', 'ellipse', { cx: 140, cy: 140, rx: 85, ry: 55 }),
      R('stripe1', 'path', { d: 'M120 88 Q108 140 120 192 L140 195 Q128 140 140 85 Z' }),
      R('stripe2', 'path', { d: 'M160 87 Q148 140 160 193 L178 189 Q166 140 178 91 Z' }),
      D('circle', { cx: 196, cy: 126, r: 12 }, '#fff'),
      D('circle', { cx: 199, cy: 127, r: 6 }, '#222'),
      D('path', { d: 'M212 152 Q220 158 214 164' }),
      R('b1', 'circle', { cx: 238, cy: 92, r: 10 }),
      R('b2', 'circle', { cx: 256, cy: 62, r: 7 }),
      R('b3', 'circle', { cx: 270, cy: 36, r: 5 }),
    ],
  },
  {
    id: 'chat',
    title: 'Le chaton',
    price: 10,
    shapes: [
      R('bg', 'rect', { x: 0, y: 0, width: 300, height: 300 }),
      R('floor', 'rect', { x: 0, y: 240, width: 300, height: 60 }),
      R('tail', 'path', { d: 'M195 225 Q275 210 255 140 Q250 122 238 132 Q256 192 192 206 Z' }),
      R('body', 'ellipse', { cx: 150, cy: 205, rx: 60, ry: 50 }),
      R('belly', 'ellipse', { cx: 150, cy: 215, rx: 30, ry: 32 }),
      R('pawL', 'ellipse', { cx: 125, cy: 252, rx: 17, ry: 10 }),
      R('pawR', 'ellipse', { cx: 175, cy: 252, rx: 17, ry: 10 }),
      R('earL', 'polygon', { points: '108,100 102,40 145,78' }),
      R('earR', 'polygon', { points: '192,100 198,40 155,78' }),
      R('inL', 'polygon', { points: '112,86 108,55 132,76' }),
      R('inR', 'polygon', { points: '188,86 192,55 168,76' }),
      R('head', 'circle', { cx: 150, cy: 122, r: 50 }),
      D('ellipse', { cx: 132, cy: 115, rx: 7, ry: 10 }, '#222'),
      D('ellipse', { cx: 168, cy: 115, rx: 7, ry: 10 }, '#222'),
      R('nose', 'polygon', { points: '144,134 156,134 150,142' }),
      D('path', { d: 'M150 142 Q142 152 134 148 M150 142 Q158 152 166 148' }),
      D('path', { d: 'M118 140 L88 134 M118 146 L88 150 M182 140 L212 134 M182 146 L212 150' }),
      R('yarn', 'circle', { cx: 58, cy: 238, r: 28 }),
      D('path', { d: 'M36 224 Q58 240 80 226 M34 244 Q58 258 82 246 M48 212 Q44 240 54 264' }),
    ],
  },
  {
    id: 'arc',
    title: "L'arc-en-ciel",
    price: 10,
    shapes: [
      R('sky', 'rect', { x: 0, y: 0, width: 300, height: 300 }),
      R('sun', 'circle', { cx: 50, cy: 50, r: 26 }),
      ...[0, 1, 2, 3, 4, 5].map(rainbowBand),
      R('hill1', 'path', { d: 'M0 250 Q70 200 150 245 L150 300 L0 300 Z' }),
      R('hill2', 'path', { d: 'M120 300 L120 250 Q220 195 300 240 L300 300 Z' }),
      R('cl1', 'ellipse', { cx: 30, cy: 232, rx: 30, ry: 18 }),
      R('cl2', 'ellipse', { cx: 58, cy: 222, rx: 24, ry: 20 }),
      R('cr1', 'ellipse', { cx: 270, cy: 232, rx: 30, ry: 18 }),
      R('cr2', 'ellipse', { cx: 242, cy: 222, rx: 24, ry: 20 }),
      ...flower('fl', 90, 262, 7),
      ...flower('fr', 220, 268, 7),
    ],
  },
  {
    id: 'porte',
    title: 'La porte de Chefchaouen',
    price: 12,
    shapes: [
      R('wall', 'rect', { x: 0, y: 0, width: 300, height: 300 }),
      R('frame', 'path', { d: 'M68 282 L68 130 Q68 48 150 48 Q232 48 232 130 L232 282 Z' }),
      R('door', 'path', { d: 'M90 282 L90 135 Q90 72 150 72 Q210 72 210 135 L210 282 Z' }),
      D('line', { x1: 150, y1: 72, x2: 150, y2: 282 }),
      R('p1', 'rect', { x: 102, y: 150, width: 38, height: 55, rx: 4 }),
      R('p2', 'rect', { x: 160, y: 150, width: 38, height: 55, rx: 4 }),
      R('p3', 'rect', { x: 102, y: 215, width: 38, height: 55, rx: 4 }),
      R('p4', 'rect', { x: 160, y: 215, width: 38, height: 55, rx: 4 }),
      star8('z0', 150, 108, 18),
      R('knock1', 'circle', { cx: 140, cy: 210, r: 5 }),
      R('knock2', 'circle', { cx: 160, cy: 210, r: 5 }),
      star8('z1', 34, 60, 18),
      star8('z2', 266, 60, 18),
      R('step', 'rect', { x: 58, y: 282, width: 184, height: 14, rx: 3 }),
      R('pot1', 'path', { d: 'M18 282 L24 240 L52 240 L58 282 Z' }),
      R('pot2', 'path', { d: 'M242 282 L248 240 L276 240 L282 282 Z' }),
      R('leaf1', 'ellipse', { cx: 38, cy: 222, rx: 20, ry: 22 }),
      R('leaf2', 'ellipse', { cx: 262, cy: 222, rx: 20, ry: 22 }),
    ],
  },
  {
    id: 'chateau',
    title: 'Le château',
    price: 15,
    shapes: [
      R('sky', 'rect', { x: 0, y: 0, width: 300, height: 300 }),
      R('sun', 'circle', { cx: 262, cy: 36, r: 20 }),
      R('c1', 'ellipse', { cx: 60, cy: 40, rx: 34, ry: 15 }),
      R('c2', 'ellipse', { cx: 190, cy: 30, rx: 26, ry: 12 }),
      R('ground', 'path', { d: 'M0 262 Q150 245 300 262 L300 300 L0 300 Z' }),
      R('tL', 'rect', { x: 30, y: 112, width: 60, height: 150 }),
      R('tR', 'rect', { x: 210, y: 112, width: 60, height: 150 }),
      R('keep', 'rect', { x: 90, y: 142, width: 120, height: 120 }),
      R('tC', 'rect', { x: 125, y: 72, width: 50, height: 80 }),
      R('rL', 'polygon', { points: '24,112 60,50 96,112' }),
      R('rR', 'polygon', { points: '204,112 240,50 276,112' }),
      R('rC', 'polygon', { points: '119,72 150,20 181,72' }),
      D('line', { x1: 60, y1: 50, x2: 60, y2: 30 }),
      D('line', { x1: 240, y1: 50, x2: 240, y2: 30 }),
      R('fL', 'polygon', { points: '60,30 80,36 60,42' }),
      R('fR', 'polygon', { points: '240,30 260,36 240,42' }),
      R('doorC', 'path', { d: 'M128 262 L128 220 Q150 192 172 220 L172 262 Z' }),
      R('w1', 'rect', { x: 50, y: 150, width: 20, height: 28, rx: 10 }),
      R('w2', 'rect', { x: 230, y: 150, width: 20, height: 28, rx: 10 }),
      R('w3', 'rect', { x: 140, y: 92, width: 20, height: 26, rx: 10 }),
      R('w4', 'rect', { x: 50, y: 200, width: 20, height: 28, rx: 10 }),
      R('w5', 'rect', { x: 230, y: 200, width: 20, height: 28, rx: 10 }),
    ],
  },
];

export function renderShape(s: Shape, fill: string | undefined, onTap?: () => void, key?: string | number): ReactElement {
  const Tag = s.t as any;
  const isRegion = !!s.id;
  const props: any = {
    ...s.a,
    fill: isRegion ? fill || '#ffffff' : s.fill,
    stroke: '#2b2b2b',
    strokeWidth: s.t === 'line' || (!isRegion && s.fill === 'none') ? 3 : 2.5,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  };
  if (isRegion && onTap) {
    props.onClick = onTap;
    props.style = { cursor: 'pointer' };
  }
  if (isRegion) props['data-region'] = s.id;
  return <Tag key={key} {...props} />;
}
