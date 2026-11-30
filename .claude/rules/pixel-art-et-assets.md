---
paths:
  - "src/assets/**"
  - "public/**"
  - "assets/**"
  - "src/styles/**"
---

# Pixel art et assets

- Résolution de référence **320 × 180** (bureau) et environ **180 × 320** (mobile portrait), mêmes sprites.
- Agrandissement par facteur entier, `image-rendering: pixelated` ; jamais de lissage, jamais de `scale` non entier sur un sprite.
- **Palette limitée** (8 à 16 couleurs, type Lospec) : couleurs uniquement depuis `src/styles/_palette.scss` (bleus nuit dehors, tons chauds dedans). Pas de couleur en dur ailleurs.
- Sources dans `assets/` (fichiers `.aseprite`, un calque par élément) ; exports (PNG + JSON de coordonnées) dans `src/assets/`, produits par l'export CLI d'Aseprite/LibreSprite.
- Animations en feuilles de sprites (une ligne par état), pas en GIF.
- Léger : PNG indexés, optimisés ; un asset de plus de 100 Ko se justifie.
- Tout asset qui ne vient pas de Romain a sa licence notée dans `docs/credits.md`.
