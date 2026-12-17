import { useState } from 'react';
import { tx } from '../../components/Emo';
import type { InteractiveProps, Lang, Q, SkillDef, VisualProps } from '../../engine/types';
import { ClockFace, Money, MoneyRow } from '../../components/MathVisuals';
import { rand, pick, shuffle, choicesFrom } from '../../lib/random';
import { arCount, type ArNoun } from '../../lib/numwords';
import { L, E, ch } from '../common';
import { ui } from '../../lib/i18n';
import { sfx } from '../../lib/sfx';

const DH: ArNoun = { sg: 'دِرْهَم', sgAcc: 'دِرْهَمًا', sgGen: 'دِرْهَمٍ', plGen: 'دَرَاهِمَ' };

const ITEMS = [
  { e: '📕', fr: 'Le livre', ar: 'الْكِتَابِ' },
  { e: '🎈', fr: 'Le ballon', ar: 'الْبَالُونِ' },
  { e: '🧸', fr: "L'ourson", ar: 'الدُّبِّ الصَّغِيرِ' },
  { e: '👑', fr: 'La couronne', ar: 'التَّاجِ' },
  { e: '🖍️', fr: 'La boîte de crayons', ar: 'عُلْبَةِ الْأَقْلَامِ' },
  { e: '🍦', fr: 'La glace', ar: 'الْمُثَلَّجَاتِ' },
  { e: '🥖', fr: 'Le pain', ar: 'الْخُبْزِ' },
  { e: '🪁', fr: 'Le cerf-volant', ar: 'الطَّائِرَةِ الْوَرَقِيَّةِ' },
];

/** decompose an amount into coins/bills greedily but with some variety */
function moneyFor(total: number, denoms: number[]): number[] {
  const out: number[] = [];
  let rest = total;
  const ds = [...denoms].sort((a, b) => b - a);
  for (const d of ds) {
    while (rest >= d) {
      // sometimes skip a big one to create variety
      if (d > 1 && out.length < 6 && Math.random() < 0.25 && rest - d >= 0 && ds.some((x) => x < d)) break;
      out.push(d);
      rest -= d;
    }
  }
  while (rest > 0) {
    const d = ds.find((x) => x <= rest)!;
    out.push(d);
    rest -= d;
  }
  return out.sort((a, b) => b - a);
}
const okAr = (n: number) => n % 100 !== 1 && n % 100 !== 2;

function MoneyVisual({ q }: VisualProps) {
  if (q.data.item) {
    return (
      <div className="souk-item">
        <span className="souk-emoji">{tx(q.data.item)}</span>
        <span className="price-tag">{q.data.price} DH</span>
        {q.data.paid && (
          <span className="paid">
            <Money v={q.data.paid} />
          </span>
        )}
      </div>
    );
  }
  return <MoneyRow values={q.data.values} />;
}

function PayInteractive({ q, onSubmit, disabled }: InteractiveProps) {
  const [tray, setTray] = useState<number[]>([]);
  const denoms: number[] = q.data.denoms;
  return (
    <div className="pay">
      <div className="souk-item">
        <span className="souk-emoji">{tx(q.data.item)}</span>
        <span className="price-tag">{q.data.price} DH</span>
      </div>
      <div className="tray" aria-label="plateau">
        {tray.length === 0 && <span className="tray-hint">{q.lang === 'ar' ? 'أَلْمِسُ الْقِطَعَ لِأَدْفَعَ' : 'Touche les pièces pour payer'}</span>}
        {tray.map((v, i) => (
          <span key={i} className="tray-coin pop-in">
            <Money
              v={v}
              small
              onClick={() => {
                if (disabled) return;
                sfx.tap();
                setTray((t) => t.filter((_, j) => j !== i));
              }}
            />
          </span>
        ))}
      </div>
      <div className="wallet">
        {denoms.map((d) => (
          <button
            key={d}
            className="wallet-btn"
            disabled={disabled}
            onClick={() => {
              sfx.pop();
              setTray((t) => [...t, d].sort((a, b) => b - a));
            }}
          >
            <Money v={d} small />
          </button>
        ))}
      </div>
      <button className="btn primary wide" disabled={disabled || !tray.length} onClick={() => onSubmit(String(tray.reduce((a, b) => a + b, 0)))}>
        {ui(q.lang).check} ✓
      </button>
    </div>
  );
}

function MoneyInteractive(p: InteractiveProps) {
  return <PayInteractive {...p} />;
}

