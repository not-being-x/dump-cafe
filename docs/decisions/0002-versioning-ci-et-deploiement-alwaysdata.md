# 0002 — Versioning, CI et déploiement sur alwaysdata

Date : 30/11/2026 · Statut : acceptée · Décidé par : Romain

## Contexte

Romain utilise déjà dans rp-one-piece : branches `dev`/`prod`, SemVer, CHANGELOG généré à partir des Conventional Commits, pipeline `validate → build → test → release/deploy → verify → rollback`. On garde les mêmes habitudes, adaptées à un site statique déployé par SSH sur alwaysdata (compte `vardump`).

## Décision

- **Branches** : `dev` pour le travail, `prod` pour les releases ; `main` est retirée. Pas de pull request : merge de `dev` dans `prod` en local, en avance rapide.
- **Commits** : Conventional Commits, type en anglais, description en français ; hook `commit-msg` en local, vérification en CI à chaque push.
- **Versions** : SemVer. On part de 0.0.0 ; la première release donne la 0.1.0 (le socle) ; la 1.0.0 correspond à la mise en ligne sur var-dump.dev.
- **Release** : `npm run release:patch|minor|major` sur `prod` (`scripts/release.mjs`, sans dépendance) : vérifie la branche, l'arbre propre, l'accord avec `origin/prod` et `npm run validate`, met à jour la version et le CHANGELOG, commite, tague et pousse. Le commit de release est ensuite ramené sur `dev` en avance rapide.
- **CI** (`.github/workflows/ci.yml`) :
  - sur `dev` : validate (astro check, ESLint, `php -l`, audit, messages de commit) et build ;
  - sur `prod`, les pull requests et à la demande : en plus, Vitest et un test de fumée du build servi par `php -S` ;
  - sur un tag : en plus, la GitHub Release, le déploiement, la vérification et le rollback.
- **Déploiement** : le build (artefact de la CI) est envoyé par `rsync` dans `DEPLOY_PATH/releases/<version>/`, puis le lien `DEPLOY_PATH/current` bascule dessus (`mv -T`, atomique). La racine du site alwaysdata pointe sur `current`. Les 3 dernières versions sont gardées ; la précédente est notée dans `DEPLOY_PATH/previous`.
- **Vérification** : le test de fumée lit `SITE_URL/version.txt` (version du tag), vérifie la scène et `/coffee` en 418. En cas d'échec, `current` repointe sur la version précédente.
- **Activation progressive** : le déploiement est sauté tant que les secrets ne sont pas configurés ; la GitHub Release est quand même publiée.

## Conséquences

- La CI ne valide que ce que `npm run validate` valide en local : un seul script à faire évoluer (`scripts/validate.sh`).
- À fournir sur GitHub (Settings > Environments > `production`) au moment de déployer :
  - secrets `HOST` (`ssh-vardump.alwaysdata.net`), `USER` (`vardump`), `SSH_KEY` (clé dédiée, ajoutée dans l'administration alwaysdata), `SSH_KNOWN_HOSTS` (`ssh-keyscan ssh-vardump.alwaysdata.net`), `DEPLOY_PATH` (ex. `/home/vardump/www/dump-cafe`), `PORT` facultatif ;
  - variable `SITE_URL` (`https://vardump.alwaysdata.net` en dev, `https://var-dump.dev` ensuite).
- Côté alwaysdata : site de type PHP, racine `DEPLOY_PATH/current`.
- Le passage à var-dump.dev ne change que `SITE_URL` et le site alwaysdata (offre Plus, HTTPS imposé par le `.dev`).

## Options écartées

- Clone Git sur le serveur : le serveur aurait besoin de Node pour construire.
- `rsync --delete` directement dans la racine : un visiteur pourrait voir un site à moitié copié, et pas de rollback simple.
- Une seule branche `main` : moins de garde-fous, et des habitudes différentes de rp-one-piece.
