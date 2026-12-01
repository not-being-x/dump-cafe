# 0015 — Le tableau noir s'ouvre en zoom ; AniList passe par le serveur

Date : 01/12/2026 · Statut : acceptée, complète [0007](0007-interface-fine-la-scene-reste-la-commande.md) et [0014](0014-composition-portrait.md) · Décidé par : Romain

## Contexte

La V2 (`VISION.md`) fait du tableau noir une page de démarrage : horloge, recherche, liens favoris et « en ce moment je regarde » (AniList). Le tableau ne fait que 80 × 52 px de la scène : il faut de la place pour écrire, sans panneau HTML posé sur la scène (décision 0007).

## Décision

- **Zoom sur le tableau** : un clic l'approche jusqu'à ce qu'il remplisse l'écran (`cadrageDuTableau`). Le facteur reste **entier et multiple de 4**, pour que la **craie** (pixels d'un quart de pixel de la scène, `--echelle-craie`) soit elle aussi entière : surface fixe de 304 × 192 pixels de craie, même mise en page sur tous les écrans. On reste dans la scène : la pluie continue sur les bords, la musique et le minuteur aussi.
- **Zoom progressif par paliers entiers** (`etapesDuZoom`) : environ six paliers de 60 ms, chacun à facteur et décalages entiers, le centre du tableau glissant vers le centre de l'écran ; jamais de transition CSS (elle passerait par des facteurs fractionnaires). La craie n'apparaît qu'au dernier palier. Instantané en mouvement réduit ; rien ne s'anime au chargement ni au redimensionnement.
- **Accessibilité** :
  - le contenu est un `role="dialog"` modal ; le reste de la scène et le lien GitHub sont `inert` pendant le zoom ;
  - Échap, un clic hors du tableau ou « retour » ferment, et le focus revient au tableau ;
  - en mouvement réduit, le zoom est instantané.
- **Recherche** : DuckDuckGo, dans un nouvel onglet, pour que le café continue.
- **Favoris** : liste par défaut de Romain (GitHub pour l'instant). Chaque visiteur l'ajuste dans son navigateur (`localStorage` protégé) : adresses `http(s)` seulement, 12 au plus, textes en `textContent`.
- **AniList** : les séries en cours **de Romain**, lues par `public/anilist.php` :
  - pseudo dans la constante `PSEUDO_ANILIST`, passé en variable GraphQL ;
  - cache de 10 minutes dans `DEPLOY_PATH/donnees/` ; le dernier cache est servi si AniList ne répond pas.
  
  Les visiteurs ne contactent jamais AniList, et rien d'eux n'est envoyé.
- Le code PHP commun (dossier des données) est dans `public/_commun.php`, inclus par un chemin fixe et jamais servi (`.htaccess` refuse `_*`).

## Conséquences

- Un objet du décor peut s'ouvrir en grand (zoom à facteur entier) : c'est la façon de donner de la place à une fonctionnalité sans panneau. Le laptop (Daily PHP) pourra suivre le même chemin.
- Le serveur fait un appel sortant (AniList) : borné à 5 s, mis en cache, sans donnée du visiteur.
- Tant que le pseudo est vide, le tableau affiche « rien en cours ».

## Options écartées

- **Écrire sur le tableau sans zoom** : trop peu de place.
- **Ouvrir le site déjà zoomé sur le tableau** : le café passerait au second plan.
- **Appeler AniList depuis le navigateur** : l'IP de chaque visiteur partirait chez AniList, avec un risque de limite de requêtes.
- **Favoris fixes** : moins utile si Romain met var-dump.dev en page de démarrage.
