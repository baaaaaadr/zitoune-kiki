import { Fragment, useRef, useState } from 'react';
import { useStore, newSkillState, maxLevel } from '../store';
import { useNav } from '../nav';
import { SKILLS } from '../skills';
import { TopBar, Numpad } from '../components/ui';
import { speak, hasVoice } from '../lib/speech';
import { generateStories, photoMission, testGemini } from '../lib/gemini';
import { rand } from '../lib/random';
import type { Subject } from '../engine/types';

const SUBJ: Record<Subject, string> = { math: '🔢 Maths', fr: '📘 Français', ar: '📗 Arabe' };

function Gate({ onOk }: { onOk: () => void }) {
  const [q] = useState(() => {
    const a = rand(6, 9);
    const b = rand(6, 9);
    const c = rand(11, 29);
    return { text: `${a} × ${b} + ${c}`, ans: a * b + c };
  });
  const [err, setErr] = useState(false);
  return (
    <div className="gate">
      <p>🔒 Espace parent. Combien font :</p>
      <div className="big-expr">{q.text} = ?</div>
      {err && <p className="err">Ce n’est pas ça.</p>}
      <Numpad lang="fr" onSubmit={(v) => (Number(v) === q.ans ? onOk() : setErr(true))} />
    </div>
  );
}

