// French content banks (CE1 level and beyond). Tags: D déterminant, N nom, V verbe, A adjectif, P pronom, X autre
export const SENTENCES: string[] = [
  'La|D petite|A tortue|N mange|V une|D fraise|N rouge|A .|X',
  'Zitoune|N dort|V sous|X le|D grand|A olivier|N .|X',
  'Le|D chat|N noir|A saute|V sur|X le|D mur|N .|X',
  'Les|D oiseaux|N chantent|V dans|X le|D jardin|N .|X',
  'Ma|D mère|N prépare|V un|D bon|A gâteau|N .|X',
  'Nous|P regardons|V les|D étoiles|N brillantes|A .|X',
  'Il|P lit|V un|D livre|N passionnant|A .|X',
  'Elle|P dessine|V une|D belle|A princesse|N .|X',
  'Kiki|N marche|V lentement|X vers|X la|D salade|N verte|A .|X',
  'Le|D soleil|N brille|V dans|X le|D ciel|N bleu|A .|X',
  'Un|D petit|A poisson|N nage|V dans|X la|D mer|N .|X',
  'Les|D enfants|N courent|V dans|X la|D cour|N .|X',
  'Mon|D père|N conduit|V une|D voiture|N rapide|A .|X',
  'Tu|P chantes|V une|D jolie|A chanson|N .|X',
  'La|D girafe|N mange|V des|D feuilles|N vertes|A .|X',
  'Vous|P plantez|V des|D fleurs|N jaunes|A .|X',
  'Ils|P construisent|V une|D grande|A cabane|N .|X',
  'Le|D vieux|A chameau|N traverse|V le|D désert|N .|X',
  'Ma|D sœur|N porte|V une|D robe|N rose|A .|X',
  'Je|P colorie|V un|D papillon|N magnifique|A .|X',
  'Le|D lapin|N blanc|A grignote|V une|D carotte|N .|X',
  'La|D maîtresse|N raconte|V une|D histoire|N drôle|A .|X',
  'Les|D tortues|N aiment|V les|D fraises|N sucrées|A .|X',
  'Cette|D fleur|N parfumée|A pousse|V vite|X .|X',
  'Le|D boulanger|N cuit|V du|D pain|N chaud|A .|X',
  'Nous|P visitons|V une|D ville|N bleue|A .|X',
  'Elle|P arrose|V les|D jolies|A roses|N .|X',
  'Les|D abeilles|N fabriquent|V du|D miel|N doré|A .|X',
  'Il|P mange|V une|D orange|N juteuse|A .|X',
  'Le|D dauphin|N joyeux|A saute|V hors|X de|X l’eau|N .|X',
  'Mes|D cousins|N jouent|V au|X ballon|N .|X',
  'Cette|D chenille|N deviendra|V un|D papillon|N .|X',
];

export const TAG_NAMES: Record<string, string> = { N: 'Nom', V: 'Verbe', A: 'Adjectif', D: 'Déterminant', P: 'Pronom' };

/* ---------- Conjugation ---------- */
export const PERSONS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'] as const;
export const PERSONS_F = ['je', 'tu', 'elle', 'nous', 'vous', 'elles'] as const;
type Six = [string, string, string, string, string, string];

