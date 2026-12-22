// Entrada própria do modo "Vídeo do YouTube". O projeto normal usa src/index.ts
// e não carrega nada desta pasta.
import React from "react";
import { type CalculateMetadataFunction, Composition, registerRoot } from "remotion";
import { ALTURA, FPS, LARGURA } from "../src/estilo";
import { montarEdicao } from "./tempo";
import { videos } from "./videos";
import { type PropsYoutube, VideoYoutube } from "./VideoYoutube";

const calcular: CalculateMetadataFunction<PropsYoutube> = ({ props }) => ({
  durationInFrames: montarEdicao(props.capitulo, props.audio, props.edicao, FPS).total,
});

const Raiz: React.FC = () => (
  <>
    {videos.map((props) => (
      <Composition
        key={props.edicao.numero}
        id={`youtube-${props.edicao.numero}`}
        component={VideoYoutube}
        defaultProps={props}
        calculateMetadata={calcular}
        durationInFrames={FPS}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
      />
    ))}
  </>
);

registerRoot(Raiz);
