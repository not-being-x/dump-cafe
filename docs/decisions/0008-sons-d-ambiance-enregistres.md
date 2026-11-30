# 0008 — Sons d'ambiance enregistrés : CC BY accepté avec mention visible

Date : 30/11/2026 · Statut : acceptée, complétée par [0009](0009-musique-cc-by-avec-credit-visible.md) · Décidé par : Romain

## Contexte

La pluie générée en Web Audio (bruit filtré) sonne synthétique. Romain a proposé un vrai enregistrement : « Rain on Windows, Interior, A » d'InspectorJ (Freesound n°346642). L'agent `verificateur-licences` a établi qu'il est sous **CC BY 4.0** : usage et modification permis, mais **mention visible obligatoire** et modifications à signaler. Les règles n'acceptaient jusque-là que du CC0 et demandaient des sons d'ambiance générés.

## Décision

- Les **sons d'ambiance** (pluie, rumeur de la rue…) peuvent être des **enregistrements**, en **CC0** ou en **CC BY**, avec une **mention visible dans la scène** (auteur, source, licence, modifications), liée à la source et au texte de la licence.
- La **musique** reste **CC0 (ou domaine public) uniquement**.
- La pluie de la radio est l'enregistrement d'InspectorJ, en `public/audio/pluie-vitre.ogg` :
  - copié sans réencodage ;
  - lu en Web Audio en boucle, avec un fondu enchaîné d'environ 1 s au chargement (`bouclerSansCouture`) : jamais de `<audio loop>` ni de MP3 ;
  - la pluie générée reste le **repli** si le fichier manque ou ne se décode pas.
- La mention apparaît en interface fine (décision 0007) au survol et au focus de la radio : « pluie : InspectorJ · Freesound · CC BY 4.0 · modifié », avec deux liens.

## Conséquences

- Chaque son d'ambiance enregistré a sa ligne dans `docs/credits.md` **avant** l'ajout, avec l'emplacement de sa mention visible, et passe par l'agent `verificateur-licences`.
- Le fichier pèse 409 Ko. Il est chargé à la demande (premier allumage), jamais au chargement de la page.
- Les règles `animations-et-audio.md` et l'agent `verificateur-licences` sont mis à jour.

## Options écartées

- CC0 strict pour tout : il aurait fallu chercher un autre enregistrement de qualité comparable.
- Garder la pluie générée seule : aucun fichier, mais un son moins naturel.
- Mention seulement dans `docs/credits.md` : insuffisant pour la CC BY, qui demande une mention visible par le public.
