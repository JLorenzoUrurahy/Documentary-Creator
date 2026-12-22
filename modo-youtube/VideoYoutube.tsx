import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { aplicarTema } from "../src/estilo";
import { CapituloVideo } from "../src/motor/Capitulo";
import type { AudioCapitulo, Capitulo } from "../src/tipos";
import { PlanoNaTela } from "./Planos";
import { Inscrever, Legenda, SEGUNDOS_INSCREVER, TelaFinal } from "./Sobreposicoes";
import { Som } from "./Som";
import { montarEdicao } from "./tempo";
import type { EdicaoYoutube } from "./tipos";

export type PropsYoutube = {
  capitulo: Capitulo;
  audio: AudioCapitulo;
  edicao: EdicaoYoutube;
};

// O capítulo do motor comum fica embaixo, sem mudança. Por cima entram os
// planos da edição, a legenda, a inscrição, a tela final e o som.
export const VideoYoutube: React.FC<PropsYoutube> = ({ capitulo, audio, edicao }) => {
  aplicarTema(capitulo.tema);
  const { fps } = useVideoConfig();
  const quadro = useCurrentFrame();
  const montagem = useMemo(
    () => montarEdicao(capitulo, audio, edicao, fps),
    [capitulo, audio, edicao, fps],
  );
  const { planos, inicioTelaFinal, quadroDe } = montagem;
  const coberto =
    quadro >= inicioTelaFinal ||
    planos.some((p) => quadro >= p.inicio && quadro < p.inicio + p.duracao);
  return (
    <AbsoluteFill>
      <CapituloVideo capitulo={capitulo} audio={audio} />
      {planos.map((p, n) => (
        <Sequence key={n} from={p.inicio} durationInFrames={p.duracao}>
          <PlanoNaTela plano={p.plano} duracao={p.duracao} />
        </Sequence>
      ))}
      <Sequence from={quadroDe(edicao.inscrever)} durationInFrames={SEGUNDOS_INSCREVER * fps} layout="none">
        <Inscrever />
      </Sequence>
      <Sequence from={inicioTelaFinal}>
        <TelaFinal proximo={edicao.proximo} />
      </Sequence>
      {coberto ? <Legenda montagem={montagem} /> : null}
      <Som edicao={edicao} montagem={montagem} />
    </AbsoluteFill>
  );
};
