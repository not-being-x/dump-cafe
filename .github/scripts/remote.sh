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
    # La version est relue par le shell distant : seulement des chiffres et des points.
    [[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Version invalide : $version" >&2; exit 1; }
    # Redéployer la version en ligne écraserait previous avec elle-même et casserait le rollback.
    if [ "$(ssh deploy readlink "$DEPLOY_PATH/current" || true)" = "releases/$version" ]; then
      echo "La version $version est déjà en ligne : rien à déployer." >&2
      exit 1
    fi
    ssh deploy mkdir -p "$DEPLOY_PATH/releases/$version"
    # --link-dest : les fichiers identiques à la version en ligne (musique, sons) deviennent des liens physiques,
    # au lieu d'une copie par version gardée. Au tout premier déploiement, il n'y a pas encore de version en ligne.
    lien_vers_la_version_en_ligne=()
    if ssh deploy test -L "$DEPLOY_PATH/current"; then
      lien_vers_la_version_en_ligne=(--link-dest="$DEPLOY_PATH/current/")
    fi
    # Droits fixes, indépendants du runner : Apache tourne sous le compte, rien n'a besoin d'être lisible par les autres.
    rsync -az --delete --chmod=D750,F640 "${lien_vers_la_version_en_ligne[@]}" "$build/" "deploy:$DEPLOY_PATH/releases/$version/"
    ssh deploy bash -s -- "$DEPLOY_PATH" "$version" <<'DISTANT'
set -euo pipefail
cd "$1"
if [ -L current ]; then basename "$(readlink current)" > previous; fi
ln -sfn "releases/$2" current.nouveau
mv -Tf current.nouveau current
echo "Version en ligne : $2"
DISTANT
    # Élagage à part, par numéro de version : un échec ici ne doit pas faire croire que la bascule a raté.
    ssh deploy bash -s -- "$DEPLOY_PATH" "$version" "$VERSIONS_GARDEES" <<'DISTANT' || echo "::warning::Élagage des anciennes versions en échec"
set -euo pipefail
cd "$1"
garder="$2 $(cat previous 2>/dev/null || true)"
ls -1 releases | sort -V | head -n -"$3" | while read -r ancienne; do
  case " $garder " in *" $ancienne "*) ;; *) rm -rf "releases/$ancienne" ;; esac
done
DISTANT
    ;;
  rollback)
    ssh deploy bash -s -- "$DEPLOY_PATH" <<'DISTANT'
set -euo pipefail
cd "$1"
# Au premier déploiement, il n'y a rien à restaurer : la correction partira dans une nouvelle version.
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
