# 0020 — Content-Security-Policy

Date : 03/12/2026 · Statut : acceptée · Décidé par : Romain

## Contexte

Le site n'avait pas de CSP. Depuis le laptop interactif (décisions 0017 et 0018), la page charge un moteur PHP en WebAssembly et un éditeur de code. Une CSP limite ce qu'une éventuelle injection pourrait charger ou exécuter.

## Décision

En-tête posé par `public/.htaccess` sur toutes les réponses :

```text
default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self';
style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; media-src 'self';
connect-src 'self'; object-src 'none'; base-uri 'self';
form-action 'self' https://duckduckgo.com; frame-ancestors 'none'; upgrade-insecure-requests
```

Exceptions, chacune justifiée :

| Directive | Pourquoi |
| --- | --- |
| `script-src 'wasm-unsafe-eval'` | compiler le moteur PHP en WebAssembly (décision 0017) ; **pas** d'`unsafe-eval` |
| `style-src 'unsafe-inline'` | attributs `style` posés par `placer()` et balise `<style>` de CodeMirror ; aucun script en ligne n'est autorisé |
| `form-action https://duckduckgo.com` | la recherche du tableau noir (décision 0015) |

## Conséquences

- Tout est chargé depuis var-dump.dev : un script, une police ou un appel vers un autre site est refusé par le navigateur.
- Vérifié avant la mise en ligne, sous exactement cet en-tête : scène et effets WebGL, radio (pluie et lofi), horloge, tasse, tableau (AniList), IDE et PHP dans son worker, sans aucune violation.
- La vérification du site en ligne (test de fumée avec `EXIGER_CSP=1`) exige **un seul** en-tête, **identique** à celui de `public/.htaccess` : elle échoue, et déclenche le rollback, s'il disparaît, change ou s'il s'en ajoute un second.
- Ne jamais ajouter `'unsafe-eval'` : la CSP bloque aussi les `eval` que le moteur PHP permettrait depuis le code d'un défi (vrzno, `emscripten_run_script`).
- `'wasm-unsafe-eval'` demande Chrome 97, Firefox 102 ou Safari 16 au moins : plus ancien, PHP ne démarre pas dans l'IDE, le reste de la scène fonctionne.
- **Ajouter une source** : modifier l'en-tête dans `public/.htaccess`, justifier l'exception ici, tester sous l'en-tête (serveur local qui l'applique) avant de publier.
