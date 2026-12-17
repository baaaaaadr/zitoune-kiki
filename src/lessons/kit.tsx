import { Fragment, useCallback, useEffect, useRef, useState, type FC, type ReactNode } from 'react';
import { tx } from '../components/Emo';
import type { StageProps } from './types';
import type { Lang } from '../engine/types';
import BlocksScene, { useBlocks, countsOf, PLACE_COLORS, PLACES, type BlockItem, type Counts, type Place } from '../three/BlocksScene';
import { sfx } from '../lib/sfx';

export const T = (lang: Lang, fr: string, ar: string) => (lang === 'ar' ? ar : fr);
/** facteur de ralenti des animations des leçons (laisse à l'enfant le temps de suivre) */
export const SLOW = 1.8;
/** isole une expression mathématique (gauche → droite) dans un texte arabe */
export const lr = (s: string | number) => `\u2066${s}\u2069`;

/** Texte avec **gras** */
export function Rich({ text }: { text: string }) {
  const parts = text.split('**');
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <b key={i} className="hl">
            {tx(p)}
          </b>
        ) : (
          <Fragment key={i}>{tx(p)}</Fragment>
        ),
      )}
    </>
  );
}

/** Texte prêt à être lu par la synthèse vocale */
export function speechText(text: string, lang: Lang) {
  let t = text.replace(/\*\*/g, '').replace(/[→←↔]/g, ', ').replace(/[·•]/g, ', ').replace(/…/g, '... ');
  if (lang === 'fr') {
    t = t
      .replace(/ × /g, ' fois ')
      .replace(/ ÷ /g, ' divisé par ')
      .replace(/ − /g, ' moins ')
      .replace(/ - (?=\d)/g, ' moins ')
      .replace(/ ≠ /g, ', le contraire de, ')
      .replace(/ > /g, ' est plus grand que ')
      .replace(/ < /g, ' est plus petit que ')
      .replace(/(\d) h (\d)/g, '$1 heures $2')
      .replace(/(\d) DH/g, '$1 dirhams');
  } else if (lang === 'ar') {
    t = t
      .replace(/ \+ /g, ' زَائِدُ ')
      .replace(/ × /g, ' ضَرْبَ ')
      .replace(/ ÷ /g, ' تَقْسِيمَ ')
      .replace(/ − /g, ' نَاقِصُ ')
      .replace(/ = /g, ' يُسَاوِي ')
      .replace(/ > /g, ' أَكْبَرُ مِنْ ')
      .replace(/ < /g, ' أَصْغَرُ مِنْ ')
      .replace(/(\d) DH/g, '$1 دِرْهَمٍ');
  }
  return t;
}

/** minuteries annulées automatiquement quand l'étape change */
export function useLater(step: number) {
  const ids = useRef<number[]>([]);
  useEffect(() => {
    return () => {
      ids.current.forEach((t) => clearTimeout(t));
      ids.current = [];
    };
  }, [step]);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms * SLOW));
  }, []);
}

/* ------------------------------------------------------------------ */
/* Scénario 3D : une « image » (état des blocs) par étape               */
/* ------------------------------------------------------------------ */
export type BlocksApi = ReturnType<typeof useBlocks>;
export interface Beat {
  /** état des blocs à la fin de l'étape */
  counts: Partial<Counts>;
  /** animation jouée en arrivant sur l'étape depuis l'étape précédente */
  run?: (api: BlocksApi, later: (fn: () => void, ms: number) => void) => void;
  /** étape interactive : toucher un bloc de ce type le casse */
  tap?: Place;
  /** étape interactive : bouton d'action */
  button?: { fr: string; ar: string; act: (api: BlocksApi) => void };
}

const same = (a: Partial<Counts>, b: Counts) => PLACES.every((p) => (a[p] || 0) === b[p]);

