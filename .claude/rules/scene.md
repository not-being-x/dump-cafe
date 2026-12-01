---
paths:
  - "src/**"
  - "public/**"
  - "tests/**"
---

# La scène est le site

Détail et justification : `docs/decisions/0003-scene-au-repere-320x180.md` et `0004-decor-prolonge-jusqu-aux-bords.md`, vision : `VISION.md`.

## Principes

- Une seule page, la scène plein écran. Pas de pages classiques, pas de sections, pas de menu HTML ajouté par-dessus. Seule exception : le petit lien GitHub en haut à gauche de l'écran (décision 0013).
- Le café remplit tout l'écran : la scène reste au facteur entier, placée par des décalages entiers (`cadrerLaScene()`, `--decalage-x`, `--decalage-y`), et le décor se prolonge autour (`.prolongement`, `BANDES_DU_PROLONGEMENT`) : le mur, puis la table sur toute la largeur. Ne jamais recentrer la scène en CSS (`grid`, `translate(-50%)`) : les bandes ne tomberaient plus sur les mêmes pixels.
- Un élément qui touche un bord de la scène doit se prolonger en bandes horizontales (comme la table) ; sinon il s'arrête avant le bord.
- Les objets restent hors de la vitre, avec une exception assumée : le laptop passe franchement devant le bas de la fenêtre (au moins 3 px, accord de Romain le 30/11/2026).
- Toute fonctionnalité est un **objet du décor** qu'on clique : radio → son, horloge → Pomodoro, tableau noir → liens, laptop → défis.
- Tout est placé dans le **repère de la composition** (pixels de la scène), jamais en pixels écran ni en pourcentages. Le conteneur est agrandi d'un facteur **entier** (`--echelle`, `src/scripts/scene/echelle.js`).
- **Deux compositions** (décision 0014) : paysage 320 × 180 (bureau, téléphone à l'horizontale) et portrait 180 × 320 (téléphone tenu droit), construites par `composer()` (`src/scene/composition.js`) avec les mêmes sprites. `cadrerLaScene()` choisit la composition (`[data-composition]` sur `<html>`) et émet `composition-changee` ; le décor et la ville sont rendus une fois par composition (`.pour-paysage`, `.pour-portrait`), les objets et l'interface fine une seule fois, placés par `placer()` (variables `--x-paysage`, `--y-portrait`…, classe `.place`). Un nouvel élément existe dans les deux compositions ; les tests de `tests/composition.test.js` tournent sur les deux.
- Les coordonnées d'un élément viennent de son export Aseprite (JSON) quand il existe ; en attendant, des compositions (`src/scene/composition.js`, reprises par `src/scene/disposition.js`), seule source des positions. Jamais de coordonnée tapée dans un composant ou une feuille de style.
- Couleurs en JS (SVG généré, canvas) : `couleur('ambre')` de `src/scene/palette.js`, jamais une valeur hexadécimale. `tests/palette.test.js` garde `palette.js` et `_palette.scss` identiques.
- Formes provisoires : listes de rectangles rendues en SVG par `src/components/Rectangles.astro` (`shape-rendering="crispEdges"`). L'extérieur est généré au build par `src/scene/exterieur.js` (graine fixe `GRAINE_DU_PAYSAGE`) : changer la graine change la ville.
- Le paysage et la pluie sont découpés à la vitre (`insetDeLaVitre()`), le mur est le fond de `.scene` (`$mur`, `ardoise` : la pénombre, décision 0006).
- Texte dans la scène : police **Silkscreen** en 8 px (sa grille native), jamais une autre taille. Seule exception : l'écran zoomé du laptop, devenu un IDE en texte natif (**JetBrains Mono**, barre de titre en Departure Mono, décisions 0016 et 0018).

## Calques (du fond vers l'avant)

0. Le mur uni (`$mur`, fond de `.scene`).
1. `calque--lumiere` : `<canvas>` du halo de la lampe de bureau sur le mur, dessiné une fois (`src/scene/lumiere.js`). Rien d'autre ne redessine le mur uni par-dessus.
   Rien ne coupe la vue sur la ville (pas de fil devant la vitre) ; seul le laptop passe devant le bas de la fenêtre (exception ci-dessus).
2. `calque--exterieur` : ciel, immeubles, lumières de la rue.
3. `calque--pluie` : le `<canvas>` de 320 × 180, deux couches de pluie.
   `calque--vitre` (WebGL, décision 0010) : remplace l'extérieur et la pluie quand il démarre (ville vivante, pluie, gouttes, buée, éclair) ; sinon caché.
4. `calque--decor` : plafond, cadre de fenêtre, plante, étagère, table, lampe de bureau et flaque de lumière (fixes).
   `calque--lueurs` (WebGL, `mix-blend-mode: screen`) : lampe qui vacille, écran qui scintille, voile de l'éclair.
5. `calque--objets` : les objets interactifs.
6. `calque--vapeur` (WebGL) : la vapeur du café.

## Brancher un objet (skill `nouvel-objet`)

- Chaque objet a son entrée dans `OBJETS` (`src/scene/disposition.js`) et est rendu par le composant générique `src/components/objets/Objet.astro` (bouton, formes, bulle). Un objet activé reçoit son module `src/scripts/objets/<objet>.js` (comportement) et, s'il en a besoin, son propre composant `src/components/objets/<Objet>.astro` qui réutilise `Objet.astro`. Un objet ne touche pas aux autres objets.
- Repérable au survol : léger contour ou scintillement, et un curseur pointeur. Accessible au clavier (`<button>` avec `aria-label`).
- **Au toucher** (décision 0014) : un tap fait l'action principale tout de suite (`agitSansAttendre`, pas d'attente de double-clic) ; les actions secondaires (molette, double-clic, touches) existent aussi en **commandes** ouvertes par appui long ou touche Menu (`brancherAppuiLong`, `brancherCommandes`, `Commandes.astro`). Rien ne dépend seulement du survol.
- Un objet pas encore actif affiche « fermé pour travaux » au survol et au focus, avec le curseur `not-allowed`, sans rien faire au clic. Un objet actif prend le curseur `pointer`.
- La bulle se place en pixels entiers (`rectangleDeLaBulle()`, `BULLE` dans `disposition.js`) : jamais de `%` ni de centrage par `translate`, qui tombent sur un demi-pixel. Si le texte change, remesurer sa largeur en Silkscreen 8 px.
- **Pas de panneau aux pixels de la scène** (décision 0007) : l'objet est la commande (clic, molette, flèches, `aria-pressed`, aide `aria-describedby`, annonces `aria-live`). Les indications (volume, notes, mentions, minuteur) sont en **interface fine** : `.interface-fine`, pixels deux fois plus fins (`--echelle-interface`), placées en coordonnées de la scène depuis `disposition.js`, juste après leur objet dans le DOM.

## Navigateur

- JS vanilla, aucun framework (ni React, ni Vue, ni jQuery). Une dépendance npm côté navigateur se discute d'abord (ADR).
- `localStorage` toujours dans un `try/catch`, avec une valeur par défaut si la lecture échoue. Rien d'important n'y est stocké.
- La logique testable (calculs, minuteur, génération de particules) va dans des fonctions pures, testées avec Vitest dans `tests/`.
