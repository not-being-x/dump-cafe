# 0014 — Composition portrait pour le téléphone, et commandes au toucher

Date : 01/12/2026 · Statut : acceptée, complète [0003](0003-scene-au-repere-320x180.md) et [0007](0007-interface-fine-la-scene-reste-la-commande.md) · Décidé par : Romain

## Contexte

Sur un téléphone tenu droit (environ 390 × 844), la scène 320 × 180 tombe au facteur 1. La radio ne fait plus que 32 px de large, l'interface fine n'est plus plus fine que la scène, et rien ne remplace le survol, la molette ou le double-clic : le volume est inaccessible au toucher.

## Décision

- **Deux compositions** des mêmes sprites (`src/scene/composition.js`, `composer()`) :
  - **paysage 320 × 180** : le bureau, et le téléphone tenu à l'horizontale ;
  - **portrait 180 × 320** : le téléphone tenu droit. Fenêtre en haut ; étagère (radio, horloge) à gauche ; tableau à droite, au-dessus de la lampe, pour que son ombre garde le bon sens ; table en bas.
- **Choix de la composition** (`choisirComposition`, `src/scripts/scene/echelle.js`) : celle qui donne le plus grand facteur entier ; à égalité, celle qui suit le sens de l'écran. `cadrerLaScene()` pose `[data-composition]` sur `<html>` et émet `composition-changee`.
- **Une seule page, sans rechargement** :
  - le décor et la ville sont rendus au build **une fois par composition**, et seule l'active s'affiche ;
  - les objets et l'interface fine sont rendus **une seule fois**, placés par variables CSS (`placer()`, classe `.place`) : leur état, leur focus et l'audio survivent quand on tourne le téléphone ;
  - les canvas et les effets WebGL sont recréés à la taille de la nouvelle composition.
- **Toucher** :
  - un tap fait l'action principale **tout de suite** (pas d'attente de double-clic) ;
  - un **appui long** (500 ms sans bouger), ou la touche Menu au clavier, ouvre les **commandes secondaires** en interface fine. Radio : volume − et +, morceau suivant, crédits. Horloge : remise à zéro ;
  - un tap sur un objet « fermé pour travaux » montre sa bulle 1,5 s ;
  - sans survol, le contour et la bulle ne restent pas collés ; pas de zoom au double tap ni de menu sur l'appui long.

## Conséquences

- Plus de 320 × 180 écrits en dur hors de `composition.js` : canvas, `.scene`, découpe de la vitre et prolongement suivent la composition.
- Un nouvel élément placé dans la scène passe par `placer()` et existe dans les deux compositions ; les tests de disposition tournent sur les deux.
- La « barre de contrôle en bas » envisagée dans le plan est abandonnée : l'objet reste la commande (décision 0007).

## Options écartées

- **Recadrer la scène de bureau** sur une colonne centrale : la radio, l'horloge et le tableau sortaient de l'écran.
- **La scène de bureau en petit** (facteur 1) : objets minuscules, interface fine illisible.
- **Deux pages ou rechargement à la rotation** : la musique et le minuteur s'arrêteraient.
- **Barre de contrôle en bas** : un panneau hors des objets, contraire à la décision 0007.