export const money: SkillDef = {
  id: 'money',
  subject: 'math',
  title: { fr: 'Le souk (dirhams)', ar: 'السُّوقُ (الدَّرَاهِمُ)' },
  icon: '🪙',
  levels: ['CP', 'CP', 'CP', 'CE1', 'CE1', 'CE1', 'defi'],
  bilingual: true,
  why: 'La monnaie marocaine rend le calcul concret : compter en commençant par les plus grosses pièces, payer un prix exact (plusieurs solutions possibles !), puis rendre la monnaie (le complément, base de la soustraction).',
  make(level, ctx): Q {
    const lang = ctx.lang;
    const countQ = (denoms: number[], lo: number, hi: number): Q => {
      let total = rand(lo, hi);
      if (lang === 'ar') while (!okAr(total)) total = rand(lo, hi);
      const values = moneyFor(total, denoms);
      return {
        prompt: L(lang, 'Combien de dirhams y a-t-il en tout ?', 'كَمْ دِرْهَمًا يُوجَدُ هُنَا؟'),
        lang,
        input: 'number',
        answer: String(total),
        data: { values },
        explain: L(lang, `On commence par les plus grosses : ${values.join(' + ')} = ${total} DH.`, `أَبْدَأُ بِالْقِطَعِ الْكَبِيرَةِ: ${E('ar', `${values.join(' + ')} = ${total}`)}`),
      };
    };
    if (level === 1) return countQ([1, 2], 3, 10);
    if (level === 2) return countQ([1, 2, 5], 6, 20);
    if (level === 3) return countQ([1, 2, 5, 10, 20], 12, 50);
    if (level === 4) return countQ([1, 2, 5, 10, 20, 50], 25, 100);
    const it = pick(ITEMS);
    if (level === 5) {
      let price = rand(6, 60);
      if (lang === 'ar') while (!okAr(price)) price = rand(6, 60);
      return {
        prompt: L(lang, `${it.fr} coûte ${price} DH. Paie exactement ${price} DH.`, `ثَمَنُ ${it.ar} ${arCount(price, DH)}. أَدْفَعُ الْمَبْلَغَ بِالضَّبْطِ.`),
        lang,
        input: 'custom',
        answer: String(price),
        data: { item: it.e, price, denoms: [1, 2, 5, 10, 20, 50] },
        explain: L(lang, `Par exemple : ${moneyFor(price, [1, 2, 5, 10, 20, 50]).join(' + ')} = ${price} DH.`, `مَثَلًا: ${E('ar', `${moneyFor(price, [1, 2, 5, 10, 20, 50]).join(' + ')} = ${price}`)}`),
      };
    }
    if (level === 6) {
      const paid = pick([10, 20, 50, 100]);
      let price = rand(Math.ceil(paid / 3), paid - 1);
      if (lang === 'ar') while (!okAr(price) || !okAr(paid - price)) price = rand(Math.ceil(paid / 3), paid - 1);
      const change = paid - price;
      return {
        prompt: L(
          lang,
          `${it.fr} coûte ${price} DH. Tu paies avec ${paid >= 20 ? 'un billet' : 'une pièce'} de ${paid} DH. Combien le marchand te rend-il ?`,
          `ثَمَنُ ${it.ar} ${arCount(price, DH)}، وَدَفَعْتُ ${arCount(paid, DH)}. كَمْ دِرْهَمًا يُرْجِعُ لِيَ الْبَائِعُ؟`,
        ),
        lang,
        input: 'number',
        answer: String(change),
        data: { item: it.e, price, paid },
        explain: L(lang, `On complète de ${price} jusqu'à ${paid} : ${price} + ${change} = ${paid}. Il rend ${change} DH.`, E('ar', `${price} + ${change} = ${paid}`)),
      };
    }
    if (Math.random() < 0.5) return countQ([5, 10, 20, 50, 100, 200], 120, 500);
    const a = pick(ITEMS);
    let pa = rand(15, 60);
    let pb = rand(15, 60);
    if (lang === 'ar') {
      while (!okAr(pa)) pa = rand(15, 60);
      while (!okAr(pb)) pb = rand(15, 60);
    }
    let b = pick(ITEMS);
    while (b === a) b = pick(ITEMS);
    const tot = pa + pb;
    return {
      prompt: L(
        lang,
        `${a.e} ${a.fr} coûte ${pa} DH et ${b.e} ${b.fr.toLowerCase()} coûte ${pb} DH. Tu paies avec un billet de 200 DH. Combien te rend-on ?`,
        `${a.e} ثَمَنُ ${a.ar} ${arCount(pa, DH)}، وَ${b.e} ثَمَنُ ${b.ar} ${arCount(pb, DH)}. دَفَعْتُ 200 دِرْهَمٍ. كَمْ دِرْهَمًا يُرْجِعُ لِيَ الْبَائِعُ؟`,
      ),
      lang,
      input: 'number',
      answer: String(200 - tot),
      data: { values: [200] },
      explain: L(lang, `${pa} + ${pb} = ${tot} DH. Puis 200 − ${tot} = ${200 - tot} DH.`, E('ar', `${pa} + ${pb} = ${tot}  ·  200 − ${tot} = ${200 - tot}`)),
    };
  },
  Visual: MoneyVisual,
  Interactive: undefined,
  check: (q, v) => v === q.answer,
};
// The pay level uses an interactive component; the runner picks Interactive only when q.input === 'custom'.
money.Interactive = MoneyInteractive;

