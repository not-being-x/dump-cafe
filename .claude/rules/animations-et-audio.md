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
- **Effets WebGL** (décision 0010) : WebGL 1 sans bibliothèque (`src/scripts/webgl/programme.js`), un module par effet dans `src/scripts/effets/`, tous dans la boucle commune `demarrerLesEffets()` (`src/scripts/effets/effets.js`). Chaque effet a un **repli** (le calque tramé qu'il remplace, ou rien s'il s'ajoute) et passe par `changerDeMouvement`. Rendu à la taille de la composition ; les effets reçoivent la composition et sont arrêtés puis relancés quand elle change (`demarrerLaScene`, `src/scripts/scene/demarrer-la-scene.js`). Éclair : 2 à 5 min d'écart, moins de 300 ms, plafonné, jamais en mouvement réduit.
- Canvas 2D : pixels entiers (`fillRect` de 1 × 1, `Math.round`), `imageSmoothingEnabled = false`, **aucune transparence** (`globalAlpha`, `rgba`) : un mélange sortirait de la palette.
- Pluie : réglages par couche dans `COUCHES_DE_LA_PLUIE` (`src/scene/pluie.js`), dessinées dans l'ordre (lointaine puis proche) ; mouvement réduit par `reglagesDeLaPluie(true, couche)` (40 % des gouttes, moitié de la vitesse).
- `prefers-reduced-motion: reduce` : animations réduites (pluie plus lente et clairsemée, pas d'éclair), jamais supprimées au point de casser la scène.
- Le canvas dessine à la taille de la composition (320 × 180 ou 180 × 320) ; la mise à l'échelle est faite par le CSS, pas par le contexte 2D.
- Niveaux de la pluie, dans l'ordre : simple → deux couches (parallaxe, **fait**) → gouttes sur la vitre → bonus. Ne pas sauter d'étape.
- Ce qui ne bouge pas (halo de la lampe) est dessiné une seule fois, sans boucle.

## Audio

- Rien ne joue avant un geste du visiteur (clic sur la radio) : `AudioContext` créé ou repris à ce moment-là.
- Sons d'ambiance (décision 0008) : enregistrement **CC0, ou CC BY avec une mention visible dans la scène** (auteur, source, licence, modifications, avec liens) ; un son généré en Web Audio sert de **repli** si le fichier manque ou ne se décode pas.
- Musique (décision 0009) : **CC0 ou CC BY**, jamais NC, ND, SA ni licence maison ; licence vérifiée (agent `verificateur-licences`), puis ligne dans `docs/credits.md`, puis fichier dans `public/audio/musique/` (Opus 96 kb/s), puis entrée dans `MORCEAUX` (`src/scene/musique.js`). Le morceau en cours a toujours un **crédit visible** (bloc `.radio__credits`). Un test refuse un morceau sans fichier ou sans ligne de crédits.
- Musique lue **en flux** par un élément `<audio>` branché sur le graphe (`createMediaElementSource`, `src/scripts/audio/musique.js`), jamais décodée entière en `AudioBuffer` ; enchaînement aléatoire sans répétition (`creerFileDeLecture`, `morceauSuivant`).
- Fichiers audio dans `public/audio/`, en **Ogg (Vorbis ou Opus)** (pas de MP3 : son silence d'encodage fait un « clic » à chaque boucle), chargés à la demande (premier geste, jamais au chargement de la page), lus en **Web Audio** (`AudioBufferSourceNode`, `loop = true`) avec un fondu de boucle au chargement (`bouclerSansCouture`) : jamais `<audio loop>`.
- Volume réglable, et coupure franche possible.
- Graphe : un `GainNode` maître par son, réglé par `setTargetAtTime` (rampe courte, `CONSTANTE_DE_RAMPE_EN_SECONDES`) : jamais de saut de gain, qui claquerait. Un seul `AudioContext` pour toute la page (`src/scripts/audio/contexte.js`) : chacun le **retient** tant qu'il joue (`retenirLeContexte`, dans le geste) et le **libère** après sa rampe de coupure (`libererLeContexte`) ; il est suspendu quand plus personne ne le retient.
- Clochette du Pomodoro (`src/scripts/audio/clochette.js`) : clochette générée en Web Audio (trois tintements, partiels inharmoniques), retenue par Romain, sans fichier ; elle ne sonne que si un geste a déjà eu lieu (sinon la fin de phase reste visuelle et annoncée). Le minuteur compte depuis une heure de fin ; un `setInterval` n'y sert qu'à l'affichage, jamais à animer.
- Pluie : enregistrement `public/audio/pluie-vitre.ogg` (InspectorJ, CC BY 4.0), repli généré par les fonctions pures de `src/scene/radio.js` (`bruitBlanc`, `bruitRose`, `bruitBrun`) ; tout le graphe est dans `src/scripts/audio/pluie.js` (`creerSonDePluie`, asynchrone).
- Le son continue onglet caché (ambiance de travail) ; seule l'animation se met en pause.
- Préférences (volume) par `lirePreference` / `ecrirePreference` (`src/scripts/preferences.js`) : jamais d'autoplay, seule la valeur de réglage est retenue.
