import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { capitulos } from "../capitulos";
import { ALTURA, COR, FONTE_TEXTO, FONTE_TITULO, LARGURA } from "../estilo";
import type { Palavra } from "../tipos";
import { CapituloVideo } from "./Capitulo";
import { montarLinhaDoTempo, palavrasDaCena } from "./tempo";

// Short vertical (1080x1920) de um corte do capítulo. O trecho do capítulo
// toca no meio da tela, com o contexto em cima, a legenda grande embaixo e,
// no fim, a tela "Veja o documentário completo no canal".
// Os tempos vêm de roteiro/cortes/capitulo-N.json (scripts/cortes.mjs).
export type PropsShort = {
  numero: number;
  inicio: number;
  fim: number;
  contexto: string;
  cta: string;
  canal?: string;
  // Capa (imagem parada): o título grande no lugar do contexto, sem legenda.
  capa?: string;
};

const L = 1080;
// Segundos da tela final.
const FINAL = 4.5;
// O vídeo deitado entra um pouco maior que a largura: as margens dele sobram.
const ESCALA = 0.62;
const TOPO_VIDEO = 660;

export const duracaoDoShort = (props: PropsShort, fps: number) =>
  Math.ceil((props.fim - props.inicio + FINAL) * fps);

// Blocos curtos de legenda (duas a quatro palavras), para ler no celular.
const blocos = (palavras: Palavra[]) => {
  const saida: Palavra[][] = [];
  let atual: Palavra[] = [];
  for (const palavra of palavras) {
    const tamanho = atual.reduce((s, w) => s + w.p.length + 1, 0);
    if (atual.length > 0 && tamanho + palavra.p.length > 20) {
      saida.push(atual);
      atual = [];
    }
    atual.push(palavra);
    if (/[.!?:;]$/.test(palavra.p) || (/,$/.test(palavra.p) && tamanho > 8)) {
      saida.push(atual);
      atual = [];
    }
  }
  if (atual.length > 0) saida.push(atual);
  return saida;
};

