#!/usr/bin/env bash
# Confere o protocolo e gera o MP4. O WebGL dos mapas roda por software.
#
#   bash modo-youtube/render.sh 201                      vídeo inteiro
#   bash modo-youtube/render.sh 201 --frames=0-2280      só um trecho
set -euo pipefail
cd "$(dirname "$0")/.."
n=${1:?Uso: bash modo-youtube/render.sh N [opções do Remotion]}
shift
node modo-youtube/scripts/imagens.mjs "$n"
node modo-youtube/scripts/satelite.mjs "$n"
node modo-youtube/scripts/musica.mjs "$n"
node modo-youtube/scripts/protocolo.mjs "$n"
mkdir -p out
npx remotion render modo-youtube/entrada.tsx "youtube-$n" "out/youtube-$n.mp4" --gl=swangle "$@"
