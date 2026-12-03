# dump-cafe

Un café de nuit en pixel art, pour poser son navigateur et travailler au calme : vue sur une rue sous la pluie, radio lofi, tasse fumante.

**En ligne : [var-dump.dev](https://var-dump.dev)**

![La scène du café : fenêtre sur la ville sous la pluie, laptop, ardoise des cafés, tasse, lampe, radio, horloge et tableau noir](docs/capture.png)

## Ce qu'on y trouve

Toute la page est une seule scène ; chaque fonctionnalité est un objet du décor qu'on clique.

| Objet | Ce qu'il fait |
| --- | --- |
| Radio | Pluie enregistrée, lofi, ou les deux ; volume à la molette ou aux flèches |
| Horloge | Minuteur Pomodoro (25/5, pause longue), clochette de porte de café |
| Tableau noir | Page de démarrage : heure, recherche, favoris, séries en cours |
| Tasse | Sert un café ; le total commun s'écrit sur l'ardoise du comptoir |
| Laptop | **Daily PHP** : un défi par jour (crée une fonction, corrige le bug), PHP 8.5 exécuté dans le navigateur en WebAssembly, dans un petit IDE |

## Principes

- **La scène est le site** : une seule page, pas de menu ni de section.
- **Pixel art au facteur entier** : repère 320 × 180 (ou 180 × 320 sur téléphone), agrandi sans flou ; palette [EQUPIX 15](https://lospec.com/palette-list/equpix15) uniquement.
- **Léger** : JS vanilla, aucun framework ; sons générés en Web Audio quand c'est possible.
- **Rien n'est exécuté sur le serveur** : le PHP des défis tourne chez le visiteur, dans un Web Worker.

## Stack

[Astro](https://astro.build) en sortie statique, SCSS, JavaScript sans framework, `<canvas>`, WebGL et Web Audio ; quelques petits fichiers PHP 8.5 pour le dynamique léger ; Vitest pour les tests ; CI et déploiement par GitHub Actions vers [alwaysdata](https://www.alwaysdata.com).

## Lancer en local

Il faut Node 24 (voir `.nvmrc`) et PHP 8.5.

```bash
nvm use
npm install
npm run dev        # Astro et le PHP local
npm test           # tests Vitest
npm run validate   # la même validation que la CI
npm run defis      # régénérer les défis du Daily PHP (exécute les solutions avec PHP)
```

## Pour aller plus loin

- [`VISION.md`](VISION.md) : l'idée et la feuille de route ;
- [`docs/`](docs/README.md) : décisions, plan, journal, crédits ;
- [`CLAUDE.md`](CLAUDE.md) : le résumé du projet pour Claude, avec qui il est développé.

## Licences

Le code et le contenu du projet sont sous [licence MIT](LICENSE). Les fichiers de tiers (musique, sons d'ambiance, polices, logo GitHub d'Octicons, palette EQUPIX 15, moteur PHP en WebAssembly, CodeMirror) gardent leur propre licence : résumé dans [`NOTICE`](NOTICE), détail avec auteur et source dans [`docs/credits.md`](docs/credits.md). Les morceaux et la pluie sous CC BY 4.0 exigent un crédit visible : la radio l'affiche dans la scène, garde-le si tu forkes.

## Contributions

Projet personnel : les pull requests ne sont pas acceptées, mais n'hésite pas à forker.
