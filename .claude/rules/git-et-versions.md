# Git, versions et CI

Détail et justification : `docs/decisions/0002-versioning-ci-et-deploiement-alwaysdata.md`.

## Claude ne commite pas et ne pousse pas

- Claude ne lance jamais `git commit`, `git push`, `git tag`, `git merge` sur `prod` ni `npm run release:*` (sauf `--dry-run`). Romain le fait lui-même.
- À la fin d'un travail, Claude donne :
  - les commandes à taper, dans un bloc prêt à copier (`git add …`, `git commit -m "…"`, `git push`) ;
  - un message de commit **d'une ligne**, au format ci-dessous, sans corps.
- Seule exception : Romain demande explicitement à Claude de lancer une commande précise.

## Branches

- `dev` : on y travaille, on y commite. La CI y lance validate et build.
- `prod` : ne reçoit que des merges de `dev`, faits en local (`git switch prod && git merge --ff-only dev`), sans pull request. Les releases partent d'ici.
- Ne jamais commiter directement sur `prod` ni réécrire son historique.

## Messages de commit : Conventional Commits

`type(portée facultative): description`. Le type est en anglais, la description **en français**, à l'infinitif, sans majuscule ni point final.

| Type | Pour | Rubrique du CHANGELOG |
| --- | --- | --- |
| `feat` | nouvelle fonctionnalité (objet branché, animation, son) | Nouveautés |
| `fix` | correction de bug | Corrections |
| `perf` | performance | Performances |
| `refactor` | restructuration sans changement de comportement | Refactorisation |
| `docs` | documentation | Documentation |
| `test`, `build`, `ci`, `chore`, `style`, `revert` | le reste | Maintenance |

- Portées utiles : `scene`, `pluie`, `audio`, `radio`, `pomodoro`, `tasse`, `tableau`, `laptop`, `mobile`, `php`, `ci`, `claude`.
- Changement cassant : `!` après le type ou un pied `BREAKING CHANGE: …`.
- Exemples : `feat(pluie): animer la pluie sur le canvas`, `fix(pomodoro): reprendre le minuteur après une mise en veille`.
- Le hook `scripts/git-hooks/commit-msg` refuse un message hors format (activé par `npm install`).

## Versions (SemVer)

- On part de 0.0.0 ; la première release (`npm run release:minor`) donne la **0.1.0** (le socle). On reste en 0.x jusqu'à la mise en ligne sur var-dump.dev, qui sera la 1.0.0.
- `npm run release:patch|minor|major` sur `prod` uniquement : vérifie (branche, arbre propre, à jour avec `origin`, `validate`), met à jour `package.json` et `package-lock.json`, écrit la section du `CHANGELOG.md`, commite `chore(release): vX.Y.Z`, crée le tag et pousse. Le workflow publie la release et déploie.
- `npm run release:minor -- --dry-run` pour voir la section sans rien vérifier ni modifier.
- Ordre d'une release : `git switch prod && git merge --ff-only dev && git push`, puis `npm run release:*`, puis **ramener le commit de release sur `dev`** (`git switch dev && git merge --ff-only prod && git push`).
- `/version.txt` (généré au build par `src/pages/version.txt.js`) donne la version en ligne ; la CI le vérifie après le déploiement.

## CI (`.github/workflows/ci.yml`)

- `npm run validate` lance en local ce que lance l'étape de validation de la CI, sauf l'audit des dépendances et la vérification des messages de commit : à exécuter avant de pousser.
- Toute nouvelle vérification (lint, test) s'ajoute à `scripts/validate.sh` ou au job `test`, pas seulement en local.
- En CI, `npm ci --ignore-scripts` : aucun script d'installation d'une dépendance ne tourne à côté des secrets. Une dépendance qui a vraiment besoin du sien se lance à part, explicitement. Nos scripts (`prebuild`, `predev`…) passent par `npm run`, qui n'est pas concerné.
- Après un push : `gh run list`, `gh run view --log-failed`.
- Versions alignées : Node via `.nvmrc`, PHP via `PHP_VERSION` du workflow = version PHP du site alwaysdata.
- Déploiement : sur un tag, `rsync` du build dans `DEPLOY_PATH/releases/<version>`, bascule du lien `current` (racine du site), test de fumée, rollback automatique si le test échoue.
