#!/usr/bin/env bash
# Sintetiza os efeitos sonoros e uma base de tensão. São feitos do zero com o
# ffmpeg, então não dependem de licença de ninguém.
#
#   bash modo-youtube/scripts/sons.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
d=public/youtube/sons
mkdir -p "$d"
f() { ffmpeg -y -v error "$@"; }
mp3=(-ar 44100 -b:a 128k)
f -f lavfi -i "aevalsrc='0.9*sin(2*PI*(42*t+3.5*(1-exp(-12*t))))*exp(-2.6*t)+0.25*(random(0)*2-1)*exp(-30*t)':d=2:s=44100" \
  -af "lowpass=f=900,afade=t=out:st=1.4:d=0.6" "${mp3[@]}" "$d/impacto.mp3"
f -f lavfi -i "anoisesrc=d=0.8:c=pink:a=0.6:r=44100:seed=1" \
  -af "bandpass=f=900:w=900,afade=t=in:d=0.4:curve=qsin,afade=t=out:st=0.4:d=0.4" "${mp3[@]}" "$d/transicao.mp3"
f -f lavfi -i "aevalsrc='(0.22*sin(2*PI*(110*t+45*t*t))+0.12*(random(0)*2-1))*pow(t/3,2)':d=3:s=44100" \
  -af "lowpass=f=2600,afade=t=out:st=2.93:d=0.07" "${mp3[@]}" "$d/subida.mp3"
f -f lavfi -i "aevalsrc='0.5*sin(2*PI*1500*t)*exp(-70*t)':d=0.2:s=44100" "${mp3[@]}" "$d/clique.mp3"
f -f lavfi -i "anoisesrc=d=0.45:c=white:a=0.35:r=44100:seed=2" \
  -af "highpass=f=1800,tremolo=f=24:d=0.8,afade=t=in:d=0.05,afade=t=out:st=0.15:d=0.3" "${mp3[@]}" "$d/papel.mp3"
# 60 segundos com ciclos inteiros: emenda sem estalo quando repete.
f -f lavfi -i "aevalsrc='0.30*sin(2*PI*55*t)*(0.7+0.3*sin(2*PI*t/15))+0.18*sin(2*PI*82.5*t)*(0.6+0.4*sin(2*PI*t/20))+0.10*sin(2*PI*110.25*t)*(0.5+0.5*sin(2*PI*t/12))+0.07*sin(2*PI*130.8*t)*(0.5-0.5*cos(2*PI*t/30))':d=60:s=44100" \
  -af "lowpass=f=700,aecho=0.8:0.6:90|170:0.25|0.18" "${mp3[@]}" "$d/tensao.mp3"
ls "$d"
