---
name: lancer
description: Lance dump-cafe en local (serveur de dev Astro, build et prévisualisation, PHP pour /coffee), lance les tests et la validation comme la CI, et donne la recette de chaque étape. À utiliser pour lancer, relancer ou vérifier le site en local, ou pour diagnostiquer un problème de build.
---

# Lancer dump-cafe en local

Environnement : macOS, Node 24 (`.nvmrc`), PHP 8.5 en local. Pas de Docker.

## 1. Préparer

```bash
npm ci        # active aussi le hook commit-msg (script prepare)
```

## 2. Développer

```bash
npm run dev   # http://localhost:4321, rechargement à chaud
```

- Le café occupe tout l'écran : la scène au facteur entier (`--echelle` sur `<html>`), le mur et la table prolongés jusqu'aux bords ; aucune couture au bord de la scène.
- Redimensionner la fenêtre : le facteur change par paliers (1920 × 1080 → 6, 1280 × 720 → 4).
- `npm run dev` ne sert pas le PHP : voir la section 3.

## 3. Build, PHP et test de fumée

```bash
npm run build
php -S 127.0.0.1:8080 -t dist
# dans un autre terminal :
BASE_URL=http://127.0.0.1:8080 COFFEE_PATH=/coffee.php bash .github/scripts/smoke-test.sh
```

- Attendu : `✓ Scène servie, /coffee.php en 418, version X.Y.Z`.
- `php -S` ignore `.htaccess` : `/coffee` (sans `.php`) ne marche qu'en ligne, sur l'Apache d'alwaysdata.
- `npm run preview` sert le build sans PHP.

## 4. Vérifier comme la CI

```bash
npm test            # Vitest
npm run validate    # astro check, ESLint, php -l
npm audit --omit=dev --audit-level=high
```

Après un push de Romain : `gh run list`, `gh run view --log-failed`.

## 5. Recettes par étape

Une trame « Tester … (étape N) » s'ajoute ici à chaque fin d'étape (skill `fin-etape`) : ce que Romain fait, ce qu'il doit voir.

### Tester le socle (étape 1)

1. `npm run dev` : fond bleu nuit, rectangle 320 × 180 centré et agrandi, sans flou.
2. Fenêtre en 1280 × 720 puis 1920 × 1080 : `getComputedStyle(document.documentElement).getPropertyValue('--echelle')` vaut 4 puis 6.
3. Section 3 : test de fumée vert, `curl -i http://127.0.0.1:8080/coffee.php` répond `418`.
4. `echo "truc" > /tmp/m && scripts/git-hooks/commit-msg /tmp/m` refuse ; `echo "feat(scene): poser la scene" > /tmp/m && scripts/git-hooks/commit-msg /tmp/m` accepte.

### Tester la scène statique (étape 2)

1. `npm run dev` : le café en formes de la palette EQUPIX 15 :
   - fenêtre au centre-gauche avec croisillon, ville de nuit derrière (deux rangées d'immeubles, fenêtres allumées, rue, lampadaire), rien ne déborde de la vitre ;
   - plante à gauche, étagère à droite avec radio et horloge, tableau noir dessous, table au premier plan avec laptop et tasse ;
   - bords nets, aucun flou.
2. Survol de chaque objet : contour ambre qui scintille, bulle « FERMÉ POUR TRAVAUX » en Silkscreen, au-dessus de l'objet, accent compris, et dans la scène (collée au bord droit pour la radio, l'horloge et le tableau, au bord gauche pour le laptop et la tasse). Clic : rien ne se passe.
3. Tab : le focus parcourt radio, horloge, tableau, laptop, tasse, avec le même contour et la même bulle ; Entrée ne fait rien.
4. Réglage système « Réduire les animations » : le contour ne scintille plus.
5. Lecteur d'écran (VoiceOver, Cmd+F5) : chaque objet est annoncé comme un bouton désactivé, « Radio, fermé pour travaux ».

### Tester le plein écran (décision 0004)