/* ---------------- Clock ---------------- */
const fmtTime = (h: number, m: number, lang: Lang) => (lang === 'ar' ? `${h}:${String(m).padStart(2, '0')}` : `${h} h ${m ? String(m).padStart(2, '0') : ''}`.trim());

function ClockVisual({ q }: VisualProps) {
  return (
    <div className="clock-wrap">
      <ClockFace h={q.data.h} m={q.data.m} />
    </div>
  );
}

export const clock: SkillDef = {
  id: 'clock',
  subject: 'math',
  title: { fr: "Lire l'heure", ar: 'قِرَاءَةُ السَّاعَةِ' },
  icon: '🕒',
  levels: ['CP', 'CP', 'CE1', 'CE1', 'defi'],
  bilingual: true,
  why: "Petite aiguille = heures, grande aiguille = minutes. Les mauvaises réponses proposées correspondent aux erreurs typiques (inverser les aiguilles, se tromper d'heure à la demie).",
  make(level, ctx): Q {
    const lang = ctx.lang;
    const h = rand(1, 12);
    let m = 0;
    if (level === 2) m = pick([0, 30, 30]);
    else if (level === 3) m = pick([0, 15, 30, 45]);
    else if (level >= 4) m = rand(1, 11) * 5;
    if (level >= 5 && Math.random() < 0.5) {
      const add = pick([15, 30, 45, 60, 90]);
      const tot = h * 60 + m + add;
      let nh = Math.floor(tot / 60) % 12;
      if (nh === 0) nh = 12;
      const nm = tot % 60;
      const ans = fmtTime(nh, nm, lang);
      const wrong = [fmtTime(h, (m + add) % 60, lang), fmtTime(nh === 12 ? 1 : nh + 1, nm, lang), fmtTime(nh, (nm + 15) % 60, lang)];
      return {
        prompt: L(lang, `Quelle heure sera-t-il dans ${add >= 60 ? (add === 60 ? '1 heure' : '1 heure 30') : add + ' minutes'} ?`, `كَمْ سَتَكُونُ السَّاعَةُ بَعْدَ ${add} دَقِيقَةً؟`),
        lang,
        input: 'choice',
        choices: ch(choicesFrom(ans, wrong)),
        cols: 2,
        answer: ans,
        data: { h, m },
        explain: L(lang, `Il est ${fmtTime(h, m, 'fr')}. On ajoute ${add} minutes → ${ans}.`, `${E('ar', fmtTime(h, m, 'ar'))} + ${E('ar', add)} ← ${E('ar', ans)}`),
      };
    }
    const ans = fmtTime(h, m, lang);
    const wrong: string[] = [];
    const hNext = h === 12 ? 1 : h + 1;
    const hPrev = h === 1 ? 12 : h - 1;
    if (m === 0) wrong.push(fmtTime(hNext, 0, lang), fmtTime(hPrev, 0, lang), fmtTime(12, h * 5 === 60 ? 0 : h * 5, lang));
    else {
      wrong.push(fmtTime(hNext, m, lang), fmtTime(hPrev, m, lang));
      const sh = m / 5 || 12;
      if (sh >= 1 && sh <= 12) wrong.push(fmtTime(sh, h * 5 === 60 ? 0 : h * 5, lang));
      wrong.push(fmtTime(h, (m + 30) % 60, lang), fmtTime(h, (m + 15) % 60, lang));
    }
    return {
      prompt: L(lang, 'Quelle heure est-il ?', 'كَمِ السَّاعَةُ؟'),
      lang,
      input: 'choice',
      choices: ch(choicesFrom(ans, wrong)),
      cols: 2,
      answer: ans,
      data: { h, m },
      explain: L(
        lang,
        `La petite aiguille (rouge) montre ${m >= 30 && m > 0 ? `entre ${h} et ${hNext}` : h} : ce sont les heures. La grande aiguille (bleue) montre ${m === 0 ? '12, donc 0 minute' : `${m / 5}, donc ${m} minutes`}.`,
        `الْعَقْرَبُ الصَّغِيرُ (الْأَحْمَرُ) يُشِيرُ إِلَى السَّاعَاتِ، وَالْعَقْرَبُ الْكَبِيرُ (الْأَزْرَقُ) يُشِيرُ إِلَى الدَّقَائِقِ: ${E('ar', ans)}`,
      ),
    };
  },
  Visual: ClockVisual,
};
