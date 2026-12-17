import { useStore, type GenStory, type PhotoExercise, type PhotoMission } from '../store';

async function call(parts: any[], schema: any): Promise<any> {
  const { key, model } = useStore.getState().gemini;
  if (!key) throw new Error('Ajoute d’abord ta clé Gemini dans l’espace parent.');
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.9 },
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    if (res.status === 429) throw new Error('Quota Gemini gratuit atteint pour aujourd’hui. Réessaie demain.');
    if (res.status === 404) throw new Error(`Modèle « ${model} » introuvable. Essaie « gemini-2.5-flash » dans les réglages.`);
    if (res.status === 400 && /API key/i.test(t)) throw new Error('Clé Gemini invalide.');
    throw new Error(`Erreur Gemini ${res.status} : ${t.slice(0, 180)}`);
  }
  const j = await res.json();
  const txt = (j.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || '').join('');
  if (!txt) throw new Error('Réponse vide de Gemini.');
  return JSON.parse(txt);
}

export async function testGemini(): Promise<string> {
  const r = await call([{ text: 'Réponds {"ok": true}' }], { type: 'OBJECT', properties: { ok: { type: 'BOOLEAN' } }, required: ['ok'] });
  return r.ok ? 'OK ✅' : 'Réponse inattendue';
}

const STORY_SCHEMA = {
  type: 'OBJECT',
  properties: {
    stories: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          level: { type: 'INTEGER' },
          text: { type: 'STRING' },
          questions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: { q: { type: 'STRING' }, choices: { type: 'ARRAY', items: { type: 'STRING' } }, answer: { type: 'INTEGER' } },
              required: ['q', 'choices', 'answer'],
            },
          },
        },
        required: ['title', 'level', 'text', 'questions'],
      },
    },
  },
  required: ['stories'],
};

export async function generateStories(lang: 'fr' | 'ar', n = 3): Promise<number> {
  const { profile } = useStore.getState();
  const name = lang === 'ar' ? profile.nameAr || profile.name : profile.name;
  const girl = profile.gender === 'f';
  const prompt =
    lang === 'fr'
      ? `Tu es auteur jeunesse et enseignant expert en lecture. Écris ${n} courtes histoires ORIGINALES en français pour ${girl ? 'une fille' : 'un garçon'} de 6-7 ans (${profile.grade}, au Maroc, ${girl ? 'excellente lectrice' : 'excellent lecteur'}) prénommé${girl ? 'e' : ''} ${name}.
Personnages possibles : ${name} et ses deux tortues, Zitoune (la grande, calme et sage) et Kiki (la petite, curieuse, qui porte une couronne de princesse). Varie les thèmes : animaux, nature et sciences simples (plantes, saisons, corps humain, espace), vie au Maroc (souk, mer, montagne, désert), amitié et valeurs.
Niveaux : donne une histoire de niveau 1 (50-70 mots, phrases simples), une de niveau 2 (80-110 mots) et une de niveau 3 (120-160 mots, vocabulaire riche).
Pour chaque histoire : 4 questions à choix multiples avec 3 choix courts ; "answer" est l'index (0, 1 ou 2) de la bonne réponse. Inclure au moins une question « pourquoi » (inférence) et une question de vocabulaire. Orthographe et grammaire parfaites, ton bienveillant, aucune violence.`
      : `أَنْتَ كَاتِبُ قِصَصٍ لِلْأَطْفَالِ وَمُعَلِّمٌ خَبِيرٌ. اُكْتُبْ ${n} نُصُوصٍ قَصِيرَةٍ أَصْلِيَّةٍ بِاللُّغَةِ الْعَرَبِيَّةِ الْفُصْحَى لِطِفْلٍ عُمْرُهُ 6 سَنَوَاتٍ فِي الْمَغْرِبِ.
الشَّرْطُ الْأَهَمُّ: النَّصُّ وَالْأَسْئِلَةُ وَالْأَجْوِبَةُ مَشْكُولَةٌ شَكْلًا تَامًّا وَصَحِيحًا (كُلُّ الْحَرَكَاتِ).
الشَّخْصِيَّاتُ الْمُمْكِنَةُ: السُّلَحْفَاتَانِ زِيتُونُ (الْكَبِيرَةُ) وَكِيكِي (الصَّغِيرَةُ)، وَحَيَوَانَاتٌ، وَأَطْفَالٌ. الْمَوَاضِيعُ: الطَّبِيعَةُ، الْحَيَوَانَاتُ، الْفُصُولُ، الْقِيَمُ.
الْمُسْتَوَيَاتُ: نَصٌّ مِنَ الْمُسْتَوَى 1 (25-40 كَلِمَةً)، وَنَصٌّ مِنَ الْمُسْتَوَى 2 (40-60 كَلِمَةً)، وَنَصٌّ مِنَ الْمُسْتَوَى 3 (60-80 كَلِمَةً).
لِكُلِّ نَصٍّ 3 أَسْئِلَةٍ اخْتِيَارِيَّةٍ بِثَلَاثَةِ أَجْوِبَةٍ قَصِيرَةٍ، وَ"answer" هُوَ رَقْمُ الْجَوَابِ الصَّحِيحِ (0 أَوْ 1 أَوْ 2).`;
  const r = await call([{ text: prompt }], STORY_SCHEMA);
  const out: GenStory[] = [];
  for (const s of r.stories || []) {
    const qs = (s.questions || []).filter((q: any) => Array.isArray(q.choices) && q.choices.length >= 2 && q.answer >= 0 && q.answer < q.choices.length);
    if (!s.text || qs.length < 2) continue;
    out.push({ id: `g${Date.now()}${Math.random().toString(36).slice(2, 6)}`, lang, level: Math.min(3, Math.max(1, s.level || 1)), title: s.title || '', text: s.text, questions: qs, used: 0 });
  }
  useStore.getState().addStories(out);
  return out.length;
}

