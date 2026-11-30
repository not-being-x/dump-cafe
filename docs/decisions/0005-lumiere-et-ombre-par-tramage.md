# 0005 — Lumière et ombre par tramage de la palette

Date : 30/11/2026 · Statut : acceptée, complète [0003](0003-scene-au-repere-320x180.md) et [0004](0004-decor-prolonge-jusqu-aux-bords.md) ; complétée par [0010](0010-effets-webgl-fondus-doux.md) (fondus permis aux calques d'effets WebGL) · Décidé par : Romain

## Contexte

D'après un retour visuel, l'intérieur manquait de chaleur : un mur mauve uniforme, aucune source de lumière, et un bas d'écran vide. Le retour proposait un halo « transparent » et une pluie « plus transparente ». Mais la transparence mélange les couleurs et crée des teintes hors de la palette EQUPIX 15. Et un dégradé doux ne se prolonge pas hors de la scène en bandes unies (décision 0004).

## Décision

- **Pas de transparence** pour la lumière et l'ombre : on alterne deux couleurs voisines de la palette (`src/scene/tramage.js`).
  - **Damier de Bayer 4 × 4** (`couleurTramee`) pour ce qui reste loin des bords de la scène : le halo de la lampe sur le mur, la flaque de lumière sur le plateau.
  - **Tramage en lignes** (`rangeesTramees`) pour ce qui touche un bord : le plafond qui s'assombrit vers le haut, la face de la table qui plonge dans l'ombre vers le bas. Les rangées horizontales se prolongent hors de la scène sans couture.
- **Nouveau calque** `calque--lumiere`, entre le mur et l'extérieur. C'est un canvas du halo, dessiné une seule fois au chargement (`src/scene/lumiere.js`, `src/scripts/scene/lumiere.js`).
- Les calques deviennent : mur → lumière → extérieur → pluie → décor → objets.
- La lampe, la flaque de lumière et les reflets sur les objets proches sont des formes du décor et des objets, générées au build.

## Conséquences

- Le mur uni n'est jamais redessiné par-dessus le halo : le décor ne contient que les rangées du plafond, pas le mur `prune`.
- Les bandes du prolongement (`BANDES_DU_PROLONGEMENT`) reprennent toutes les rangées du mur et de la table ; un test vérifie la correspondance rangée par rangée.
- Les sprites dessinés à la main suivront la même règle : ombres et reflets en tramage dans Aseprite, avec la palette.
- Sans JavaScript, le halo ne s'affiche pas (le reste de la scène, si).

## Précision du 30/11/2026

D'après un second retour visuel, la lampe suspendue coupait la vue sur la ville et le halo tramé de Bayer se lisait comme du grain. La décision reste la même (tramage, pas de transparence), mais :
- la lampe devient une **lampe de bureau** posée sur la table, à droite de la tasse : rien devant la vitre ;
- le halo et la flaque sont faits de **zones pleines** séparées par une **frange en damier régulier** (`couleurEnZones`), et non plus d'un dégradé de Bayer étalé.

## Options écartées

- Dégradé radial semi-transparent : plus doux, mais hors palette et moins « pixel ».
- Halo en SVG généré au build : plusieurs milliers de rectangles d'un pixel dans la page, pour un dessin que le canvas fait une fois en quelques millisecondes.
