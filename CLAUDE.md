# dump-cafe — contexte du projet

Site perso et projet fun de Romain, en ligne sur **https://var-dump.dev** (alwaysdata, offre Plus) depuis la 1.0.0. Un **café de nuit en pixel art** : on y pose son navigateur pour travailler au calme, vue sur une rue de nuit sous la pluie, musique lofi, tasse fumante. Pas de visée commerciale ni de SEO.
La vision complète est dans `VISION.md` (texte de Romain, fait foi).

## Où trouver quoi

- `VISION.md` : la vision, la feuille de route V1/V2/V3, la direction artistique, l'hébergement.
- `docs/` (index : `docs/README.md`) : plan par étapes (`conception/plan.md`), décisions (`decisions/`), avancement (`journal.md`), questions en suspens (`questions-ouvertes.md`), licences (`credits.md`).
- `.claude/rules/` : consignes chargées selon les fichiers touchés (scène, pixel art et assets, animations et audio, PHP, git et versions, documentation, nommage et commentaires).
- `.claude/agents/` : `gardien-de-la-scene`, `auditeur-securite`, `verificateur-licences`.
- `.claude/skills/` : `lancer`, `nouvel-objet`, `trancher`, `fin-etape`.
- `.claude/scripts/` : hooks (protection des `.env`, `php -l`, ESLint).
- `scripts/` : `validate.sh` (même validation en local et en CI), `release.mjs` et `changelog.mjs`, hook git `commit-msg`.
- `.github/workflows/ci.yml` : CI/CD (voir « Versions et CI »).

## Principes (importants)

- **La scène est le site.** Une seule page ; chaque fonctionnalité est un objet cliquable du décor (radio → son, horloge → Pomodoro, tableau noir → liens, laptop → défis). Jamais de section HTML ajoutée. Seule exception : le petit lien GitHub en haut à gauche de l'écran (décision 0013).
- **Repère de la composition** : paysage 320 × 180 (bureau) ou portrait 180 × 320 (téléphone tenu droit, décision 0014) ; tout se place en pixels de la scène ; le conteneur est agrandi d'un facteur **entier** (`src/scripts/scene/echelle.js`, `--echelle`), `image-rendering: pixelated` (décision 0003) ; autour, le décor se prolonge jusqu'aux bords de l'écran (mur, table), placé par des décalages entiers (décision 0004).
- Calques : mur → lumière (halo, canvas dessiné une fois) → extérieur → pluie (canvas, deux couches), ou vitre WebGL à leur place → décor fixe → lueurs WebGL → objets interactifs → vapeur WebGL.
- Lumière et ombre **par tramage** de la palette, jamais par transparence : zones pleines et frange en damier loin des bords (lumière de la lampe), lignes horizontales près des bords (plafond, bas de la table).
- **Pénombre** (décision 0006) : mur `ardoise`, lumière en faisceau `vieux-rose` puis `prune` fondu en damier autour de la lampe ; la lampe et la fenêtre sont les seules sources claires, le reste est dans l'ombre avec un bord chaud côté lampe.
- **Palette EQUPIX 15** (15 couleurs, Lospec) : seules couleurs autorisées, depuis `src/styles/_palette.scss` (sprites Aseprite compris).
- Objets repérables au survol, utilisables au clavier ; un objet pas encore actif dit « fermé pour travaux ».
- **Léger** : JS vanilla, aucun framework ; sons générés en Web Audio quand c'est possible ; assets optimisés.
- Musique et sons d'ambiance en **CC0 ou CC BY avec crédit visible dans la scène** (décisions 0008 et 0009), jamais NC, ND, SA ni licence maison. Tout est noté dans `docs/credits.md` avant l'ajout.
- **Pas de panneau aux pixels de la scène** : l'objet est la commande, les indications sont en interface fine, pixels deux fois plus fins (décision 0007).
- Aucune exécution de code d'un visiteur côté serveur. Pas de base de données en V1.
- **Content-Security-Policy** (décision 0020) dans `public/.htaccess` : tout depuis le site, `wasm-unsafe-eval` pour PHP, styles en ligne seulement ; une nouvelle source se justifie dans la décision et se teste sous l'en-tête.
- `localStorage` toujours dans un `try/catch`, jamais pour des données importantes.

## Stack (décidée, décision 0001)

