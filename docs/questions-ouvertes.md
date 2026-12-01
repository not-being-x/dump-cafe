# Questions ouvertes

Les questions en suspens. Tant qu'une question n'est pas cochée, **on ne l'invente pas dans le code** : on demande à Romain, ou on rend la valeur configurable avec un marqueur `// À trancher`.

Une question tranchée est cochée avec la date et la réponse, puis reportée dans le plan (skill `trancher`).

**Bloque** : l'étape du [plan](conception/plan.md) qui en a besoin.

## À trancher

| Question | Bloque |
| --- | --- |
| Nom du dossier du site sur alwaysdata (`DEPLOY_PATH`, ex. `~/www/dump-cafe`) et version PHP du site | É9 (déploiement) |
| Quand passer à l'offre Plus pour brancher var-dump.dev ? | É9 |
| Pomodoro resté en marche pendant une longue absence (des heures, des jours) : il se rattrape et sonne au retour ; le remettre plutôt à l'arrêt au-delà d'un tour complet (2 h 10) ? | É5 (finition) |
| Daily PHP (V3) : on le fait ? | après V1 |
| La pluie enregistrée est en Ogg **Vorbis** (fichier Freesound, copié sans réencodage) : Safari ne la décode peut-être pas et jouerait alors la pluie générée de repli ; la musique est en Opus (`.opus`), que Safari pourrait aussi refuser (la station lofi s'arrête alors proprement). Fournir aussi des `.m4a` (AAC) ? À vérifier sur un Safari réel. | É9 (mise en ligne) |

## Tranchées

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
