# Journal du projet

L'avancement, du plus récent au plus ancien. Une entrée par étape terminée ou par séance importante : ce qui a été fait, ce qui reste, les problèmes rencontrés.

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
