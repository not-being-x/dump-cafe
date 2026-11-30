---
name: nouvel-objet
description: Branche un nouvel objet interactif sur la scène (radio, horloge, tasse, laptop, tableau noir, lampadaire…) - sprite et coordonnées dans le repère 320 × 180, composant Astro, module JS, survol repérable, accès clavier, état inactif « fermé pour travaux », tests et recette. À utiliser dès qu'on ajoute ou active un objet du décor.
argument-hint: "<objet> [ce qu'il fait]"
---

# Nouvel objet : $ARGUMENTS

Lire d'abord `.claude/rules/scene.md`, `.claude/rules/animations-et-audio.md` et la partie concernée de `VISION.md`.

1. **Cadrer** : ce que fait l'objet au clic, son ou ses états (repos, survol, actif, inactif), le panneau éventuel. Si `VISION.md` ou `docs/questions-ouvertes.md` laisse un point ouvert, demander à Romain.
2. **Sprite** :
   - export Aseprite (PNG + JSON) dans `src/assets/objets/<objet>.*` s'il existe ;
   - sinon un rectangle provisoire de la palette, aux coordonnées de `VISION.md` (« Disposition bureau »), marqué `// À trancher : sprite définitif`.
3. **Composant** `src/components/objets/<Objet>.astro` : un `<button class="objet objet--<objet>">` positionné en pixels de la scène (`left`, `top`, `width`, `height` issus du JSON), `aria-label` en français, ajouté dans `calque--objets` de `Scene.astro`.
4. **Survol** : léger contour ou scintillement (classe commune `.objet`), curseur pointeur, focus clavier visible.
5. **Comportement** `src/scripts/objets/<objet>.js` : une fonction `brancher<Objet>(element)` appelée depuis le composant. Logique pure séparée (fonctions exportées) pour être testée.
6. **Objet inactif** : `data-etat="travaux"`, bulle « fermé pour travaux » au survol, aucun effet au clic.
7. **Tests** : `tests/<objet>.test.js` pour la logique pure.
8. **Mobile** : noter si l'objet passe dans la barre de contrôle en portrait (`VISION.md`, « Mobile »).
9. **Recette** : ajouter « Tester <objet> » dans le skill `lancer` (section 5).
10. **Vérifier** : `npm test`, `npm run validate`, agent `gardien-de-la-scene` sur le changement ; `verificateur-licences` si un son ou un asset tiers est ajouté.
11. **Commit** : proposer à Romain un message d'une ligne, `feat(<objet>): …`, et les commandes à taper.
