import { useMemo } from 'react';
import type { InteractiveProps, Lang, Q, SkillDef, VisualProps } from '../../engine/types';
import BlocksScene, { blocksFromCounts, PLACE_COLORS, useBlocks, type Counts, type Place } from '../../three/BlocksScene';
import PlaceTable, { placeName } from '../../components/PlaceTable';
import { PVChips } from '../../components/MathVisuals';
import { rand, pick, shuffle } from '../../lib/random';
import { L, E } from '../common';
import { ui } from '../../lib/i18n';

const split = (n: number): Counts => ({ th: Math.floor(n / 1000), h: Math.floor((n % 1000) / 100), t: Math.floor((n % 100) / 10), u: n % 10 });
const placesFor = (n: number): Place[] => (n >= 1000 ? ['th', 'h', 't', 'u'] : n >= 100 ? ['h', 't', 'u'] : ['t', 'u']);

function decompText(n: number, c: Counts, lang: Lang): string {
  const parts: string[] = [];
  const places = placesFor(n);
  if (lang === 'ar') {
    for (const p of places) parts.push(`${placeName(p, 'ar')}: ${c[p]}`);
    return `${E('ar', n)} ← ${parts.join(' · ')}`;
  }
  const nm: Record<Place, [string, string]> = { th: ['millier', 'milliers'], h: ['centaine', 'centaines'], t: ['dizaine', 'dizaines'], u: ['unité', 'unités'] };
  for (const p of places) parts.push(`${c[p]} ${c[p] > 1 ? nm[p][1] : nm[p][0]}`);
  return `${n} = ${parts.join(', ')}.`;
}

function numberForLevel(level: number): number {
  switch (level) {
    case 1:
      return rand(11, 39);
    case 2:
      return rand(21, 99);
    case 3: {
      return rand(1, 9) * 100 + rand(1, 9) * 10 + rand(1, 9);
    }
    case 4: {
      const h = rand(1, 9);
      return pick([h * 100 + rand(1, 9), h * 100 + rand(1, 9) * 10, h * 100 + rand(10, 99)]);
    }
    default:
      return rand(1, 9) * 1000 + rand(0, 9) * 100 + rand(0, 9) * 10 + rand(0, 9);
  }
}

/* ---------------- Build ---------------- */
function BuildInteractive({ q, onSubmit, disabled }: InteractiveProps) {
  const { blocks, counts, add, remove } = useBlocks({});
  const places: Place[] = q.data.places;
  return (
    <div className="build">
      <BlocksScene blocks={blocks} height={230} />
      <PlaceTable places={places} counts={counts} lang={q.lang} onAdd={add} onRemove={remove} max={q.data.max} />
      <button className="btn primary wide" disabled={disabled || !blocks.length} onClick={() => onSubmit(JSON.stringify(counts))}>
        {ui(q.lang).check} ✓
      </button>
    </div>
  );
}

export const blocksBuild: SkillDef = {
  id: 'blocks-build',
  subject: 'math',
  title: { fr: 'Construis le nombre', ar: 'أُكَوِّنُ الْعَدَدَ' },
  icon: '🧱',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi', 'defi'],
  bilingual: true,
  why: "Manipuler les blocs (méthode de Singapour : concret → imagé → abstrait) ancre la numération de position : 347, c'est 3 centaines, 4 dizaines et 7 unités. Le niveau défi demande de construire un nombre de façon non standard (34 = 2 dizaines + 14 unités), base de la retenue.",
  make(level, ctx) {
    const lang = ctx.lang;
    if (level >= 6) {
      const big = Math.random() < 0.5;
      const n = big ? rand(1, 9) * 100 + rand(2, 9) * 10 + rand(0, 9) : rand(2, 9) * 10 + rand(0, 9);
      const c = split(n);
      const place: Place = big ? pick(['h', 't'] as Place[]) : 't';
      const k = Math.max(0, c[place] - 1);
      return {
        prompt: L(
          lang,
          `Construis ${n} avec exactement ${k} ${place === 't' ? (k > 1 ? 'dizaines' : 'dizaine') : k > 1 ? 'centaines' : 'centaine'} !`,
          `أُكَوِّنُ الْعَدَدَ ${E('ar', n)}، وَيَكُونُ عَدَدُ ${place === 't' ? 'الْعَشَرَاتِ' : 'الْمِئَاتِ'} ${E('ar', k)} فَقَطْ.`,
        ),
        lang,
        input: 'custom',
        answer: String(n),
        data: { target: n, places: placesFor(n), max: 19, constraint: { place, k } },
        explain: L(
          lang,
          `Une ${place === 't' ? 'dizaine' : 'centaine'} = 10 ${place === 't' ? 'unités' : 'dizaines'}. Avec ${k} ${placeName(place, 'fr').toLowerCase()}, il faut ${place === 't' ? c.u + 10 + ' unités' : c.t + 10 + ' dizaines'} pour faire ${n}.`,
          `${place === 't' ? 'عَشَرَةٌ وَاحِدَةٌ تُسَاوِي 10 وَحَدَاتٍ' : 'مِائَةٌ وَاحِدَةٌ تُسَاوِي 10 عَشَرَاتٍ'}: ${E('ar', place === 't' ? `${k * 10} + ${c.u + 10} = ${n}` : `${k * 100} + ${(c.t + 10) * 10} + ${c.u} = ${n}`)}`,
        ),
      };
    }
    const n = numberForLevel(level);
    return {
      prompt: L(lang, `Construis le nombre ${n} avec les blocs.`, `أُكَوِّنُ الْعَدَدَ ${E('ar', n)} بِالْمُكَعَّبَاتِ.`),
      lang,
      input: 'custom',
      answer: String(n),
      data: { target: n, places: placesFor(n), max: 9 },
      explain: decompText(n, split(n), lang),
    };
  },
  Interactive: BuildInteractive,
  check(q, v) {
    let c: Counts;
    try {
      c = JSON.parse(v) as Counts;
    } catch {
      return false;
    }
    if (typeof c === 'number') return !q.data.constraint && c === q.data.target;
    const val = c.th * 1000 + c.h * 100 + c.t * 10 + c.u;
    if (val !== q.data.target) return false;
    if (q.data.constraint) return c[q.data.constraint.place as Place] === q.data.constraint.k;
    return true;
  },
};

