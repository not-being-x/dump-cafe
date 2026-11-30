# 0001 — Astro statique, SCSS et JS vanilla

Date : 30/11/2026 · Statut : acceptée · Décidé par : Romain

## Contexte

dump-cafe est une seule page (la scène) avec des animations canvas, du son généré et un peu de PHP. Le projet est fait pour s'amuser et apprendre, sans visée commerciale ; il doit rester léger et servi par un hébergement PHP mutualisé (alwaysdata).

## Décision

- **Astro 7** en sortie statique : composants `.astro` pour découper la scène, build vers `dist/`.
- **SCSS** pour les styles (palette en variables), **JS vanilla** dans le navigateur.
- `<canvas>` pour la pluie, **Web Audio API** pour les sons générés.
- Un ou deux fichiers **PHP** dans `public/` pour le dynamique léger (`/coffee`, compteur), copiés tels quels dans le build.
- Outillage : `astro check` (TypeScript 6 vérifie aussi le JS, sans exiger de types), ESLint, Vitest pour la logique pure.

## Conséquences

- Aucun framework côté navigateur : le JS envoyé reste minimal.
- Pas de serveur Node en production : le build est un dossier de fichiers, servi par Apache.
- `npm run dev` ne sert pas le PHP : on le teste avec `php -S` sur `dist/`.
- Une dépendance navigateur ou un framework demandent un nouvel ADR.

## Options écartées

- Site PHP complet (Symfony, Slim) : inutile pour une page statique.
- React, Svelte ou Vue : trop lourd pour une scène de quelques objets.
- Vite seul, sans Astro : Astro apporte le découpage en composants et le rendu statique sans coût au chargement.
