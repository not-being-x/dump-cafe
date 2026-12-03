# Journal du projet

L'avancement, du plus récent au plus ancien. Une entrée par étape terminée ou par séance importante : ce qui a été fait, ce qui reste, les problèmes rencontrés.

## 03/12/2026 — Favicon en tasse de café

**Fait**

- Demande de Romain : la tasse de la scène en favicon.
- Générée au build depuis la grille de la tasse (`pixelsDuFavicon`, sans la couche « café servi », deux filets de vapeur fixes) : `favicon.ico` (16, 32 et 48 px en PNG), `favicon.svg` (net à toutes les tailles), `apple-touch-icon.png` (180 px sur fond `encre`, iOS remplissant la transparence en noir).
- Encodage PNG et ICO sans dépendance (`src/construction/icones.js`, `CompressionStream`) ; seule source : si la tasse change, le favicon suit.

## 03/12/2026 — 20 nouveaux modèles, difficulté dans la semaine

**Fait**

- Choix de Romain : PHP moderne avancé, pièges réels, mini-POO ; difficulté visible qui monte dans la semaine ; une vingtaine de modèles (décision 0021).
- 20 modèles :
  - 7 en PHP moderne : enum avec méthode et avec interface, callable `strtoupper(...)`, property hook, `private(set)`, `array_any` et `array_all`, `clone` avec propriétés ;
  - 7 pièges : flottants, `DateTime` mutable, `array_merge`, `json_decode`, `in_array` souple, `usort` faussé par des flottants, modulo négatif ;
  - 6 mini-POO : pile, panier, compte, `Argent`, `Countable`, `IteratorAggregate`.
- Niveau pour les 50 modèles, badge dans l'IDE, niveau dans le partage. Jours déjà publiés gelés jusqu'au 03/12/2026, vérifiés identiques.
- Vérifié dans le moteur WebAssembly (PHP 8.5.2), sous la CSP : 8 modèles, dont les fonctions de PHP 8.4 et 8.5, échouent avec le code de départ et réussissent avec la solution, sans violation.

## 03/12/2026 — Ligatures coupées, AniList, CSP

**Fait**