export const IRREG: Record<string, { pres: Six; fut: Six; imp: Six; pc: Six; etre?: boolean }> = {
  être: {
    pres: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
    fut: ['serai', 'seras', 'sera', 'serons', 'serez', 'seront'],
    imp: ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient'],
    pc: ['ai été', 'as été', 'a été', 'avons été', 'avez été', 'ont été'],
  },
  avoir: {
    pres: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
    fut: ['aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'],
    imp: ['avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'],
    pc: ['ai eu', 'as eu', 'a eu', 'avons eu', 'avez eu', 'ont eu'],
  },
  aller: {
    pres: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
    fut: ['irai', 'iras', 'ira', 'irons', 'irez', 'iront'],
    imp: ['allais', 'allais', 'allait', 'allions', 'alliez', 'allaient'],
    pc: ['suis allé', 'es allé', 'est allé', 'sommes allés', 'êtes allés', 'sont allés'],
    etre: true,
  },
  faire: {
    pres: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
    fut: ['ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'],
    imp: ['faisais', 'faisais', 'faisait', 'faisions', 'faisiez', 'faisaient'],
    pc: ['ai fait', 'as fait', 'a fait', 'avons fait', 'avez fait', 'ont fait'],
  },
  dire: {
    pres: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'],
    fut: ['dirai', 'diras', 'dira', 'dirons', 'direz', 'diront'],
    imp: ['disais', 'disais', 'disait', 'disions', 'disiez', 'disaient'],
    pc: ['ai dit', 'as dit', 'a dit', 'avons dit', 'avez dit', 'ont dit'],
  },
  venir: {
    pres: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
    fut: ['viendrai', 'viendras', 'viendra', 'viendrons', 'viendrez', 'viendront'],
    imp: ['venais', 'venais', 'venait', 'venions', 'veniez', 'venaient'],
    pc: ['suis venu', 'es venu', 'est venu', 'sommes venus', 'êtes venus', 'sont venus'],
    etre: true,
  },
  pouvoir: {
    pres: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
    fut: ['pourrai', 'pourras', 'pourra', 'pourrons', 'pourrez', 'pourront'],
    imp: ['pouvais', 'pouvais', 'pouvait', 'pouvions', 'pouviez', 'pouvaient'],
    pc: ['ai pu', 'as pu', 'a pu', 'avons pu', 'avez pu', 'ont pu'],
  },
  voir: {
    pres: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'],
    fut: ['verrai', 'verras', 'verra', 'verrons', 'verrez', 'verront'],
    imp: ['voyais', 'voyais', 'voyait', 'voyions', 'voyiez', 'voyaient'],
    pc: ['ai vu', 'as vu', 'a vu', 'avons vu', 'avez vu', 'ont vu'],
  },
  vouloir: {
    pres: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
    fut: ['voudrai', 'voudras', 'voudra', 'voudrons', 'voudrez', 'voudront'],
    imp: ['voulais', 'voulais', 'voulait', 'voulions', 'vouliez', 'voulaient'],
    pc: ['ai voulu', 'as voulu', 'a voulu', 'avons voulu', 'avez voulu', 'ont voulu'],
  },
  prendre: {
    pres: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
    fut: ['prendrai', 'prendras', 'prendra', 'prendrons', 'prendrez', 'prendront'],
    imp: ['prenais', 'prenais', 'prenait', 'prenions', 'preniez', 'prenaient'],
    pc: ['ai pris', 'as pris', 'a pris', 'avons pris', 'avez pris', 'ont pris'],
  },
};

export const GROUP1 = ['chanter', 'danser', 'jouer', 'parler', 'dessiner', 'colorier', 'regarder', 'aimer', 'arroser', 'marcher', 'sauter', 'nager', 'manger', 'lancer', 'écouter', 'grimper'];

export function conj1(inf: string, tense: 'pres' | 'fut' | 'imp' | 'pc'): Six {
  const stem = inf.slice(0, -2);
  if (tense === 'fut') return ['ai', 'as', 'a', 'ons', 'ez', 'ont'].map((e) => inf + e) as Six;
  if (tense === 'pc') {
    const pp = stem + 'é';
    return ['ai', 'as', 'a', 'avons', 'avez', 'ont'].map((a) => `${a} ${pp}`) as Six;
  }
  if (tense === 'pres') {
    const nous = stem.endsWith('g') ? stem + 'eons' : stem.endsWith('c') ? stem.slice(0, -1) + 'çons' : stem + 'ons';
    return [stem + 'e', stem + 'es', stem + 'e', nous, stem + 'ez', stem + 'ent'] as Six;
  }
  // imparfait
  const ends = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'];
  return ends.map((e) => {
    let st = stem;
    if (stem.endsWith('g') && e.startsWith('a')) st = stem + 'e';
    if (stem.endsWith('c') && e.startsWith('a')) st = stem.slice(0, -1) + 'ç';
    return st + e;
  }) as Six;
}

