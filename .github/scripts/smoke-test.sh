#!/usr/bin/env bash
# Usage : BASE_URL=… [COFFEE_PATH=/coffee] [CAFES_PATH=/cafes] [ANILIST_PATH=/anilist] [EXPECTED_VERSION=…] smoke-test.sh
# Vérifie que la scène est servie, que /coffee est une théière, que le compteur de cafés répond (sans en servir)
# et, si demandé, la version en ligne.
set -euo pipefail

: "${BASE_URL:?BASE_URL manquant}"
COFFEE_PATH="${COFFEE_PATH:-/coffee}"
CAFES_PATH="${CAFES_PATH:-/cafes}"
ANILIST_PATH="${ANILIST_PATH:-/anilist}"

page=$(curl -fsS "$BASE_URL/")
if ! grep -q 'calque--pluie' <<<"$page"; then
  echo "::error::$BASE_URL/ ne contient pas la scène (canvas de la pluie absent)"
  exit 1
fi

code_cafe=$(curl -s -o /dev/null -w '%{http_code}' "$BASE_URL$COFFEE_PATH")
if [ "$code_cafe" != "418" ]; then
  echo "::error::$COFFEE_PATH répond $code_cafe (attendu 418 I'm a teapot)"
  exit 1
fi

# Lecture seule : aucun café n'est servi par le test, le compteur en ligne reste juste.
if ! curl -fsS "$BASE_URL$CAFES_PATH" | grep -Eq '^\{"cafes":[0-9]+\}$'; then
  echo "::error::$CAFES_PATH ne renvoie pas le total des cafés"
  exit 1
fi
code_hors_du_site=$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'Sec-Fetch-Site: cross-site' "$BASE_URL$CAFES_PATH")
if [ "$code_hors_du_site" != "403" ]; then
  echo "::error::$CAFES_PATH accepte un café servi hors du site ($code_hors_du_site, attendu 403)"
  exit 1
fi

# AniList : une liste (vide tant que le pseudo n'est pas réglé) ; 503 toléré si AniList ne répond pas et sans cache.
reponse_anilist=$(mktemp)
code_anilist=$(curl -s --max-time 15 -o "$reponse_anilist" -w '%{http_code}' "$BASE_URL$ANILIST_PATH")
if [ "$code_anilist" = "200" ] && ! grep -q '"enCours":\[' "$reponse_anilist"; then
  echo "::error::$ANILIST_PATH ne renvoie pas la liste des séries en cours"
  exit 1
fi
if [ "$code_anilist" != "200" ] && [ "$code_anilist" != "503" ]; then
  echo "::error::$ANILIST_PATH répond $code_anilist"
  exit 1
fi

version=$(curl -fsS "$BASE_URL/version.txt" | tr -d '[:space:]')
if [ -n "${EXPECTED_VERSION:-}" ] && [ "$version" != "$EXPECTED_VERSION" ]; then
  echo "::error::Le site est en version '$version', attendu $EXPECTED_VERSION"
  exit 1
fi

echo "✓ Scène servie, $COFFEE_PATH en 418, $CAFES_PATH et $ANILIST_PATH répondent, version ${version:-inconnue}"
