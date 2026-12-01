# Nommage et commentaires

Le code doit se lire sans commentaires. Les noms portent le sens.

## Nommer

- Des noms qui disent ce que c'est ou ce que ça fait : `calculerEchelle()`, `pluieEstEnPause`, `dureeDuCycleEnMinutes`, plutôt que `calc()`, `flag`, `n`.
- Les fonctions sont des verbes, les booléens des questions (`estActif`, `peutJouer`, `aDejaDemarre`).
- Pas d'abréviations obscures. Les unités dans le nom quand elles comptent : `dureeEnSecondes`, `vitesseEnPixelsParSeconde`.
- Langue : le vocabulaire du café et de la scène en français (`scene`, `calque`, `tasse`, `pluie`, `minuteur`) ; le vocabulaire technique peut rester en anglais (`context`, `buffer`, `handler`).
- Classes CSS en français, style BEM simple : `calque--pluie`, `radio__bouton`.
- Une fonction trop dure à nommer fait probablement trop de choses : la découper.

## Commenter

- **Par défaut, pas de commentaire.** Un commentaire qui répète le code est supprimé.
- Un commentaire seulement quand le code ne peut pas dire le **pourquoi** : une contrainte du navigateur (autoplay, `image-rendering`), un contournement, un choix de rendu non évident, une question encore ouverte (`// À trancher : palette définitive`).
- En **français**, une ligne si possible, trois au maximum.
- Pas de commentaires de section, pas de code commenté, pas d'historique : git s'en charge. Jamais de « choix de Romain », « étape 7 », « à la demande de… » dans le code : c'est le rôle du journal.
- **Aucun commentaire dans le balisage HTML (`<!-- -->`) ni dans le SCSS**, sauf s'il est indispensable (une contrainte de navigateur, un piège de rendu).
- Un renvoi à une décision (`décision 0014`) seulement quand le code fait quelque chose de surprenant que la décision justifie.
- Pas de JSDoc qui recopie les noms ; un JSDoc seulement quand il apporte un type utile que le nom ne dit pas.
