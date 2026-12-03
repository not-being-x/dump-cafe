# 0021 — Difficulté qui monte dans la semaine, jours publiés gelés

Date : 03/12/2026 · Statut : acceptée, complète [0019](0019-retrait-de-que-va-afficher.md) · Décidé par : Romain

## Contexte

Romain ajoute une vingtaine de modèles de défis (PHP moderne avancé, pièges réels, mini-POO) et veut une difficulté visible. Or ajouter des modèles change le tirage de **tous** les jours, y compris ceux déjà joués.

## Décision

- **Chaque modèle a un niveau** : `facile`, `moyen` ou `difficile`.
- **Le niveau dépend du jour de la semaine** (`niveauDuJour`, `src/scene/daily-php.js`) :
  - lundi et mardi : facile ;
  - du mercredi au vendredi : moyen ;
  - samedi et dimanche : difficile.
- La génération tire la famille (alternance fonction et bug), puis un modèle de cette famille et du niveau du jour. Chaque couple famille × niveau a au moins 3 modèles (testé).
- **Badge de niveau** dans la barre de titre de l'IDE. Le niveau figure aussi dans le texte de partage.
- **Jours gelés** : `DERNIER_JOUR_FIGE` (`scripts/defis.mjs`). Les défis jusqu'à cette date sont recopiés tels quels depuis `src/data/defis.json`, et seuls les suivants sont régénérés ; `--verifier` fait de même. **À chaque release qui change le tirage, avancer cette date au jour de la release.**
- **Une partie se rattache à son modèle** (`partiePourLeDefi`) : si le défi d'un jour change de modèle, la partie repart à neuf, et une réussite déjà acquise ce jour-là compte toujours pour la série.
- **Consigne propre à un modèle** (champ `consigne`) : par exemple « complète la classe » pour les mini-POO.

## Conséquences

- 50 modèles au lieu de 30 : 31 « fonction », 19 « bug ».
- Les codes de départ peuvent faire jusqu'à 80 colonnes et 40 lignes : l'IDE les affiche sans peine.
- `src/data/defis.json` pèse environ 590 Ko bruts, chargés seulement à l'ouverture du laptop.
- Les défis gelés n'ont pas de champ `niveau` : leur niveau se déduit de la date (`niveauDuDefi`).
