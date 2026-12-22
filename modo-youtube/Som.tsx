import React from "react";
import { interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import type { Montagem } from "./tempo";
import type { EdicaoYoutube } from "./tipos";

const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 1 enquanto há fala, 0 longe dela, com rampa de meio segundo.
const presencaDaFala = (quadro: number, falas: [number, number][], rampa: number) => {
  let maior = 0;
  for (const [i, f] of falas) {
    if (quadro < i - rampa) {
      break;
    }
    maior = Math.max(
      maior,
      interpolate(quadro, [i - rampa, i, f, f + rampa], [0, 1, 1, 0], preso),
    );
  }
  return maior;
};

export const Som: React.FC<{ edicao: EdicaoYoutube; montagem: Montagem }> = ({
  edicao,
  montagem,
}) => {
  const { fps } = useVideoConfig();
  const { porId, falas, quadroDe, total } = montagem;
  const silencios = (edicao.silencios ?? []).map((s) => {
    const inicio = quadroDe(s);
    return [inicio, inicio + s.segundos * fps] as const;
  });
  return (
    <>
      {edicao.trilha.map((faixa, n) => {
        const inicio = faixa.de ? quadroDe({ cena: faixa.de }) : 0;
        const ultima = faixa.ate ? porId.get(faixa.ate) : undefined;
        const fim = ultima ? ultima.inicio + ultima.duracao : total;
        const duracao = fim - inicio;
        const cheio = faixa.volume ?? 0.5;
        return (
          <Sequence key={n} from={inicio} durationInFrames={duracao} layout="none">
            <Audio
              loop
              src={staticFile(faixa.arquivo)}
              volume={(q) => {
                const quadro = q + inicio;
                const entra = interpolate(
                  q,
                  [0, fps * 1.5, duracao - fps * 2, duracao],
                  [0, 1, 1, 0],
                  preso,
                );
                const calado = silencios.reduce(
                  (v, [a, b]) =>
                    Math.min(
                      v,
                      interpolate(quadro, [a - 8, a, b, b + fps], [1, 0, 0, 1], preso),
                    ),
                  1,
                );
                // Sob a voz a trilha cai para menos da metade.
                const abaixo = 1 - 0.6 * presencaDaFala(quadro, falas, fps * 0.5);
                return cheio * entra * calado * abaixo;
              }}
            />
          </Sequence>
        );
      })}
      {(edicao.efeitos ?? []).map((efeito, n) => (
        <Sequence key={`e${n}`} from={Math.max(0, quadroDe(efeito) - 3)} layout="none">
          <Audio
            src={staticFile(`youtube/sons/${efeito.som}.mp3`)}
            volume={efeito.volume ?? 0.35}
          />
        </Sequence>
      ))}
    </>
  );
};
