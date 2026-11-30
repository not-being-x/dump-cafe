# 0007 — Interface fine : la scène reste la commande

Date : 30/11/2026 · Statut : acceptée, complète [0003](0003-scene-au-repere-320x180.md) · Décidé par : Romain

## Contexte

Le premier objet actif, la radio, ouvrait un panneau dessiné avec les pixels de la scène (4 × 4 pixels écran par pixel au facteur 4). Le texte devenait énorme, le panneau couvrait la moitié du tableau noir, et l'ensemble faisait « menu de jeu rétro » plutôt que petite commande posée dans le décor.

## Décision

- **Pas de panneau aux pixels de la scène.** Les commandes sont les objets eux-mêmes :
  - clic pour allumer ou agir ;
  - molette au survol et flèches au clavier pour régler ;
  - `aria-pressed` pour un interrupteur ;
  - une aide `aria-describedby` et des annonces `aria-live` pour le lecteur d'écran.
- **Interface fine** : les indications (indicateur de volume, notes de musique, mentions d'attribution, plus tard le minuteur) sont dessinées avec des **pixels deux fois plus fins** que la scène.
  - `--echelle-interface = max(1, floor(--echelle / 2))`, calculée par `calculerCadrage()` : toujours un nombre entier de pixels écran, donc net.
  - Les éléments restent dans la scène, juste après leur objet (ordre de tabulation naturel), placés en coordonnées de la scène (`disposition.js`). Ils sont réduits par `scale(--echelle-interface / --echelle)` : classe `.interface-fine`, `src/styles/_interface.scss`.
  - Texte en Silkscreen 8 px d'interface.

## Conséquences

- La radio est le modèle :
  - l'objet est un `<Objet interrupteur aidesDescriptives>` ;
  - ses éléments fins sont des frères qui le suivent (`Radio.astro`) ;
  - son comportement est dans `src/scripts/objets/radio.js`.
- Les éléments fins sont décoratifs (`aria-hidden`), sauf ceux qui portent un lien (mention d'attribution), qui restent atteignables au clavier : cachés par un découpage (`clip-path`), pas par `visibility`.
- L'ancien panneau (`PANNEAU_RADIO`, `_panneaux.scss`) est retiré.

## Options écartées

- Panneau à échelle fine : plus compact, mais toujours une fenêtre posée sur le décor.
- Barre d'icônes dans un coin : plus classique, hors de la scène.
- Un calque d'interface séparé, hors de `.scene` : même rendu, mais l'ordre de tabulation aurait séparé la radio de ses liens.
