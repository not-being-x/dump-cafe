#!/usr/bin/env bash
# Usage : remote.sh deploy <version> <dossier du build> | rollback
# Sur alwaysdata, DEPLOY_PATH contient releases/<version>/ et le lien current, racine du site.
# La version remplacée est notée dans DEPLOY_PATH/previous, pour le rollback.
set -euo pipefail

: "${DEPLOY_PATH:?DEPLOY_PATH manquant}"
action="${1:?deploy ou rollback}"
VERSIONS_GARDEES=3

case "$action" in
  deploy)
    version="${2:?version manquante}"
    build="${3:?dossier du build manquant}"
    ssh deploy mkdir -p "$DEPLOY_PATH/releases/$version"
    # --link-dest : les fichiers identiques à la version en ligne (musique, sons) deviennent des liens physiques,
    # au lieu d'une copie par version gardée.
    rsync -az --delete --link-dest="$DEPLOY_PATH/current/" "$build/" "deploy:$DEPLOY_PATH/releases/$version/"
    ssh deploy bash -s -- "$DEPLOY_PATH" "$version" "$VERSIONS_GARDEES" <<'DISTANT'
set -euo pipefail
cd "$1"
if [ -L current ]; then basename "$(readlink current)" > previous; fi
ln -sfn "releases/$2" current.nouveau
mv -Tf current.nouveau current
garder="$2 $(cat previous 2>/dev/null || true)"
ls -1t releases | tail -n +"$(($3 + 1))" | while read -r ancienne; do
  case " $garder " in *" $ancienne "*) ;; *) rm -rf "releases/$ancienne" ;; esac
done
echo "Version en ligne : $2"
DISTANT
    ;;
  rollback)
    ssh deploy bash -s -- "$DEPLOY_PATH" <<'DISTANT'
set -euo pipefail
cd "$1"
[ -s previous ] || { echo "Aucune version précédente à restaurer" >&2; exit 1; }
precedente="$(cat previous)"
[ -d "releases/$precedente" ] || { echo "releases/$precedente a disparu" >&2; exit 1; }
ln -sfn "releases/$precedente" current.nouveau
mv -Tf current.nouveau current
echo "Restaurée : $precedente"
DISTANT
    ;;
  *)
    echo "Action inconnue : $action" >&2
    exit 1
    ;;
esac
