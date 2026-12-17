import { Emo } from '../components/Emo';
import { useState } from 'react';
import { useStore } from '../store';
import Turtle from '../components/Turtle';
import { speak } from '../lib/speech';
import { sfx } from '../lib/sfx';

export default function Onboarding() {
  const setProfile = useStore((s) => s.setProfile);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [gender, setGender] = useState<'f' | 'm'>('f');
  const [grade, setGrade] = useState<'CP' | 'CE1'>('CP');
  const [mathLang, setMathLang] = useState<'fr' | 'ar' | 'mix'>('mix');
  if (step === 0)
    return (
      <div className="screen onboarding">
        <h1 className="logo">Zitoune & Kiki</h1>
        <div className="done-turtles">
          <Turtle who="zitoune" mood="happy" size={150} />
          <Turtle who="kiki" mood="cheer" size={90} />
        </div>
        <div className="card">
          <p className="parent-note">👨‍👧 <b>Pour le parent</b> : quelques réglages (30 secondes). Tout reste sur ce téléphone, rien n’est envoyé sur internet.</p>
          <label>Prénom de l’enfant</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Prénom" />
          <label>Prénom en arabe (optionnel)</label>
          <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="الاسم" dir="rtl" />
          <label>C’est…</label>
          <div className="seg">
            <button className={gender === 'f' ? 'on' : ''} onClick={() => setGender('f')}>
              une fille
            </button>
            <button className={gender === 'm' ? 'on' : ''} onClick={() => setGender('m')}>
              un garçon
            </button>
          </div>
          <label>Classe</label>
          <div className="seg">
            <button className={grade === 'CP' ? 'on' : ''} onClick={() => setGrade('CP')}>
              CP (1ère année)
            </button>
            <button className={grade === 'CE1' ? 'on' : ''} onClick={() => setGrade('CE1')}>
              CE1 (2ème année)
            </button>
          </div>
          <label>Langue des maths</label>
          <div className="seg">
            <button className={mathLang === 'fr' ? 'on' : ''} onClick={() => setMathLang('fr')}>
              Français
            </button>
            <button className={mathLang === 'ar' ? 'on' : ''} onClick={() => setMathLang('ar')}>
              العربية
            </button>
            <button className={mathLang === 'mix' ? 'on' : ''} onClick={() => setMathLang('mix')}>
              Les deux
            </button>
          </div>
          <button
            className="btn primary wide big"
            disabled={!name.trim()}
            onClick={() => {
              setProfile({ name: name.trim(), nameAr: nameAr.trim(), gender, grade, mathLang, challenge: true });
              setStep(1);
              sfx.levelUp();
              speak(`Bonjour ${name.trim()} ! Je suis Zitoune, et voici Kiki. Bienvenue dans notre jardin !`, 'fr');
            }}
          >
            Continuer →
          </button>
        </div>
      </div>
    );
  return (
    <div className="screen onboarding">
      <div className="done-turtles">
        <Turtle who="zitoune" mood="cheer" size={150} />
        <Turtle who="kiki" mood="cheer" size={90} />
      </div>
      <div className="card center">
        <h2>
          Bonjour {name} ! <Emo e="👋" />
        </h2>
        <p>
          Je suis <b>Zitoune</b>, et voici <b>Kiki</b>. Chaque jour, on te propose une <b>mission</b> : un peu de maths, de français et d’arabe.
        </p>
        <p>Chaque bonne réponse te donne une <Emo e="🍓" />. Avec les fraises, tu peux nous nourrir, décorer le jardin et débloquer des coloriages !</p>
        <button className="btn primary wide big" onClick={() => setProfile({ onboarded: true })}>
          On commence ! <Emo e="🚀" />
        </button>
      </div>
    </div>
  );
}
