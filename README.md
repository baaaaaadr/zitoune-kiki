# 🐢 Zitoune & Kiki

Application d'apprentissage pour enfants de **CP / CE1** (6–8 ans), en **français et en arabe**, avec deux tortues pour compagnes.
Elle s'installe sur un téléphone Android comme une vraie application (PWA) et fonctionne ensuite **hors ligne**.

![Aperçu de l'application](docs/apercu.jpg)

## Ce qu'il y a dedans

**Maths (en français, en arabe ou les deux)**, avec l'approche « concret → imagé → abstrait » des méthodes de Singapour :

- un **labo 3D** avec des blocs unités, dizaines, centaines et milliers qu'on peut construire, casser et regrouper ;
- la numération, la valeur des chiffres, la comparaison (avec une balance), la droite graduée ;
- le calcul mental (avec la stratégie expliquée en cas d'erreur) ;
- des problèmes avec **schémas en barres**, la multiplication en groupes et en tableaux ;
- la monnaie marocaine (dirhams), l'heure, et des défis logiques (suites, pyramides, nombres mystères).

**Français :** compréhension de textes, nature des mots, conjugaison, homophones, accords, vocabulaire, dictée.

**Arabe :** lecture fluide (lecture flash, écoute), lettres solaires et lunaires, vocabulaire, petite grammaire, textes vocalisés.

## Comprendre avant de s'entraîner : les leçons

L'**école des tortues** (tuile 📖 Leçons) contient 24 petites leçons animées, une par notion : Zitoune explique pas à pas, à voix haute, puis l'enfant fait elle-même le geste clé (toucher la centaine pour la casser en 10 dizaines, régler l'horloge, payer avec des pièces…) et termine par un petit défi de 3 questions.

- **Maths (13 leçons, en français ou en arabe) :** unités, dizaines, centaines en 3D (on voit 10 unités se coller en dizaine, puis la centaine se casser en dizaines et en unités), valeur des chiffres, comparer, droite des nombres, addition avec retenue, soustraction avec emprunt, amis de 10, problèmes en barres, multiplication, partage, monnaie, heure, suites et énigmes.
- **Français (7 leçons) :** comprendre une histoire, nature des mots, conjugaison, homophones, accords, ordre alphabétique et vocabulaire, orthographe.
- **Arabe (4 leçons, avec une ligne d'aide en français) :** les harakat, lam solaire et lunaire, masculin et féminin, singulier, duel et pluriel.

Les animations sont volontairement lentes, et le bouton 🔁 rejoue l'étape autant de fois que nécessaire. La première fois qu'elle ouvre un exercice nouveau, l'appli lui propose d'abord la leçon correspondante.

## Comment ça marche

- **La difficulté s'adapte toute seule :** le niveau monte après 4 bonnes réponses sur 5 et baisse après 3 erreurs sur 4.
- **Révisions espacées :** un système de boîtes de Leitner fait revenir les notions au bon moment.
- **Une mission par jour :** une activité de maths, une de français et une d'arabe.
- **Récompenses :** les bonnes réponses rapportent des fraises 🍓, qui servent à nourrir les tortues, décorer le jardin et débloquer des coloriages.
- **Temps d'écran limité :** 15 minutes par jour par défaut, réglable dans l'espace parent. Ensuite les tortues vont dormir.

## Espace parent

Faites un appui long sur ⚙️, puis répondez au petit calcul. Vous pouvez y :

- suivre les progrès de l'enfant ;
- régler la classe, la langue des maths et le temps d'écran ;
- tester les voix de synthèse.

Vous pouvez aussi brancher une clé **Gemini** gratuite, qui permet deux choses :

- générer de nouvelles histoires à lire ;
- transformer une **photo de devoirs** en mission interactive.

La clé reste enregistrée sur le téléphone uniquement.

## Vie privée

Aucune donnée ne quitte le téléphone, sauf les appels à Gemini, et seulement si vous avez saisi une clé. Le prénom de l'enfant est saisi au premier lancement et n'est stocké que sur l'appareil.

## Développement

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production dans dist/
```

À chaque push sur `main`, l'application est construite puis publiée sur la branche `gh-pages`, c'est-à-dire sur GitHub Pages.

Technologies : Vite, React, TypeScript, three.js (react-three-fiber), zustand et vite-plugin-pwa.

## Design

Le style s'appelle « Les Carnets de l'Atlas » : un livre d'images chaleureux, avec un fond crème, du vert olive, du terracotta et un clin d'œil marocain (la fontaine en zellige du jardin).

- **Polices :** Fredoka pour le français, Readex Pro pour les boutons en arabe, Noto Naskh Arabic pour les textes à lire (avec harakat).
- **Illustrations :** Zitoune, Kiki, le jardin et les icônes de navigation sont dessinés en SVG dans le code (`src/components/Turtle.tsx`, `GardenArt.tsx`, `Icons.tsx`).
- **Emojis :** ils sont remplacés par les icônes [Fluent Emoji Flat](https://github.com/microsoft/fluentui-emoji) de Microsoft (licence MIT), pour un rendu identique sur tous les téléphones. Avant chaque build, `scripts/gen-emoji.mjs` n'embarque que les icônes réellement utilisées.
