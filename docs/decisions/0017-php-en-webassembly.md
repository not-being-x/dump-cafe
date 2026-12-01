# 0017 — PHP 8.5 en WebAssembly : défis interactifs sur le laptop

Date : 01/12/2026 · Statut : acceptée, complète [0016](0016-daily-php-que-va-afficher.md) · Décidé par : Romain

## Contexte

Le Daily PHP (décision 0016) ne propose que « que va afficher ce code ? », avec des réponses calculées d'avance. Romain veut des défis interactifs, où le visiteur écrit et exécute du PHP. Le serveur n'exécute jamais de code à la demande d'un visiteur : il faut donc PHP dans le navigateur.

## Décision

- **Moteur** :
  - paquet npm `php-wasm` 0.2.0 (Sean Morris), épinglé, sous Apache-2.0 (choisie parmi « Apache-2.0 OR GPL-2.0-only ») ;
  - PHP **8.5.2** compilé en WebAssembly : un `.wasm` de 16 Mo, 4 Mo en gzip et 2,8 Mo en brotli, plus 1 Mo de JS ;
  - `scripts/copier-php-wasm.mjs` (`predev`, `prebuild`) copie le jeu minimal (10 fichiers) et les textes de licence (`licences/php-wasm/`) dans `public/php-wasm/`, que git ignore ;
  - le moteur est **servi par var-dump.dev, sans CDN** ; `.htaccess` le compresse et garde le `.wasm` en cache.
- **Exécution dans un Web Worker** (`src/scripts/php/travailleur.js`, `executer.js`) :
  - le moteur ne se charge qu'à la première exécution ;
  - délai maximal de 3 s : au-delà, le worker est terminé, puis recréé à la demande ;
  - la sortie est limitée à 10 Ko ;
  - chaque exécution repart d'un état neuf (`refresh`).
  - Le build web de php-wasm lit `document` et `window` à son chargement : le worker leur donne des valeurs vides.
- **Familles, un défi par jour en alternance** (affiche, fonction, affiche, bug) :
  - « crée une fonction » : énoncé, signature, tests ;
  - « corrige le bug » : code faux, tests ;
  - **bac à sable** après un « que va afficher ? ».
  - Les attendus des tests sont calculés d'avance par le vrai PHP (`php -n` durci) avec la solution de référence et **le même lanceur** que dans le navigateur (`src/scene/tests-php.js`). La génération vérifie que le code de départ échoue.
- **Partie interactive** : exécutions illimitées, réussie quand tous les tests passent ; « voir une solution » termine la partie sans la réussir. Le brouillon est gardé dans `localStorage`, 4 Ko au plus.
- **Licences** (vérifiées par `verificateur-licences`, voir `docs/credits.md`) :
  - PHP sous la PHP License 4 (BSD-3) et la Zend Engine License 3.0 ;
  - composants permissifs : Lexbor, uriparser, PCRE2, timelib… ;
  - **libbcmath en LGPL-2.1, acceptée par Romain** : copyleft faible, texte joint et sources indiquées (`SOURCES.txt`).

## Conséquences

- Le code du visiteur ne quitte jamais son navigateur ; rien n'est exécuté sur le serveur.
- Le premier « exécuter » télécharge environ 3 à 4 Mo compressés ; la scène et le « que va afficher » restent légers.
- Une CSP future devra autoriser `'wasm-unsafe-eval'`, et sans doute `'unsafe-eval'` pour le worker (la glue Emscripten contient un `eval`).
- Le moteur expose l'extension vrzno (PHP peut appeler le JavaScript du worker). Il n'a accès ni au DOM ni aux cookies, et il n'exécute que le code du défi ou celui que le visiteur tape : jamais un code venu d'une adresse.
- Mettre à jour `php-wasm` demande de revérifier le jeu de fichiers, les licences et le comportement de l'essai.

## Options écartées

- CDN (jsDelivr) : un tiers verrait les visiteurs du laptop.
- `@php-wasm/web` (WordPress Playground) : GPL et plus lourd.
- Exécuter sur le fil principal : une boucle infinie gèlerait la scène.
- Recompiler PHP sans bcmath : beaucoup de travail pour éviter une LGPL acceptable.
