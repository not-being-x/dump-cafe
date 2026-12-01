# 0012 — Icône GitHub de YukiPixels en CC BY-SA : une exception limitée à ce fichier

Date : 01/12/2026 · Statut : remplacée par [0013](0013-lien-github-hors-de-la-scene.md) (l'icône n'est plus utilisée) · Décidé par : Romain

## Contexte

Le logo GitHub accroché au mur (étape 7) a d'abord été dessiné à la main, puis tiré du logo Octicons. Romain préfère l'icône pixel art « round » du pack [Pixel Art Icons](https://github.com/YukiPixels/Pixel-Art-Icons) de YukiPixels. Le pack est sous **CC BY-SA 4.0** ; or le projet écarte les licences SA (décisions 0008 et 0009 pour les sons, même critère suivi pour les images).

## Décision

- **Exception pour ce seul fichier** : `src/assets/icones/github-rond-yukipixels.png`, l'icône `28pxl/round/github28.png` recolorée dans la palette (disque `encre`, chat `menthe`) et réduite en 18 × 18 px (oreilles retouchées).
- Le partage à l'identique ne porte que sur ce fichier, qui reste séparé : la version recolorée est publiée sous CC BY-SA 4.0. Le reste du site n'est pas une adaptation de l'icône et garde ses propres licences.
- **Crédit visible** en interface fine, au survol et au focus du logo : « icône : Pixel Art Icons by YukiPixels (@yukipixels) · modifiée (recolorée, réduite) · CC BY-SA 4.0 », avec un lien vers le dépôt et un vers la licence. Ligne complète dans `docs/credits.md`.
- Le logo reste une marque de GitHub, non couverte par la licence, utilisé seulement pour pointer vers le profil de Romain.

## Conséquences

- L'icône est reconnaissable tout de suite, et cohérente avec le pixel art de la scène.
- Toute nouvelle ressource SA demande sa propre décision : l'exception ne s'étend pas.
- Le logo Octicons pixelisé (`LOGO_GITHUB_EN_PIXELS`) est retiré, avec sa ligne de crédits.

## Options écartées

- **Garder le logo Octicons pixelisé (MIT)** : moins lisible que l'icône de YukiPixels, selon Romain.
- **Redessiner une icône à la manière de YukiPixels** : pas de contrainte de licence, mais un résultat moins sûr pour un logo qu'on doit reconnaître du premier coup d'œil.
