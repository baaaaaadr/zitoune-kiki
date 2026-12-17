import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

export type Place = 'th' | 'h' | 't' | 'u';
export const PLACES: Place[] = ['th', 'h', 't', 'u'];
export const PLACE_VALUE: Record<Place, number> = { th: 1000, h: 100, t: 10, u: 1 };
export const PLACE_COLORS: Record<Place, string> = { th: '#FF6B6B', h: '#5DBB63', t: '#4D96FF', u: '#FFC93C' };
export const LOWER: Partial<Record<Place, Place>> = { th: 'h', h: 't', t: 'u' };
export const HIGHER: Partial<Record<Place, Place>> = { h: 'th', t: 'h', u: 't' };

type V3 = [number, number, number];
export interface BlockItem {
  id: string;
  kind: Place;
  spawn?: V3;
  /** cible imposée (rassemblement avant un regroupement, ou envol quand on enlève) */
  to?: V3;
  /** bloc en train de partir (soustraction) : il s'envole et disparaît */
  out?: boolean;
}
export interface Counts {
  th: number;
  h: number;
  t: number;
  u: number;
}

/** live positions of blocks, updated every frame (used to spawn pieces where a block was) */
export const livePos = new Map<string, THREE.Vector3>();

let uid = 0;
const nid = (k: Place) => `${k}-${++uid}`;

export function blocksFromCounts(c: Partial<Counts>): BlockItem[] {
  const out: BlockItem[] = [];
  for (const p of PLACES) for (let i = 0; i < (c[p] || 0); i++) out.push({ id: nid(p), kind: p });
  return out;
}
export function countsOf(blocks: BlockItem[]): Counts {
  const c: Counts = { th: 0, h: 0, t: 0, u: 0 };
  for (const b of blocks) if (!b.out) c[b.kind]++;
  return c;
}
export const valueOf = (c: Counts) => c.th * 1000 + c.h * 100 + c.t * 10 + c.u;

export function useBlocks(initial: Partial<Counts> = {}, slow = 1) {
  const [blocks, setBlocks] = useState<BlockItem[]>(() => blocksFromCounts(initial));
  const counts = useMemo(() => countsOf(blocks), [blocks]);
  const add = useCallback((k: Place) => setBlocks((b) => [...b, { id: nid(k), kind: k }]), []);
  const remove = useCallback(
    (k: Place) =>
      setBlocks((b) => {
        const idx = b.map((x) => (x.to ? '' : x.kind)).lastIndexOf(k);
        if (idx < 0) return b;
        return b.filter((_, i) => i !== idx);
      }),
    [],
  );
  const breakOne = useCallback((id: string) => {
    setBlocks((b) => {
      const blk = b.find((x) => x.id === id);
      if (!blk || blk.to) return b;
      const low = LOWER[blk.kind];
      if (!low) return b;
      const p = livePos.get(id) || new THREE.Vector3();
      const pieces: BlockItem[] = [];
      for (let k = 0; k < 10; k++) {
        let s: V3;
        if (blk.kind === 't') s = [p.x, p.y - 4.5 + k, p.z];
        else if (blk.kind === 'h') s = [p.x - 4.5 + k, p.y + 4.5, p.z];
        else s = [p.x, p.y - 4.5 + k, p.z];
        pieces.push({ id: nid(low), kind: low, spawn: s });
      }
      return [...b.filter((x) => x.id !== id), ...pieces];
    });
  }, []);
  const breakKind = useCallback(
    (k: Place) => {
      const last = [...blocks].reverse().find((x) => x.kind === k && !x.to);
      if (last) breakOne(last.id);
    },
    [blocks, breakOne],
  );
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);
  const group = useCallback((k: Place) => {
    // 1) les 10 blocs se rassemblent pour former le bloc supérieur, 2) ils sont remplacés par ce bloc
    const hi = HIGHER[k];
    if (!hi) return;
    let ids = new Set<string>();
    const c = new THREE.Vector3();
    setBlocks((b) => {
      const ofK = b.filter((x) => x.kind === k && !x.to);
      if (ofK.length < 10) return b;
      const take = ofK.slice(-10);
      c.set(0, 0, 0);
      take.forEach((x) => c.add(livePos.get(x.id) || new THREE.Vector3()));
      c.divideScalar(10);
      const shape = (i: number): V3 => (k === 'u' ? [c.x, 0.46 + i, c.z] : k === 't' ? [c.x - 4.5 + i, 4.96, c.z] : [c.x, 0.46 + i, c.z]);
      ids = new Set(take.map((x) => x.id));
      let i = 0;
      return b.map((x) => (ids.has(x.id) ? { ...x, to: shape(i++) } : x));
    });
    timers.current.push(
      window.setTimeout(() => {
        setBlocks((b) => {
          if (!b.some((x) => ids.has(x.id))) return b;
          return [...b.filter((x) => !ids.has(x.id)), { id: nid(hi), kind: hi, spawn: [c.x, 4.96, c.z] }];
        });
      }, 850 * slow),
    );
  }, [slow]);
  const takeAway = useCallback((k: Place, n = 1) => {
    // les blocs enlevés s'envolent puis disparaissent
    let ids = new Set<string>();
    setBlocks((b) => {
      const ofK = b.filter((x) => x.kind === k && !x.to).slice(-n);
      ids = new Set(ofK.map((x) => x.id));
      return b.map((x) => {
        if (!ids.has(x.id)) return x;
        const p = livePos.get(x.id) || new THREE.Vector3();
        return { ...x, out: true, to: [p.x + 2, p.y + 9, p.z + 6] as V3 };
      });
    });
    timers.current.push(window.setTimeout(() => setBlocks((b) => b.filter((x) => !ids.has(x.id))), 900 * slow));
  }, [slow]);
  const reset = useCallback((c: Partial<Counts>) => setBlocks(blocksFromCounts(c)), []);
  return { blocks, counts, value: valueOf(counts), add, remove, breakOne, breakKind, group, takeAway, reset };
}

