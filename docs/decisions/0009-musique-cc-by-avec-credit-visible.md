# 0009 — Musique : CC0 ou CC BY, avec crédit visible du morceau en cours

Date : 30/11/2026 · Statut : acceptée, complète [0008](0008-sons-d-ambiance-enregistres.md) · Décidé par : Romain

## Contexte

L'étape 4b ajoute du lofi à la radio. Les sources de qualité trouvées sont en CC0 (HoliznaCC0) et surtout en **CC BY 4.0** : l'album City Nights de Purrple Cat, et Coffee Jazz Lofi de Marcelo Fernández. Toutes ont été vérifiées par l'agent `verificateur-licences`. La décision 0008 réservait le CC BY aux sons d'ambiance et laissait la musique en CC0 seulement. Free To Use, une autre source envisagée, a été écartée : sa licence maison n'autorise ni un site web ni l'hébergement des fichiers.

## Décision

- La **musique** peut être en **CC0** (ou domaine public) ou en **CC BY**, jamais en NC, ND, SA ou sous licence maison.
- Un morceau en CC BY a un **crédit visible du morceau en cours** dans la scène : titre, artiste, licence et modification. Il est en interface fine (décision 0007), au survol ou au focus de la radio et brièvement à chaque changement, avec un lien vers la source et un autre vers le texte de la licence. Les morceaux en CC0 sont crédités de la même façon, par courtoisie.
- Le texte de crédit imposé par un auteur est repris tel quel dans `docs/credits.md` (par exemple pour Marcelo Fernández).
- **Modification signalée** : la conversion en Opus 96 kb/s (« converti »).
- La liste des morceaux vit dans `src/scene/musique.js` (`MORCEAUX`). Un test vérifie que chaque fichier existe et a sa ligne dans `docs/credits.md`.

## Conséquences

- Musique de l'étape 4b : 15 morceaux, environ 33 Mo dans `public/audio/musique/`, lus en flux un par un (jamais au chargement de la page).
- Règles `animations-et-audio.md`, en-tête de `docs/credits.md`, agent `verificateur-licences` et `CLAUDE.md` mis à jour.
- Une nouvelle piste passe toujours par : vérification de licence, puis ligne de crédits, puis copie du fichier, puis entrée dans `MORCEAUX`.

## Options écartées

- CC0 seulement : la sélection aurait été réduite à quelques morceaux de HoliznaCC0.
- Crédits seulement dans `docs/credits.md` : insuffisant pour le CC BY, qui demande un crédit visible par le public.
- Licences maison « free to use » (Free To Use, ElevenLabs…) : conditions incompatibles avec un site ou avec l'hébergement des fichiers.
