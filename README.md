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
