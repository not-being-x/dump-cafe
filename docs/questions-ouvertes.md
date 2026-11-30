# Questions ouvertes

Les questions en suspens. Tant qu'une question n'est pas cochée, **on ne l'invente pas dans le code** : on demande à Romain, ou on rend la valeur configurable avec un marqueur `// À trancher`.

Une question tranchée est cochée avec la date et la réponse, puis reportée dans le plan (skill `trancher`).

**Bloque** : l'étape du [plan](conception/plan.md) qui en a besoin.

## À trancher

| Question | Bloque |
| --- | --- |
| D'où viennent les pistes lofi (sources CC0 envisagées, combien de pistes) ? | É4 |
| Durées du Pomodoro (25/5 classique, pause longue, réglables ?) et signal de fin (son, clignotement) ? | É5 |
| URL du profil Mastodon pour `rel="me"` ? | É7 |
| Compteur de cafés : que compte-t-il (clics sur la tasse, visites) et où le stocker (fichier plat hors racine web, ou pas de stockage) ? | É7 |
| Nom du dossier du site sur alwaysdata (`DEPLOY_PATH`, ex. `~/www/dump-cafe`) et version PHP du site | É9 (déploiement) |
| Quand passer à l'offre Plus pour brancher var-dump.dev ? | É9 |
| Daily PHP (V3) : on le fait ? | après V1 |
| Musique qui continue d'un Pomodoro à l'autre, ou coupée pendant les pauses ? | É5 |

## Tranchées

- [x] 30/11/2026 — Branches : `dev` et `prod`, comme rp-one-piece (décision [0002](decisions/0002-versioning-ci-et-deploiement-alwaysdata.md)).
- [x] 30/11/2026 — Déploiement : par la CI sur un tag, sauté tant que les secrets SSH manquent (décision 0002).
- [x] 30/11/2026 — Claude ne commite ni ne pousse : il donne les commandes et un message d'une ligne.
- [x] 30/11/2026 — Quelle palette ? [EQUPIX 15](https://lospec.com/palette-list/equpix15) (15 couleurs, par Night), dans `src/styles/_palette.scss`.
