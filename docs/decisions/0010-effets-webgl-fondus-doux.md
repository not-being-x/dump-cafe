# 0010 — Effets en WebGL : fondus doux pour la lumière et le mouvement

Date : 30/11/2026 · Statut : acceptée, complète [0005](0005-lumiere-et-ombre-par-tramage.md) · Décidé par : Romain

## Contexte

La scène est complète mais figée : la lumière ne vit pas, la vitre n'est qu'un fond derrière la pluie, la tasse ne fume pas. Romain veut des effets plus riches (« shaders ») : gouttes sur la vitre, vapeur du café, ville vivante, lumière vivante. Il a choisi l'approche **WebGL avec fondus doux** plutôt que des effets tramés en palette. Or la décision 0005 interdit la transparence et les dégradés doux.

## Décision

- **Le dessin reste en palette** : décor, objets, ville et sprites ne prennent que les 15 couleurs EQUPIX, avec le tramage de 0005. Le halo tramé reste en place.
- **Les effets peuvent fondre et mélanger** : lueurs, reflets, alpha, couleurs intermédiaires. Ils partent des couleurs de la palette, passées aux shaders en uniformes, et non de teintes inventées.
- Effets en **WebGL 1, sans bibliothèque** (`src/scripts/webgl/programme.js`), rendus en 320 × 180 et agrandis en `pixelated` : les pixels restent visibles.
- **Une seule boucle** pour tous les effets (`demarrerLesEffets`, `src/scripts/effets/effets.js`, sur `demarrerBoucle`).
- **Repli obligatoire** : sans WebGL, ou si un shader ne compile pas, la scène tramée s'affiche comme avant (ville SVG, pluie en canvas 2D, halo tramé), effet par effet.
- **Mouvement réduit** : pas d'éclair, pas de vacillement ni de grésillement ; les gouttes et la vapeur sont ralenties et clairsemées.
- **Éclair** doux : toutes les 2 à 5 minutes, moins de 300 ms, intensité plafonnée. Jamais un flash plein.

Calques ajoutés :

| Calque | Place | Rôle | Repli |
| --- | --- | --- | --- |
| `calque--vitre` | à la place de l'extérieur et de la pluie | ville vivante, pluie, gouttes qui réfractent, buée, éclair | ville SVG et pluie en canvas 2D |
| `calque--lueurs` | entre le décor et les objets, `mix-blend-mode: screen` | lampe qui vacille et respire, lueur de l'écran, voile de l'éclair | halo tramé seul |
| `calque--vapeur` | au-dessus des objets | vapeur du café | pas de vapeur |

## Conséquences

- La scène vit (pluie niveau 3, bonus de la ville, étape 6 pour la vapeur) pour un coût de script inférieur à 1 ms par image.
- La règle « aucune transparence » de 0005 ne vaut plus que pour le dessin, plus pour les calques d'effets.
- Mises à jour : règles `pixel-art-et-assets.md`, `animations-et-audio.md`, `scene.md`, agent `gardien-de-la-scene`, `CLAUDE.md`, plan, journal, recette du skill `lancer`.

## Options écartées

- **Effets tramés en canvas 2D, palette stricte** : plus fidèle à 0005, mais Romain veut des fondus doux.
- **Bibliothèque WebGL** (three.js, PixiJS) : trop lourde pour quelques shaders plein cadre.
- **Remplacer le halo tramé par une lueur WebGL** : on perd le rendu sans WebGL et le caractère pixel art du mur ; la lueur s'ajoute par-dessus.
