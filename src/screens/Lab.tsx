import { Emo } from '../components/Emo';
import { useState } from 'react';
import BlocksScene, { useBlocks, type Place } from '../three/BlocksScene';
import PlaceTable from '../components/PlaceTable';
import { TopBar, SpeakButton } from '../components/ui';
import { useNav } from '../nav';
import { useStore } from '../store';
import { numWords } from '../lib/numwords';
import { sfx } from '../lib/sfx';
import type { Lang } from '../engine/types';

export default function Lab() {
  const nav = useNav();
  const ml = useStore((s) => s.profile.mathLang);
  const [lang, setLang] = useState<Lang>(ml === 'ar' ? 'ar' : 'fr');
  const { blocks, counts, value, add, remove, breakOne, breakKind, group, reset } = useBlocks({ h: 1, t: 2, u: 4 });
  const places: Place[] = ['th', 'h', 't', 'u'];
  const words = value <= 9999 ? numWords(value, lang) : '';
  const decomp = places
    .filter((p) => counts[p] > 0)
    .map((p) => counts[p] * { th: 1000, h: 100, t: 10, u: 1 }[p])
    .join(' + ');
  return (
    <div className="screen lab">
      <TopBar
        onBack={nav.back}
        title="🧊 Labo 3D"
        right={
          <button className="lang-toggle" onClick={() => setLang((l) => (l === 'fr' ? 'ar' : 'fr'))}>
            {lang === 'fr' ? 'FR' : 'ع'}
          </button>
        }
      />
      <BlocksScene
        blocks={blocks}
        height="38vh"
        onTapBlock={(b) => {
          if (b.kind === 'u') return;
          sfx.whoosh();
          breakOne(b.id);
        }}
      />
      <p className="lab-hint">{lang === 'ar' ? 'أَلْمِسُ قِطْعَةً كَبِيرَةً لِأُفَكِّكَهَا إِلَى 10 قِطَعٍ صَغِيرَةٍ. أَسْحَبُ لِأُدِيرَ.' : 'Touche un gros bloc pour le casser en 10 petits. Glisse pour tourner.'}</p>
      <div className="lab-number">
        <div className="lab-value">{value}</div>
        <div className={`lab-words ${lang === 'ar' ? 'ar' : ''}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          {words} <SpeakButton text={String(value)} lang={lang} small />
        </div>
        {decomp && <div className="lab-decomp">{decomp} = {value}</div>}
      </div>
      <PlaceTable
        places={places}
        counts={counts}
        lang={lang}
        onAdd={add}
        onRemove={remove}
        onBreak={(p) => {
          sfx.whoosh();
          breakKind(p);
        }}
        onGroup={(p) => {
          sfx.levelUp();
          group(p);
        }}
        max={19}
      />
      <button className="btn ghost wide" onClick={() => reset({})}>
        {lang === 'ar' ? 'أَبْدَأُ مِنْ جَدِيدٍ' : 'Tout effacer'} <Emo e="🧹" />
      </button>
    </div>
  );
}
