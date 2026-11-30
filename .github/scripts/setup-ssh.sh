#!/usr/bin/env bash
# Prépare l'alias SSH « deploy » vers alwaysdata à partir des secrets du dépôt.
set -euo pipefail

: "${HOST:?}" "${SSH_USER:?}" "${SSH_KEY:?}"
PORT="${PORT:-22}"

mkdir -p ~/.ssh
chmod 700 ~/.ssh
printf '%s\n' "$SSH_KEY" > ~/.ssh/deploy_key
chmod 600 ~/.ssh/deploy_key

if [ -n "${SSH_KNOWN_HOSTS:-}" ]; then
  printf '%s\n' "$SSH_KNOWN_HOSTS" > ~/.ssh/known_hosts
else
  echo "::warning::SSH_KNOWN_HOSTS absent : empreinte du serveur récupérée sans vérification (ssh-keyscan)"
  ssh-keyscan -p "$PORT" "$HOST" > ~/.ssh/known_hosts 2>/dev/null
fi

cat > ~/.ssh/config <<EOF
Host deploy
  HostName $HOST
  Port $PORT
  User $SSH_USER
  IdentityFile ~/.ssh/deploy_key
  IdentitiesOnly yes
  StrictHostKeyChecking yes
EOF
chmod 600 ~/.ssh/config
