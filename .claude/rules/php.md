---
paths:
  - "**/*.php"
  - "public/.htaccess"
---

# PHP (dynamique léger)

- PHP 8.5, `declare(strict_types=1);`, un fichier par besoin dans `public/` (`coffee.php`, compteur…), servi par l'Apache d'alwaysdata.
- Les routes propres (`/coffee`) passent par `public/.htaccess`. En local, `php -S` ignore le `.htaccess` : tester `coffee.php` directement.
- **Jamais** d'exécution de code fourni par un visiteur (`eval`, `include` d'un chemin reçu, `exec`, `shell_exec`…). Le Daily PHP tourne dans le navigateur (PHP 8.5 en WebAssembly dans un Web Worker, décision 0017), jamais sur le serveur ; le code exécuté vient du défi ou de la saisie du visiteur, jamais d'une adresse.
- Pas de base de données en V1. Un compteur ou un cache stocke dans un fichier hors de la racine web (`dossierDesDonnees()`), avec verrou (`flock`), en 0600.
- Le code commun est dans `public/_commun.php` (`dossierDesDonnees`, `repondre`, `ComptoirIndisponible`), inclus par un chemin fixe (`require __DIR__ . '/_commun.php'`) ; `.htaccess` refuse tout fichier `_*`.
- Un appel sortant (AniList) : délai borné, réponse filtrée champ par champ, mis en cache, aucune donnée du visiteur envoyée ; les variables passent en paramètres (GraphQL), jamais par concaténation.
- Toute entrée (`$_GET`, `$_POST`, en-têtes) est validée et bornée ; sortie échappée selon le type de contenu.
- Pas de dépendance Composer sans ADR.
