# Questions ouvertes

Les questions en suspens. Tant qu'une question n'est pas cochée, **on ne l'invente pas dans le code** : on demande à Romain, ou on rend la valeur configurable avec un marqueur `// À trancher`.

Une question tranchée est cochée avec la date et la réponse, puis reportée dans le plan (skill `trancher`).

**Bloque** : l'étape du [plan](conception/plan.md) qui en a besoin.

## À trancher

| Question | Bloque |
| --- | --- |
| Pomodoro resté en marche pendant une longue absence (des heures, des jours) : il se rattrape et sonne au retour ; le remettre plutôt à l'arrêt au-delà d'un tour complet (2 h 10) ? | É5 (finition) |
| Pseudo AniList de Romain (compte en cours de création) : à mettre dans `PSEUDO_ANILIST` (`public/anilist.php`) ; d'ici là, le tableau affiche « rien en cours » | V2 (widget) |

## Tranchées

- [x] 01/12/2026 — « Que va afficher ? » retiré : on peut exécuter le code dans l'IDE ; seulement « crée une fonction » et « corrige le bug » en alternance, 30 modèles (décision [0019](decisions/0019-retrait-de-que-va-afficher.md)).
- [x] 01/12/2026 — Daily PHP interactif : PHP 8.5 en WebAssembly (`php-wasm`, Apache-2.0), servi par var-dump.dev ; familles « crée une fonction », « corrige le bug », bac à sable ; un défi par jour en alternance ; LGPL-2.1 de libbcmath acceptée (décision [0017](decisions/0017-php-en-webassembly.md)).
- [x] 01/12/2026 — Daily PHP (V3) : oui, sur le laptop. Première famille « que va afficher ce code ? », réponses calculées d'avance par PHP 8.5, zoom sur l'écran, police Departure Mono sur l'écran seulement (décision [0016](decisions/0016-daily-php-que-va-afficher.md)). « Crée une fonction » avec PHP en WebAssembly plus tard.
- [x] 01/12/2026 — V2, le tableau noir : zoom sur le tableau, craie lisible ; favoris par défaut de Romain (GitHub pour l'instant), modifiables par chaque visiteur dans son navigateur ; séries AniList **de Romain**, par le serveur avec cache ; recherche DuckDuckGo (décision [0015](decisions/0015-tableau-noir-page-de-demarrage.md)).
- [x] 01/12/2026 — Hébergement : offre **Plus** d'alwaysdata prise, site en ligne sur https://var-dump.dev (1.0.0). `DEPLOY_PATH` = `/home/vardump/dump-cafe`, **hors de `www/`** (servi par le site par défaut `vardump.alwaysdata.net`, qui aurait exposé les données du compteur) ; racine du site `dump-cafe/current` ; PHP 8.5 (la version de la CI).
- [x] 01/12/2026 — Safari : testé par Romain sur iPhone, rien à redire (pluie, lofi, WebGL, toucher) ; pas besoin de fichiers AAC.
- [x] 01/12/2026 — `rel="me"` : pas de Mastodon ; lien vers le GitHub de Romain (`https://github.com/not-being-x`), en petit logo en haut à gauche de l'écran, hors de la scène (décision [0013](decisions/0013-lien-github-hors-de-la-scene.md)), après plusieurs essais dans la scène, et en `<link rel="me">`.
- [x] 01/12/2026 — Compteur de cafés : un clic sur la tasse sert un café, total commun à tous les visiteurs, toujours visible sur une ardoise du comptoir, fichier plat hors de la racine web et hors des versions (décision [0011](decisions/0011-compteur-de-cafes-en-fichier-plat.md)).
- [x] 01/12/2026 — Durées du Pomodoro et signal de fin : 25 min de travail, 5 min de pause, pause longue de 15 min tous les 4 cycles, fixes en V1, enchaînés seuls ; à la fin d'une phase, une **clochette de porte de café** (comme quelqu'un qui entre). Romain garde la clochette générée en Web Audio (pas de fichier, pas de crédit).
- [x] 01/12/2026 — Musique pendant le Pomodoro : elle continue, le minuteur ne touche pas à la radio.
- [x] 30/11/2026 — Musique : d'où, sous quelle licence ? CC0 ou CC BY avec crédit visible du morceau en cours (décision [0009](decisions/0009-musique-cc-by-avec-credit-visible.md)) ; 15 morceaux : Purrple Cat (City Nights), Marcelo Fernández (Coffee Jazz Lofi), HoliznaCC0 (Autumn, Families, Old Age). Free To Use écarté (licence maison incompatible).

- [x] 30/11/2026 — Son de pluie : un enregistrement plutôt que la pluie générée ? Oui : « Rain on Windows, Interior, A » d'InspectorJ (Freesound, CC BY 4.0), mention visible au survol de la radio ; sons d'ambiance en CC0 ou CC BY avec mention, musique en CC0 seulement (décision [0008](decisions/0008-sons-d-ambiance-enregistres.md)).
- [x] 30/11/2026 — Commande de la radio : la radio elle-même (clic, molette, flèches), sans panneau, indicateur en interface fine (décision [0007](decisions/0007-interface-fine-la-scene-reste-la-commande.md)).

- [x] 30/11/2026 — Branches : `dev` et `prod`, comme rp-one-piece (décision [0002](decisions/0002-versioning-ci-et-deploiement-alwaysdata.md)).
- [x] 30/11/2026 — Déploiement : par la CI sur un tag, sauté tant que les secrets SSH manquent (décision 0002).
- [x] 30/11/2026 — Claude ne commite ni ne pousse : il donne les commandes et un message d'une ligne.
- [x] 30/11/2026 — Quelle palette ? [EQUPIX 15](https://lospec.com/palette-list/equpix15) (15 couleurs, par Night), dans `src/styles/_palette.scss`.

## Sens de l'éclairage des sprites en portrait (01/12/2026)

- Constat (relecture `gardien-de-la-scene`) : la radio et l'horloge ont leur bord chaud à gauche, côté lampe en paysage. En portrait, la lampe est à droite et en bas : le reflet est à contresens. Cela vient du choix « mêmes sprites dans les deux compositions » (décision 0014).
- [x] **Tranché le 01/12/2026 par Romain : on reste tel quel.** Mêmes sprites dans les deux compositions, reflet à gauche y compris en portrait.
