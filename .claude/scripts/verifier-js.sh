#!/usr/bin/env bash
# Hook PostToolUse : ESLint sur un .js, .mjs ou .astro modifié.
set -u

racine="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
fichier="$(python3 -c 'import json,sys; d=json.load(sys.stdin); print((d.get("tool_input") or {}).get("file_path",""))' 2>/dev/null)"

case "$fichier" in
  *.js|*.mjs|*.astro) ;;
  *) exit 0 ;;
esac
[ -f "$fichier" ] || exit 0
cd "$racine" || exit 0
[ -x node_modules/.bin/eslint ] || exit 0

if ! sortie="$(node_modules/.bin/eslint "$fichier" 2>&1)"; then
  echo "ESLint signale des problèmes dans $fichier :" >&2
  echo "$sortie" | head -n 30 >&2
  exit 2
fi
exit 0