- **Astro 7** en sortie statique, **SCSS**, **JS vanilla** ; `<canvas>` et **Web Audio API**.
- **PHP 8.5** pour le dynamique léger, dans `public/` (`coffee.php` → `/coffee` en 418 via `.htaccess`).
- Node 24 (`.nvmrc`). Outils : `astro check` (TypeScript 6, vérifie aussi le JS), ESLint, Vitest (`tests/`).
- En local, sur macOS, sans Docker : `npm run dev` (Astro, plus `php -S` sur `public/` vers lequel Astro relaie les `.php`, `scripts/dev.mjs`) ; `php -S` sur `dist/` pour tester le build (skill `lancer`).

## Structure

```text
src/pages/index.astro        la page unique
src/pages/version.txt.js     /version.txt, lu par la CI après déploiement
src/pages/favicon.ico.js, favicon.svg.js, apple-touch-icon.png.js  icônes générées au build depuis la tasse de la scène (src/scene/favicon.js, encodage PNG et ICO dans src/construction/icones.js)
src/scene/                   données et logique pure : tableau.js (favoris, heure, progression), composition.js (composer, PAYSAGE, PORTRAIT), placement.js (placer), appui-long.js, pomodoro.js (minuteur), cafes.js (compteur), musique.js (MORCEAUX, stations, file de lecture), texte.js (largeurs Silkscreen), palette.js, disposition.js (FENETRE, MUR, TABLE, DECOR, OBJETS), exterieur.js (ville générée), pluie.js (deux couches), lumiere.js (lampe, cône et lueur), formes.js (dessinDepuisGrille, ellipses, trapèzes, ombre en diagonale en motifs SVG), tramage.js, tirage.js
src/components/Scene.astro   la scène et ses calques
src/components/Rectangles.astro  rectangles de la palette en SVG net (formes provisoires)
src/components/objets/       Objet.astro (générique), puis un composant par objet qui en a besoin
src/scene/effets/            logique pure des effets : gouttes.js, ville.js, lumiere-vivante.js, vapeur.js (café servi)
src/scripts/scene/           mise à l'échelle et choix de la composition (echelle.js), démarrage et relance (demarrer-la-scene.js), boucle d'animation
src/scripts/webgl/           programme.js (WebGL 1 sans bibliothèque)
src/scripts/effets/          effets.js (boucle commune, repli), vitre.js, lueurs.js, vapeur.js
src/scripts/objets/          un module de comportement par objet (radio.js, horloge.js, tableau.js, tasse.js), appui-long.js, commandes.js, travaux.js
src/scripts/audio/           graphes Web Audio (contexte.js partagé, pluie.js, musique.js, clochette.js)
src/scripts/preferences.js   localStorage protégé (try/catch)
src/styles/                  main.scss, _palette.scss (seules couleurs autorisées)
src/assets/                  exports Aseprite (PNG + JSON de coordonnées), polices/ (Silkscreen)
public/                      coffee.php, cafes.php (compteur), anilist.php, _commun.php (jamais servi), .htaccess, audio/ (pluie-vitre.ogg, musique/*.opus)
tests/                       Vitest (logique pure)
defis/                       modèles paramétrés du Daily PHP (modeles.mjs), lus par scripts/defis.mjs
src/data/defis.json          défis du jour générés d'avance (npm run defis), commités
```

## Ce qui existe déjà

- **Étape 1 (socle) faite, v0.1.0** : configuration Claude, docs, CI/CD, squelette Astro (scène au facteur entier), `/coffee` en 418, `/version.txt`.
- **Étape 2 (scène statique) faite** : palette EQUPIX 15 ; décor et objets en rectangles de la palette (SVG rendu au build) aux coordonnées de `src/scene/disposition.js` ; ville de nuit générée à graine fixe, découpée à la vitre ; les cinq objets (radio, horloge, tableau, laptop, tasse) en boutons « fermé pour travaux » (contour ambre, bulle en Silkscreen 8 px, clavier). Détail : `docs/journal.md`.

- **Étape 3 (pluie niveau 1) faite** : environ 120 gouttes de 3 à 6 px en biais (1 pour 4), `menthe` et `bleu-acier`, sur le canvas découpé à la vitre ; logique pure dans `src/scene/pluie.js`, dessin dans `src/scripts/scene/pluie.js`, boucle commune `demarrerBoucle()` (`src/scripts/scene/boucle.js`, pause onglet caché) ; mouvement réduit : 40 % des gouttes, moitié de la vitesse.