export function useBlockScript(beats: Beat[], step: number, demo: number, done: () => void) {
  const first = beats[step];
  // au montage (ou « Revoir »), on part de l'état d'avant l'animation / l'action
  const startsBefore = step > 0 && !!(first.run || first.tap || first.button);
  const api = useBlocks(startsBefore ? beats[step - 1].counts : first.counts, SLOW);
  const later = useLater(step);
  const prev = useRef(step);
  const acted = useRef(false);
  const blocksRef = useRef<BlockItem[]>(api.blocks);
  blocksRef.current = api.blocks;

  useEffect(() => {
    if (step > 0 && first.run) later(() => first.run!(api, later), 250);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const p = prev.current;
    prev.current = step;
    acted.current = false;
    if (p === step) return;
    const b = beats[step];
    if (step === p + 1) {
      // l'animation a pu être interrompue : on repart de l'état attendu
      if (!same(beats[p].counts, countsOf(blocksRef.current.filter((x) => !x.to)))) api.reset(beats[p].counts);
      if (b.tap || b.button) return; // on attend l'action de l'enfant
      if (b.run) {
        b.run(api, later);
        return;
      }
    }
    const cur = blocksRef.current;
    if (!cur.some((x) => x.to) && same(b.counts, countsOf(cur))) return;
    api.reset(b.counts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const act = useCallback(() => {
    const b = beats[step];
    if (acted.current) return;
    if (b.tap) {
      const blk = [...blocksRef.current].reverse().find((x) => x.kind === b.tap && !x.to);
      if (!blk) return;
      acted.current = true;
      sfx.whoosh();
      api.breakOne(blk.id);
      done();
    } else if (b.button) {
      acted.current = true;
      sfx.pop();
      b.button.act(api);
      done();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, api.breakOne, done]);

  useDemo(demo, act);

  const onTapBlock = (blk: BlockItem) => {
    const b = beats[step];
    if (b.tap && blk.kind === b.tap && !acted.current) {
      acted.current = true;
      sfx.whoosh();
      api.breakOne(blk.id);
      done();
    }
  };
  return { api, act, onTapBlock, beat: beats[step] };
}

export function Scene3D({ blocks, onTapBlock, height = '36vh' }: { blocks: BlockItem[]; onTapBlock?: (b: BlockItem) => void; height?: string }) {
  return <BlocksScene blocks={blocks} onTapBlock={onTapBlock} height={height} slow={SLOW} />;
}

const FR_PLACE: Record<Place, [string, string]> = {
  u: ['unité', 'unités'],
  t: ['dizaine', 'dizaines'],
  h: ['centaine', 'centaines'],
  th: ['millier', 'milliers'],
};
/** [1, 2, 3..10, 11+] */
const AR_PLACE: Record<Place, [string, string, string, string]> = {
  u: ['وَحْدَةٌ', 'وَحْدَتَانِ', 'وَحَدَاتٍ', 'وَحْدَةً'],
  t: ['عَشَرَةٌ', 'عَشَرَتَانِ', 'عَشَرَاتٍ', 'عَشَرَةً'],
  h: ['مِائَةٌ', 'مِائَتَانِ', 'مِئَاتٍ', 'مِائَةً'],
  th: ['أَلْفٌ', 'أَلْفَانِ', 'آلَافٍ', 'أَلْفًا'],
};
/** nom de la position accordé au nombre : 1 unité, 2 unités / وَحْدَةٌ، وَحْدَتَانِ… */
export function placeCount(p: Place, n: number, lang: Lang) {
  if (lang === 'ar') {
    const f = AR_PLACE[p];
    return n === 1 ? f[0] : n === 2 ? f[1] : n <= 10 ? f[2] : f[3];
  }
  return FR_PLACE[p][n > 1 ? 1 : 0];
}

/** « 2 centaines · 3 dizaines · 5 unités = 235 » */
export function CountsBar({ counts, lang, showValue = true }: { counts: Counts; lang: Lang; showValue?: boolean }) {
  const items = PLACES.filter((p) => counts[p] > 0);
  const v = counts.th * 1000 + counts.h * 100 + counts.t * 10 + counts.u;
  return (
    <div className="counts-bar" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {items.map((p) => (
        <span key={p} className="cb-chip" style={{ background: PLACE_COLORS[p] }}>
          <b>{counts[p]}</b> <span className={lang === 'ar' ? 'ar' : ''}>{placeCount(p, counts[p], lang)}</span>
        </span>
      ))}
      {showValue && items.length > 0 && (
        <span className="cb-val" dir="ltr">
          = {v}
        </span>
      )}
    </div>
  );
}

/** Opération posée en colonnes (dizaines / unités) avec retenue ou emprunt */
export function ColumnOp({
  a,
  b,
  op,
  result,
  carry,
  borrow,
  hlUnits,
}: {
  a: number;
  b?: number;
  op: '+' | '−';
  result?: { t?: boolean; u?: boolean };
  carry?: boolean;
  borrow?: boolean;
  hlUnits?: boolean;
}) {
  const at = Math.floor(a / 10);
  const au = a % 10;
  const bt = b != null ? Math.floor(b / 10) : null;
  const bu = b != null ? b % 10 : null;
  const r = b != null ? (op === '+' ? a + b : a - b) : 0;
  return (
    <div className="colop" dir="ltr">
      <div className="colop-row small">
        <span />
        <span className="carry">{carry ? '1' : borrow ? at - 1 : ''}</span>
        <span className="carry">{borrow ? au + 10 : ''}</span>
      </div>
      <div className="colop-row">
        <span />
        <span className={borrow ? 'struck' : ''}>{at}</span>
        <span className={`${borrow ? 'struck' : ''} ${hlUnits ? 'hlu' : ''}`}>{au}</span>
      </div>
      <div className="colop-row">
        <span>{b != null ? op : ''}</span>
        <span>{bt ?? ''}</span>
        <span className={hlUnits ? 'hlu' : ''}>{bu ?? ''}</span>
      </div>
      <div className="colop-line" />
      <div className="colop-row res">
        <span />
        <span>{result?.t ? Math.floor(r / 10) : ''}</span>
        <span>{result?.u ? r % 10 : ''}</span>
      </div>
    </div>
  );
}

export function Big({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`l-big ${className}`} dir="ltr">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scènes simples : un composant par étape (remonté à chaque étape)     */
/* ------------------------------------------------------------------ */

/** minuteries annulées quand la scène disparaît */
export function useTimers() {
  const ids = useRef<number[]>([]);
  useEffect(
    () => () => {
      ids.current.forEach((t) => clearTimeout(t));
      ids.current = [];
    },
    [],
  );
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms * SLOW));
  }, []);
}

/** appelle fn quand on appuie sur « Montre-moi » */
export function useDemo(demo: number, fn: () => void) {
  const start = useRef(demo);
  const f = useRef(fn);
  f.current = fn;
  useEffect(() => {
    if (demo !== start.current) f.current();
  }, [demo]);
}

/** compteur qui monte de 0 à n (apparitions successives) */
export function useSeq(n: number, gap = 700, start = 400) {
  const later = useTimers();
  const [k, setK] = useState(0);
  useEffect(() => {
    setK(0);
    for (let i = 1; i <= n; i++) later(() => setK(i), start + (i - 1) * gap);
  }, [n, gap, start, later]);
  return k;
}

/** construit une Stage à partir d'une scène par étape */
export function scenes(list: FC<StageProps>[]): FC<StageProps> {
  return function Scenes(p: StageProps) {
    const S = list[Math.min(p.step, list.length - 1)];
    return <S key={p.step} {...p} />;
  };
}

export function ActionBtn({ lang, fr, ar, onClick, disabled }: { lang: Lang; fr: string; ar: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button className={`btn primary l-action ${lang === 'ar' ? 'ar' : ''}`} disabled={disabled} onClick={onClick}>
      {T(lang, fr, ar)}
    </button>
  );
}