const PHOTO_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    subject: { type: 'STRING' },
    lang: { type: 'STRING', enum: ['fr', 'ar', 'en'] },
    exercises: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          type: { type: 'STRING', enum: ['qcm', 'number'] },
          question: { type: 'STRING' },
          choices: { type: 'ARRAY', items: { type: 'STRING' } },
          answer: { type: 'STRING' },
          explanation: { type: 'STRING' },
        },
        required: ['type', 'question', 'answer'],
      },
    },
  },
  required: ['title', 'subject', 'lang', 'exercises'],
};

export async function fileToJpegBase64(file: File, max = 1280): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(img.width * k);
    cv.height = Math.round(img.height * k);
    cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', 0.82).split(',')[1];
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function photoMission(file: File, extra: string): Promise<PhotoMission> {
  const { profile } = useStore.getState();
  const b64 = await fileToJpegBase64(file);
  const prompt = `Voici la photo d'une leçon, d'un exercice ou d'une révision d'${profile.gender === 'f' ? 'une élève' : 'un élève'} de ${profile.grade} (6-7 ans) dans une école privée bilingue au Maroc (français et arabe).
1) Identifie la matière et la notion exacte travaillée.
2) Crée 8 exercices variés et progressifs pour réviser et approfondir CETTE notion, pour ${profile.gender === 'f' ? 'une très bonne élève' : 'un très bon élève'}. Ne recopie pas les exercices à l'identique : change les nombres et les mots. Les 2 derniers exercices sont des défis un peu plus difficiles.
3) Écris dans la langue de la leçon (français ; arabe ENTIÈREMENT vocalisé avec les harakat ; ou anglais).
Types : "qcm" (3 ou 4 choix courts ; "answer" = le texte EXACT d'un des choix) ou "number" (réponse = un nombre entier, "answer" = ce nombre en chiffres).
Pour chaque exercice, ajoute une explication courte et bienveillante. "title" = titre court de la notion. "lang" = fr, ar ou en.
${extra ? 'Précision du parent : ' + extra : ''}`;
  const r = await call([{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: b64 } }], PHOTO_SCHEMA);
  const ex: PhotoExercise[] = [];
  for (const e of r.exercises || []) {
    if (!e.question || e.answer == null) continue;
    if (e.type === 'number') {
      const n = parseInt(String(e.answer).replace(/\s/g, ''), 10);
      if (Number.isNaN(n)) continue;
      ex.push({ type: 'number', question: e.question, answer: String(n), explanation: e.explanation });
    } else {
      const choices: string[] = (e.choices || []).map((c: string) => String(c).trim()).filter(Boolean);
      const ans = String(e.answer).trim();
      const match = choices.find((c) => c.toLowerCase() === ans.toLowerCase());
      if (!match || choices.length < 2) continue;
      ex.push({ type: 'qcm', question: e.question, choices: Array.from(new Set(choices)), answer: match, explanation: e.explanation });
    }
  }
  if (!ex.length) throw new Error("Gemini n'a pas produit d'exercices utilisables. Essaie une photo plus nette.");
  return { id: `p${Date.now()}`, created: Date.now(), title: r.title || 'Mission photo', subject: r.subject || '', lang: ['fr', 'ar', 'en'].includes(r.lang) ? r.lang : 'fr', exercises: ex, done: false };
}
