---
name: nouvel-objet
description: Branche un nouvel objet interactif sur la scène (radio, horloge, tasse, laptop, tableau noir, lampadaire…) - sprite et coordonnées dans le repère 320 × 180, composant Astro, module JS, survol repérable, accès clavier, état inactif « fermé pour travaux », tests et recette. À utiliser dès qu'on ajoute ou active un objet du décor.
argument-hint: "<objet> [ce qu'il fait]"
---

# Nouvel objet : $ARGUMENTS

Lire d'abord `.claude/rules/scene.md`, `.claude/rules/animations-et-audio.md` et la partie concernée de `VISION.md`.

1. **Cadrer** : ce que fait l'objet au clic, son ou ses états (repos, survol, actif, inactif), le panneau éventuel. Si `VISION.md` ou `docs/questions-ouvertes.md` laisse un point ouvert, demander à Romain.
2. **Entrée dans `OBJETS`** (`src/scene/disposition.js`) : les cinq objets de la vision y sont déjà, en `etat: 'travaux'`. Pour un nouvel objet, ajouter `id`, `libelle`, cadre (`x`, `y`, `largeur`, `hauteur`) et `formes` (rectangles relatifs au cadre, couleurs de la palette), sans chevaucher la vitre ni un autre objet (`tests/disposition.test.js` le vérifie).
3. **Sprite** : export Aseprite (PNG + JSON) dans `src/assets/objets/<objet>.*` s'il existe ; le cadre de `OBJETS` reprend alors ses coordonnées. Sinon les `formes` provisoires restent.
4. **Activer** : passer `etat` à `'actif'`. Le composant générique `src/components/objets/Objet.astro` rend déjà le `<button>` positionné, l'`aria-label`, le survol et le focus (`src/styles/_objets.scss`). Si l'objet a besoin de plus (panneau, sprite animé), créer `src/components/objets/<Objet>.astro` qui réutilise `Objet.astro`, et l'utiliser dans `Scene.astro`.
5. **Modèle à suivre : la radio** (premier objet actif, décision 0007, sans panneau) : `src/components/objets/Radio.astro` rend `<Objet objet={...} interrupteur aidesDescriptives="aide-<objet>" />`, puis l'aide et l'annonce visuellement cachées, puis ses éléments d'**interface fine** (`.interface-fine`, positions dans `disposition.js`) et son `<script>` ; ajouté à `COMPOSANTS_DES_OBJETS` de `Scene.astro` ; styles dans `_interface.scss` ; préférences par `src/scripts/preferences.js`.
   **Comportement** `src/scripts/objets/<objet>.js` : une fonction `brancher<Objet>(element)` appelée depuis un `<script>` du composant, qui trouve son bouton par `[data-objet="<id>"]`. Logique pure séparée (fonctions exportées) pour être testée. Curseur `pointer` une fois actif.
6. **Objet inactif** : `etat: 'travaux'` suffit (bulle « fermé pour travaux » au survol et au focus, `aria-disabled`, aucun effet au clic).
7. **Tests** : `tests/<objet>.test.js` pour la logique pure.
8. **Mobile** : noter si l'objet passe dans la barre de contrôle en portrait (`VISION.md`, « Mobile »).
9. **Recette** : ajouter « Tester <objet> » dans le skill `lancer` (section 5).
10. **Vérifier** : `npm test`, `npm run validate`, agent `gardien-de-la-scene` sur le changement ; `verificateur-licences` si un son ou un asset tiers est ajouté.
11. **Commit** : proposer à Romain un message d'une ligne, `feat(<objet>): …`, et les commandes à taper.
