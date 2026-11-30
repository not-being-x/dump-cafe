# 0006 — Pénombre : le mur de base devient ardoise

Date : 30/11/2026 · Statut : acceptée, complète [0004](0004-decor-prolonge-jusqu-aux-bords.md) et [0005](0005-lumiere-et-ombre-par-tramage.md) · Décidé par : Romain

## Contexte

Un troisième retour visuel a relevé que la pièce était trop uniformément éclairée. Le mur `prune` était identique partout, donc la lampe ne « gagnait » pas. Le halo se lisait comme un disque, et le côté droit (cadran crème, radio rouge, grand aplat vert du tableau) était plus lumineux que la fenêtre. Un café de nuit doit être sombre, avec deux sources de lumière : la lampe et la fenêtre.

## Décision

- Le **mur de base** passe de `prune` à **`ardoise`** : c'est la pénombre. Les coins et le côté gauche sont sombres d'office.
- La lumière remonte une **rampe de trois tons** : `ardoise` → `prune` → `vieux-rose`.
- **Lumière de la lampe** (`niveauDeLumiere`, `src/scene/lumiere.js`) :
  - un **cône vers le bas** sous l'abat-jour, plus une **lueur diffuse** autour, plus faible (elle ne dépasse pas le palier `prune`) ;
  - le bord est rendu irrégulier par un bruit déterministe en blocs de 4 px (`bruitDeCellule`).
  - Paliers pleins et frange étroite en damier (`couleurEnZones`). Réglages : `LUMIERE` dans `disposition.js`.
- **Plafond** tramé en lignes d'`encre` à `ardoise`. **Plateau** en `vieux-rose` (le bois dans l'ombre), réchauffé sous la lampe (`ambre`, `orange`, `bois`).
- **Objets et décor loin de la lampe** :
  - couleurs assombries : radio en `vieux-rose`, cadran de l'horloge en `bois`, droite du tableau en `ardoise`, étagère et cadre en `vieux-rose` ;
  - **bord chaud du côté de la lampe** (`rouge`, `orange`, `bois`).
- La fenêtre et la lampe doivent rester **les éléments les plus clairs** de la scène.

## Conséquences

- `COULEUR_DU_MUR = 'ardoise'` et `$mur: $ardoise` (un test vérifie la concordance) ; le prolongement hors de la scène devient `encre` en haut, `ardoise` sur les côtés, `encre` en bas.
- Un nouvel objet ou sprite se dessine dans l'ombre par défaut, avec un éclairage cohérent avec la position de la lampe.
- Le liseré de lumière autour de la fenêtre a été essayé puis retiré : en pointillé, il faisait du grain, et sur le mur sombre la fenêtre ressort seule.

## Options écartées

- Assombrir le mur par un tramage vers les coins : un dégradé vertical toucherait les bords et ferait une couture avec le prolongement (0004).
- Garder le mur `prune` et éclaircir davantage autour de la lampe : il n'y a pas de teinte plus claire que `vieux-rose` dans la palette sans passer au `bois`, trop saturé pour un mur.
