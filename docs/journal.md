# Journal du projet

L'avancement, du plus récent au plus ancien. Une entrée par étape terminée ou par séance importante : ce qui a été fait, ce qui reste, les problèmes rencontrés.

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