/* ---------- Homophones ---------- */
export const HOMO: { pair: [string, string]; items: [string, string][] }[] = [
  {
    pair: ['a', 'à'],
    items: [
      ['Zitoune ___ faim.', 'a'],
      ['Nous allons ___ la plage.', 'à'],
      ['Ma tante habite ___ Fès.', 'à'],
      ['Kiki ___ trouvé une fraise.', 'a'],
      ['Il ___ un vélo rouge.', 'a'],
      ['Je pense ___ toi.', 'à'],
      ['Elle ___ deux tortues.', 'a'],
      ["C'est l'heure d'aller ___ la piscine.", 'à'],
      ['Le chat ___ des moustaches.', 'a'],
      ['Je joue ___ la marelle.', 'à'],
    ],
  },
  {
    pair: ['et', 'est'],
    items: [
      ['Le ciel ___ bleu.', 'est'],
      ['Zitoune ___ Kiki dorment.', 'et'],
      ['Le chat ___ le chien jouent.', 'et'],
      ['Ma robe ___ jolie.', 'est'],
      ["J'aime les fraises ___ les pommes.", 'et'],
      ['Kiki ___ la plus petite.', 'est'],
      ['Il ___ huit heures.', 'est'],
      ['Je prends un crayon ___ une gomme.', 'et'],
    ],
  },
  {
    pair: ['son', 'sont'],
    items: [
      ['Les tortues ___ dans le jardin.', 'sont'],
      ['Elle range ___ cartable.', 'son'],
      ['Les fleurs ___ belles.', 'sont'],
      ['Il cherche ___ crayon.', 'son'],
      ['Mes amis ___ gentils.', 'sont'],
      ['Kiki mange ___ repas.', 'son'],
      ['Les oranges ___ sucrées.', 'sont'],
    ],
  },
  {
    pair: ['on', 'ont'],
    items: [
      ['Les enfants ___ faim.', 'ont'],
      ['Ce soir, ___ va au parc.', 'on'],
      ['Ils ___ un chat.', 'ont'],
      ['Le soir, ___ lit une histoire.', 'on'],
      ['Les oiseaux ___ des plumes.', 'ont'],
      ['Demain, ___ ira à la mer.', 'on'],
    ],
  },
  {
    pair: ['ou', 'où'],
    items: [
      ['___ est mon livre ?', 'Où'],
      ['Tu veux du lait ___ du jus ?', 'ou'],
      ['Je ne sais pas ___ est Kiki.', 'où'],
      ['Rouge ___ bleu ?', 'ou'],
      ['La maison ___ j’habite est blanche.', 'où'],
      ['Tu préfères le chat ___ le chien ?', 'ou'],
    ],
  },
];

