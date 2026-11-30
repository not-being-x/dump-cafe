# dump-cafe

Un café de nuit en pixel art, pour travailler au calme : la pluie tombe sur une rue de nuit derrière la fenêtre, une radio joue du lofi, la tasse fume. Chaque objet du décor est une fonctionnalité.

Bientôt sur [var-dump.dev](https://var-dump.dev). La vision complète : [VISION.md](VISION.md).

## Lancer en local

Node 24 et PHP 8.5.

```bash
npm ci
npm run dev          # http://localhost:4321
```

Le PHP (`/coffee`) se teste sur le build :

```bash
npm run build
php -S 127.0.0.1:8080 -t dist   # http://127.0.0.1:8080/coffee.php → 418
```

Avant de pousser :

```bash
npm test
npm run validate
```

## Documentation

- [docs/](docs/README.md) : plan, décisions, journal, questions ouvertes, crédits.
- [CHANGELOG.md](CHANGELOG.md) : les versions.

## Stack

Astro (statique), SCSS, JS vanilla, canvas, Web Audio API, un peu de PHP. Hébergé sur alwaysdata.