- **Plein écran** (30/11/2026, décision 0004) : la scène reste au facteur entier, le mur et la table se prolongent jusqu'aux bords (`cadrerLaScene()`, `degradeDuProlongement()`).

- **Ambiance** (30/11/2026, retours visuels reçus par Romain) : lampe de bureau sur la table à droite de la tasse (`LAMPE`, rien devant la vitre), lumière en zones (voir « Pénombre »), flaque de lumière sur le plateau, reflets ; plafond assombri ; table avec moulure et ombre vers le bas ; **pluie niveau 2** (couche lointaine `bleu-acier` lente, couche proche `sarcelle` rapide) ; premier rang d'immeubles varié (couleurs, arêtes, toits) ; laptop avec écran et clavier, plante avec feuilles.

- **Pénombre** (30/11/2026, troisième retour visuel) : mur `ardoise`, lumière de la lampe en faisceau (`vieux-rose` près de l'ampoule, `prune` qui s'atténue vers la table, bords fondus en damier, `LUMIERE`), plateau `vieux-rose` réchauffé sous la lampe, radio, horloge, tableau et étagère assombris avec un bord chaud, plante en ellipses (`src/scene/formes.js`) ; laptop aux proportions naturelles (dalle proche du 16:10, corps `encre`, vu de face à hauteur de table comme les autres objets : écran, charnière, base par la tranche, sans clavier visible) qui passe franchement devant le bas de la fenêtre ; ombre du tableau en diagonale depuis le coin haut-droit (paliers tramés, motifs SVG) ; lueur bleutée de l'écran sur le clavier et la table ; reflets orange sur la tasse et le laptop.

- **Étape 4a (radio : la pluie) faite** : la radio est le premier objet actif et sa propre commande (décision 0007) : clic pour allumer (`aria-pressed`), molette ou flèches pour le volume (1 à 5, retenu par `src/scripts/preferences.js`) ; indicateur de volume, notes et mention d'attribution en **interface fine** (`.interface-fine`, `--echelle-interface`, pixels deux fois plus fins) ; vraie pluie enregistrée `public/audio/pluie-vitre.ogg` (InspectorJ, CC BY 4.0, décision 0008) lue en Web Audio en boucle fondue, pluie générée en repli (`src/scripts/audio/pluie.js`) ; contexte audio créé au premier clic, suspendu à l'extinction.

- **Étape 4b (radio : le lofi) faite** : stations au clic (éteinte → pluie → lofi → pluie + lofi), molette ou flèches pour le volume, double-clic ou N pour le morceau suivant ; 15 morceaux dans `public/audio/musique/` (Opus 96 kb/s, `MORCEAUX` de `src/scene/musique.js`) lus en flux (`src/scripts/audio/musique.js`), enchaînés au hasard sans répétition ; la pluie garde son volume quand le lofi joue avec elle ; bloc `.radio__credits` en interface fine : station, pluie, morceau en cours avec liens (décision 0009).

- **Effets WebGL** (30/11/2026, décision 0010) : le dessin reste en palette, les calques d'effets peuvent fondre. WebGL 1 sans bibliothèque (`src/scripts/webgl/programme.js`), une boucle commune `demarrerLesEffets()` (`src/scripts/effets/effets.js`) avec repli effet par effet ; logique pure dans `src/scene/effets/` (gouttes, ville vivante, lumière vivante). `calque--vitre` (ville vivante et pluie en texture, gouttes qui réfractent, buée, éclair rare et doux) remplace l'extérieur SVG et la pluie 2D ; `calque--lueurs` (`screen`) : lampe qui vacille et respire, écran qui scintille ; `calque--vapeur` : vapeur du café (`VAPEUR`). Mouvement réduit : ni éclair ni vacillement.

- **Étape 5 (horloge Pomodoro) faite** : l'horloge est la commande (clic : démarrer, pause, reprendre ; double-clic ou R : remise à zéro) ; logique pure `src/scene/pomodoro.js` (heure de fin, rattrapage après une absence, état relu et validé) ; 25/5 min, pause longue de 15 min tous les 4 cycles, enchaînés ; aiguille en 8 positions (`AIGUILLES_DE_L_HORLOGE`), minuteur en interface fine (`MINUTEUR_DE_L_HORLOGE`), titre de l'onglet ; clochette de porte de café à chaque fin de phase (`src/scripts/audio/clochette.js`, générée en Web Audio, retenue par Romain) ; un seul `AudioContext` partagé et retenu par qui joue (`src/scripts/audio/contexte.js`) ; la radio n'est pas touchée.