/* ---------- materials ---------- */
function gridTexture(color: string, cols: number, rows: number) {
  const W = cols > 1 || rows > 1 ? 256 : 64;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = W;
  const g = cv.getContext('2d')!;
  g.fillStyle = color;
  g.fillRect(0, 0, W, W);
  // soft inner highlight
  const grad = g.createLinearGradient(0, 0, W, W);
  grad.addColorStop(0, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0.06)');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, W);
  g.strokeStyle = 'rgba(0,0,0,0.28)';
  g.lineWidth = W > 64 ? 2.5 : 3;
  for (let i = 1; i < cols; i++) {
    const x = (i / cols) * W;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, W);
    g.stroke();
  }
  for (let j = 1; j < rows; j++) {
    const y = (j / rows) * W;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = W > 64 ? 5 : 5;
  g.strokeRect(0, 0, W, W);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const matCache: Partial<Record<Place, THREE.Material[]>> = {};
function materials(kind: Place): THREE.Material[] {
  if (matCache[kind]) return matCache[kind]!;
  const c = PLACE_COLORS[kind];
  const m = (cols: number, rows: number) => new THREE.MeshStandardMaterial({ map: gridTexture(c, cols, rows), roughness: 0.55, metalness: 0.02 });
  let mats: THREE.Material[];
  if (kind === 'u') {
    const a = m(1, 1);
    mats = [a, a, a, a, a, a];
  } else if (kind === 't') {
    const side = m(1, 10);
    const end = m(1, 1);
    mats = [side, side, end, end, side, side];
  } else if (kind === 'h') {
    const top = m(10, 10);
    const side = m(10, 1);
    mats = [side, side, top, top, side, side];
  } else {
    const a = m(10, 10);
    mats = [a, a, a, a, a, a];
  }
  matCache[kind] = mats;
  return mats;
}
const DIMS: Record<Place, V3> = { u: [0.92, 0.92, 0.92], t: [0.92, 9.92, 0.92], h: [9.92, 0.92, 9.92], th: [9.92, 9.92, 9.92] };
const geoCache: Partial<Record<Place, THREE.BoxGeometry>> = {};
const geo = (k: Place) => (geoCache[k] ||= new THREE.BoxGeometry(...DIMS[k]));

/* ---------- layout ---------- */
function computeLayout(all: BlockItem[]) {
  const blocks = all.filter((b) => !b.to);
  const byKind: Record<Place, BlockItem[]> = { th: [], h: [], t: [], u: [] };
  blocks.forEach((b) => byKind[b.kind].push(b));
  const pos = new Map<string, V3>();
  let x = 0;
  const GAP = 1.8;
  const th = byKind.th;
  if (th.length) {
    th.forEach((b, i) => pos.set(b.id, [x + (i % 3) * 10.6 + 4.96, 4.96, -4.5 - Math.floor(i / 3) * 10.6]));
    x += Math.min(th.length, 3) * 10.6 + GAP;
  }
  const h = byKind.h;
  if (h.length) {
    // Piles de 5 plaques bien espacées : on voit chaque centaine, et une pile ne ressemble jamais à un cube de mille.
    h.forEach((b, i) => pos.set(b.id, [x + Math.floor(i / 5) * 10.6 + 4.96, 0.46 + (i % 5) * 1.8, -4.5]));
    x += Math.ceil(h.length / 5) * 10.6 + GAP;
  }
  const t = byKind.t;
  if (t.length) {
    t.forEach((b, i) => pos.set(b.id, [x + (i % 10) * 1.2 + 0.46, 4.96, -Math.floor(i / 10) * 1.4]));
    x += Math.min(t.length, 10) * 1.2 + GAP;
  }
  const u = byKind.u;
  if (u.length) {
    u.forEach((b, i) => pos.set(b.id, [x + (i % 5) * 1.12 + 0.46, 0.46, -Math.floor(i / 5) * 1.12]));
  }
  // bounds
  const min = new THREE.Vector3(Infinity, 0, Infinity);
  const max = new THREE.Vector3(-Infinity, 1, -Infinity);
  all.forEach((b) => {
    if (b.out) return;
    const p = b.to || pos.get(b.id)!;
    const d = DIMS[b.kind];
    min.x = Math.min(min.x, p[0] - d[0] / 2);
    max.x = Math.max(max.x, p[0] + d[0] / 2);
    min.z = Math.min(min.z, p[2] - d[2] / 2);
    max.z = Math.max(max.z, p[2] + d[2] / 2);
    max.y = Math.max(max.y, p[1] + d[1] / 2);
  });
  if (!all.some((b) => !b.out)) {
    min.set(-1, 0, -1);
    max.set(1, 1, 1);
  }
  const center = min.clone().add(max).multiplyScalar(0.5);
  const radius = Math.max(3.2, min.distanceTo(max) / 2);
  return { pos, center, radius };
}

/* ---------- components ---------- */
function Block({ item, target, onTap, slow = 1 }: { item: BlockItem; target: V3; onTap?: (b: BlockItem) => void; slow?: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  const tv = useMemo(() => new THREE.Vector3(), []);
  const born = useRef(0);
  useLayoutEffect(() => {
    const s = item.spawn || [target[0], target[1] + 9, target[2]];
    ref.current.position.set(s[0], s[1], s[2]);
    ref.current.scale.setScalar(item.spawn ? 1 : 0.4);
    livePos.set(item.id, ref.current.position);
    return () => {
      livePos.delete(item.id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useFrame((_, dt) => {
    const m = ref.current;
    born.current += dt;
    tv.set(target[0], target[1], target[2]);
    const k = 1 - Math.exp((-dt * (item.spawn ? 5 : 9)) / slow);
    m.position.lerp(tv, k);
    const goal = item.out ? 0.01 : 1;
    const s = m.scale.x + (goal - m.scale.x) * (1 - Math.exp((-dt * (item.out ? 4 : 10)) / slow));
    m.scale.setScalar(s);
  });
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!onTap) return;
    if (e.delta > 10) return;
    e.stopPropagation();
    onTap(item);
  };
  return <mesh ref={ref} geometry={geo(item.kind)} material={materials(item.kind)} onClick={onClick} castShadow />;
}

function Rig({ center, radius, az }: { center: THREE.Vector3; radius: number; az: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(5, 2, 0));
  const desired = useMemo(() => new THREE.Vector3(), []);
  const first = useRef(true);
  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const fovV = (cam.fov * Math.PI) / 180;
    const fovH = 2 * Math.atan(Math.tan(fovV / 2) * cam.aspect);
    const f = Math.min(fovV, fovH);
    const dist = (radius / Math.sin(f / 2)) * 0.95;
    const el = 0.5;
    desired.set(center.x + dist * Math.sin(az.current) * Math.cos(el), center.y + dist * Math.sin(el), center.z + dist * Math.cos(az.current) * Math.cos(el));
    const k = first.current ? 1 : 1 - Math.exp(-dt * 3.5);
    first.current = false;
    cam.position.lerp(desired, k);
    look.current.lerp(center, k);
    cam.lookAt(look.current);
  });
  return null;
}

export default function BlocksScene({
  blocks,
  onTapBlock,
  height = 260,
  slow = 1,
}: {
  blocks: BlockItem[];
  onTapBlock?: (b: BlockItem) => void;
  height?: number | string;
  /** > 1 : animations plus lentes (leçons) */
  slow?: number;
}) {
  const { pos, center, radius } = useMemo(() => computeLayout(blocks), [blocks]);
  const az = useRef(0.42);
  const drag = useRef<{ x: number; on: boolean }>({ x: 0, on: false });
  useEffect(() => () => livePos.clear(), []);
  return (
    <div
      className="blocks-scene"
      style={{ height }}
      onPointerDown={(e) => (drag.current = { x: e.clientX, on: true })}
      onPointerMove={(e) => {
        if (!drag.current.on) return;
        const dx = e.clientX - drag.current.x;
        drag.current.x = e.clientX;
        az.current = Math.max(-1.25, Math.min(1.25, az.current + dx * 0.008));
      }}
      onPointerUp={() => (drag.current.on = false)}
      onPointerLeave={() => (drag.current.on = false)}
    >
      <Canvas dpr={[1, 2]} camera={{ fov: 32, position: [12, 12, 24], near: 0.1, far: 500 }} gl={{ antialias: true, alpha: true }}>
        <hemisphereLight args={['#ffffff', '#c8dca0', 1.1]} />
        <directionalLight position={[8, 18, 14]} intensity={1.5} />
        <directionalLight position={[-10, 6, -4]} intensity={0.35} />
        <Rig center={center} radius={radius} az={az} />
        {blocks.map((b) => (
          <Block key={b.id} item={b} target={b.to || pos.get(b.id)!} onTap={b.to ? undefined : onTapBlock} slow={slow} />
        ))}
        <ContactShadows position={[center.x, 0, center.z]} scale={radius * 4} opacity={0.35} blur={2.4} far={14} resolution={512} />
      </Canvas>
    </div>
  );
}