/* ---------- Accords ---------- */
export const PLURALS: [string, string, number][] = [
  // [singular, plural, difficulty]
  ['une fleur', 'des fleurs', 1],
  ['un ballon', 'des ballons', 1],
  ['une tortue', 'des tortues', 1],
  ['un crayon', 'des crayons', 1],
  ['un bateau', 'des bateaux', 2],
  ['un gâteau', 'des gâteaux', 2],
  ['un cheval', 'des chevaux', 2],
  ['un journal', 'des journaux', 2],
  ['un jeu', 'des jeux', 2],
  ['un cheveu', 'des cheveux', 2],
  ['un hibou', 'des hiboux', 3],
  ['un bijou', 'des bijoux', 3],
  ['un clou', 'des clous', 3],
  ['une souris', 'des souris', 3],
  ['un nez', 'des nez', 3],
  ['un œil', 'des yeux', 3],
  ['un chameau', 'des chameaux', 2],
  ['un genou', 'des genoux', 3],
];
export const FEM: [string, string][] = [
  ['un chat', 'une chatte'],
  ['un lion', 'une lionne'],
  ['un boulanger', 'une boulangère'],
  ['un acteur', 'une actrice'],
  ['un danseur', 'une danseuse'],
  ['un prince', 'une princesse'],
  ['un cousin', 'une cousine'],
  ['un roi', 'une reine'],
  ['un chanteur', 'une chanteuse'],
  ['un ami', 'une amie'],
  ['un fermier', 'une fermière'],
  ['un coq', 'une poule'],
];
export const ADJ: Record<string, [string, string, string, string]> = {
  petit: ['petit', 'petite', 'petits', 'petites'],
  grand: ['grand', 'grande', 'grands', 'grandes'],
  joli: ['joli', 'jolie', 'jolis', 'jolies'],
  vert: ['vert', 'verte', 'verts', 'vertes'],
  noir: ['noir', 'noire', 'noirs', 'noires'],
  blanc: ['blanc', 'blanche', 'blancs', 'blanches'],
  gentil: ['gentil', 'gentille', 'gentils', 'gentilles'],
  beau: ['beau', 'belle', 'beaux', 'belles'],
  heureux: ['heureux', 'heureuse', 'heureux', 'heureuses'],
  doux: ['doux', 'douce', 'doux', 'douces'],
  long: ['long', 'longue', 'longs', 'longues'],
  gris: ['gris', 'grise', 'gris', 'grises'],
};
// [determiner+noun, gender, plural, position] position: before/after
export const NOUNS_ACC: [string, 'm' | 'f', boolean][] = [
  ['un chat', 'm', false],
  ['une tortue', 'f', false],
  ['des fleurs', 'f', true],
  ['des chiens', 'm', true],
  ['une robe', 'f', false],
  ['un ballon', 'm', false],
  ['des pommes', 'f', true],
  ['des lapins', 'm', true],
  ['une souris', 'f', false],
  ['un manteau', 'm', false],
  ['des princesses', 'f', true],
  ['des chameaux', 'm', true],
];
export const ADJ_BEFORE = new Set(['petit', 'grand', 'joli', 'beau', 'long', 'gentil']);

/* ---------- Vocabulary ---------- */
export const ANTONYMS: [string, string][] = [
  ['grand', 'petit'],
  ['chaud', 'froid'],
  ['jour', 'nuit'],
  ['ouvrir', 'fermer'],
  ['rapide', 'lent'],
  ['lourd', 'léger'],
  ['plein', 'vide'],
  ['gagner', 'perdre'],
  ['rire', 'pleurer'],
  ['propre', 'sale'],
  ['monter', 'descendre'],
  ['entrer', 'sortir'],
  ['avant', 'après'],
  ['gentil', 'méchant'],
  ['facile', 'difficile'],
  ['jeune', 'vieux'],
  ['allumer', 'éteindre'],
  ['dur', 'mou'],
  ['toujours', 'jamais'],
  ['haut', 'bas'],
];
export const SYNONYMS: [string, string][] = [
  ['content', 'heureux'],
  ['joli', 'beau'],
  ['commencer', 'débuter'],
  ['triste', 'malheureux'],
  ['énorme', 'gigantesque'],
  ['crier', 'hurler'],
  ['regarder', 'observer'],
  ['minuscule', 'tout petit'],
  ['finir', 'terminer'],
  ['médecin', 'docteur'],
  ['rapide', 'véloce'],
  ['effrayé', 'apeuré'],
  ['maison', 'demeure'],
  ['gentil', 'aimable'],
  ['malin', 'rusé'],
];
export const CATEGORIES: { name: string; words: string[] }[] = [
  { name: 'fruits', words: ['pomme', 'banane', 'orange', 'fraise', 'cerise', 'poire', 'raisin', 'abricot'] },
  { name: 'animaux', words: ['tortue', 'chat', 'girafe', 'lion', 'lapin', 'chameau', 'dauphin', 'hibou'] },
  { name: 'couleurs', words: ['rouge', 'bleu', 'vert', 'jaune', 'violet', 'rose', 'orange', 'marron'] },
  { name: 'école', words: ['cahier', 'crayon', 'gomme', 'règle', 'cartable', 'tableau', 'trousse', 'livre'] },
  { name: 'vêtements', words: ['robe', 'pantalon', 'chemise', 'manteau', 'jupe', 'écharpe', 'pull', 'chaussette'] },
  { name: 'légumes', words: ['carotte', 'tomate', 'courgette', 'poivron', 'navet', 'oignon', 'salade', 'petit pois'] },
];
export const ALPHA_WORDS = ['abeille', 'arbre', 'ballon', 'banane', 'bateau', 'cahier', 'carotte', 'chameau', 'chat', 'dauphin', 'école', 'éléphant', 'fraise', 'fleur', 'girafe', 'gomme', 'hibou', 'île', 'jardin', 'jupe', 'kiwi', 'lapin', 'lion', 'maison', 'mouton', 'nuage', 'olive', 'orange', 'papillon', 'pomme', 'princesse', 'renard', 'robe', 'soleil', 'souris', 'tortue', 'tomate', 'tigre', 'valise', 'zèbre'];

