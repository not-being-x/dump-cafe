# 0003 — La scène est le site, au repère 320 × 180

Date : 30/11/2026 · Statut : acceptée, complétée par [0004](0004-decor-prolonge-jusqu-aux-bords.md) et [0005](0005-lumiere-et-ombre-par-tramage.md) (calques) · Décidé par : Romain

## Contexte

`VISION.md` décrit un site sans pages ni sections : la scène occupe l'écran et chaque fonctionnalité est un objet cliquable du décor. Le pixel art doit rester net à toutes les tailles d'écran, et les sprites viennent d'Aseprite avec leurs coordonnées.

## Décision

- Une page, une scène, dans un **repère fixe de 320 × 180** pixels. Tout s'y place en pixels de la scène.
- Le conteneur est agrandi par un **facteur entier** (le plus grand qui tient dans la fenêtre, au moins 1), calculé par `src/scripts/scene/echelle.js` et appliqué par la variable CSS `--echelle`, avec `image-rendering: pixelated`.
- Quatre calques : extérieur, pluie (`<canvas>` 320 × 180), décor fixe, objets interactifs.
- Chaque objet interactif = un composant `.astro` + un module JS ; il est repérable au survol et utilisable au clavier ; un objet pas encore actif affiche « fermé pour travaux ».
- En portrait, une seconde composition (environ 180 × 320) réutilisera les mêmes sprites (étape 8).

## Conséquences

- Les bords autour de la scène (fond de la page) varient selon l'écran : ils prennent la couleur la plus sombre de la palette.
- Un écran plus petit que 320 × 180 garde le facteur 1 (la scène dépasse) : cas accepté.
- Ajouter une fonctionnalité = brancher un objet (skill `nouvel-objet`), jamais ajouter une section HTML.

## Options écartées

- Agrandissement non entier (remplir tout l'écran) : pixels de tailles inégales, effet flou.
- Mise en page HTML classique avec une illustration en fond : contraire à la vision.
