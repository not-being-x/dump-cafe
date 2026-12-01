# 0016 — Daily PHP : « que va afficher ce code ? », réponses calculées d'avance

Date : 01/12/2026 · Statut : remplacée en partie par [0019](0019-retrait-de-que-va-afficher.md) (plus de « que va afficher ? »), complète [0015](0015-tableau-noir-page-de-demarrage.md) · Décidé par : Romain

## Contexte

La V3 de `VISION.md` propose un défi PHP par jour, ouvert depuis le laptop, avec PHP exécuté dans le navigateur en WebAssembly. PHP 8.5 en WebAssembly existe (`php-wasm`, Apache-2.0), mais pèse plusieurs Mo. Romain veut commencer par la famille la plus simple.

## Décision

- **Première famille : « que va afficher ce code ? »**. Un court code PHP 8.5 moderne, on devine sa sortie en **3 essais**. La date est celle du visiteur, comme pour Wordle.
- **Réponses calculées d'avance, par le vrai PHP 8.5** :
  - `scripts/defis.mjs` (`npm run defis`) tire chaque jour un modèle paramétré de `defis/modeles.mjs`, avec une graine issue de la date ;
  - il l'exécute avec `php -n` (délai maximal, environnement vide), garde une sortie d'une ligne de 40 caractères au plus et un code qui tient sur l'écran (48 colonnes, 11 lignes) ;
  - il écrit `src/data/defis.json`, commité ;
  - la CI régénère et compare, et échoue s'il reste moins de 60 jours de défis.
- **Rien n'est exécuté chez le visiteur ni sur le serveur.** Les réponses sont dans le JSON public, chargé à la première ouverture du laptop : c'est un jeu, sans enjeu.
- **Zoom sur l'écran du laptop**, avec la mécanique du tableau, généralisée :
  - `cadrageSurUnObjet` et `ZOOMS` dans `echelle.js`, `data-zoom-sur` sur `<html>` ;
  - un zoom modal commun, `brancherZoomModal` ;
  - le facteur est un multiple de 8 : un pixel d'écran vaut un huitième de pixel de la scène (`--echelle-fine`), soit 336 × 224 pixels d'écran.
- **Police Departure Mono** (Helena Zhang, OFL 1.1, voir `docs/credits.md`) à sa taille native (11 px, ligne de 14 px), **sur l'écran du laptop seulement**. Silkscreen n'est pas à chasse fixe, et ses minuscules ressemblent à des majuscules. Exception à la règle « Silkscreen 8 px ».
- **Série et historique** dans `localStorage` (protégé) ; « copier le résultat » donne un texte sans la réponse. Pas de classement.

## Conséquences

- Le site reste léger : aucun moteur PHP dans le navigateur. Le JSON des défis (environ 135 Ko, 101 Ko une fois bundlé, environ 10 Ko en gzip) dépasse le seuil de 100 Ko des assets, mais n'est chargé qu'au premier clic sur le laptop, jamais par la scène.
- Pour prolonger les défis au-delà d'un an, il faut augmenter `NOMBRE_DE_JOURS` et relancer `npm run defis` ; la CI le rappelle.
- Changer un modèle change les défis à venir : régénérer et commiter.
- La famille « crée une fonction » demandera PHP en WebAssembly dans un Web Worker avec délai maximal : nouvel ADR, pour la dépendance et son poids.

## Options écartées

- PHP en WebAssembly dès le départ : plusieurs Mo pour une famille qui n'exécute pas le code du visiteur.
- Calculer les réponses sur le serveur : il n'exécute jamais de code, même le nôtre, à la demande d'un visiteur.
- Garder Silkscreen pour le code : la casse serait illisible.
