# 0013 — Lien GitHub en haut à gauche de l'écran, hors de la scène

Date : 01/12/2026 · Statut : acceptée, remplace [0012](0012-icone-github-cc-by-sa.md) · Décidé par : Romain

## Contexte

Le lien vers le GitHub de Romain (étape 7) a été essayé dans la scène : autocollant sur le laptop (pas reconnaissable), logo pixel art dessiné à la main, logo Octicons pixelisé, puis icône de YukiPixels en plusieurs tailles. Aucune version ne convenait : trop discrète, trop grosse ou mal lisible une fois pixelisée.

## Décision

- Un **petit logo GitHub classique** (vectoriel, pas en pixel art) en **haut à gauche de l'écran**, hors du repère 320 × 180, en position fixe.
- C'est la **seule exception** au principe « tout passe par un objet du décor, pas d'élément flottant » (décision 0003).
- Logo officiel Octicons « mark-github » (licence MIT), en couleur de la palette (`vieux-rose`, `ambre` au survol), environ 20 px. Lien `rel="me"`, `<link rel="me">` dans le `<head>`, nouvel onglet annoncé.
- L'icône de YukiPixels (CC BY-SA 4.0) est retirée : l'exception de la décision 0012 n'a plus d'objet.

## Conséquences

- Le lien est trouvable tout de suite, sans gêner la scène (il est posé sur le plafond prolongé).
- Aucune autre interface flottante ne passe par cette exception : un ajout de ce genre demande sa propre décision.
- Mises à jour : règle `scene.md`, agent `gardien-de-la-scene`, `docs/credits.md` (ligne Octicons à la place de YukiPixels), `CLAUDE.md`.

## Options écartées

- **Logo dans la scène** (autocollant, cadre pixel art, icône YukiPixels) : essayé, pas satisfaisant.
- **Pas de lien du tout** : Romain veut que le projet mène à son GitHub.
