#!/usr/bin/env bash
# Prepara o modo "Vídeo do YouTube". Rode depois de scripts/instalar-pack.sh.
set -euo pipefail
cd "$(dirname "$0")"
npm install --no-audit --no-fund --silent
[ -f ../public/youtube/sons/tensao.mp3 ] || bash scripts/sons.sh
echo "Modo Vídeo do YouTube pronto."