/* ---------------- Read ---------------- */
function ReadVisual({ q }: VisualProps) {
  const blocks = useMemo(() => blocksFromCounts(q.data.counts), [q]);
  return <BlocksScene blocks={blocks} height={250} />;
}

export const blocksRead: SkillDef = {
  id: 'blocks-read',
  subject: 'math',
  title: { fr: 'Quel nombre ?', ar: 'مَا الْعَدَدُ؟' },
  icon: '🔢',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi', 'defi'],
  bilingual: true,
  why: "Lire une quantité représentée en blocs et l'écrire en chiffres. Au niveau défi, les blocs ne sont pas « rangés » (ex. 13 dizaines) : il faut faire des échanges mentalement, ce qui prépare aux opérations posées.",
  make(level, ctx) {
    const lang = ctx.lang;
    let counts: Counts;
    let n: number;
    if (level >= 6) {
      const base = rand(1, 3);
      counts = Math.random() < 0.5 ? { th: 0, h: base, t: rand(10, 15), u: rand(0, 9) } : { th: 0, h: base, t: rand(1, 9), u: rand(10, 16) };
      n = counts.h * 100 + counts.t * 10 + counts.u;
    } else {
      n = numberForLevel(Math.min(level, 5) === 5 ? 5 : level);
      if (level === 5) n = rand(1, 3) * 1000 + rand(0, 9) * 100 + rand(0, 9) * 10 + rand(0, 9);
      counts = split(n);
    }
    return {
      prompt: L(lang, 'Quel nombre est représenté par les blocs ?', 'مَا الْعَدَدُ الْمُمَثَّلُ بِالْمُكَعَّبَاتِ؟'),
      lang,
      input: 'number',
      answer: String(n),
      data: { counts },
      explain:
        level >= 6
          ? L(lang, `Échange 10 petits blocs contre 1 grand : ${counts.h} centaines + ${counts.t} dizaines + ${counts.u} unités = ${n}.`, `أُبَدِّلُ 10 قِطَعٍ صَغِيرَةٍ بِقِطْعَةٍ كَبِيرَةٍ: ${E('ar', `${counts.h * 100} + ${counts.t * 10} + ${counts.u} = ${n}`)}`)
          : decompText(n, counts, lang),
    };
  },
  Visual: ReadVisual,
};

/* ---------------- Place value ---------------- */
function PVVisual({ q }: VisualProps) {
  if (!q.data?.chips) return null;
  return <PVChips items={q.data.chips} />;
}

