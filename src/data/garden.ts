export interface GardenItem {
  id: string;
  e: string;
  name: string;
  price: number;
  x: number; // % from left
  y: number; // % from top
  size: number; // px
}
export const GARDEN_ITEMS: GardenItem[] = [
  { id: 'tulipes', e: '🌷', name: 'Tulipes', price: 5, x: 8, y: 74, size: 30 },
  { id: 'champignon', e: '🍄', name: 'Champignon', price: 5, x: 88, y: 80, size: 26 },
  { id: 'coccinelle', e: '🐞', name: 'Coccinelle', price: 5, x: 62, y: 86, size: 20 },
  { id: 'tournesol', e: '🌻', name: 'Tournesol', price: 8, x: 20, y: 60, size: 38 },
  { id: 'fraisier', e: '🍓', name: 'Fraisier', price: 10, x: 76, y: 70, size: 26 },
  { id: 'papillon', e: '🦋', name: 'Papillon', price: 10, x: 40, y: 22, size: 28 },
  { id: 'oiseau', e: '🐦', name: 'Petit oiseau', price: 12, x: 70, y: 16, size: 28 },
  { id: 'plante', e: '🪴', name: 'Plante en pot', price: 12, x: 93, y: 62, size: 32 },
  { id: 'cabane', e: '🛖', name: 'Cabane des tortues', price: 25, x: 6, y: 50, size: 48 },
  { id: 'fontaine', e: '⛲', name: 'Fontaine (la mer de Kiki)', price: 30, x: 52, y: 50, size: 46 },
  { id: 'arcenciel', e: '🌈', name: 'Arc-en-ciel', price: 40, x: 50, y: 4, size: 70 },
  { id: 'chateau', e: '🏰', name: 'Château de princesse', price: 60, x: 84, y: 38, size: 52 },
];

export const FACTS: string[] = [
  'Le savais-tu ? Les tortues existent depuis plus de 200 millions d’années, comme les dinosaures !',
  'Le savais-tu ? Une tortue ne peut pas sortir de sa carapace : c’est une partie de son squelette.',
  'Le savais-tu ? Certaines tortues vivent plus de 100 ans !',
  'Le savais-tu ? Les tortues n’ont pas de dents, mais un bec très dur.',
  'Le savais-tu ? La girafe a le même nombre d’os dans le cou que toi : 7 !',
  'Le savais-tu ? Les abeilles dansent pour dire aux autres où trouver des fleurs.',
  'Le savais-tu ? Le cœur d’une baleine bleue est aussi gros qu’une petite voiture.',
  'Le savais-tu ? Les papillons goûtent avec leurs pattes !',
  'Le savais-tu ? Le chameau peut boire 100 litres d’eau en 10 minutes.',
  'Le savais-tu ? Les cigognes reviennent chaque année au même nid, par exemple à Marrakech.',
  'Le savais-tu ? Une pieuvre a trois cœurs.',
  'Le savais-tu ? Les flamants roses sont roses grâce à ce qu’ils mangent.',
  'Le savais-tu ? Le guépard peut courir aussi vite qu’une voiture en ville.',
  'Le savais-tu ? Les éléphants se saluent avec leur trompe.',
  'Astuce de Zitoune : quand c’est difficile, ton cerveau grandit !',
  'Astuce de Kiki : lis la question deux fois avant de répondre.',
  'Astuce de Zitoune : doucement mais sûrement, comme une tortue !',
  'Astuce de Kiki : une erreur, c’est juste un essai pour apprendre.',
  'Le savais-tu ? L’arganier ne pousse presque qu’au Maroc, et les chèvres grimpent dedans !',
  'Le savais-tu ? Le Sahara est le plus grand désert chaud du monde.',
];
