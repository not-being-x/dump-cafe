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

## Précision du 01/12/2026 : mise en ligne

- Valeurs réelles : `DEPLOY_PATH=/home/vardump/dump-cafe`, **hors de `www/`** (le site par défaut `vardump.alwaysdata.net` sert `www/` et aurait exposé `donnees/` et les anciennes versions) ; racine du site alwaysdata `dump-cafe/current` ; `SITE_URL=https://var-dump.dev` (variable du dépôt).
- Les secrets `HOST`, `USER`, `SSH_KEY`, `SSH_KNOWN_HOSTS` et `DEPLOY_PATH` vivent dans l'**environnement `production`**, réservé aux tags `v*.*.*` : un workflow d'une autre branche ne peut pas lire la clé. Le job de rollback tourne dans cet environnement.
- Clé SSH ed25519 dédiée au déploiement ; `SSH_KNOWN_HOSTS` obligatoire (plus de `ssh-keyscan` à l'aveugle).
- Premier déploiement : pas de `--link-dest` tant qu'aucune version n'est en ligne, et rien à restaurer en cas d'échec (une correction part dans la version suivante). Redéployer la version en ligne est refusé ; l'élagage des anciennes versions se fait par numéro de version, à part.
- Pas de déploiement sans `SITE_URL` (ni vérification ni rollback possibles sinon).

## Précision du 03/12/2026 : accès SSH

- `restrict` sur la clé de déploiement est **impossible chez alwaysdata** : les clés se déclarent dans l'administration (pas de `~/.ssh/authorized_keys`), qui refuse toute option devant la clé.
- Un utilisateur SSH dédié au déploiement n'est pas retenu : alwaysdata ne le cloisonne pas, il aurait les mêmes droits que le compte.
- Retenu : Romain se connecte en SSH avec une clé (celle de son Mac, phrase de passe dans le trousseau), et la connexion SSH par mot de passe est coupée. La clé de la CI reste seulement dans l'environnement `production` de GitHub.

## Options écartées

- Clone Git sur le serveur : le serveur aurait besoin de Node pour construire.
- `rsync --delete` directement dans la racine : un visiteur pourrait voir un site à moitié copié, et pas de rollback simple.
- Une seule branche `main` : moins de garde-fous, et des habitudes différentes de rp-one-piece.
