import React from "react";
import { type CalculateMetadataFunction, Composition, Still } from "remotion";
import { capitulos } from "./capitulos";
import { canal } from "./capitulos/canal";
import { ALTURA, FPS, LARGURA } from "./estilo";
import { CapituloVideo, type PropsCapitulo } from "./motor/Capitulo";
import {
  ALTURA_CORTE,
  CorteVideo,
  LARGURA_CORTE,
  type PropsCorte,
  trechosDoCorte,
} from "./motor/Corte";
import { ALTURA_CAPA, LARGURA_CAPA, Miniatura } from "./motor/Miniatura";
import { montarLinhaDoTempo } from "./motor/tempo";

// A duração de cada capítulo sai da narração gravada.
const calcular: CalculateMetadataFunction<PropsCapitulo> = ({ props }) => ({
  durationInFrames: montarLinhaDoTempo(props.capitulo, props.audio, FPS).total,
});
const calcularCorte: CalculateMetadataFunction<PropsCorte> = ({ props }) => ({
  durationInFrames: trechosDoCorte(props.capitulo, props.audio, FPS, props.corte).total,
});

// "capitulo-201-en" para a versão em inglês do episódio 201.
const sufixo = ({ capitulo }: PropsCapitulo, original: boolean) =>
  `${capitulo.numero}${original ? "" : `-${capitulo.idioma}`}`;

// Cada capítulo registrado em src/capitulos/index.ts vira a composição
// capitulo-N. Os episódios do canal (src/capitulos/canal.ts, gerado por
// scripts/registrar.mjs) ganham ainda:
//   capitulo-N-en, capitulo-N-es   versões com texto e voz no idioma
//   limpo-N[-idioma]               sem legenda queimada (várias faixas de áudio)
//   corte-N[-idioma]-<id>          Shorts em pé, 1080x1920
//   capa-N[-idioma]-a|b|c          miniaturas 1280x720
export const MyComposition = () => {
  return (
    <>
      {capitulos.map((props) => (
        <Composition
          key={props.capitulo.numero}
          id={`capitulo-${props.capitulo.numero}`}
          component={CapituloVideo}
          defaultProps={props}
          calculateMetadata={calcular}
          durationInFrames={FPS}
          fps={FPS}
          width={LARGURA}
          height={ALTURA}
        />
      ))}
      {canal.map(({ original, ...props }) => {
        const id = sufixo(props, original);
        return (
          <React.Fragment key={id}>
            <Composition
              id={`capitulo-${id}`}
              component={CapituloVideo}
              defaultProps={props}
              calculateMetadata={calcular}
              durationInFrames={FPS}
              fps={FPS}
              width={LARGURA}
              height={ALTURA}
            />
            <Composition
              id={`limpo-${id}`}
              component={CapituloVideo}
              defaultProps={{ ...props, semLegenda: true }}
              calculateMetadata={calcular}
              durationInFrames={FPS}
              fps={FPS}
              width={LARGURA}
              height={ALTURA}
            />
            {(props.capitulo.cortes ?? []).map((corte) => (
              <Composition
                key={corte.id}
                id={`corte-${id}-${corte.id}`}
                component={CorteVideo}
                defaultProps={{ ...props, corte: corte.id }}
                calculateMetadata={calcularCorte}
                durationInFrames={FPS}
                fps={FPS}
                width={LARGURA_CORTE}
                height={ALTURA_CORTE}
              />
            ))}
            {(["a", "b", "c"] as const).map((arranjo) => (
              <Still
                key={arranjo}
                id={`capa-${id}-${arranjo}`}
                component={Miniatura}
                defaultProps={{ capitulo: props.capitulo, arranjo }}
                width={LARGURA_CAPA}
                height={ALTURA_CAPA}
              />
            ))}
          </React.Fragment>
        );
      })}
    </>
  );
};
