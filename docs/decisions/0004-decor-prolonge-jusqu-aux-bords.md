# 0004 — Le décor prolongé jusqu'aux bords de l'écran

Date : 30/11/2026 · Statut : acceptée, complète [0003](0003-scene-au-repere-320x180.md) · Décidé par : Romain

## Contexte

Avec le facteur entier de la décision 0003, la scène laisse des bandes vides dès que l'écran n'est pas un multiple de 320 × 180. Par exemple, une fenêtre de 1866 × 892 donne un facteur 4, soit une scène de 1280 × 720 au milieu de grandes marges. Romain veut que le café occupe tout l'écran.

## Décision

- On garde le **facteur entier**, donc des pixels parfaits, et rien n'est coupé.
- Autour de la scène, l'écran **continue le décor** : le mur au-dessus et sur les côtés, la table (plateau, liseré, face) sur toute la largeur en bas.
- La scène est placée par des **décalages entiers** (`calculerCadrage()`, variables CSS `--decalage-x` et `--decalage-y`), et non plus centrée par le CSS. Le prolongement est un dégradé à arrêts nets (`degradeDuProlongement()`), aligné sur les mêmes pixels écran : aucune couture.
- Les bandes viennent des données de la scène (`COULEUR_DU_MUR`, `TABLE`, `BANDES_DU_PROLONGEMENT` dans `src/scene/disposition.js`).

## Conséquences

- La conséquence de 0003 « les bords prennent la couleur la plus sombre » est remplacée : ils prennent le mur et la table.
- Un élément qui touche un bord de la scène doit pouvoir se prolonger en bandes horizontales (comme la table). Sinon, il ne touche pas le bord.
- Quand le mur ou la table changeront (sprites), `BANDES_DU_PROLONGEMENT` doit suivre ; un test vérifie que la table traverse la scène et que le mur est le même en JS et en SCSS.
- En portrait (étape 8), la composition dédiée aura ses propres bandes.

## Options écartées

- Facteur entier supérieur, bords coupés : le haut du ciel et le bas de la table disparaissent selon l'écran.
- Facteur non entier : les pixels n'ont plus tous la même taille, visible sur la pluie et les traits fins.
