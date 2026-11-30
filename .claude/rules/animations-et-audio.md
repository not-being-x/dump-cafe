---
paths:
  - "src/scripts/**"
  - "src/components/**"
  - "public/audio/**"
  - "docs/credits.md"
---

# Animations et audio

## Animations (canvas, sprites)

- Une seule boucle `requestAnimationFrame` par calque animé, avec un pas de temps (`delta`) : la vitesse ne dépend pas de la fréquence de l'écran.
- La boucle s'arrête quand l'onglet est caché (`visibilitychange`) et reprend sans à-coup.
- `prefers-reduced-motion: reduce` : animations réduites (pluie plus lente et clairsemée, pas d'éclair), jamais supprimées au point de casser la scène.
- Le canvas dessine en 320 × 180 ; la mise à l'échelle est faite par le CSS, pas par le contexte 2D.
- Niveaux de la pluie, dans l'ordre : simple → deux couches (parallaxe) → gouttes sur la vitre → bonus. Ne pas sauter d'étape.

## Audio

- Rien ne joue avant un geste du visiteur (clic sur la radio) : `AudioContext` créé ou repris à ce moment-là.
- Sons d'ambiance (pluie) **générés** en Web Audio API (bruit filtré) plutôt qu'en fichiers.
- Musique : uniquement des pistes sous **licence libre (CC0 ou équivalent)**, licence vérifiée et notée dans `docs/credits.md` (titre, auteur, licence, lien) **avant** d'ajouter le fichier. Agent `verificateur-licences`.
- Fichiers audio dans `public/audio/`, en Opus/OGG ou MP3 compressés, chargés à la demande (pas au chargement de la page).
- Volume réglable, et coupure franche possible.
