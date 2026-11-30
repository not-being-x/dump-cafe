---
paths:
  - "src/**"
  - "public/**"
  - "tests/**"
---

# La scène est le site

Détail et justification : `docs/decisions/0003-scene-au-repere-320x180.md`, vision : `VISION.md`.

## Principes

- Une seule page, la scène plein écran. Pas de pages classiques, pas de sections, pas de menu HTML ajouté par-dessus.
- Toute fonctionnalité est un **objet du décor** qu'on clique : radio → son, horloge → Pomodoro, tableau noir → liens, laptop → défis.
- Tout est placé dans le **repère 320 × 180** (pixels de la scène), jamais en pixels écran ni en pourcentages. Le conteneur est agrandi d'un facteur **entier** (`--echelle`, `src/scripts/scene/echelle.js`).
- Les coordonnées d'un élément viennent de son export Aseprite (JSON), pas d'une valeur tapée à l'œil quand l'export existe.

## Calques (du fond vers l'avant)

1. `calque--exterieur` : ciel, immeubles, lumières de la rue.
2. `calque--pluie` : le `<canvas>` de 320 × 180, dessiné par le code.
3. `calque--decor` : mur, cadre de fenêtre, étagère, table (fixes).
4. `calque--objets` : les objets interactifs.

## Brancher un objet (skill `nouvel-objet`)

- Un composant `src/components/objets/<Objet>.astro` (sprite et position) + un module `src/scripts/objets/<objet>.js` (comportement). Un objet ne touche pas aux autres objets.
- Repérable au survol : léger contour ou scintillement, et un curseur pointeur. Accessible au clavier (`<button>` avec `aria-label`).
- Un objet pas encore actif affiche « fermé pour travaux » au survol, sans rien faire au clic.
- Un panneau ouvert par un objet (minuteur, liens) reste dans le style pixel et dans le repère.

## Navigateur

- JS vanilla, aucun framework (ni React, ni Vue, ni jQuery). Une dépendance npm côté navigateur se discute d'abord (ADR).
- `localStorage` toujours dans un `try/catch`, avec une valeur par défaut si la lecture échoue. Rien d'important n'y est stocké.
- La logique testable (calculs, minuteur, génération de particules) va dans des fonctions pures, testées avec Vitest dans `tests/`.