- **Étape 7 (petits bonus) faite** : petit logo GitHub (Octicons, MIT) en haut à gauche de l'écran, hors de la scène (`src/components/LienGithub.astro`, `LIEN_GITHUB` dans `src/scene/liens.js`, décision 0013), lien `rel="me"` et `<link rel="me">` ; tasse active : un clic sert un café (`src/scripts/objets/tasse.js`), total commun gardé par `public/cafes.php` (route `/cafes`, fichier plat `DEPLOY_PATH/donnees/cafes.json` hors des versions, `flock`, un café par 20 s, refus hors du site, HMAC salé sans IP en clair, décision 0011), affiché en permanence sur l'**ardoise du comptoir** posée entre le laptop et la tasse (`ARDOISE_DU_COMPTOIR`, craie en interface fine, `totalPourLArdoise`) ; événement `cafe-servi` qui ravive la vapeur (`densiteDeLaVapeur`).

- **Étape 8 (mobile) faite** : deux compositions des mêmes sprites (`composer()`, `src/scene/composition.js`) : paysage 320 × 180 et portrait 180 × 320 (fenêtre en haut, étagère à gauche, tableau à droite au-dessus de la lampe, table en bas) ; `choisirComposition()` prend le plus grand facteur entier, `cadrerLaScene()` pose `[data-composition]` et émet `composition-changee` ; décor et ville rendus par composition, objets et interface fine une seule fois placés par `placer()` ; canvas et effets relancés à la rotation sans couper la musique ni le minuteur ; au toucher, tap immédiat et appui long pour les commandes (radio : volume, morceau suivant, crédits ; horloge : remise à zéro), bulle des objets en travaux au tap (décision 0014).

- **V2 (tableau noir) faite** : un clic zoome sur le tableau (`cadrageSurUnObjet('tableau')`, facteur multiple de 4, craie à `--echelle-fine`, `data-zoom-sur`, zoom modal commun `brancherZoomModal` : reste de la scène `inert`, dialogue modal, Échap) ; heure et date, recherche DuckDuckGo (nouvel onglet), favoris (`src/scene/tableau.js`, `localStorage` protégé, http(s) seulement), séries AniList de Romain (`notBeingX`) par `public/anilist.php` (cache 10 min), code PHP commun dans `public/_commun.php` (décision 0015).

- **Laptop** : le code s'écrit et défile sur l'écran (`src/scene/code-du-laptop.js`, figé en mouvement réduit, 1.3.0) ; **V3 Daily PHP** (décision 0016) : un clic zoome sur l'écran (`ZOOMS.laptop`, multiple de 8, 336 × 224 pixels d'écran, police **Departure Mono** 11 px sur l'écran seulement) ; « que va afficher ce code ? » en 3 essais, date locale, série et historique en `localStorage` protégé, copie du résultat sans la réponse (`src/scene/daily-php.js`, `src/scripts/objets/daily-php.js`) ; défis générés d'avance par `npm run defis` (`scripts/defis.mjs`, modèles dans `defis/modeles.mjs`, exécutés par `php -n`) dans `src/data/defis.json`, commité, chargé au premier clic ; la CI vérifie qu'ils sont à jour et qu'il en reste 60 jours au moins.

- **Daily PHP interactif** (décision 0017) : PHP 8.5 en WebAssembly (`php-wasm` 0.2.0 épinglé, copié au build par `scripts/copier-php-wasm.mjs` dans `public/php-wasm/`, ignoré par git, licences dans `licences/php-wasm/`), exécuté dans un Web Worker (`src/scripts/php/`, délai de 3 s, moteur chargé au premier « exécuter ») ; familles « crée une fonction » et « corrige le bug » en alternance (« que va afficher ? » retiré, décision 0019), 50 modèles dans `defis/modeles.mjs`, chacun avec un niveau ; difficulté qui monte dans la semaine (`niveauDuJour`, décision 0021) ; jours publiés gelés (`DERNIER_JOUR_FIGE` dans `scripts/defis.mjs`, **à avancer à chaque release qui change le tirage**) ; lanceur de tests commun au générateur et au navigateur (`src/scene/tests-php.js`).