/* ---------- Dictée (choose the right spelling) ---------- */
export const DICTEE: [string, string[], number][] = [
  ['lapin', ['lapain', 'lapun', 'lappin'], 1],
  ['salade', ['salate', 'sallade', 'salad'], 1],
  ['tortue', ['tortu', 'tortut', 'tortüe'], 1],
  ['jardin', ['jardain', 'jardun', 'gardin'], 1],
  ['pomme', ['pome', 'paume', 'pomm'], 1],
  ['maison', ['maizon', 'méson', 'maisson'], 2],
  ['fraise', ['frèse', 'fraize', 'fraisse'], 2],
  ['école', ['écolle', 'ékole', 'écol'], 2],
  ['soleil', ['solei', 'soleille', 'solleil'], 2],
  ['oiseau', ['oizeau', 'oisseau', 'oisô'], 2],
  ['crayon', ['crèyon', 'craillon', 'crayion'], 2],
  ['cerise', ['serise', 'ceriz', 'cerrise'], 2],
  ['girafe', ['jirafe', 'giraffe', 'girrafe'], 3],
  ['papillon', ['papiyon', 'papilon', 'papillion'], 3],
  ['princesse', ['prinsesse', 'princese', 'princèsse'], 3],
  ['chameau', ['chamo', 'chamot', 'chammeau'], 3],
  ['garçon', ['garcon', 'garsson', 'garçonn'], 3],
  ['orange', ['oranje', 'orrange', 'aurange'], 3],
  ['pantalon', ['pentalon', 'pantalont', 'pantallon'], 3],
  ['cahier', ['cahié', 'kahier', 'cayer'], 3],
  ['éléphant', ['éléfant', 'élephant', 'éléphan'], 4],
  ['pharmacie', ['farmacie', 'pharmassie', 'pharmacy'], 4],
  ['hibou', ['ibou', 'hibout', 'hibbou'], 4],
  ['dauphin', ['dofin', 'dauffin', 'dauphain'], 4],
  ['maîtresse', ['maitrèsse', 'maîtrese', 'mètresse'], 4],
  ['montagne', ['montagnie', 'montangne', 'montaigne'], 4],
  ['grenouille', ['grenouye', 'grenouile', 'greunouille'], 4],
  ['anniversaire', ['aniversaire', 'anniverssaire', 'anniversère'], 5],
  ['écureuil', ['écureil', 'écureuille', 'équreuil'], 5],
  ['chocolat', ['choccolat', 'chokolat', 'chocola'], 5],
  ['bibliothèque', ['bibliotèque', 'biblioteque', 'bibliothéque'], 5],
  ['rhinocéros', ['rinocéros', 'rhinocérosse', 'rhinoséros'], 5],
];

