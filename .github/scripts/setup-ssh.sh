#!/usr/bin/env bash
# Prépare l'alias SSH « deploy » vers alwaysdata à partir des secrets de l'environnement production.
set -euo pipefail

# Sans empreinte du serveur vérifiée, on ne se connecte pas : jamais de ssh-keyscan à l'aveugle.
: "${HOST:?}" "${SSH_USER:?}" "${SSH_KEY:?}" "${SSH_KNOWN_HOSTS:?SSH_KNOWN_HOSTS manquant}"
PORT="${PORT:-22}"

mkdir -p ~/.ssh
chmod 700 ~/.ssh
printf '%s\n' "$SSH_KEY" > ~/.ssh/deploy_key
chmod 600 ~/.ssh/deploy_key

printf '%s\n' "$SSH_KNOWN_HOSTS" > ~/.ssh/known_hosts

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