- **IDE du laptop** (décision 0018) : l'écran zoomé est un IDE en texte natif (surface à la taille de la dalle zoomée, réduite de 1/échelle ; plein écran sous 560 × 360 px) ; CodeMirror 6 et `@lezer/php` (`src/scripts/ide/editeur.js`, chargé à l'ouverture, environ 140 Ko en gzip), thème proche de JetBrains (`src/scripts/ide/couleurs.js`, `src/styles/_ecran-ide.scss`, seule exception à la palette), JetBrains Mono sans ligatures ; ligne en erreur surlignée (`src/scene/ide.js`) ; avis MIT servis dans `/licences-ide.txt` (`scripts/copier-licences-ide.mjs`).

- **Dessins enrichis** (01/12/2026) : objets écrits en grilles de caractères (`dessinDepuisGrille`, un caractère par pixel, légende de couleurs de la palette) ; radio, horloge, tasse redessinées ; tableau (craie effacée, rebord), étagère (consoles, livres), lampe (abat-jour arrondi, pied articulé) détaillés ; lueur de l'écran plus présente dans le shader des lueurs (halo, flaque sur le plateau, reflet sur la vitre, `changementDePage`), réglée par `LUEUR_DE_L_ECRAN` et toujours moins vive que la lampe.

## Étapes (détail : `docs/conception/plan.md`)

1. Socle → 0.1.0 (**fait**)
2. Scène statique (**faite**)
3. Pluie niveau 1 → 0.2.0 (**faite**, release à publier)
4. Radio : 4a pluie (**faite**), 4b lofi (**faite**) → 0.3.0
5. Horloge Pomodoro (**faite**) → 0.4.0
6. Tasse fumante (**vapeur faite**), laptop et tableau noir « fermé pour travaux »
7. Petits bonus (**faits** : lien GitHub, cafés servis sur l'ardoise) → 0.5.0
8. Mobile portrait (**fait**) → 0.6.0
9. Mise en ligne sur var-dump.dev → 1.0.0 (**faite** le 01/12/2026 : https://var-dump.dev)

Après : V2 (tableau noir) **faite** → 1.1.0 ; dessins enrichis → 1.2.0 ; code qui défile → 1.3.0 ; V3 Daily PHP « que va afficher ? » → 1.4.0 ; Daily PHP interactif (WebAssembly) → 1.5.0 ; IDE du laptop → 1.6.0 ; défis seulement interactifs, 30 modèles, CI sans scripts d'installation → 1.7.0 ; ligatures coupées, AniList, CSP → 1.8.0 ; 50 modèles et difficulté dans la semaine → 1.9.0 ; sprites définitifs plus tard.

## Questions ouvertes (à demander à Romain, ne pas inventer)

Liste complète et étape bloquée : `docs/questions-ouvertes.md`. Les plus proches : le minuteur oublié pendant une longue absence (étape 5). Une réponse s'enregistre avec le skill `trancher`.

## Versions et CI

- Branches : `dev` (travail) et `prod` (releases). Commits en Conventional Commits : type anglais, description française (`feat(pluie): animer la pluie sur le canvas`).
- SemVer : 0.1.0 à la première release (le socle), 1.0.0 à la mise en ligne sur var-dump.dev. `npm run release:patch|minor|major` sur `prod` uniquement, puis ramener le commit de release sur `dev` (`git merge --ff-only prod`).
- CI : `dev` → validate + build ; `prod`/PR → + test (Vitest, test de fumée) ; tag → + GitHub Release, déploiement rsync sur alwaysdata (`/home/vardump/dump-cafe`, hors de `www/`, lien `current`), vérification sur https://var-dump.dev, rollback. Secrets de déploiement dans l'environnement `production`, réservé aux tags `v*.*.*` (précision du 01/12/2026 dans la décision 0002).
- **Claude ne commite et ne pousse jamais** : il donne à Romain les commandes à taper et un message de commit d'une ligne.
- `npm run validate` et `npm test` avant de pousser. Détail : `.claude/rules/git-et-versions.md`.

## Conventions

- Code : des noms explicites plutôt que des commentaires ; un commentaire seulement si nécessaire, court et en français (`.claude/rules/nommage-et-commentaires.md`).
- Langue : français pour les textes de la scène, les messages et la documentation ; vocabulaire de la scène en français dans le code (`scene`, `calque`, `pluie`, `tasse`).
- Secrets : aucun pour l'instant ; jamais de `.env` lu, affiché ou commité. Les secrets de déploiement vivent dans GitHub.