/* ---------- Reading comprehension stories ---------- */
export interface Story {
  id: string;
  level: number;
  title: string;
  text: string;
  questions: { q: string; choices: string[]; answer: number }[];
}
export const STORIES_FR: Story[] = [
  {
    id: 'fr1',
    level: 1,
    title: 'Deux tortues dans le jardin',
    text: "{name} a deux tortues dans son jardin : Zitoune la grande et Kiki la petite. Chaque matin, {name} leur donne des feuilles de salade. Kiki préfère les fraises bien rouges. Zitoune, elle, adore dormir au soleil.",
    questions: [
      { q: 'Combien de tortues y a-t-il dans le jardin ?', choices: ['deux', 'trois', 'une'], answer: 0 },
      { q: 'Que préfère Kiki ?', choices: ['les fraises', 'la salade', 'les carottes'], answer: 0 },
      { q: "Qu'adore faire Zitoune ?", choices: ['dormir au soleil', 'nager', 'courir'], answer: 0 },
      { q: 'Qui est la plus petite tortue ?', choices: ['Kiki', 'Zitoune'], answer: 0 },
    ],
  },
  {
    id: 'fr2',
    level: 1,
    title: "L'arc-en-ciel",
    text: "Ce matin, il pleut. Kiki ne veut pas sortir de sa carapace. « Il fait trop froid ! » dit-elle. Mais l'après-midi, le soleil revient. Kiki sort la tête et voit un bel arc-en-ciel au-dessus du jardin.",
    questions: [
      { q: 'Quel temps fait-il le matin ?', choices: ['Il pleut.', 'Il neige.', 'Il fait très chaud.'], answer: 0 },
      { q: 'Pourquoi Kiki ne veut-elle pas sortir ?', choices: ['Il fait trop froid.', 'Elle a faim.', 'Elle est malade.'], answer: 0 },
      { q: "Que voit Kiki l'après-midi ?", choices: ['un arc-en-ciel', 'un chat', 'la lune'], answer: 0 },
    ],
  },
  {
    id: 'fr3',
    level: 2,
    title: "L'oiseau bleu",
    text: "Dimanche, {name} part en pique-nique avec ses parents près d'une rivière. [[Elle|Il]] apporte un carnet et des crayons de couleur pour dessiner. Soudain, un petit oiseau bleu se pose sur une branche. {name} ne bouge plus et le dessine très vite. Le soir, [[elle|il]] montre son dessin à Zitoune et Kiki, mais les tortues préfèrent leur salade !",
    questions: [
      { q: 'Où va {name} dimanche ?', choices: ["près d'une rivière", 'à la plage', 'au marché'], answer: 0 },
      { q: "Qu'apporte {name} ?", choices: ['un carnet et des crayons', 'un ballon', 'un gâteau'], answer: 0 },
      { q: 'Pourquoi {name} ne bouge-t-[[elle|il]] plus ?', choices: ["pour ne pas faire peur à l'oiseau", '[[parce qu’elle est fatiguée|parce qu’il est fatigué]]', 'parce qu’il pleut'], answer: 0 },
      { q: 'Que préfèrent les tortues ?', choices: ['leur salade', 'le dessin', 'les crayons'], answer: 0 },
    ],
  },
  {
    id: 'fr4',
    level: 2,
    title: 'De la chenille au papillon',
    text: "La chenille mange beaucoup de feuilles. Un jour, elle s'accroche à une branche et fabrique une chrysalide autour d'elle. Elle reste immobile pendant plusieurs jours. Puis la chrysalide s'ouvre : un magnifique papillon en sort et s'envole vers les fleurs.",
    questions: [
      { q: 'Que mange la chenille ?', choices: ['des feuilles', 'des fleurs', 'des fraises'], answer: 0 },
      { q: "Comment s'appelle l'enveloppe que fabrique la chenille ?", choices: ['une chrysalide', 'une carapace', 'un nid'], answer: 0 },
      { q: 'Que devient la chenille ?', choices: ['un papillon', 'une abeille', 'un oiseau'], answer: 0 },
      { q: 'Que fait la chenille dans la chrysalide ?', choices: ['Elle reste immobile.', 'Elle mange.', 'Elle chante.'], answer: 0 },
    ],
  },
  {
    id: 'fr5',
    level: 3,
    title: 'Au souk',
    text: "Au souk de Marrakech, Grand-mère cherche des épices pour préparer un tajine. Elle s'arrête devant un étal plein de couleurs : du safran, du cumin et de la cannelle. Le marchand lui dit : « Le cumin coûte dix dirhams. » Grand-mère sourit et achète aussi des olives vertes pour Zitoune… mais les tortues ne mangent pas d'olives ! Alors c'est {name} qui les goûte.",
    questions: [
      { q: "Où se passe l'histoire ?", choices: ['au souk de Marrakech', "à l'école", 'à la plage'], answer: 0 },
      { q: 'Pourquoi Grand-mère achète-t-elle des épices ?', choices: ['pour préparer un tajine', 'pour faire un gâteau', 'pour les tortues'], answer: 0 },
      { q: 'Combien coûte le cumin ?', choices: ['dix dirhams', 'cinq dirhams', 'vingt dirhams'], answer: 0 },
      { q: 'Qui mange finalement les olives ?', choices: ['{name}', 'Zitoune', 'Kiki'], answer: 0 },
    ],
  },
  {
    id: 'fr6',
    level: 3,
    title: 'Le gros caillou',
    text: "Kiki voulait grimper sur le gros caillou du jardin pour voir plus loin. Elle a essayé une fois, puis une deuxième fois, et chaque fois elle a glissé. Zitoune lui a dit : « Essaie en passant par le côté, la pente est plus douce. » Kiki a suivi ce conseil et, enfin, elle est arrivée en haut. De là, elle voyait tout le jardin… et même la fenêtre de {name} !",
    questions: [
      { q: 'Que voulait faire Kiki ?', choices: ['grimper sur le caillou', 'creuser un trou', 'manger une fraise'], answer: 0 },
      { q: 'Combien de fois Kiki a-t-elle glissé ?', choices: ['deux fois', 'une fois', 'trois fois'], answer: 0 },
      { q: 'Qui a aidé Kiki ?', choices: ['Zitoune', '{name}', 'un oiseau'], answer: 0 },
      { q: "Que nous apprend l'histoire ?", choices: ['Écouter un bon conseil et ne pas abandonner.', 'Il ne faut jamais grimper.', 'Les tortues ne savent pas marcher.'], answer: 0 },
    ],
  },
  {
    id: 'fr7',
    level: 3,
    title: 'Le désert',
    text: "Dans le désert, il fait très chaud le jour et froid la nuit. Le chameau peut marcher longtemps sans boire, car il garde des réserves de graisse dans sa bosse. Ses longs cils protègent ses yeux du sable quand le vent souffle. C'est pour cela qu'on l'appelle parfois « le vaisseau du désert ».",
    questions: [
      { q: 'Quel temps fait-il dans le désert la nuit ?', choices: ['Il fait froid.', 'Il fait chaud.', 'Il pleut.'], answer: 0 },
      { q: 'Que garde le chameau dans sa bosse ?', choices: ['des réserves de graisse', "de l'eau", 'du sable'], answer: 0 },
      { q: 'À quoi servent ses longs cils ?', choices: ['à protéger ses yeux du sable', 'à être joli', 'à voir la nuit'], answer: 0 },
      { q: 'Pourquoi l’appelle-t-on « le vaisseau du désert » ?', choices: ['parce qu’il traverse le désert comme un bateau la mer', 'parce qu’il sait nager', 'parce qu’il est très petit'], answer: 0 },
    ],
  },
];
