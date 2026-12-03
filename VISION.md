# dump-cafe

Site perso et projet fun hébergé sur **var-dump.dev**. Pas de visée commerciale ni de SEO : le but est de s'amuser, d'apprendre et d'avoir un projet sympa sur GitHub.

## Vision

Un **café de nuit en ligne**, en pixel art : une page où l'on pose son navigateur pour travailler au calme. Vue depuis l'intérieur d'un café vers une fenêtre, dehors il pleut sur une rue de nuit. Ambiance chill : pluie, musique lofi, tasse fumante.

**La scène est le site.** Pas de pages classiques ni de sections : la scène occupe tout l'écran, et chaque fonctionnalité est un objet cliquable du décor (la radio règle le son, l'horloge lance le Pomodoro, le tableau noir ouvre les liens, le laptop ouvre les défis…). Ajouter une fonctionnalité = "brancher" un objet de la scène.

Les objets interactifs doivent être repérables (léger contour ou scintillement au survol).

## Feuille de route

### V1 — Le café chill (priorité)
- Scène pixel art avec la fenêtre, la rue de nuit et la **pluie animée** (canvas).
- **Ambiance sonore** : pluie générée en Web Audio API + morceaux lofi, activables via la radio.
- **Pomodoro** via l'horloge (affichage discret dans le style pixel).
- Tasse avec vapeur animée.
- Laptop et tableau noir déjà dessinés mais inactifs ("fermé pour travaux" au survol).

Niveaux d'enrichissement de la pluie, dans l'ordre : pluie simple → deux couches (parallaxe) → gouttes sur la vitre → bonus (fenêtres d'immeubles qui s'allument, lampadaire qui grésille, éclair rare). La V1 vise le premier niveau.

### V2 — La page de démarrage
Via le tableau noir : horloge, barre de recherche, liens favoris, widget "currently watching" alimenté par l'API GraphQL publique d'AniList.
Tranché le 01/12/2026 (décision 0015) : un clic zoome sur le tableau, écrit à la craie ; recherche DuckDuckGo ; favoris de Romain modifiables par chaque visiteur ; les séries en cours de Romain, lues par le serveur.

### V3 — Daily PHP
Tranché le 01/12/2026 (décision 0016) : on commence par « que va afficher ce code ? », réponses calculées d'avance par PHP 8.5, rien n'est exécuté dans le navigateur ; zoom sur l'écran du laptop. Le 01/12/2026 (décision 0017) : PHP 8.5 en WebAssembly dans le navigateur, servi par le site ; familles « crée une fonction », « corrige le bug » et bac à sable, un défi par jour en alternance. Le 01/12/2026 (décision 0018) : l'écran zoomé devient un petit IDE (CodeMirror, JetBrains Mono, thème proche de JetBrains), seule zone hors pixel art. Puis (décision 0019) : plus de « que va afficher ? », seulement « crée une fonction » et « corrige le bug » en alternance, 30 modèles. Puis (décision 0021) : 50 modèles (PHP moderne avancé, pièges réels, mini-POO) et une difficulté qui monte dans la semaine.

Un défi PHP court par jour (format Wordle), ouvert depuis le laptop :
- PHP exécuté **dans le navigateur** via WebAssembly (jamais côté serveur), dans un Web Worker avec timeout.
- Défis générés à partir de **modèles paramétrés** + graine basée sur la date ; la réponse attendue est calculée en exécutant une solution de référence.
- Familles envisagées : "crée une fonction" (tests entrée/sortie), "que va afficher ce code ?", modernisation de vieux PHP (aucune dépréciation sur la dernière version), PHP moderne obligatoire (enum, match, readonly, pipe…).
- Série et résultat partageable stockés côté navigateur. Pas de classement pour l'instant.

### Petits bonus
- Route `/coffee` qui renvoie un vrai **HTTP 418 I'm a teapot**.
- Compteur de cafés : un clic sur la tasse sert un café, total commun à tous les visiteurs, écrit sur une ardoise du comptoir (tranché le 01/12/2026).
- Lien `rel="me"` vers le profil GitHub : petit logo en haut à gauche de l'écran (tranché le 01/12/2026, à la place de Mastodon).

## Stack

- **Astro** (site statique), **SCSS**, **JS vanilla**.
- `<canvas>` pour la pluie et les animations.
- **Web Audio API** pour les sons générés.
- Un ou deux petits fichiers **PHP** pour le dynamique léger (`/coffee`, compteur).
- Pas de framework lourd, pas de base de données pour la V1.

## Direction artistique

- Pixel art en **320 × 180** (16:9), agrandi à l'écran avec `image-rendering: pixelated`, de préférence avec un facteur entier.
- **Palette limitée** (8 à 16 couleurs, type palettes Lospec) : bleus nuit dehors, tons chauds à l'intérieur.
- Dessin dans **Aseprite / LibreSprite**, **un calque par élément**, exportés séparément avec leurs coordonnées (export CLI + JSON).
- Tous les éléments sont positionnés dans le **repère 320 × 180** ; le code reprend ces coordonnées dans un conteneur agrandi.
- Décor géométrique (ciel, immeubles, fenêtres allumées) potentiellement généré par scripts ; objets du premier plan dessinés à la main.

### Calques (du fond vers l'avant)
1. Extérieur : ciel, immeubles, lumières de la rue.
2. Pluie (générée par le code).
3. Décor fixe : mur, cadre de fenêtre, étagère, table.
4. Objets interactifs, chacun dans son fichier avec ses états/animations : radio, horloge, tasse, laptop, tableau noir.

### Disposition bureau (repère 320 × 180)
- Grande fenêtre au centre-gauche (environ x 40→200, y 15→100).
- Plante à gauche de la fenêtre.
- À droite : étagère avec radio et horloge, tableau noir en dessous.
- Premier plan : table avec laptop et tasse.

### Mobile (portrait)
Composition dédiée (environ 180 × 320) qui réutilise les mêmes sprites :
- Fenêtre en hauteur sur le haut de l'écran.
- Étagère (radio, horloge) et tableau noir au milieu, table, tasse, laptop et plante en bas.
- Pas de barre de contrôle : les objets restent la commande, avec un appui long pour les réglages (tranché le 01/12/2026, décision 0014).
- Bascule entre les deux scènes selon la taille de l'écran, sans recharger la page.

## Hébergement et déploiement

- **alwaysdata**, compte `vardump`.
- Offre **Plus** : en ligne sur `https://var-dump.dev` depuis le 01/12/2026 (version 1.0.0).
- Site de type **PHP** (sert aussi les fichiers statiques), dossier dédié `~/dump-cafe/`, hors de `~/www/` (tranché le 01/12/2026).
- Déploiement du build Astro (`dist/`) en **SSH** (`rsync`, `scp` ou clone Git sur le serveur).
- Le **.dev impose le HTTPS** (certificat Let's Encrypt géré par alwaysdata).

## Contraintes

- Rester **léger** : assets optimisés, sons générés en JS quand c'est possible.
- Musique : uniquement des morceaux sous **licence libre** (CC0 ou équivalent), licence vérifiée pour chaque piste.
- Aucune exécution de code fourni par les visiteurs côté serveur.
- Pas de stockage navigateur pour des données importantes ; `localStorage` toujours entouré de try/catch.