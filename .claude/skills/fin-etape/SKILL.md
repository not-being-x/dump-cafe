---
name: fin-etape
description: Clôt une étape de la feuille de route (socle, scène, pluie, radio, Pomodoro, tasse, bonus, mobile, mise en ligne…) - vérifie que tout passe, lance les revues, ajoute la recette au skill lancer, met à jour docs/journal.md et CLAUDE.md, propose le message de commit et rappelle la release. À utiliser quand Romain dit qu'une étape est finie ou demande de faire le point.
argument-hint: "[numéro ou nom de l'étape]"
---

# Fin d'étape : $ARGUMENTS

1. **Vérifier**
   - `npm test` et `npm run validate` : tout passe. Sinon, s'arrêter et le dire avec la sortie.
   - `npm run build` puis le test de fumée (skill `lancer`, section 3).
   - Agent `gardien-de-la-scene` sur ce qui a changé depuis la dernière étape (`git diff prod...dev`, ou depuis le dernier commit de fin d'étape).
   - Agent `auditeur-securite` si du PHP, la CI, `.htaccess` ou du contenu externe a changé.
   - Agent `verificateur-licences` si des fichiers ont été ajoutés dans `public/`, `src/assets/` ou `assets/`.
   - Marqueurs restants : `grep -rn "À trancher" src public`.
2. **Comparer** au contenu attendu de l'étape dans `docs/conception/plan.md` et `CLAUDE.md`. Lister ce qui manque.
   - **Recette** : une trame « Tester … (étape N) » dans le skill `lancer` (section 5), avec ce que fait Romain et ce qu'il doit voir.
3. **`docs/journal.md`** : nouvelle entrée en haut, datée, avec **Fait**, **Reste**, **Problèmes rencontrés** (et comment ils ont été réglés).
4. **`CLAUDE.md`** et **`docs/conception/plan.md`** : marquer l'étape faite, mettre à jour « Ce qui existe déjà ». Garder `CLAUDE.md` court.
5. **Questions** : si l'étape suivante dépend d'une question encore ouverte de `docs/questions-ouvertes.md`, la rappeler à Romain.
6. **Commit** sur `dev` : proposer un message Conventional Commits d'une ligne et la liste des fichiers. Ne pas commiter ni pousser : donner à Romain les commandes à taper.
7. **Release** : si l'étape mérite une version (voir `docs/conception/plan.md`), rappeler la marche : `git switch prod && git merge --ff-only dev && git push`, `npm run release:minor`, puis `git switch dev && git merge --ff-only prod && git push`. Ne pas la lancer soi-même. Après le push du tag : `gh run list` pour suivre release, déploiement et vérification.
