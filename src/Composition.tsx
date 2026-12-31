import { type CalculateMetadataFunction, Composition } from "remotion";
import { capitulos } from "./capitulos";
import { ALTURA, FPS, LARGURA } from "./estilo";
import { CapituloVideo, type PropsCapitulo } from "./motor/Capitulo";
import { montarLinhaDoTempo } from "./motor/tempo";
import { duracaoDoShort, Short, type PropsShort } from "./motor/Short";

// A duração de cada capítulo sai da narração gravada.
const calcular: CalculateMetadataFunction<PropsCapitulo> = ({ props }) => ({
  durationInFrames: montarLinhaDoTempo(props.capitulo, props.audio, FPS).total,
});

// Cada capítulo registrado em src/capitulos/index.ts vira a composição capitulo-N.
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
      {/* Short vertical de um corte: os dados vêm de scripts/shorts.mjs. */}
      <Composition
        id="short"
        component={Short}
        defaultProps={
          {
            numero: capitulos[0].capitulo.numero,
            inicio: 0,
            fim: 20,
            contexto: "Contexto do corte",
            cta: "O que ficou guardado está no documentário.",
            canal: "",
          } satisfies PropsShort
        }
        calculateMetadata={({ props }) => ({
          durationInFrames: duracaoDoShort(props, FPS),
        })}
        durationInFrames={FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