1. Quelle que soit la taille de la fenêtre, plus aucune bande vide : le mur au-dessus et sur les côtés, la table (plateau bois, liseré, face ardoise) sur toute la largeur.
2. Zoomer sur le bord de la scène au niveau de la table : aucune couture, le plateau continue au pixel près.
3. Redimensionner la fenêtre (dont une taille impaire, ex. 1003 × 701) : la scène change de facteur par paliers, le prolongement suit, toujours sans couture. `getComputedStyle(document.documentElement).getPropertyValue('--decalage-x')` est un nombre entier de px.

### Tester la pluie (étape 3)

1. `npm run dev` : la pluie tombe dès l'ouverture, sans vague ni temps mort, en traits de 3 à 6 pixels, en biais vers la gauche (la traînée remonte vers la droite).
2. Seulement dans la vitre : rien sur le mur ni sur l'appui, le cadre et le croisillon passent devant les gouttes. Le coin haut droit de la vitre a autant de pluie que le reste.
3. Gouttes `menthe` visibles partout, gouttes `bleu-acier` visibles sur le ciel seulement (plus lointaines). Pixels nets.
4. Changer d'onglet 10 secondes puis revenir : la pluie reprend sans saut.
5. Réglages système > Accessibilité > Affichage > « Réduire les animations » (ou DevTools > Rendering > `prefers-reduced-motion: reduce`) : pluie plus clairsemée et deux fois plus lente, sans recharger la page.
6. Console du navigateur : aucune erreur. DevTools > Performance : chaque image prend bien moins de 1 ms de script.

### Tester l'ambiance (lumière, ombres, pluie niveau 2)

1. Lampe de bureau sur la table, à droite de la tasse ; rien devant la vitre. Halo sur le mur : cœur `vieux-rose` plein, anneau en damier régulier, sans points épars ; flaque ambre puis orange sur le plateau autour du socle ; côté droit de la tasse éclairé.
2. Plafond assombri en lignes vers le haut ; au-dessus de la scène, l'écran continue en `ardoise`.
3. Sous le plateau : ombre, face `ardoise` avec moulure, puis passage en lignes vers `encre` ; sous la scène, l'écran continue en `encre`. Zoomer sur les bords gauche et droit de la scène : aucune couture, ni au plafond ni sur la table.
4. Pluie en deux couches : petites gouttes `bleu-acier` lentes derrière, traits `sarcelle` rapides devant, même angle.
5. Premier rang d'immeubles : couleurs variées (`bleu-acier`, `mousse`, `prune`), arête sombre à droite, antennes, cheminées ou réservoirs sur certains toits.
6. Laptop : lignes de code à l'écran, clavier au premier plan ; plante avec feuilles qui dépassent ; tasse sur sa soucoupe.
7. Fenêtre en 4:3 (ex. 1024 × 768) : le bas de l'écran est une ombre franche sous la table, pas une bande grise plate.

### Tester la pénombre (décision 0006)

1. La pièce est sombre (mur `ardoise`) : coins et côté gauche dans la pénombre ; la fenêtre et la lampe ressortent comme les deux sources de lumière.
2. Lampe : faisceau vers la table, `vieux-rose` sous l'ampoule puis `prune` qui s'atténue vers la table, bords fondus en damier (ni tente, ni disque, ni fumée) ; flaque ambre, orange puis bois sur le plateau. Tasse et laptop : reflets orange côté lampe. Laptop : lueur bleutée tramée sur le haut du clavier et sur la table devant lui.
3. Côté droit discret : radio `vieux-rose` à bord gauche rouge, horloge au cadran `bois` à bord gauche orange, tableau qui s'assombrit en diagonale vers le coin haut-droit (paliers tramés en escalier, ni bande nette ni grille) ; laptop sombre qui passe franchement devant le bas de la fenêtre, étagère et cadre sombres avec l'extrémité gauche en bois.
4. Plante : feuilles en ellipses (mousse, reflets sauge à droite), tiges fines, pot évasé.
5. Aux bords de la scène : `encre` au-dessus, `ardoise` sur les côtés, table puis `encre` en bas, aucune couture.

### Tester la radio (étapes 4a et 4b)

