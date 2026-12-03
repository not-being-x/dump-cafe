# Documentation de dump-cafe

Tout ce qu'il faut savoir sur le café de nuit. La présentation est dans le [`README.md`](../README.md), la vision dans [`VISION.md`](../VISION.md), le résumé pour Claude dans [`CLAUDE.md`](../CLAUDE.md).

## Quoi lire

| Je veux… | Je lis |
| --- | --- |
| Comprendre le projet et l'ambiance | [`VISION.md`](../VISION.md) |
| Savoir ce qu'on fait, dans quel ordre | [conception/plan.md](conception/plan.md) puis [journal.md](journal.md) |
| Savoir pourquoi un choix a été fait | [decisions/](decisions/) |
| Publier une version, comprendre la CI et le déploiement | [decisions/0002](decisions/0002-versioning-ci-et-deploiement-alwaysdata.md) et [`CHANGELOG.md`](../CHANGELOG.md) |
| Placer un élément dans la scène | [decisions/0003](decisions/0003-scene-au-repere-320x180.md) et [0004](decisions/0004-decor-prolonge-jusqu-aux-bords.md) (décor prolongé jusqu'aux bords), [0005](decisions/0005-lumiere-et-ombre-par-tramage.md) (lumière et ombre par tramage), [0006](decisions/0006-penombre-mur-ardoise.md) (pénombre, mur ardoise), [0007](decisions/0007-interface-fine-la-scene-reste-la-commande.md) (interface fine, pas de panneau) |
| Connaître la licence d'un son, d'une police, d'un asset | [credits.md](credits.md) et [decisions/0008](decisions/0008-sons-d-ambiance-enregistres.md) (sons d'ambiance), [0009](decisions/0009-musique-cc-by-avec-credit-visible.md) (musique) |
| Comprendre le laptop et le Daily PHP | [decisions/0016](decisions/0016-daily-php-que-va-afficher.md) à [0019](decisions/0019-retrait-de-que-va-afficher.md) (défis, PHP en WebAssembly, IDE), [0021](decisions/0021-difficulte-et-gel-des-defis-publies.md) (difficulté, jours gelés) |
| Comprendre la sécurité du site | [decisions/0020](decisions/0020-content-security-policy.md) (CSP) et [0011](decisions/0011-compteur-de-cafes-en-fichier-plat.md) (compteur de cafés) |
| Savoir ce qui n'est pas encore tranché | [questions-ouvertes.md](questions-ouvertes.md) |

## Où ranger quoi

- **`conception/`** : le plan par étapes. On le met à jour quand une question est tranchée, pour qu'il reste la référence.
- **`decisions/`** : un fichier par décision importante, numéroté, à partir de [decisions/modele.md](decisions/modele.md). On ne réécrit pas une décision : on en écrit une nouvelle qui la remplace.
- **`questions-ouvertes.md`** : les questions en suspens. Une question tranchée y est cochée avec la date et la réponse.
- **`journal.md`** : l'avancement, étape par étape.
- **`credits.md`** : chaque contenu d'un tiers, avec sa licence.