- IDE : ligatures de JetBrains Mono coupées (`=>`, `<=>`, `!==` tels qu'on les tape), à la demande de Romain.
- Tableau : pseudo AniList `notBeingX` ; vérifié en local, trois séries en cours remontent.
- CSP (décision 0020) dans `public/.htaccess`, testée sous l'en-tête exact (serveur Node local) : aucune violation sur la scène, la radio, l'horloge, la tasse, le tableau et l'IDE avec PHP ; la vérification en ligne l'exige.
- `restrict` sur la clé de déploiement : commandes données à Romain, à poser lui-même sur alwaysdata.

## 01/12/2026 — Défis seulement interactifs, 30 modèles, CI sans scripts d'installation

**Fait**

- Choix de Romain : plus de « que va afficher ? », puisque l'IDE exécute le code (décision 0019) ; plus de modèles de défis ; `npm ci --ignore-scripts` en CI.
- 16 nouveaux modèles : 10 « fonction » (enum, pipe, match, readonly, chiffres romains, anagrammes, mot le plus fréquent, aplatir, slug, parenthèses) et 6 « bug » (`==`, `?:`, référence `foreach`, `array_search`, prix arrondis, `sort`) ; les 30 sont utilisés sur les 400 jours.
- Écran allégé : plus de champ de sortie ni de bac à sable. Une ancienne partie « affiche » du jour repart en partie neuve, et la série est gardée.
- CI : les trois `npm ci` sans scripts d'installation, vérifiés sur une copie propre du dépôt (validate, tests, build avec copie du moteur PHP et des licences).

## 01/12/2026 — L'écran du laptop devient un IDE

**Fait**

- Choix de Romain : CodeMirror 6, thème proche de JetBrains, JetBrains Mono ; sortir du pixel art sur cet écran seulement (décision 0018).
- Barre de titre (fichier `defi-NNN.php`), barre d'outils (exécuter, solution, bac à sable, champ de sortie), éditeur, panneau « Run », barre d'état (Ln, Col).
- Texte natif : la surface fait la taille de la dalle zoomée et se réduit de 1/échelle ; environ 110 colonnes et 35 lignes en bureau ; plein écran sur les petits écrans.
- Vérifié sur le build servi par `php -S` : coloration, indentation automatique, accolades, ligne en erreur surlignée, Échap (d'abord la recherche, puis le zoom), lecture seule puis bac à sable, plein écran simulé, tableau intact.

**Problèmes rencontrés**

- La taille de l'écran était mesurée pendant qu'il était caché : on la calcule maintenant d'après la dalle.
- La grille de l'IDE décalait ses rangées quand l'énoncé est caché : passée en colonne souple.
- Les paquets CodeMirror n'ont aucun commentaire `@license` : les avis MIT sont générés au build dans `/licences-ide.txt`.

## 01/12/2026 — Daily PHP interactif : PHP 8.5 en WebAssembly

**Fait**

- Choix de Romain : hébergement chez nous ; familles « crée une fonction », « corrige le bug », bac à sable ; un défi par jour en alternance ; LGPL de libbcmath acceptée (décision 0017).
- Essai technique d'abord, avant de toucher au projet : `php-wasm` 0.2.0 fournit PHP 8.5.2 (`|>` compris) ; il tourne dans un Web Worker, une fois `document` et `window` définis vides ; chaque exécution repart d'un état neuf ; une boucle infinie est arrêtée en terminant le worker ; démarrage en 0,4 à 0,7 s une fois téléchargé.
- 8 modèles « fonction » et 6 « bug » ; attendus calculés par le vrai PHP avec le même lanceur que le navigateur ; défi #1 inchangé.
- Vérifié sur le build servi par `php -S` : fonction ratée puis réussie, bug réparé, boucle infinie coupée à 3 s, bac à sable.

**Problèmes rencontrés**

- `PhpWeb` touche `document` dans un worker, et le build pour worker n'est pas dans le paquet : contournement par deux variables vides.
- Un message envoyé au worker pendant son chargement était perdu : l'écouteur est maintenant posé avant tout `await`.
- Vite construit les workers en `iife`, sans `await` au niveau du module : le démarrage est dans une fonction.

## 01/12/2026 — Le laptop : code qui défile (1.3.0) et Daily PHP (V3)

**Fait**

- Le code s'écrit trait par trait sur l'écran du laptop et remonte quand l'écran est plein (`src/scene/code-du-laptop.js`), figé en mouvement réduit, en pause onglet caché et pendant le zoom.
- Daily PHP (décision 0016), choix de Romain :
  - « que va afficher ce code ? » d'abord ;
  - zoom sur l'écran du laptop ;
  - police Departure Mono, licence vérifiée par `verificateur-licences`, fichiers téléchargés avec l'accord de Romain.
- 14 modèles en PHP 8.5 moderne : `match`, pipe `|>`, enum, classe readonly, spread, `??`, comparaisons souples, `printf`, etc. 400 défis générés à partir du 01/12/2026, exécutés par `php -n`.
- Zoom généralisé : `cadrageSurUnObjet`, `ZOOMS`, `data-zoom-sur`, `--echelle-fine`, zoom modal commun `brancherZoomModal`, partagé avec le tableau. Le tableau a été revérifié dans Chrome.
- Vérifié sur le build servi par `php -S`, en bureau : zoom au facteur 24, focus sur le champ, un mauvais essai puis le bon, série, historique, Échap.

**Problèmes rencontrés**

- Silkscreen illisible pour le code (casse) : remplacée sur l'écran par Departure Mono.
- Le modèle « spread » plantait (argument positionnel après un dépliage) : corrigé ; la génération écarte tout code en erreur ou trop large pour l'écran.
- Le serveur de dev de Romain est resté bloqué sur une erreur de chargement pendant l'ajout des fichiers : à relancer.

## 01/12/2026 — Dessins enrichis et lueur de l'écran

**Fait**

- Choix de Romain : enrichir les dessins par le code plutôt que passer tout de suite à des sprites Aseprite.
- `dessinDepuisGrille` (`src/scene/formes.js`) : un objet s'écrit en grille de caractères (un caractère par pixel, une légende de couleurs de la palette), regroupée en rectangles pour `Rectangles.astro`.
- Radio, horloge et tasse redessinées en grilles, même taille et même place.
- Tableau : traces de craie effacée en pointillés, grain du cadre, rebord porte-craie avec craie et éponge.
- Étagère : sous-face, ombre tramée, consoles en équerre, pile de trois livres couchés (sous le minuteur en portrait).
- Lampe : abat-jour arrondi, pied articulé, interrupteur. Faisceau, flaque et lueur WebGL vérifiés identiques avant et après.
- Lueur de l'écran (shader des lueurs) : halo plus large, flaque bleutée sur le plateau, reflet sur la vitre, « page qui change » de temps en temps (`changementDePage`, constante en mouvement réduit). Réglages dans `LUEUR_DE_L_ECRAN` ; un test la garde moins vive que l'aura de la lampe.
- Ardoise du comptoir : pieds écartés, grain du bois.

**Reste**

- Pas de logo sur le laptop : vu de face, sa coque n'est pas visible.
- Sprites Aseprite plus tard, si Romain veut dessiner lui-même.

## 01/12/2026 — Ménage des commentaires

**Fait**

- Demande de Romain : retirer les commentaires inutiles, aucun dans le HTML ni le SCSS sauf s'il est indispensable. Trois passes, un commit chacune.
- Restent seulement les « pourquoi » que le code ne peut pas dire : contraintes de navigateur (audio dans le geste, minuteries en arrière-plan, `visibility` qui ne s'interpole pas), pièges (zoom en paliers entiers, limite d'uniformes de WebGL 1, double-clic), sécurité et licences (IP jamais en clair, `textContent`, crédits). Partis : paraphrases, en-têtes de modules, historique (« étape », « choix de… »), renvois aux décisions.

| Passe | Avant | Après |
| --- | --- | --- |
| SCSS | 45 | 5 |
| Composants `.astro` et HTML | 23 | 2 |
| JavaScript | 307 | 84 |
| PHP, `.htaccess`, CI, scripts, tests | 55 | 36 |

- Vérifié à chaque passe : build identique à la référence, hors commentaires HTML, commentaires et blancs des shaders, et fichiers PHP copiés tels quels ; `validate`, tests, test de fumée ; effets WebGL compilés dans Chrome.
- Règle `nommage-et-commentaires.md` complétée.

## 01/12/2026 — V2 : le tableau noir, page de démarrage

**Fait**

- Choix de Romain : zoom sur le tableau, favoris par défaut (GitHub) modifiables par chacun, ses séries AniList par le serveur, DuckDuckGo. Décision [0015](decisions/0015-tableau-noir-page-de-demarrage.md).
- Zoom : `cadrageDuTableau()` (facteur multiple de 4, tableau et cadre centrés, décalages entiers), pris en compte par `cadrerLaScene()` (`data-tableau-ouvert`, événement `tableau-ouvert-ou-ferme`) ; craie à `--echelle-craie` (surface fixe de 304 × 192) ; transition courte par paliers, instantanée en mouvement réduit ; traits décoratifs du tableau effacés quand il s'ouvre.
- `Tableau.astro` et `src/scripts/objets/tableau.js` : dialogue modal, reste de la scène et lien GitHub `inert`, focus sur la recherche puis retour au tableau ; Échap, clic à côté, « retour » ; heure et date (mises à jour toutes les 15 s) ; recherche DuckDuckGo dans un nouvel onglet ; favoris (ajouter, monter, descendre, retirer, par défaut) ; « en ce moment » (titre, épisode, lien AniList).
- `src/scene/tableau.js` (pur, testé) : `normaliserFavori` (http(s) seulement, refus de `javascript:` et `data:`), `ajouterFavori`, `retirerFavori`, `deplacerFavori`, `lireFavoris`, `formaterLHeure`, `formaterLaDate`, `ligneDeProgression`.
- `public/anilist.php` : GraphQL `MediaListCollection` (pseudo en variable), 5 s au plus, 10 séries, champs filtrés, cache de 10 min en 0600 dans `donnees/`, dernier cache servi si AniList tombe ; `public/_commun.php` partagé avec `cafes.php`, refusé par `.htaccess` ; route `/anilist` ; test de fumée étendu.
- Revues suivies :
  - `gardien-de-la-scene` : plus de transition CSS du zoom (un facteur intermédiaire n'est pas entier) ; à la demande de Romain, le zoom reste progressif mais par paliers entiers (`etapesDuZoom`, testée : facteurs et décalages entiers, montée sans répétition, centre qui glisse vers le milieu), la craie apparaissant au dernier palier ; la craie dans son propre calque (`TableauCraie.astro`, `calque--tableau`), le calque des objets entier et le lien GitHub rendus `inert` puis remis dans leur état ; le clic qui suit une fermeture au doigt est avalé (il tombait sur l'horloge ou la radio) ; au doigt, le focus va au tableau et non au champ (pas de clavier virtuel) ; Échap n'efface plus le tableau quand une recherche est en cours ; `aria-haspopup` et `aria-controls` ; l'heure reste en Silkscreen 8 px ; barre de défilement fine en craie ; 5 séries au plus ; surface de craie testée dans les deux compositions.
  - `auditeur-securite` : le cache AniList ne fait plus attendre les visiteurs pendant une panne (un seul rafraîchit, sans attente, au plus une tentative par minute, le dernier cache sinon) ; pas de redirection suivie, réponse bornée à 256 Ko ; écriture du cache vérifiée ; `.htaccess` ne refuse que `^_.*\.php$` ; `rel="noopener noreferrer"` sur le formulaire ; test de fumée avec `mktemp` et `--max-time`.
- Vérifié : tests, `validate`, build ; `php -S` (pseudo vide : `{"enCours":[]}` ; pseudo public d'essai, le temps du test : séries renvoyées, second appel servi par le cache en 1 ms ; POST 405) ; Chrome : zoom centré, craie, focus, radio inerte, favoris ajoutés, réordonnés, gardés, `javascript:` refusé, Échap rend le focus.

**Reste**

- Romain : créer son compte AniList et donner son pseudo (`PSEUDO_ANILIST`) ; compléter ses favoris par défaut s'il le souhaite.
- Release 1.1.0.

## 01/12/2026 — Étape 9 : en ligne sur var-dump.dev (1.0.0)

**Fait**

- Offre Plus d'alwaysdata ; `var-dump.dev` géré par les DNS d'alwaysdata, HTTP → HTTPS, certificat Let's Encrypt ; site PHP 8.5, racine `dump-cafe/current`.
- Clé SSH ed25519 dédiée au déploiement (une première clé, collée par erreur dans la conversation, a été supprimée et remplacée avant tout usage).
- Revue `auditeur-securite` de la chaîne de déploiement, suivie :
  - dossier du site sorti de `www/` (le site par défaut l'aurait servi, données du compteur comprises) ;
  - secrets dans l'environnement `production`, réservé aux tags `v*.*.*`, rollback dans cet environnement ;
  - `SSH_KNOWN_HOSTS` obligatoire, version validée avant d'aller sur le serveur, redéploiement de la version en ligne refusé, élagage à part et par numéro de version, droits fixes (750/640), `SITE_URL` obligatoire pour déployer, pas de chemin dans le résumé, checkouts sans jeton, action de release épinglée sur un commit ;
  - `.htaccess` : HSTS (un an), `X-Powered-By` retiré.
- Premier déploiement : pas de `--link-dest` tant qu'aucune version n'est en ligne.
- Release 1.0.0 : Validate, Build, Test, GitHub Release, Deploy et Verify verts.
- Vérifié en ligne : `/` 200, `/coffee` 418, `/cafes` et `/version.txt` (1.0.0), `/.htaccess` 403, café refusé hors du site (403), données du compteur introuvables par `vardump.alwaysdata.net` (404), en-têtes de sécurité, effets WebGL, console sans erreur ; premier café servi (`cafes.json` et `sel` en 600 dans `donnees/`) ; `REMOTE_ADDR` est bien l'adresse du visiteur ; Romain a testé sur iPhone (Safari) : rien à redire.

**Reste**

- Sprites définitifs (Aseprite) à la place des rectangles, au fil de l'eau.
- V2 : le tableau noir (page de démarrage) ; V3 : Daily PHP, pas encore décidé.
- Facultatif : restreindre la clé de déploiement (`restrict`) dans `authorized_keys`, politique CSP.

## 01/12/2026 — Étape 8 : le café sur téléphone

**Fait**

- Choix de Romain : composition portrait 180 × 320 sur téléphone tenu droit, scène de bureau à l'horizontale, appui long pour les commandes secondaires. Décision [0014](decisions/0014-composition-portrait.md).
- 8a : `composer()` (`src/scene/composition.js`) construit une composition depuis quelques ancrages (fenêtre, plateau, étagère, tableau, objets sur la table) ; la composition paysage est **identique** à avant (décor, objets, lumière, prolongement comparés valeur par valeur avec la version publiée) ; `disposition.js` garde ses noms (paysage) ; lumière, pluie, gouttes et effets reçoivent la composition. Corrigé au passage : montant et traverse de la fenêtre, interface fine de la radio, taille de la scène, tous déduits au lieu d'être tapés.
- 8b : décor et ville rendus par composition (`.pour-paysage`, `.pour-portrait`) ; objets, bulles, interface fine, aiguilles et ardoise placés par `placer()` (variables CSS par composition) ; `choisirComposition()` (plus grand facteur entier, sinon le sens de l'écran) ; `demarrerLaScene()` relance canvas, lumière, pluie et effets à la rotation (les effets ont maintenant un vrai arrêt : écouteurs retirés). En portrait, le tableau passe à droite au-dessus de la lampe (ombre dans le bon sens) et le minuteur à droite de l'horloge.
- 8c : `brancherAppuiLong()` (500 ms, 8 px de tolérance, touche Menu ou Maj + F10), `brancherCommandes()` et `Commandes.astro` ; radio : tap immédiat, commandes volume −/+, morceau suivant, crédits (attribution accessible sans survol) ; horloge : tap immédiat, commande « remettre à zéro » ; bulle « fermé pour travaux » au tap ; `@media (hover: none)`, `touch-action: manipulation`, pas de menu sur l'appui long.
- Revue `gardien-de-la-scene` suivie : l'appui long n'avale plus un vrai clic quand le clic final manque (Android, souris relâchée dehors) ; les commandes restent ouvertes tant qu'on les utilise au clavier ou au lecteur d'écran ; cibles tactiles agrandies au doigt (`pointer: coarse`) ; le zoom à deux doigts ne change plus l'échelle ni la composition ; programmes, textures et tampons WebGL libérés à la relance ; `aria-expanded` sur l'objet, `aria-pressed` sur « crédits », libellé « Remettre à zéro le minuteur » ; plus de 320 × 180 dans les styles ; positions de l'interface fine vérifiées entières.
- Vérifié : tests sur les deux compositions, `validate` ; Chrome (cadre de 390 × 844) : portrait au facteur 2, effets WebGL actifs ; rotation en direct vers 844 × 390 et retour, minuteur et état gardés ; tap, appui long, commandes, crédits, fermeture, bulle du tableau (événements de toucher simulés).

**Reste**

- Romain : essayer sur un vrai téléphone (Safari iOS en particulier : WebGL, audio, appui long).
- Release 0.6.0.

## 01/12/2026 — Étape 7 : petits bonus

**Fait**

- Tranché par Romain : pas de Mastodon, un lien vers son GitHub ; compteur de cafés servis à tous (décision [0011](decisions/0011-compteur-de-cafes-en-fichier-plat.md)).
- GitHub : essayé dans la scène (autocollant sur le laptop, logo pixel art dessiné, logo Octicons pixelisé, icône CC BY-SA de YukiPixels en 28, 20, 14 et 18 px) ; aucune version ne convenait à Romain. Retenu : un **petit logo GitHub classique** (Octicons, MIT, `vieux-rose`, `ambre` au survol) en haut à gauche de l'écran, hors de la scène, seule exception au « tout par un objet » (décision [0013](decisions/0013-lien-github-hors-de-la-scene.md), qui remplace 0012) ; `<link rel="me">` dans le `<head>`.
- `public/cafes.php` : `GET` le total, `POST` un café ; fichier plat `DEPLOY_PATH/donnees/cafes.json` (temporaire en local) sous `flock` ; un café par visiteur toutes les 20 s (`429`), refus hors du site (`403`), `405` sinon ; empreinte salée du jour, jamais d'IP en clair. Route `/cafes` dans `.htaccess`.
- Tasse active : clic, Entrée ou Espace ; le café monte au bord un instant ; événement `cafe-servi` qui ravive la vapeur (`densiteDeLaVapeur`, pas en mouvement réduit) ; total toujours visible sur l'**ardoise du comptoir** (retour de Romain : le compteur au survol ne se voyait pas), posée entre le laptop et la tasse, écrit à la craie en interface fine (« 12 k » au-delà de 9 999) ; sans serveur, le café est servi sans total.
- Test de fumée (CI et en ligne) : lecture du compteur et refus d'un café hors du site, sans jamais en servir.
- Revues suivies : `auditeur-securite` (liste des visiteurs plafonnée, `429` sans écriture, IPv6 ramenée à son /64, HMAC avec sel renouvelé chaque jour, fichiers en 0600, dossier temporaire seulement sous `php -S` sinon `503`, erreurs sans détail, écriture vérifiée) ; `gardien-de-la-scene` (même délai de 20 s côté navigateur et serveur, « Le café est encore chaud. » sinon, compteur placé depuis la tasse, vide sans total, lien annoncé « nouvel onglet »).
- Vérifié : tests, `validate`, build ; `php -S` + `curl` (200, 429, 403, 405) ; Chrome sur le build servi par PHP : café servi, compteur, annonce, bulle « github », lien.

- `npm run dev` lance aussi PHP sur `public/` (port 8090) et Astro relaie les `.php` : avant, le serveur de dev renvoyait le code source de `cafes.php` et l'ardoise restait sur « - ».

**Reste**

- À la mise en ligne : `DEPLOY_PATH/donnees` accessible en écriture par PHP.
- Release 0.5.0.

## 01/12/2026 — Étape 5 : l'horloge Pomodoro

**Fait**

- Tranché par Romain : 25/5 min, pause longue de 15 min tous les 4 cycles, fixes ; clochette de porte de café en fin de phase ; la musique continue.
- `src/scene/pomodoro.js` (pur, testé) : temps calculé depuis une heure de fin (juste onglet caché ou après une veille), enchaînement automatique, rattrapage des phases écoulées (une seule clochette au retour), aiguille en 8 positions, état sauvegardé relu et validé.
- Horloge active : clic pour démarrer, mettre en pause ou reprendre (`aria-pressed`, annonce `aria-live`), double-clic ou R pour remettre à zéro ; aiguille du minuteur par-dessus le cadran ; minuteur `MM:SS · phase` en interface fine au-dessus de l'horloge ; temps restant dans le titre de l'onglet.
- Audio : `src/scripts/audio/contexte.js` (un seul `AudioContext`, retenu par la radio ou l'horloge, suspendu quand plus personne ne joue) ; clochette générée en Web Audio (trois tintements, partiels inharmoniques) en attendant le fichier et en repli ; après un rechargement en cours de phase, le premier geste dans la page prépare l'audio.
- Revue `gardien-de-la-scene` suivie : la clochette ne sonne qu'après un geste (sinon la fin de phase reste visuelle et annoncée) ; `preparer()` retient puis libère le contexte ; minuterie unique visant la fin de phase (onglet caché, Chrome ralentit les minuteries enchaînées) ; premier geste au relâcher ou au clavier (mobile) ; R annule un clic en attente ; la radio libère le contexte quand l'audio est refusé ; `aria-keyshortcuts` (R, N) ; position du minuteur déduite de l'horloge, 1 px de marge. Question ouverte : remettre à l'arrêt un minuteur oublié pendant une longue absence ?
- Vérifié : tests, `validate` ; Chrome : démarrage, annonce, titre ; fin de phase forcée (travail 4/4 → pause longue, annonce, titre, aiguille remise à midi) ; la clochette tient le contexte pendant qu'elle sonne puis le rend.

**Reste**

- Clochette : Romain garde la clochette générée, aucun fichier à ajouter.
- Release 0.4.0 (effets WebGL, laptop, Pomodoro).

## 30/11/2026 — Effets WebGL : vitre vivante, vapeur, lumière vivante

**Fait**

- Choix de Romain : les quatre effets, en **WebGL avec fondus doux**. Décision [0010](decisions/0010-effets-webgl-fondus-doux.md) : le dessin reste en palette, les effets peuvent fondre ; repli obligatoire ; pas d'éclair ni de vacillement en mouvement réduit.
- Logique pure testée (`src/scene/effets/`) : `gouttes.js` (naissance, croissance, décrochage, glissement en zigzag, fusion à surface conservée, traînées), `ville.js` (fenêtres qui changent une ou deux à la fois, grésillement du lampadaire, éclair toutes les 2 à 5 min, 300 ms, plafonné), `lumiere-vivante.js` (vacillement ±4 %, respiration, scintillement).
- `src/scripts/webgl/programme.js` (WebGL 1 sans bibliothèque) ; `src/scripts/effets/effets.js` (une boucle, temps et éclair partagés, repli effet par effet) ; trois calques :
  - `calque--vitre` : la ville et la pluie peintes dans une texture, gouttes en lentilles (ville inversée, reflet `creme`), buée en bas, éclair sur le ciel ;
  - `calque--vapeur` : panache en bruit fbm au-dessus de la tasse (`VAPEUR`), `creme` réchauffé d'`ambre` côté lampe ;
  - `calque--lueurs` (`screen`) : aura et faisceau de la lampe, lueur de l'écran, voile froid de l'éclair.
- Revue `gardien-de-la-scene` suivie : repli aussi en cours de route (erreur pendant une image, `webglcontextlost`) avec retour de la ville SVG et de la pluie 2D ; voile de l'éclair limité aux abords de la fenêtre (le prolongement ne s'éclaire pas) ; masque du ciel peint depuis `genererExterieur` (les immeubles `prune` ne s'éclairent plus comme le ciel) ; vapeur clairsemée en mouvement réduit ; `highp` quand le GPU l'offre ; shaders libérés, contexte rendu en cas d'abandon ; `VAPEUR` calculée depuis la tasse.
- Vérifié : 150 tests, `validate`, build ; Chrome : les trois calques actifs, console sans erreur, 0,4 ms de script par image (médiane, 1 ms au 95e centile) ; contexte de la vitre perdu volontairement → ville SVG et pluie 2D reviennent ; éclair forcé : ciel éclairci sans flash blanc.

- Retour de Romain : gouttes trop grosses, effet « aquarium et bulles ». Gouttes ramenées à 0,5–2,2 px de rayon (fusion plafonnée), 32 au plus ; eau transparente et un peu plus claire que le fond (plus de bord sombre), croissant clair en bas et un pixel de reflet ; une goutte qui coule s'étire (`allongementDeLaGoutte`) et laisse une traînée mouillée ; bruine fixe d'un pixel générée dans le shader.
- Retour de Romain : le laptop, vu d'en haut (clavier visible), jurait avec les autres objets vus de face. Redessiné à hauteur de table : écran droit, charnière, base par la tranche (dessus à peine éclairé, face avant, patins), toujours 4 px devant le bas de la vitre.

**Reste**

- Romain : regarder les effets (gouttes revues, densité de la vapeur, force des lueurs).
- Défilement des lignes de code sur l'écran du laptop (prévu, pas fait).
- Safari : vérifier le rendu WebGL.

## 30/11/2026 — Étape 4b : la radio joue du lofi

**Fait**

- Sources : Free To Use écarté (licence maison, pas de site web ni d'hébergement) ; licences vérifiées par `verificateur-licences` : HoliznaCC0 (CC0), Marcelo Fernández « Coffee Jazz Lofi » (CC BY 4.0, texte imposé), Purrple Cat « City Nights » (CC BY 4.0, 11 pistes). Téléchargements avec l'accord de Romain (zips OpenGameArt) ou par Romain (itch.io), convertis en Opus 96 kb/s.
- Décision [0009](decisions/0009-musique-cc-by-avec-credit-visible.md) : musique en CC0 ou CC BY avec crédit visible du morceau en cours. Ordre respecté : crédits (15 lignes), puis copie dans `public/audio/musique/` (33 Mo), puis `MORCEAUX`.
- `src/scene/musique.js` : `MORCEAUX`, `STATIONS`, `stationSuivante`, `jouePluie`, `joueMusique`, file de lecture aléatoire sans répétition, `lignesDeCredit` ; `src/scene/texte.js` : largeurs des caractères de Silkscreen (relevées dans la police) pour vérifier que les crédits tiennent dans la scène.
- `src/scripts/audio/musique.js` : lecture en flux (`<audio>` + `createMediaElementSource`), enchaînement, arrêt propre après un tour d'échecs.
- Radio : état `{ station, volume }`, gains séparés (d'abord la pluie à moitié sous la musique ; à la demande de Romain, elle garde son volume : à moitié, on ne l'entendait plus), clic = station suivante (attente de 250 ms pour écarter un double-clic), double-clic ou N = morceau suivant ; bloc `.radio__credits` (station, pluie, morceau) au-dessus des objets (`z-index`).
- Revues : `verificateur-licences` (15 morceaux en règle ; le site de Marcelo Fernández, exigé par sa notice, est maintenant lié sur son nom dans le crédit visible) ; `gardien-de-la-scene` suivie : audio préparé dans le geste du clic (Safari), un échec de lecture compté une seule fois et compteur remis à zéro à chaque lecture, station lue par le lecteur d'écran (`aria-describedby`), libellé « Radio », numéro de génération pour la pause, gain de la musique avant l'attente de la pluie, double-clic à 350 ms, annonce seulement sur demande, liens sans `href` vide, `*.opus` binaire, `rsync --link-dest` au déploiement (pas trois copies de la musique sur le serveur).
- Vérifié : 132 tests (dont : chaque morceau a son fichier et sa ligne de crédits), `validate` ; Chrome : pluie, lofi (morceau lu en flux, crédits et annonce), double-clic et N (morceau suivant), pluie + lofi, éteinte (contexte suspendu, musique en pause), console sans erreur.

**Reste**

- Romain : écouter l'équilibre pluie et musique, et l'enchaînement.
- Safari : vérifier la lecture de l'Opus et du Vorbis (question ouverte).
- Release 0.3.0.
- Avant d'ajouter d'autres morceaux : envisager Git LFS (chaque fichier remplacé reste dans l'historique). Vérifier l'espace disque de l'offre alwaysdata (environ 33 Mo de musique par version, liens physiques entre versions).

## 30/11/2026 — Radio sans panneau, interface fine et vraie pluie

**Fait**

- Retour visuel : le panneau, dessiné aux pixels de la scène, était énorme (« menu de jeu rétro ») et couvrait le tableau. Choix de Romain : la radio devient la commande, avec une interface fine (décision [0007](decisions/0007-interface-fine-la-scene-reste-la-commande.md)).
- `calculerCadrage()` renvoie `echelleInterface` (`max(1, floor(echelle / 2))`) ; `.interface-fine` (`_interface.scss`) place un élément en coordonnées de la scène et le réduit pour que ses pixels soient deux fois plus fins, toujours entiers.
- Radio : clic, Entrée ou Espace pour allumer (`aria-pressed`, libellé « Radio, pluie ») ; molette au survol (`paliersDeMolette`, sans défilement de la page) et flèches pour le volume (`changerLeVolumeDe`) ; aide `aria-describedby` et annonce `aria-live` ; indicateur de 5 barres (`barresDeVolume`) au survol, au focus et 1,5 s après un réglage ; notes qui montent quand elle joue (une seule note fixe en mouvement réduit).
- Vraie pluie (décision [0008](decisions/0008-sons-d-ambiance-enregistres.md)) : « Rain on Windows, Interior, A » d'InspectorJ (Freesound n°346642), CC BY 4.0, vérifié par `verificateur-licences` ; ligne de crédits puis copie sans réencodage en `public/audio/pluie-vitre.ogg` (409 Ko) ; lu en Web Audio, boucle fondue sur 1 s au chargement, pluie générée en repli ; mention visible au survol de la radio (deux liens, atteignables au clavier).
- Retirés : le panneau (`PANNEAU_RADIO`, `_panneaux.scss`), `aria-controls`/`aria-expanded`.
- Revues : `verificateur-licences` conforme (CC BY 4.0 respectée, titre ajouté en `title` du lien par courtoisie, mention au toucher à prévoir à l'étape 8) ; `gardien-de-la-scene` suivie : largeur de la mention mesurée (266 pixels d'interface) et fixée au lieu de `translateX(-100%)`, `--echelle-interface` par défaut, notes qui disparaissent vraiment en haut, sélecteur limité à la radio, promesse audio rejetée oubliée, molette en mode lignes.
- Vérifié : 121 tests, `validate` ; Chrome : allumage (`aria-pressed`, contexte `running`, notes, voyant), molette (volume 5, page immobile), enregistrement chargé une fois au premier clic (200, 409 Ko), repli sur un fichier absent, mention et liens au clavier.

**Reste**

- Romain : écouter la boucle de pluie (Claude ne peut pas entendre).
- 4b : le lofi (sources CC0).

## 30/11/2026 — Étape 4a : la radio, la pluie en Web Audio

**Fait**

- Choix de Romain : la radio en premier (étape 4), en deux temps : 4a la pluie générée (sans fichier ni licence), 4b le lofi quand les sources CC0 seront choisies.
- `src/scene/radio.js` : états (éteinte au départ, volume 1 à 5), gain perceptif (au carré, maximum 0,6), bruits blanc, rose (Paul Kellet) et brun, normalisés et déterministes pour un même tirage.
- `src/scripts/audio/pluie.js` : rumeur (bruit brun en boucle, passe-bas 500 Hz) et crépitement (bruit rose, passe-bande 2,5 kHz) qui respire (LFO de 0,13 Hz) ; gain maître par `setTargetAtTime`.
- `src/scripts/objets/radio.js` : panneau (ouvrir/fermer, Échap, clic ailleurs), `AudioContext` créé au premier « allumer », `suspend()` après la rampe de coupure ; volume retenu par `src/scripts/preferences.js` (try/catch).
- Radio active : composant `Radio.astro`, table `COMPOSANTS_DES_OBJETS`, `aria-controls`/`aria-expanded`, voyant par classe (`prune` → `ambre`), panneau pixel (`_panneaux.scss`, `PANNEAU_RADIO`).
- Revue `gardien-de-la-scene` suivie : panneau de 42 px (la rangée du volume débordait) décalé de 2 px du bord du tableau, aligné à gauche (pas de demi-pixel) ; suspension programmée seulement si la radio est toujours éteinte (un allumer/éteindre/allumer rapide la coupait) ; plus d'`aria-pressed` sur un bouton au libellé changeant ; volume annoncé (`aria-live`) ; retour à « éteinte » si l'audio échoue ; boucles de bruit fondues sur 50 ms (`bouclerSansCouture`) pour éviter un « toc » toutes les 3 s.
- Vérifié : 115 tests, `validate` ; Chrome : aucun contexte audio avant le clic, `running` après ALLUMER, `suspended` après ÉTEINDRE, voyant, jauge, volume retenu au rechargement, Échap et focus, console sans erreur.

**Reste**

- Romain : écouter le rendu (Claude ne peut pas entendre) et ajuster si besoin les fréquences ou les gains de `pluie.js`.
- 4b : sources lofi CC0 à choisir.

**Problèmes rencontrés**

- Pendant la vérification, une valeur de volume inattendue est apparue dans `localStorage` : un autre onglet ouvert sur le même site partage le même stockage. Le test d'écriture puis relecture, enchaîné sans attente, est correct.

## 30/11/2026 — Faisceau de la lampe, ombre en diagonale, lueur de l'écran

**Fait**

- Cinquième retour visuel reçu par Romain : le cône `vieux-rose` uniforme à bords en escalier se lisait comme une tente ; l'ombre en colonnes du tableau, comme une moustiquaire. Bonus proposé : faire éclairer la scène par l'écran du laptop.
- Faisceau (`niveauDuCone`, `LUMIERE`) : atténuation vers la table (`attenuationVersLaTable`), `vieux-rose` près de l'ampoule seulement, `prune` discret dans le reste, chaque passage fondu en damier ; aura plus faible (jamais `vieux-rose`).
- `ombreEnDiagonale()` (`src/scene/formes.js`) remplace `ombreEnPaliers()` : la limite de l'ombre descend en escalier de 2 px depuis le coin haut-droit du tableau ; un rectangle par palier et par bande.
- `lueurDeLEcran()` (`src/scene/lumiere.js`) : lueur `bleu-acier` en damier puis en quart sur le plateau devant le laptop ; lueur en quart sur le haut du clavier. `DALLE_DU_LAPTOP_DANS_LA_SCENE` exportée.
- `Rectangles.astro` : identifiants de motifs préfixés par le SVG (`nom`), uniques dans la page.
- Vérifié : 98 tests, `validate`, build (48 Ko) ; Chrome (zooms sur la lampe, le laptop, le tableau).

## 30/11/2026 — Finitions : lueur chaude, ombre du tableau, laptop, reflets

**Fait**

- Quatrième retour visuel reçu par Romain (pénombre, plante, laptop, côté droit salués). Repris :
  - **lueur** : un seul ton chaud `vieux-rose`, plein puis fondu en damier (`LUMIERE.palier`, `LUMIERE.fondu`), petite aura autour de l'abat-jour ; `prune` et bruit retirés (avec `bruitDeCellule`) ;
  - **tableau** : ombre en paliers tramés à 25, 50 et 75 % (`ombreEnPaliers` et motifs `<pattern>` SVG dans `Rectangles.astro`) au lieu d'une bande en damier (`bandeEnDamier` retirée). Un premier essai en dégradé de Bayer pixel par pixel coûtait 442 rectangles (+28 Ko) et faisait du grain : remplacé ;
  - **laptop** : 54 × 44, dalle de 42 × 27, corps `encre` (l'`ardoise` disparaissait sur le mur), passe 6 px devant le bas de la vitre (exception assumée, plus de contact pile avec le rebord) ;
  - **reflets** : `orange` sur le côté droit et l'anse de la tasse, sur le bord droit du clavier du laptop.
- Précision ajoutée à la décision 0006 ; règles « lumière chaude plus claire », « pas de contact pile », « ombre progressive ».
- Revue `gardien-de-la-scene` suivie : paliers en motifs SVG (page de 67 à 40 Ko), bas de l'appui exporté (`APPUI_DE_FENETRE`) au lieu d'une valeur en dur dans les tests, test de la portée de la lumière rétabli.
- Vérifié : 94 tests, `validate`, build ; Chrome.

## 30/11/2026 — Laptop aux proportions naturelles (fin de la phase visuelle)

**Fait**

- Remarque de Romain : laptop trop large et pas assez haut (52 × 26, dalle de 44 × 15, rapport de 2,9 pour 1).
- Nouveau cadre de 48 × 37 posé sur le plateau : capot aux coins arrondis, dalle de 36 × 23 (presque du 16:10) avec six lignes de code et un curseur, webcam, bord droit orange côté lampe, charnière, clavier en perspective (`trapezeEnRangees`) avec deux rangées de touches et un pavé tactile, bord avant et ombre. Le capot passe devant l'appui de fenêtre (accepté par Romain), jamais devant la vitre.
- Tests de proportions ajoutés ; 90 tests, `validate` ; vérifié dans Chrome (survol au clavier, bulle).

**Reste**

- Phase suivante : shaders et effets animés, dont la vapeur et la fumée au-dessus du café.

## 30/11/2026 — Pénombre : la lampe et la fenêtre comme sources de lumière

**Fait**

- Troisième retour visuel reçu par Romain : composition, fenêtre et objets salués ; à reprendre : le halo en disque, une pièce trop uniformément éclairée, un côté droit trop lumineux, une plante géométrique.
- Décision [0006](decisions/0006-penombre-mur-ardoise.md) : mur de base `ardoise`, rampe `ardoise` → `prune` → `vieux-rose` ; plafond tramé `encre` → `ardoise` ; plateau `vieux-rose`.
- `niveauDeLumiere()` (`src/scene/lumiere.js`) : cône vers le bas et lueur diffuse, bord irrégulier par `bruitDeCellule()` (blocs de 4 px), paliers par `couleurEnZones()` ; réglages `LUMIERE`. Flaque élargie, ambre, orange puis bois.
- Côté droit assombri, bord chaud côté lampe : radio, horloge (plus de `creme`), tableau (ombre à droite après une frange en damier), étagère et cadre.
- Plante organique : `ellipseEnRangees()` et `trapezeEnRangees()` (`src/scene/formes.js`), feuilles, tiges fines, pot évasé.
- Essayé puis retiré : un liseré de lumière autour de la fenêtre (pointillé qui faisait du grain) ; des rayures verticales sur le tableau (effet code-barres).
- Vérifié : 88 tests, `validate`, build ; dans Chrome : pièce sombre, lampe et fenêtre qui ressortent, lumière sans disque ni grain.
- Revue `gardien-de-la-scene` : conforme ; suivi : `bandeEnDamier()` déplacée dans `formes.js` et testée, boucle de lumière bornée à la portée de la lampe (un test vérifie qu'elle ne perd aucun pixel), lueur plafonnée sous le palier `vieux-rose` même avec le bruit.

## 30/11/2026 — Lampe de bureau et halo en zones

**Fait**

- Second retour visuel reçu par Romain : le fil de la suspension coupait la vue sur la ville, l'abat-jour était coincé contre l'appui, le halo de Bayer ressemblait à du grain.
- Choix de Romain : lampe de bureau posée sur la table, à droite de la tasse (`LAMPE` : socle, pied, abat-jour en escalier, ampoule). Rien devant la vitre.
- `couleurEnZones()` (`src/scene/tramage.js`) : zones pleines et frange en damier régulier. Halo : cœur `vieux-rose` puis anneau en damier (`HALO`) ; flaque : ambre, orange, frange vers le bois.
- Reflet de la tasse passé du côté de la lampe (droite).
- Précision ajoutée à la décision 0005 ; règles, recette et `CLAUDE.md` à jour.
- Vérifié : 73 tests, `validate` ; dans Chrome : vue sur la ville dégagée, halo lisible comme de la lumière.

## 30/11/2026 — Ambiance : lumière, ombres, pluie niveau 2

**Fait**

- Romain a reçu un retour visuel (intérieur sans chaleur, bas d'écran vide, pluie uniforme, premier rang d'immeubles plat, objets bruts) et a choisi de tout traiter, avec du tramage de la palette plutôt que de la transparence (décision [0005](decisions/0005-lumiere-et-ombre-par-tramage.md)).
- `src/scene/tramage.js` : damier de Bayer 4 × 4 (`couleurTramee`) et tramage en lignes (`rangeesTramees`, `regrouperLesRangees`).
- `src/scene/lumiere.js` : lampe suspendue (fil, abat-jour en escalier, ampoule), halo `vieux-rose` tramé sur le mur (canvas `calque--lumiere` dessiné une fois), flaque orange et ambre sur le plateau ; reflets sur le laptop et la tasse.
- `src/scene/disposition.js` : `MUR` (plafond tramé en lignes), `TABLE` en rangées (plateau, liseré, ombre, moulure, face qui plonge vers l'`encre`), plante avec feuilles et bord du pot, laptop avec écran de code et clavier, tasse sur soucoupe ; `BANDES_DU_PROLONGEMENT` reprend toutes les rangées.
- Pluie niveau 2 (`COUCHES_DE_LA_PLUIE`) : couche lointaine (80 gouttes de 2-3 px, 50-70 px/s, `bleu-acier`) puis proche (45 gouttes de 4-7 px, 120-170 px/s, `sarcelle`), même vent.
- `src/scene/exterieur.js` : premier rang en `bleu-acier`, `mousse` ou `prune`, sommets plus variés, arête sombre, antennes, cheminées, réservoirs.
- Vérifié : 73 tests, `validate`, build, test de fumée ; dans Chrome (1866 × 892) : rendu conforme, captures avant et après ; pluie 0,07 ms de script par image, halo 1,1 ms une seule fois.
- Revue `gardien-de-la-scene` suivie : rosace de la lampe à 2 px du bord haut (fil non coupé par le prolongement sur un écran plus haut que 16:9), `LAMPE`, `RAYON_DU_HALO` et `FLAQUE` dans `disposition.js`, pas d'arête sur un immeuble coupé par le cadre, statut de 0003.

**Reste**

- Romain : regarder en 4:3 (fenêtre non redimensionnable par l'outil de Claude) ; ajuster à l'œil la position de la lampe et la force du halo si besoin (`LAMPE`, `RAYON_DU_HALO`).
- Vapeur de la tasse : étape 6.

**Problèmes rencontrés**

- Le halo ne peut pas être dessiné dans le décor SVG sans des milliers de rectangles : canvas dessiné une fois.
- Le mur uni ne doit pas être redessiné par le décor, sinon il cacherait le halo : seules les rangées du plafond y sont.

## 30/11/2026 — Le café en plein écran

**Fait**

- Remarque de Romain : la scène ne prenait pas tout l'écran (×4 = 1280 × 720 dans une fenêtre de 1866 × 892). Choix : garder le facteur entier et prolonger le décor (décision [0004](decisions/0004-decor-prolonge-jusqu-aux-bords.md)).
- `calculerCadrage()` / `cadrerLaScene()` (`src/scripts/scene/echelle.js`) : facteur entier et décalages entiers (`--decalage-x`, `--decalage-y`) ; la scène est placée par `translate` puis `scale`, depuis le coin haut gauche.
- `TABLE`, `COULEUR_DU_MUR`, `BANDES_DU_PROLONGEMENT`, `degradeDuProlongement()` (`src/scene/disposition.js`) : un dégradé à arrêts nets derrière la scène (`.prolongement`) continue le mur et la table jusqu'aux bords.
- Vérifié : 49 tests, `validate` ; dans Chrome (1866 × 892) : écran entièrement rempli, scène en (293, 86), aucune couture au bord de la table.

**Reste**

- Romain : vérifier une fenêtre redimensionnée à une taille impaire (l'outil de Claude n'a pas pu redimensionner la fenêtre maximisée ; couvert par les tests).

## 30/11/2026 — Étape 3 : la pluie (niveau 1)

**Fait**

- Choix de Romain : pluie régulière (~120 gouttes), léger biais vers la gauche (1 px pour 4), pas d'éclaboussures à ce niveau.
- `src/scene/pluie.js` (logique pure) : `REGLAGES_DE_LA_PLUIE`, `creerPluie`, `avancerPluie`, `pixelsDeLaGoutte`, `reglagesDeLaPluie` (mouvement réduit : 40 % des gouttes, moitié de la vitesse). Gouttes de 3 à 6 px, les longues plus rapides ; `menthe` (75 %) et `bleu-acier` (25 %, visible sur le ciel seulement) ; naissance élargie à droite pour couvrir le coin haut droit ; recyclage qui garde l'avance de la goutte sur le cycle (pas de vagues).
- `creerTirage` déplacé dans `src/scene/tirage.js`, partagé par l'extérieur et la pluie.
- `src/scripts/scene/boucle.js` : `demarrerBoucle()` (`requestAnimationFrame`, delta borné à 0,1 s, arrêt quand l'onglet est caché, reprise sans saut), réutilisable pour la vapeur de la tasse.
- `src/scripts/scene/pluie.js` : dessin pixel par pixel, sans transparence, regroupé par couleur ; suit le changement de `prefers-reduced-motion` sans recharger.
- Vérifié : 43 tests Vitest (dont la pause et la reprise de `demarrerBoucle` sur un faux navigateur), `validate`, build, test de fumée ; dans Chrome au facteur 4 : pluie en biais dans la vitre seulement, derrière le croisillon, pixels nets, images à 13 ms (cadence de l'écran), aucune erreur en console.
- Revue `gardien-de-la-scene` : conforme ; suivi de ses remarques (tout le canvas effacé, écouteur de `prefers-reduced-motion` retiré à l'arrêt, test de la boucle). Environ 92 des 120 gouttes sont visibles à la fois (les autres sont au-dessus ou à droite de la vitre) : à savoir avant de régler la densité.

**Reste**

- Romain : vérifier à l'œil la reprise après un changement d'onglet et le mouvement réduit (non testés dans le navigateur par Claude, couverts par la logique et les tests).
- Release 0.2.0.
- Étape 4 : la radio (sources de musique CC0 à trancher).

**Problèmes rencontrés**

- Aucun bloquant.

## 30/11/2026 — Étape 2 : la scène statique

**Fait**

- Palette EQUPIX 15 tranchée par Romain ; copie JS `src/scene/palette.js` gardée identique à `_palette.scss` par un test.
- `src/scene/disposition.js`, seule source des positions : vitre, décor (cadre et croisillon, appui, plante, étagère, cadre du tableau, table) et les cinq objets de la vision (`OBJETS`, formes relatives à leur cadre).
- Ville de nuit générée au build (`src/scene/exterieur.js`, PRNG mulberry32, graine `GRAINE_DU_PAYSAGE`) : ciel en deux bandes, deux rangées d'immeubles avec fenêtres allumées, rue et lampadaire ; découpée à la vitre (`clip-path`), comme le futur canvas de la pluie.
- Rendu en SVG net (`Rectangles.astro`, `crispEdges`), aucun JS ajouté au navigateur.
- Objets en boutons « fermé pour travaux » (`Objet.astro`) : contour ambre qui scintille (coupé si mouvement réduit), bulle en Silkscreen 8 px placée en pixels entiers, `aria-disabled`, focus clavier.
- Police Silkscreen (OFL) en woff2 de 9 Ko, crédits et licence joints.
- Vérifié : 25 tests Vitest, `validate`, build ; dans Chrome au facteur 4 : rendu net, Tab parcourt les cinq objets, bulles dans la scène, Entrée sans effet. Revues `gardien-de-la-scene` et `verificateur-licences` : corrections faites (bulle en pixels entiers, curseur documenté, propriété CSS inutile retirée, formulation des crédits).

**Reste**

- Sprites dessinés à la main (remplacent les `formes` au fil des étapes).
- Étape 3 : la pluie sur le canvas, puis release 0.2.0.

**Problèmes rencontrés**

- ESLint ne lit pas le TypeScript dans les `.astro` (`interface Props`) : composants en JS, sans interface.
- L'accent de « É » sortait de la bulle (ascendante de Silkscreen à 8,24 px) : bulle de 10 px, `line-height: 12px`.
- L'outil de survol de Chrome ne déclenche pas toujours `:hover` : vérification faite au clavier (même style) et par `elementFromPoint`.
- Face de la table en `encre` confondue avec le fond de page : passée en `ardoise`.

## 30/11/2026 — Étape 1 : le socle

**Fait**

- Configuration reprise de rp-one-piece et adaptée à un site statique :
  - `CLAUDE.md` ; `.claude/` : règles (scène, pixel art, animations et audio, PHP, git, documentation, nommage), agents `gardien-de-la-scene`, `auditeur-securite`, `verificateur-licences`, skills `lancer`, `nouvel-objet`, `trancher`, `fin-etape`, hooks (protection des `.env`, `php -l`, ESLint) ;
  - `docs/` : plan, décisions 0001 à 0003, questions ouvertes, crédits ;
  - Conventional Commits (hook `commit-msg`), `release.mjs` et `changelog.mjs`, `scripts/validate.sh`.
- CI/CD `.github/workflows/ci.yml` : validate → build → test → release, deploy (rsync vers alwaysdata, lien `current`) → verify → rollback. Vérifiée par actionlint.
- Squelette Astro 7 : scène 320 × 180 vide en quatre calques, facteur entier (`echelle.js`, testé), `/coffee` en 418 (`coffee.php` + `.htaccess`), `/version.txt`.
- Vérifié en local : `npm test`, `npm run validate`, `npm run build`, test de fumée sur `php -S`.

**Reste**

- Romain : créer `dev` et `prod`, pousser, régler la branche par défaut, retirer `main`, puis la release 0.1.0.
- Configurer le déploiement (secrets, racine du site sur `current`) quand le dossier alwaysdata est choisi.
- Étape 2 : choisir la palette.

**Problèmes rencontrés**

- `@astrojs/check` n'accepte pas encore TypeScript 7 : `typescript` reste en `^6`.
- `checkJs` signalait les paramètres sans type du JS vanilla : `noImplicitAny` désactivé, le reste de la vérification garde son intérêt.
