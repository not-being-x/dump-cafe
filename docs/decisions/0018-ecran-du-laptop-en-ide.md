# 0018 — L'écran du laptop devient un IDE (CodeMirror 6, JetBrains Mono)

Date : 01/12/2026 · Statut : acceptée, complète [0016](0016-daily-php-que-va-afficher.md) et [0017](0017-php-en-webassembly.md) · Décidé par : Romain

## Contexte

Le Daily PHP interactif tournait sur un écran « pixel art » : Departure Mono 11 px sur une grille fixe de 336 × 224, agrandie par `transform`, et un `<textarea>` sans couleur. Romain veut que ce soit agréable pour un développeur, quitte à sortir du pixel art sur cet écran.

## Décision

- **Exception à la palette et au pixel art, limitée à l'écran zoomé du laptop.** Le reste de la scène ne change pas.
- **Éditeur CodeMirror 6** :
  - paquets MIT épinglés : `@codemirror/*` et `@lezer/php` en mode `Program` (PHP seul), sans `@codemirror/lang-php`, qui tirerait HTML, CSS et JS ;
  - coloration, numéros de ligne, ligne active, indentation automatique de 4 espaces, fermeture des parenthèses, accolades appariées, annuler et rétablir, multi-curseur, recherche ;
  - ligne en erreur surlignée d'après le « on line N » de PHP ;
  - chargé seulement à l'ouverture du laptop : un morceau d'environ **140 Ko en gzip** ; la scène ne charge rien de plus.
- **Thème proche de JetBrains New UI Dark** (`src/scripts/ide/couleurs.js` et `src/styles/_ecran-ide.scss`, mêmes valeurs, vérifiées par un test) ; police **JetBrains Mono** (OFL), Departure Mono gardée pour la barre de titre.
- **Texte natif** : la surface de l'IDE fait la taille de la dalle zoomée en pixels CSS et se réduit de 1/échelle, pour que le texte soit net en 13 px. Le laptop zoome au plus grand facteur entier.
- **Petits écrans** : quand la dalle zoomée fait moins de 560 × 360 px, l'IDE occupe toute la fenêtre.
- **Clavier** :
  - Ctrl ou Cmd+Entrée exécute ;
  - Tab indente, et Ctrl+M rend à Tab son rôle pour sortir de l'éditeur ;
  - Échap ferme d'abord la recherche de l'éditeur, puis le zoom.
- **Licences** : les avis MIT, absents des paquets minifiés, sont servis dans `/licences-ide.txt`, généré au build par `scripts/copier-licences-ide.mjs`.

## Conséquences

- Coder sur le laptop ressemble à un vrai IDE : environ 110 colonnes et 35 lignes en bureau.
- La règle « couleurs de la palette seulement » a une exception écrite. Une couleur de l'IDE ailleurs que dans ses deux fichiers fait échouer un test.
- Mettre à jour CodeMirror demande de revérifier les licences et de relancer la génération des avis.
- Une CSP future devra autoriser `style-src 'self' 'unsafe-inline'` : CodeMirror injecte ses styles par une balise `<style>`, et `placer()` pose déjà des attributs `style`. Pas besoin d'`unsafe-eval` pour CodeMirror.

## Options écartées

- Éditeur maison (`textarea` et coloration superposée) : plus léger, mais sans multi-curseur, recherche ni vraie indentation.
- `@codemirror/lang-php` : HTML, CSS et JS embarqués pour rien.
- Rester sur la palette EQUPIX pour la coloration : moins lisible pour du code.
