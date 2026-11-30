#!/usr/bin/env bash
# Hook PostToolUse : php -l sur un .php modifié.
set -u

fichier="$(python3 -c 'import json,sys; d=json.load(sys.stdin); print((d.get("tool_input") or {}).get("file_path",""))' 2>/dev/null)"

case "$fichier" in
  *.php) ;;
  *) exit 0 ;;
esac
[ -f "$fichier" ] || exit 0
command -v php >/dev/null 2>&1 || exit 0

if ! sortie="$(php -l "$fichier" 2>&1)"; then
  echo "Erreur de syntaxe PHP dans $fichier :" >&2
  echo "$sortie" >&2
  exit 2
fi
exit 0