export default function Parent() {
  const nav = useNav();
  const [ok, setOk] = useState(false);
  const st = useStore();
  const p = st.profile;
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [extra, setExtra] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState<string | null>(null);

  if (!ok)
    return (
      <div className="screen parent">
        <TopBar onBack={nav.back} title="Espace parent" />
        <Gate onOk={() => setOk(true)} />
      </div>
    );

  const run = async (label: string, fn: () => Promise<string>) => {
    setBusy(label);
    setMsg('');
    try {
      setMsg(await fn());
    } catch (e: any) {
      setMsg('⚠️ ' + (e?.message || String(e)));
    } finally {
      setBusy('');
    }
  };
  const minutes = Math.round(st.daily.seconds / 60);
  const genFr = st.stories.filter((s) => s.lang === 'fr');
  const genAr = st.stories.filter((s) => s.lang === 'ar');

  return (
    <div className="screen parent">
      <TopBar onBack={nav.back} title="👨‍👧 Espace parent" />

      <section className="pcard">
        <h3>Aujourd’hui</h3>
        <p>
          Temps d’écran : <b>{minutes} min</b> / {p.dailyMin + st.daily.bonusMin} min · Mission : <b>{st.daily.mission.filter((m) => m.done).length}/{st.daily.mission.length}</b> · Fraises : <b>{st.berries} 🍓</b> (total gagné {st.totalBerries})
        </p>
        <button className="btn small" onClick={() => st.addBonusMinutes(10)}>
          +10 min pour aujourd’hui
        </button>
      </section>

      <section className="pcard">
        <h3>Progrès par compétence</h3>
        <p className="muted">Niveau atteint (la difficulté s’adapte automatiquement : +1 niveau après 4 bonnes réponses sur 5, −1 après 3 erreurs sur 4). Touchez une ligne pour voir pourquoi c’est important.</p>
        {(['math', 'fr', 'ar'] as Subject[]).map((sub) => (
          <div key={sub}>
            <h4>{SUBJ[sub]}</h4>
            <table className="stats">
              <tbody>
                {SKILLS.filter((s) => s.subject === sub).map((sk) => {
                  const ss = st.skills[sk.id] || newSkillState(sk, p);
                  const acc = ss.attempts ? Math.round((ss.correct / ss.attempts) * 100) : null;
                  return (
                    <Fragment key={sk.id}>
                      <tr onClick={() => setOpen(open === sk.id ? null : sk.id)}>
                        <td>
                          {sk.icon} {sk.title.fr}
                        </td>
                        <td>
                          niv. {ss.level}/{maxLevel(sk, p)}
                        </td>
                        <td>{acc == null ? '—' : `${acc}%`}</td>
                        <td className="muted">{ss.attempts} rép.</td>
                      </tr>
                      {open === sk.id && (
                        <tr className="why">
                          <td colSpan={4}>{sk.why}</td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
      </section>

      <section className="pcard">
        <h3>Réglages</h3>
        <label>Prénom</label>
        <input value={p.name} onChange={(e) => st.setProfile({ name: e.target.value })} />
        <label>Prénom en arabe</label>
        <input value={p.nameAr} dir="rtl" onChange={(e) => st.setProfile({ nameAr: e.target.value })} />
        <label>Fille / garçon (pour les accords)</label>
        <div className="seg">
          <button className={p.gender === 'f' ? 'on' : ''} onClick={() => st.setProfile({ gender: 'f' })}>
            Fille
          </button>
          <button className={p.gender === 'm' ? 'on' : ''} onClick={() => st.setProfile({ gender: 'm' })}>
            Garçon
          </button>
        </div>
        <label>Classe</label>
        <div className="seg">
          <button className={p.grade === 'CP' ? 'on' : ''} onClick={() => st.setProfile({ grade: 'CP' })}>
            CP
          </button>
          <button className={p.grade === 'CE1' ? 'on' : ''} onClick={() => st.setProfile({ grade: 'CE1' })}>
            CE1
          </button>
        </div>
        <label className="check">
          <input type="checkbox" checked={p.challenge} onChange={(e) => st.setProfile({ challenge: e.target.checked })} /> Défis : autoriser le niveau au-dessus ({p.grade === 'CP' ? 'CE1' : 'défis CE2'})
        </label>
        <label>Langue des maths</label>
        <div className="seg">
          {(['fr', 'ar', 'mix'] as const).map((l) => (
            <button key={l} className={p.mathLang === l ? 'on' : ''} onClick={() => st.setProfile({ mathLang: l })}>
              {l === 'fr' ? 'Français' : l === 'ar' ? 'العربية' : 'Les deux'}
            </button>
          ))}
        </div>
        <label>Temps maximum par jour</label>
        <div className="seg wrap">
          {[10, 15, 20, 30, 45].map((m) => (
            <button key={m} className={p.dailyMin === m ? 'on' : ''} onClick={() => st.setProfile({ dailyMin: m })}>
              {m} min
            </button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={p.autoSpeak} onChange={(e) => st.setProfile({ autoSpeak: e.target.checked })} /> Lire automatiquement les consignes à voix haute
        </label>
        <label className="check">
          <input type="checkbox" checked={p.sound} onChange={(e) => st.setProfile({ sound: e.target.checked })} /> Effets sonores
        </label>
        <button className="btn small ghost" onClick={() => st.setMission([])}>
          🔄 Nouvelle mission du jour
        </button>
      </section>

      <section className="pcard">
        <h3>Voix (synthèse vocale)</h3>
        <div className="row wrap">
          <button className="btn small" onClick={() => speak('Bonjour ! Je suis Zitoune.', 'fr')}>
            Tester FR
          </button>
          <button className="btn small" onClick={() => speak('مَرْحَبًا! أَنَا زِيتُونُ، وَهَذِهِ كِيكِي.', 'ar')}>
            Tester AR
          </button>
        </div>
        {!hasVoice('ar') && (
          <p className="warn">
            Aucune voix arabe détectée. Sur Samsung : <b>Paramètres → Gestion globale → Synthèse vocale</b>, choisir <b>Google</b>, puis ⚙️ → <b>Installer les données vocales</b> → Arabe. Les exercices d’écoute en arabe en ont besoin.
          </p>
        )}
      </section>

      <section className="pcard">
        <h3>✨ Gemini (contenus nouveaux)</h3>
        <p className="muted">La clé reste uniquement sur ce téléphone. Elle sert à créer de nouvelles histoires et des missions à partir d’une photo de devoir.</p>
        <label>Clé API Gemini</label>
        <input type="password" value={st.gemini.key} onChange={(e) => st.setGemini({ key: e.target.value.trim() })} placeholder="AIza…" autoComplete="off" />
        <label>Modèle</label>
        <input value={st.gemini.model} onChange={(e) => st.setGemini({ model: e.target.value.trim() })} />
        <div className="row wrap">
          <button className="btn small" disabled={!!busy || !st.gemini.key} onClick={() => run('test', testGemini)}>
            Tester la clé
          </button>
          <button className="btn small" disabled={!!busy || !st.gemini.key} onClick={() => run('fr', async () => `${await generateStories('fr')} histoires françaises ajoutées ✅`)}>
            + 3 histoires FR
          </button>
          <button className="btn small" disabled={!!busy || !st.gemini.key} onClick={() => run('ar', async () => `${await generateStories('ar')} نُصُوص ajoutés ✅ (vérifiez la vocalisation)`)}>
            + 3 textes AR
          </button>
        </div>
        <p className="muted">
          En réserve : {genFr.length} histoires FR ({genFr.filter((s) => !s.used).length} non lues), {genAr.length} textes AR.
        </p>

        <h4>📸 Mission photo</h4>
        <p className="muted">Photographiez une leçon ou un devoir : Gemini crée 8 exercices sur la même notion. Ils apparaissent sur l’accueil comme « Mission spéciale de Papa ».</p>
        <input value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="Précision optionnelle (ex : insister sur les dizaines)" />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            run('photo', async () => {
              const m = await photoMission(f, extra);
              useStore.getState().addPhotoMission(m);
              return `Mission « ${m.title} » créée avec ${m.exercises.length} exercices ✅`;
            });
            e.target.value = '';
          }}
        />
        <button className="btn primary wide" disabled={!!busy || !st.gemini.key} onClick={() => fileRef.current?.click()}>
          📷 Prendre / choisir une photo
        </button>
        {busy && <p className="busy">⏳ Gemini travaille…</p>}
        {msg && <p className="msg">{msg}</p>}
        {st.photoMissions.map((m) => (
          <details key={m.id} className="pm">
            <summary>
              {m.done ? '✅' : '🆕'} {m.title} <small>({m.exercises.length} ex.{m.best != null ? `, meilleur ${m.best}` : ''})</small>
            </summary>
            <ol dir={m.lang === 'ar' ? 'rtl' : 'ltr'}>
              {m.exercises.map((e, i) => (
                <li key={i}>
                  {e.question} → <b>{e.answer}</b>
                </li>
              ))}
            </ol>
            <div className="row">
              <button className="btn small" onClick={() => st.updatePhotoMission(m.id, { done: false })}>
                Refaire
              </button>
              <button className="btn small ghost" onClick={() => st.deletePhotoMission(m.id)}>
                Supprimer
              </button>
            </div>
          </details>
        ))}
      </section>

      <section className="pcard">
        <h3>Zone sensible</h3>
        <button
          className="btn small ghost danger"
          onClick={() => {
            if (confirm('Effacer toute la progression (niveaux, fraises, jardin) ?')) st.resetProgress();
          }}
        >
          Réinitialiser la progression
        </button>
      </section>
      <p className="muted center">Zitoune & Kiki · v1</p>
    </div>
  );
}
