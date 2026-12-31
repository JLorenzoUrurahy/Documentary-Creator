#!/usr/bin/env bash
# Folha de quadros de um capítulo: um quadro perto do fim de cada cena, em
# folhas de até 24 quadros. Serve para conferir o visual antes de narrar
# (usa a duração estimada) e depois de narrar (usa a duração real).
#
#   bash scripts/rascunho.sh <N> <pasta de saída>
#   bash scripts/rascunho.sh 201-en <pasta>   (versão em outro idioma)
set -euo pipefail
cd "$(dirname "$0")/.."
numero="${1:?Uso: bash scripts/rascunho.sh <N> <pasta de saída>}"
saida="${2:?Uso: bash scripts/rascunho.sh <N> <pasta de saída>}"
mkdir -p "$saida"

# Um quadro a 90% de cada cena, pela linha do tempo de scripts/lib/tempo.mjs.
quadros=$(node --input-type=module -e '
import { linhaDoTempo } from "./scripts/lib/tempo.mjs";
console.log(linhaDoTempo(process.argv[1]).trechos.map((t) => Math.round(t.quadroInicial + t.quadros * 0.9)).join(" "));
' "$numero")

n=0
for quadro in $quadros; do
  n=$((n + 1))
  npx remotion still "capitulo-$numero" "$saida/$(printf %03d "$n").png" --frame="$quadro" --scale=0.34 >/dev/null 2>&1 \
    || echo "falhou a cena $n (quadro $quadro)"
done

folha=0
for inicio in $(seq 1 24 "$n"); do
  folha=$((folha + 1))
  ffmpeg -y -v error -start_number "$inicio" -i "$saida/%03d.png" -frames:v 1 \
    -vf "tile=4x6:padding=4" "$saida/folha-$folha.jpg"
done
echo "$n quadros em $folha folha(s): $saida/folha-*.jpg"
