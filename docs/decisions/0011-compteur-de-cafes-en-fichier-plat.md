# 0011 — Compteur de cafés en fichier plat, hors des versions déployées

Date : 01/12/2026 · Statut : acceptée · Décidé par : Romain

## Contexte

`VISION.md` prévoit un compteur de cafés parmi les petits bonus, sans base de données en V1. Romain a choisi : un clic sur la tasse sert un café, et le compteur est **commun à tous les visiteurs**. Le site est déployé en versions (`releases/<version>`, lien `current`, décision 0002) : un fichier rangé dans la version serait perdu à chaque release.

## Décision

- `public/cafes.php` (route `/cafes`) : `GET` lit le total, `POST` sert un café et renvoie le total.
- Données dans `DEPLOY_PATH/donnees/cafes.json`, **à côté des versions**, hors de la racine web ; en local, dans le dossier temporaire. Lecture et écriture sous `flock`.
- Anti-abus simple :
  - un café toutes les 20 s par visiteur, sinon `429` ;
  - un `POST` n'est accepté que depuis le site lui-même (`Sec-Fetch-Site` ou `Origin`), sinon `403`.
- Le visiteur est reconnu par une empreinte `HMAC-SHA256(IP, sel du jour)` (une IPv6 ramenée à son /64), gardée 60 s au plus, 1 000 empreintes au plus (sinon `429` sans écriture). **Jamais d'IP en clair.** Le sel est aléatoire, renouvelé chaque jour, dans `donnees/` (fichiers en 0600).
- Hors de `releases/<version>`, le comptoir ne sert que sous `php -S` (dossier temporaire) ; ailleurs, `503`. Aucune erreur ne sort de détail (`display_errors` coupé, `503` générique).
- Côté navigateur, la tasse sert le café même sans serveur (vapeur, annonce) ; le total s'affiche quand le comptoir répond.

## Conséquences

- Le total survit aux déploiements et aux rollbacks.
- Le test de fumée lit le compteur et vérifie le refus hors du site, sans jamais servir de café (le total en ligne reste juste).
- Un compteur public peut être gonflé par quelqu'un de patient : c'est un jouet, l'anti-abus ne vise que la répétition et les autres sites.
- À la mise en ligne (étape 9), vérifier que `DEPLOY_PATH/donnees` est accessible en écriture par PHP.

## Options écartées

- **Compteur local** (`localStorage`) : simple, mais Romain veut un total commun.
- **Compteur de visites** : il ne demande aucun geste, donc il raconte moins.
- **Base de données** : exclue en V1 (décision 0001).
