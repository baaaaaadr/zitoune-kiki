import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { EMOJI } from '../generated/emoji';

// Les emojis sont dessinés en SVG (Fluent Emoji Flat) pour être identiques
// sur tous les téléphones, au lieu des emojis du système (Samsung, Google…).
const RE = /(?:[0-9#*]\uFE0F?\u20E3|\p{Regional_Indicator}{2}|(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F?))*)/gu;

const cache = new Map<string, string | null>();
export function emoSrc(e: string): string | null {
  const k = e.replace(/\uFE0F/g, '');
  let src = cache.get(k);
  if (src === undefined) {
    const svg = EMOJI[k];
    src = svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : null;
    cache.set(k, src);
  }
  return src;
}

export function Emo({ e, size, className = '' }: { e: string; size?: number | string; className?: string }) {
  const src = emoSrc(e);
  const style = size != null ? { width: size, height: size } : undefined;
  if (!src) return <span className={`emo-txt ${className}`}>{e}</span>;
  return <img className={`emo ${className}`} src={src} alt="" aria-hidden="true" draggable={false} style={style} />;
}

/** Remplace les emojis d'un texte (ou d'enfants React) par leurs icônes SVG. */
export function tx(node: ReactNode): ReactNode {
  if (typeof node === 'string') {
    if (!RE.test(node)) {
      RE.lastIndex = 0;
      return node;
    }
    RE.lastIndex = 0;
    const out: ReactNode[] = [];
    let last = 0;
    let i = 0;
    for (const m of node.matchAll(RE)) {
      if (m.index! > last) out.push(node.slice(last, m.index));
      out.push(<Emo key={`e${i++}`} e={m[0]} />);
      last = m.index! + m[0].length;
    }
    if (last < node.length) out.push(node.slice(last));
    return out;
  }
  if (Array.isArray(node)) return Children.map(node, (c, i) => <Fragment key={i}>{tx(c)}</Fragment>);
  if (isValidElement(node) && node.type === Fragment) return tx((node.props as { children?: ReactNode }).children);
  return node;
}

/** Composant pratique : <Tx>Bravo 🎉</Tx> */
export function Tx({ children }: { children: ReactNode }) {
  return <>{tx(children)}</>;
}
