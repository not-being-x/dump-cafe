---
name: trancher
description: Enregistre une décision prise par Romain sur une question ouverte (palette, musique, hébergement, fonctionnalité, choix technique, incohérence entre documents) - coche la question, écrit l'ADR si besoin, met à jour le plan, VISION.md, CLAUDE.md et les règles .claude/rules. À utiliser dès que Romain donne une réponse du type « on part sur… », « j'ai décidé que… ».
argument-hint: "<la décision>"
---

# Trancher : $ARGUMENTS

1. **Retrouver la question** dans `docs/questions-ouvertes.md`. Si elle n'y est pas, l'ajouter directement dans « Tranchées ». Si la réponse est ambiguë ou incomplète, demander une précision avant d'écrire.
2. **La cocher** et la déplacer dans « Tranchées » : `- [x] JJ/MM/AAAA — <question> : <réponse>`.
3. **ADR** dans `docs/decisions/` (à partir de `modele.md`, numéro suivant) si la décision :
   - change la stack, l'hébergement ou la structure de la scène,
   - ajoute une dépendance ou un service externe,
   - remplace une décision précédente (mettre alors l'ancienne en « remplacée par NNNN »).
   Une simple valeur (durée du Pomodoro, couleur) n'a pas besoin d'ADR.
4. **Reporter** la réponse dans `docs/conception/plan.md` et, si Romain le veut, dans `VISION.md`.
5. **`CLAUDE.md`** : retirer la question de « Questions ouvertes » et ajouter la règle si elle touche le code.
6. **`.claude/rules/`** : mettre à jour la règle concernée si la décision change ce que le code doit faire (palette → `pixel-art-et-assets.md`, audio → `animations-et-audio.md`…).
7. **Code existant** : chercher les marqueurs `À trancher` liés (`grep -rn "À trancher" src public`) et les signaler à Romain (sans les modifier sans accord).
8. Résumer en deux lignes ce qui a été mis à jour.