1. Survol ou focus de la radio : contour ambre, curseur pointeur, mini-barres de volume à côté (pixels deux fois plus fins).
2. Clics successifs (chacun attend 250 ms, le temps d'écarter un double-clic) :
   - **pluie** : vraie pluie sur une vitre (`pluie-vitre.ogg` chargé une fois) ;
   - **lofi** : un morceau démarre (onglet Réseau : un `.opus` lu en flux), notes qui montent ;
   - **pluie + lofi** : la pluie revient, au même volume qu'en station pluie, avec la musique ;
   - **éteinte** : coupure franche, voyant éteint.
3. Crédits sous l'étagère (au survol, au focus, et 2 s après un changement) : « station : … », la ligne de la pluie quand elle joue, le titre et l'artiste du morceau (lien vers la source) puis sa licence (lien vers la licence). Rien quand la radio est éteinte.
4. Double-clic sur la radio, ou touche N quand elle a le focus : morceau suivant ; le crédit et l'annonce suivent. À la fin d'un morceau, le suivant démarre seul ; aucun morceau ne revient avant que tous soient passés.
5. Molette au survol ou flèches : volume par paliers, page immobile, indicateur 1,5 s.
6. Recharger : radio éteinte (pas d'autoplay), volume retenu.
7. Lecteur d'écran : « Radio », l'aide (stations, morceau suivant, volume), puis « Station : lofi. Crescent Moon, par Purrple Cat », « Volume 3 sur 5 ».
8. Écouter : boucle de pluie sans couture, enchaînement des morceaux, équilibre pluie et musique (`PART_DE_LA_MUSIQUE` dans `src/scene/radio.js` ; la pluie garde toujours son volume).

### Tester le tableau noir (V2)

1. `npm run dev` (avec PHP) ; clic sur le tableau : zoom net à facteur multiple de 4, craie lisible, focus dans la recherche ; la radio et l'horloge ne réagissent plus (inertes).
2. Heure et date justes ; une recherche ouvre DuckDuckGo dans un nouvel onglet.
3. « modifier » : ajouter un favori (une adresse `javascript:` est refusée), monter, descendre, retirer ; recharger : la liste est gardée ; « par défaut » remet GitHub seul.
4. « en ce moment » : « rien en cours » tant que `PSEUDO_ANILIST` est vide ; `curl -s localhost:4321/anilist.php`.
5. Échap, clic à côté, « retour » ferment ; le focus revient au tableau. Rotation pendant le zoom (cadre téléphone) : le zoom se recalcule. Mouvement réduit : zoom instantané.

### Vérifier le site en ligne (étape 9)

1. `gh run list --limit 5` : le run du tag `vX.Y.Z` doit être vert jusqu'à Verify (le push sur `dev` ne fait que validate et build, c'est normal).
2. `curl -s https://var-dump.dev/version.txt` donne la version publiée ; `/coffee` répond 418, `/cafes` le total, `/.htaccess` 403.
3. `curl -sI https://var-dump.dev/` : `strict-transport-security`, `x-content-type-options`, `x-frame-options`, `referrer-policy`, `permissions-policy`, pas de `x-powered-by`.
4. Sur le serveur (`ssh vardump@ssh-vardump.alwaysdata.net`) : `readlink ~/dump-cafe/current` pointe sur la version, `ls -la ~/dump-cafe/donnees` (fichiers en 600).

### Tester le mobile (étape 8)

1. Chrome DevTools, barre d'appareils (Ctrl/Cmd + Maj + M), iPhone 14 : composition portrait (`document.documentElement.dataset.composition`), facteur 2, interface fine nette. Tourner l'appareil : la scène de bureau ; la musique et le minuteur continuent.
2. Au toucher : un tap sur la radio change de station tout de suite ; un appui long ouvre « - + suivant crédits » ; « crédits » montre les crédits ; un tap ailleurs ou Échap ferme. Un tap sur l'horloge démarre ou met en pause ; un appui long propose « remettre à zéro ». Un tap sur le tableau ou le laptop montre « fermé pour travaux ».
3. Au clavier : touche Menu (ou Maj + F10) sur la radio ou l'horloge ouvre les mêmes commandes, le focus va au premier bouton puis revient à l'objet.
4. Sur bureau : rien n'a changé (comparer avec une capture de la version précédente).

### Tester les petits bonus (étape 7)

1. `npm run dev` suffit : il lance aussi `php -S` sur `public/` (port 8090), vers lequel Astro relaie les requêtes `.php` (`scripts/dev.mjs`, `astro.config.mjs`). Sans PHP installé, la tasse sert le café sans total (« - » sur l'ardoise). Pour la version construite : `npm run build`, puis `php -S 127.0.0.1:8080 -t dist`.
2. Clic sur la tasse : le café monte au bord, la vapeur se ravive, le total monte sur l'ardoise, annonce « Café servi. … ». Un deuxième clic avant 20 s ne compte pas et annonce « Le café est encore chaud. » (même délai côté navigateur et serveur).
3. `curl -s 127.0.0.1:8080/cafes.php` (total) ; `curl -s -X POST -H 'Sec-Fetch-Site: cross-site' -w ' %{http_code}' 127.0.0.1:8080/cafes.php` (403) ; données dans `$(php -r 'echo sys_get_temp_dir();')/dump-cafe/`.
4. Petit logo GitHub en haut à gauche de l'écran : `vieux-rose`, `ambre` au survol et au focus, ouvre `github.com/not-being-x` dans un nouvel onglet ; `<link rel="me">` dans le `<head>`.

### Tester l'horloge Pomodoro (étape 5)

1. Survol ou focus : minuteur `25:00 · travail 1/4` au-dessus de l'horloge (interface fine).
2. Clic : le minuteur démarre (titre de l'onglet `24:59 · travail 1/4 — dump-cafe`, aiguille qui avance d'un huitième toutes les 3 min 7 s) ; clic : en pause (temps en vieux-rose) ; clic : reprise. Double-clic ou R : remise à zéro.
3. Fin de phase sans attendre, dans la console : `localStorage.setItem('dump-cafe:horloge:minuteur', JSON.stringify({ phase: 'travail', cycle: 4, statut: 'en-cours', finA: Date.now() + 4000, resteEnMs: 1500000 }))`, recharger, cliquer une fois dans la page : 4 s plus tard, la clochette sonne et la pause longue commence.
4. Recharger en cours de phase : le minuteur reprend. Onglet caché pendant une fin de phase : au retour, la bonne phase et une seule clochette.
5. Radio allumée en même temps : la musique continue ; radio éteinte, la clochette sonne quand même.

### Tester les effets WebGL (décision 0010)

1. Vitre : des gouttes s'accrochent, grossissent, glissent en zigzag et fusionnent ; la ville y apparaît inversée, avec un reflet clair. Buée légère en bas de la vitre.
2. Ville : en une minute, une ou deux fenêtres changent d'état ; le lampadaire grésille de temps en temps. Éclair toutes les 2 à 5 min (pour le voir tout de suite : baisser `intervalleEntreEclairs` dans `src/scene/effets/ville.js`, sans le commiter).
3. Vapeur au-dessus de la tasse, réchauffée côté lampe ; lampe qui vacille à peine, halo qui respire, lueur bleue de l'écran.
4. DevTools > Rendering > `prefers-reduced-motion: reduce` : moins de gouttes et plus lentes, vapeur ralentie, ni éclair, ni vacillement, ni grésillement.
5. Repli : dans la console, avant le chargement (snippet ou extension), `HTMLCanvasElement.prototype.getContext` qui renvoie `null` pour `webgl` : la ville SVG, la pluie 2D et le halo tramé s'affichent comme avant, un message `Effet « … » indisponible` en `console.info`.
6. Performance : onglet Performance, moins de 1 ms de script par image ; onglet caché : boucle arrêtée.

## Problèmes fréquents

- **`astro check` demande TypeScript** : `@astrojs/check` accepte TypeScript 5 ou 6, pas 7 ; garder `typescript@^6`.
- **`node_modules absent`** dans `validate` : `npm ci`.
- **Port 4321 pris** : `npm run dev -- --port 4322`.
- **Pixels flous** : facteur non entier (zoom du navigateur différent de 100 %) ou `image-rendering` manquant sur un sprite.
- **`Dev server already running`** : un `npm run dev` tourne déjà (`npx astro dev status`, `npx astro dev stop`).
- **Erreur ESLint « The keyword 'interface' is reserved »** dans un `.astro` : pas de TypeScript dans les composants (JS vanilla), retirer l'`interface Props`.
