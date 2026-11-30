# Tenir la documentation à jour

La documentation est dans `docs/` (index : `docs/README.md`), la vision dans `VISION.md`. Elle doit rester vraie.

- **Question tranchée** par Romain : la cocher dans `docs/questions-ouvertes.md` avec la date et la réponse, la reporter dans `docs/conception/plan.md` ou `VISION.md`, et dans `CLAUDE.md` si elle touche le code (skill `trancher`).
- **Choix important** (stack, structure de la scène, hébergement, dépendance) : écrire un ADR dans `docs/decisions/` à partir de `modele.md`, numéro suivant. On ne réécrit pas un ADR accepté : on en écrit un nouveau qui le remplace et on change le statut de l'ancien.
- **Fin d'une étape** : une entrée dans `docs/journal.md` (fait, reste, problèmes) et mise à jour de `CLAUDE.md` (skill `fin-etape`).
- **Asset, son ou police d'un tiers** : une ligne dans `docs/credits.md` avant l'ajout.
- **Incohérence trouvée** entre documents ou entre document et code : la noter dans `docs/questions-ouvertes.md`, ne pas choisir seul.
- `VISION.md` est le texte de Romain : on n'y change que ce qu'il a tranché.
- Rédaction en français, phrases courtes, tableaux et listes plutôt que longs paragraphes. Liens relatifs entre fichiers.
