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
- **Palette EQUPIX 15** (15 couleurs, [Lospec](https://lospec.com/palette-list/equpix15), tranchée le 30/11/2026) : couleurs uniquement depuis `src/styles/_palette.scss` (bleus nuit dehors, tons chauds dedans). Pas de couleur en dur ailleurs, ni dans le CSS, ni dans le JS du canvas, ni dans les sprites.
- Dans Aseprite, charger la palette EQUPIX 15 (Lospec propose le fichier `.gpl`/`.ase`) et ne dessiner qu'avec elle. La transparence est la seule « couleur » en plus.
- Le JS du canvas lit les couleurs de la palette (variables CSS exposées depuis `_palette.scss` ou constantes recopiées à l'identique), jamais une teinte voisine.
- **Lumière et ombre par tramage, jamais par transparence** (`opacity`, `rgba`, `globalAlpha`, dégradés doux) : deux couleurs voisines de la palette alternées (`src/scene/tramage.js`).
  - **Zones pleines et frange en damier régulier** (`couleurEnZones`) pour une lumière : halo de la lampe, flaque sur le plateau. Un dégradé de Bayer étalé sur toute la distance (`couleurTramee`) donne des points épars qui se lisent comme du grain : à réserver aux petites surfaces.
  - **Lignes** (`rangeesTramees`) pour ce qui touche un bord : plafond, ombre sous la table. Des rangées horizontales se prolongent hors de la scène sans couture (décision 0004).
- **Pénombre** (décision 0006) : le mur de base est `ardoise` ; la lumière y est un seul ton chaud, `vieux-rose`, fondu en damier. La lampe et la fenêtre restent les éléments les plus clairs. Tout le reste se dessine dans l'ombre par défaut, avec un bord chaud du côté de la lampe (à droite de la tasse, `LAMPE`). Pas de `creme` ni de grand aplat vif loin d'une source de lumière.
- Une lumière est **un ton chaud plus clair que la surface éclairée** (sur le mur `ardoise` : `vieux-rose`), plein près de la source puis **fondu en damier**. Jamais une teinte plus terne (`prune` sur le mur se lit comme de la fumée), jamais un bord déchiqueté ni des points épars.
- Une ombre sur un aplat arrive **progressivement** : paliers tramés à 25, 50 et 75 % (`ombreEnPaliers`, motifs SVG `MOTIFS` de `src/scene/formes.js`, un seul rectangle par palier), jamais en bande ou colonne à bord net. Pas de dégradé de Bayer pixel par pixel sur une grande surface (grain, et des centaines de rectangles).
- **Pas de contact pile** entre deux formes (bord contre bord, à 0 ou 1 px) : un écart de 2 px au moins, ou un chevauchement franc.
- Un reflet se voit : sur une surface claire (`creme`), il faut un ton nettement plus chaud (`orange`), pas `ambre`.
- Sources dans `assets/` (fichiers `.aseprite`, un calque par élément) ; exports (PNG + JSON de coordonnées) dans `src/assets/`, produits par l'export CLI d'Aseprite/LibreSprite.
- Animations en feuilles de sprites (une ligne par état), pas en GIF.
- Léger : PNG indexés, optimisés ; un asset de plus de 100 Ko se justifie.
- Tout asset qui ne vient pas de Romain a sa licence notée dans `docs/credits.md`.
