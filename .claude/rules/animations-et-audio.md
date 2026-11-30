---
paths:
  - "src/scripts/**"
  - "src/components/**"
  - "public/audio/**"
  - "docs/credits.md"
---

# Animations et audio

## Animations (canvas, sprites)

- Une seule boucle `requestAnimationFrame` par calque animé, avec un pas de temps (`delta`) : la vitesse ne dépend pas de la fréquence de l'écran. Toujours passer par `demarrerBoucle()` (`src/scripts/scene/boucle.js`), qui borne le delta et s'arrête quand l'onglet est caché (`visibilitychange`) puis reprend sans à-coup.
- Logique d'animation (positions, naissances, réglages) dans `src/scene/` en fonctions pures testées ; le dessin seul dans `src/scripts/`. Tirages aléatoires par `creerTirage()` (`src/scene/tirage.js`).
- Canvas : pixels entiers (`fillRect` de 1 × 1, `Math.round`), `imageSmoothingEnabled = false`, **aucune transparence** (`globalAlpha`, `rgba`) : un mélange sortirait de la palette.
- Pluie : réglages par couche dans `COUCHES_DE_LA_PLUIE` (`src/scene/pluie.js`), dessinées dans l'ordre (lointaine puis proche) ; mouvement réduit par `reglagesDeLaPluie(true, couche)` (40 % des gouttes, moitié de la vitesse).
- `prefers-reduced-motion: reduce` : animations réduites (pluie plus lente et clairsemée, pas d'éclair), jamais supprimées au point de casser la scène.
- Le canvas dessine en 320 × 180 ; la mise à l'échelle est faite par le CSS, pas par le contexte 2D.
- Niveaux de la pluie, dans l'ordre : simple → deux couches (parallaxe, **fait**) → gouttes sur la vitre → bonus. Ne pas sauter d'étape.
- Ce qui ne bouge pas (halo de la lampe) est dessiné une seule fois, sans boucle.

## Audio

- Rien ne joue avant un geste du visiteur (clic sur la radio) : `AudioContext` créé ou repris à ce moment-là.
- Sons d'ambiance (pluie) **générés** en Web Audio API (bruit filtré) plutôt qu'en fichiers.
- Musique : uniquement des pistes sous **licence libre (CC0 ou équivalent)**, licence vérifiée et notée dans `docs/credits.md` (titre, auteur, licence, lien) **avant** d'ajouter le fichier. Agent `verificateur-licences`.
- Fichiers audio dans `public/audio/`, en Opus/OGG ou MP3 compressés, chargés à la demande (pas au chargement de la page).
- Volume réglable, et coupure franche possible.
