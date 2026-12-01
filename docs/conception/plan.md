# Plan de développement

Les étapes, dans l'ordre. Chaque étape se clôt avec le skill `fin-etape` ; celles marquées d'une version donnent une release. La vision complète est dans [`VISION.md`](../../VISION.md).

## V1 — Le café chill

| # | Étape | Contenu | Version | État |
| --- | --- | --- | --- | --- |
| 1 | Socle | `CLAUDE.md`, `.claude/`, `docs/`, CI/CD, squelette Astro (scène vide au facteur entier), `/coffee` en 418, `/version.txt` | 0.1.0 | fait |
| 2 | Scène statique | Palette EQUPIX 15 (tranchée) ; extérieur, fenêtre, plante, étagère, table en rectangles de la palette aux coordonnées de la disposition bureau ; les cinq objets en « fermé pour travaux » (classe commune `.objet` : survol, focus, bulle) ; ville générée à graine fixe | — | fait |
| 3 | Pluie | Pluie simple sur le canvas (niveau 1) : ~120 gouttes en biais, pause onglet caché, mouvement réduit | 0.2.0 | fait |
| 4a | Radio : la pluie | La radio est la commande (clic, molette, flèches ; décision 0007), indicateur de volume et notes en interface fine ; vraie pluie enregistrée (InspectorJ, CC BY 4.0, mention au survol ; décision 0008), pluie générée en repli | — | fait |
| 4b | Radio : le lofi | Stations au clic (pluie, lofi, pluie + lofi), 15 morceaux (Purrple Cat City Nights, Coffee Jazz Lofi, 3 HoliznaCC0) en Opus lus en flux, enchaînement aléatoire, morceau suivant (double-clic, N), crédits visibles du morceau en cours (décision 0009) | 0.3.0 | fait |
| 5 | Horloge Pomodoro | L'horloge est la commande (clic : démarrer, pause, reprendre ; double-clic ou R : remise à zéro) ; 25/5 min, pause longue de 15 min tous les 4 cycles, enchaînés ; aiguille en 8 positions, minuteur en interface fine, titre de l'onglet ; clochette de porte de café à chaque fin de phase ; état gardé (`localStorage` protégé) | 0.4.0 | fait |
| 6 | Tasse et objets en travaux | Vapeur animée (**faite** en WebGL, décision 0010) ; laptop et tableau noir « fermé pour travaux » au survol (déjà en place) | — | en partie faite |
| 7 | Petits bonus | Petit lien GitHub en haut à gauche de l’écran (`rel="me"`, décision 0013) ; tasse active : cafés servis à tous, total sur une ardoise du comptoir, compteur en PHP dans un fichier plat hors des versions (décision 0011), vapeur ravivée | 0.5.0 | fait |
| 8 | Mobile portrait | Composition portrait 180 × 320 des mêmes sprites, choisie selon l'écran et changée sans rechargement ; tap immédiat, appui long pour les commandes secondaires (volume, morceau suivant, crédits, remise à zéro) ; crédits accessibles au toucher (décision 0014) | 0.6.0 | fait |
| 9 | Mise en ligne | Offre Plus, var-dump.dev en HTTPS, secrets de déploiement dans l'environnement `production`, dossier hors de `www/`, déploiement et vérification par la CI ; sprites définitifs (Aseprite) reportés après la V1 | 1.0.0 | fait, en ligne le 01/12/2026 |

Les sprites dessinés à la main remplacent les rectangles au fil des étapes, sans attendre l'étape 9.

## Après la V1

- **Pluie enrichie** : deux couches (parallaxe, **fait le 30/11/2026**, en avance) → gouttes sur la vitre → bonus (fenêtres qui s'allument, lampadaire qui grésille, éclair rare) : **fait le 30/11/2026** en WebGL (décision 0010).
- **Effets WebGL** (fait le 30/11/2026, décision 0010) : vitre vivante, vapeur du café, lampe qui vacille et respire, écran qui scintille. Le code s'écrit et défile sur l'écran du laptop (fait le 01/12/2026, `src/scene/code-du-laptop.js`).
- **Ambiance** (fait le 30/11/2026) : lampe de bureau, pénombre (décision 0006), ombres du plafond et de la table, ville et objets enrichis, laptop aux proportions naturelles. Phase visuelle close.
- **Phase suivante voulue par Romain** : shaders et effets animés, dont la vapeur et la fumée au-dessus du café (avec l'étape 6, tasse fumante).
- **V2 — Page de démarrage** via le tableau noir : horloge, recherche, liens favoris, « currently watching » (API GraphQL publique d'AniList). **Faite le 01/12/2026** (décision 0015) : zoom à facteur multiple de 4 et craie, favoris dans le navigateur, AniList par `public/anilist.php` avec cache ; pseudo AniList à renseigner. Release 1.1.0.
- **V3 — Daily PHP** (décision 0016) via le laptop : « que va afficher ce code ? » fait le 01/12/2026, réponses calculées d'avance par PHP 8.5, zoom sur l'écran, série dans le navigateur. Interactif fait le 01/12/2026 (décision 0017) : PHP 8.5 en WebAssembly dans un Web Worker, « crée une fonction », « corrige le bug », bac à sable.