export const Short: React.FC<PropsShort> = ({
  numero,
  inicio,
  fim,
  contexto,
  cta,
  canal,
  capa,
}) => {
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dados =
    capitulos.find((c) => c.capitulo.numero === numero) ?? capitulos[0];
  const quadroInicial = Math.round(inicio * fps);
  const quadrosDoCorte = Math.round((fim - inicio) * fps);

  // Todas as palavras do capítulo, com o tempo contado do começo dele.
  const legenda = useMemo(() => {
    const { trechos } = montarLinhaDoTempo(dados.capitulo, dados.audio, fps);
    const todas: Palavra[] = [];
    for (const trecho of trechos) {
      const base = trecho.inicio / fps;
      if (base > fim || base + trecho.duracao / fps < inicio) continue;
      for (const w of palavrasDaCena(trecho.cena, dados.audio)) {
        const palavra = { p: w.p, i: base + w.i, f: base + w.f };
        if (palavra.f > inicio && palavra.i < fim - 0.05) todas.push(palavra);
      }
    }
    return blocos(todas);
  }, [dados, fps, inicio, fim]);

  const segundo = inicio + quadro / fps;
  const noCorte = quadro < quadrosDoCorte;
  const bloco = noCorte
    ? legenda.find(
        (b, n) =>
          segundo >= b[0].i - 0.05 &&
          segundo <
            (legenda[n + 1]
              ? legenda[n + 1][0].i - 0.05
              : b[b.length - 1].f + 0.5),
      )
    : undefined;

  const entrada = spring({ frame: quadro, fps, config: { damping: 200 } });
  const qFinal = quadro - quadrosDoCorte;
  const some = capa
    ? 1
    : interpolate(qFinal, [-6, 8], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const pFinal = spring({ frame: qFinal - 4, fps, config: { damping: 200 } });
  const pChamada = spring({
    frame: qFinal - 22,
    fps,
    config: { damping: 200 },
  });
  const pulso = 1 + 0.03 * Math.sin((qFinal / fps) * Math.PI * 2);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${COR.borda} 1px, transparent 1px), linear-gradient(90deg, ${COR.borda} 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          opacity: 0.2,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, transparent 30%, ${COR.fundo} 100%)`,
        }}
      />

      <AbsoluteFill style={{ opacity: some }}>
        {/* Contexto: situa quem caiu no vídeo sem ter visto nada antes. */}
        <div
          style={{
            position: "absolute",
            left: 70,
            width: L - 140,
            top: 250,
            height: TOPO_VIDEO - 250 - 40,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            opacity: capa ? 1 : entrada,
            transform: `translateY(${capa ? 0 : (1 - entrada) * 24}px)`,
          }}
        >
          <div
            style={{
              width: 110,
              height: 8,
              backgroundColor: COR.vermelho,
              marginBottom: 26,
            }}
          />
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 700,
              fontSize: capa
                ? capa.length > 60
                  ? 70
                  : capa.length > 42
                    ? 82
                    : 96
                : contexto.length > 52
                  ? 62
                  : 72,
              lineHeight: 1.12,
              textTransform: "uppercase",
              color: COR.texto,
            }}
          >
            {capa ?? contexto}
          </div>
        </div>

        {/* O trecho do capítulo, do segundo "inicio" ao segundo "fim". */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: TOPO_VIDEO,
            width: L,
            height: ALTURA * ESCALA,
            overflow: "hidden",
            borderTop: `3px solid ${COR.borda}`,
            borderBottom: `3px solid ${COR.borda}`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: (L - LARGURA * ESCALA) / 2,
              top: 0,
              width: LARGURA,
              height: ALTURA,
              transform: `scale(${ESCALA})`,
              transformOrigin: "0 0",
            }}
          >
            <Sequence
              from={-quadroInicial}
              durationInFrames={quadroInicial + quadrosDoCorte}
              width={LARGURA}
              height={ALTURA}
            >
              <CapituloVideo
                capitulo={dados.capitulo}
                audio={dados.audio}
                semLegenda
              />
            </Sequence>
          </div>
        </div>

        {/* Legenda grande, com a palavra falada em destaque. */}
        <div
          style={{
            position: "absolute",
            left: 60,
            width: L - 120,
            top: TOPO_VIDEO + ALTURA * ESCALA + 36,
            height: 210,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            columnGap: 20,
            textAlign: "center",
          }}
        >
          {capa ? (
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: FONTE_TITULO,
                  fontWeight: 700,
                  fontSize: 60,
                  lineHeight: 1.15,
                  textTransform: "uppercase",
                  color: COR.dourado,
                }}
              >
                Documentário completo no canal
              </div>
              {canal ? (
                <div
                  style={{
                    marginTop: 18,
                    fontFamily: FONTE_TITULO,
                    fontWeight: 500,
                    fontSize: 36,
                    letterSpacing: 8,
                    textTransform: "uppercase",
                    color: COR.suave,
                  }}
                >
                  {canal}
                </div>
              ) : null}
            </div>
          ) : null}
          {(capa ? [] : (bloco ?? [])).map((w, n) => (
            <span
              key={`${w.i}-${n}`}
              style={{
                fontFamily: FONTE_TEXTO,
                fontWeight: 800,
                fontSize: 76,
                lineHeight: 1.15,
                color: segundo >= w.i - 0.05 ? COR.dourado : COR.texto,
              }}
            >
              {w.p}
            </span>
          ))}
        </div>
      </AbsoluteFill>

      {/* Tela final: o que ficou guardado e a chamada para o canal. */}
      {qFinal >= -6 && !capa ? (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            padding: "0 90px 180px",
            opacity: 1 - some,
          }}
        >
          <div
            style={{
              fontFamily: FONTE_TEXTO,
              fontWeight: 600,
              fontSize: 54,
              lineHeight: 1.3,
              textAlign: "center",
              color: COR.texto,
              opacity: pFinal,
              transform: `translateY(${(1 - pFinal) * 20}px)`,
            }}
          >
            {cta}
          </div>
          <div
            style={{
              width: 140,
              height: 8,
              backgroundColor: COR.vermelho,
              margin: "70px 0",
              transform: `scaleX(${pChamada})`,
            }}
          />
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 700,
              fontSize: 88,
              lineHeight: 1.12,
              textAlign: "center",
              textTransform: "uppercase",
              color: COR.dourado,
              opacity: pChamada,
              transform: `scale(${pChamada * pulso})`,
            }}
          >
            Veja o documentário completo no canal
          </div>
          {canal ? (
            <div
              style={{
                marginTop: 44,
                fontFamily: FONTE_TITULO,
                fontWeight: 500,
                fontSize: 44,
                letterSpacing: 8,
                textTransform: "uppercase",
                color: COR.suave,
                opacity: pChamada,
              }}
            >
              {canal}
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
