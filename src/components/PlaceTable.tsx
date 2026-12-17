import type { Lang } from '../engine/types';
import { PLACE_COLORS, type Counts, type Place } from '../three/BlocksScene';
import { sfx } from '../lib/sfx';

const NAMES: Record<Lang, Record<Place, string>> = {
  fr: { th: 'Milliers', h: 'Centaines', t: 'Dizaines', u: 'Unités' },
  ar: { th: 'الْآلَافُ', h: 'الْمِئَاتُ', t: 'الْعَشَرَاتُ', u: 'الْوَحَدَاتُ' },
  en: { th: 'Thousands', h: 'Hundreds', t: 'Tens', u: 'Ones' },
};
export const placeName = (p: Place, lang: Lang) => NAMES[lang][p];

export default function PlaceTable({
  places,
  counts,
  lang,
  onAdd,
  onRemove,
  onBreak,
  onGroup,
  max = 9,
  hideDigits,
}: {
  places: Place[];
  counts: Counts;
  lang: Lang;
  onAdd?: (p: Place) => void;
  onRemove?: (p: Place) => void;
  onBreak?: (p: Place) => void;
  onGroup?: (p: Place) => void;
  max?: number;
  hideDigits?: boolean;
}) {
  return (
    <div className="place-table" style={{ gridTemplateColumns: `repeat(${places.length}, minmax(0, 1fr))` }}>
      {places.map((p) => {
        const c = counts[p];
        const lowerPlace = p === 'th' ? 'h' : p === 'h' ? 't' : p === 't' ? 'u' : null;
        return (
          <div key={p} className="pt-col" style={{ ['--pc' as any]: PLACE_COLORS[p] }}>
            <div className={`pt-head ${lang === 'ar' ? 'ar' : ''}`}>{NAMES[lang][p]}</div>
            <div className={`pt-digit ${c > 9 ? 'over' : ''}`}>{hideDigits ? '' : c}</div>
            {(onAdd || onRemove) && (
              <div className="pt-btns">
                <button
                  disabled={!c}
                  onClick={() => {
                    sfx.tap();
                    onRemove?.(p);
                  }}
                  aria-label="moins"
                >
                  −
                </button>
                <button
                  disabled={c >= max}
                  onClick={() => {
                    sfx.pop();
                    onAdd?.(p);
                  }}
                  aria-label="plus"
                >
                  +
                </button>
              </div>
            )}
            {onBreak && p !== 'u' && (
              <button className="pt-action" disabled={!c} onClick={() => onBreak(p)}>
                {lang === 'ar' ? 'أُفَكِّكُ' : 'Casser'} ✂️
              </button>
            )}
            {onGroup && lowerPlace && (
              <button className="pt-action group" disabled={counts[lowerPlace] < 10} onClick={() => onGroup(lowerPlace)}>
                {lang === 'ar' ? 'أُجَمِّعُ' : 'Regrouper'} 🔗
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