export const placeValue: SkillDef = {
  id: 'place-value',
  subject: 'math',
  title: { fr: 'Chiffres et nombres', ar: 'الرَّقْمُ وَالْعَدَدُ' },
  icon: '🧮',
  levels: ['CP', 'CE1', 'CE1', 'CE1', 'defi'],
  bilingual: true,
  why: "Distinguer « chiffre des dizaines » (le 4 de 347) et « nombre de dizaines » (34 dans 347) : c'est une difficulté classique de CE1 et un marqueur de compréhension profonde de la numération.",
  make(level, ctx) {
    const lang = ctx.lang;
    const nameFr: Record<Place, string> = { th: 'milliers', h: 'centaines', t: 'dizaines', u: 'unités' };
    const nameAr: Record<Place, string> = { th: 'الْآلَافِ', h: 'الْمِئَاتِ', t: 'الْعَشَرَاتِ', u: 'الْوَحَدَاتِ' };
    if (level === 1) {
      const n = rand(11, 99);
      const p = pick(['t', 'u'] as Place[]);
      const d = split(n)[p];
      return {
        prompt: L(lang, `Quel est le chiffre des ${nameFr[p]} dans ${n} ?`, `مَا رَقْمُ ${nameAr[p]} فِي الْعَدَدِ ${E('ar', n)}؟`),
        lang,
        input: 'number',
        answer: String(d),
        explain: decompText(n, split(n), lang),
      };
    }
    if (level === 2 || (level === 3 && Math.random() < 0.3)) {
      const n = rand(101, 999);
      const p = pick(['h', 't', 'u'] as Place[]);
      return {
        prompt: L(lang, `Quel est le chiffre des ${nameFr[p]} dans ${n} ?`, `مَا رَقْمُ ${nameAr[p]} فِي الْعَدَدِ ${E('ar', n)}؟`),
        lang,
        input: 'number',
        answer: String(split(n)[p]),
        explain: decompText(n, split(n), lang),
      };
    }
    if (level === 3) {
      const n = rand(120, 999);
      const p = pick(['t', 't', 'h'] as Place[]);
      const ans = p === 't' ? Math.floor(n / 10) : Math.floor(n / 100);
      return {
        prompt: L(lang, `Combien y a-t-il de ${nameFr[p]} en tout dans ${n} ?`, `كَمْ عَدَدُ ${nameAr[p]} فِي الْعَدَدِ ${E('ar', n)}؟`),
        lang,
        input: 'number',
        answer: String(ans),
        explain: L(
          lang,
          p === 't' ? `Dans ${n}, il y a ${ans} dizaines en tout (on cache le chiffre des unités : ${n} → ${ans}). Le chiffre des dizaines, lui, est ${split(n).t}.` : `Dans ${n}, il y a ${ans} centaines en tout.`,
          p === 't' ? `فِي ${E('ar', n)} يُوجَدُ ${E('ar', ans)} عَشَرَةً. أُخْفِي رَقْمَ الْوَحَدَاتِ: ${E('ar', `${n} → ${ans}`)}` : `فِي ${E('ar', n)} يُوجَدُ ${E('ar', ans)} مِائَةً.`,
        ),
      };
    }
    if (level === 4) {
      const n = rand(101, 999);
      const c = split(n);
      const items = shuffle(
        (['h', 't', 'u'] as Place[]).filter((p) => c[p] > 0).map((p) => ({ label: lang === 'ar' ? `${placeName(p, 'ar')}: ${c[p]}` : `${c[p]} ${c[p] > 1 ? nameFr[p] : nameFr[p].slice(0, -1)}`, color: PLACE_COLORS[p] })),
      );
      return {
        prompt: L(lang, 'Quel nombre forment ces morceaux ?', 'مَا الْعَدَدُ الَّذِي تُكَوِّنُهُ هَذِهِ الْأَجْزَاءُ؟'),
        lang,
        input: 'number',
        answer: String(n),
        data: { chips: items },
        explain: E(lang, `${c.h * 100} + ${c.t * 10} + ${c.u} = ${n}`),
      };
    }
    // level 5 défi
    const r = Math.random();
    if (r < 0.5) {
      const n = rand(1200, 9999);
      const p = pick(['h', 't'] as Place[]);
      const ans = p === 'h' ? Math.floor(n / 100) : Math.floor(n / 10);
      return {
        prompt: L(lang, `Combien y a-t-il de ${nameFr[p]} en tout dans ${n} ?`, `كَمْ عَدَدُ ${nameAr[p]} فِي الْعَدَدِ ${E('ar', n)}؟`),
        lang,
        input: 'number',
        answer: String(ans),
        explain: L(lang, `On cache les chiffres à droite : ${n} → ${ans}.`, `أُخْفِي الْأَرْقَامَ عَلَى الْيَمِينِ: ${E('ar', `${n} → ${ans}`)}`),
      };
    }
    const t = rand(2, 8);
    const u = rand(11, 19);
    const ans = t * 10 + u;
    return {
      prompt: L(lang, `${t} dizaines et ${u} unités, ça fait quel nombre ?`, `${placeName('t', 'ar')}: ${E('ar', t)} · ${placeName('u', 'ar')}: ${E('ar', u)} ← مَا الْعَدَدُ؟`),
      lang,
      input: 'number',
      answer: String(ans),
      explain: L(lang, `${u} unités = 1 dizaine et ${u - 10} unités. Donc ${t + 1} dizaines et ${u - 10} unités = ${ans}.`, E('ar', `${t * 10} + ${u} = ${ans}`)),
    };
  },
  Visual: PVVisual,
};
