#!/usr/bin/env bash
# Même validation en local et en CI (sauf les audits de dépendances et les messages de commit).
set -uo pipefail

racine="$(cd "$(dirname "$0")/.." && pwd)"
cd "$racine" || exit 1
echec=0

etape() { echo; echo "== $1 =="; }

etape "package.json"
node -e "JSON.parse(require('fs').readFileSync('package.json','utf8'))" || echec=1

if [ ! -d node_modules ]; then
  echo "✗ node_modules absent (npm ci)." >&2
  exit 1
fi

etape "Astro (types des .astro et du JS)"
npx --no-install astro check || echec=1

etape "ESLint"
npx --no-install eslint . || echec=1

etape "PHP (syntaxe)"
if command -v php >/dev/null 2>&1; then
  while IFS= read -r -d '' fichier; do
    php -l "$fichier" >/dev/null || { php -l "$fichier"; echec=1; }
  done < <(find public -name '*.php' -print0)
  echo "· $(find public -name '*.php' | wc -l | tr -d ' ') fichier(s) PHP vérifié(s)"
else
  echo "✗ PHP absent : impossible de vérifier public/**/*.php." >&2
  echec=1
fi

echo
if [ "$echec" -eq 0 ]; then echo "✓ Validation réussie."; else echo "✗ Validation en échec." >&2; fi
exit "$echec"
