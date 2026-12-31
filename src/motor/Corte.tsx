// Short do canal: cenas seguidas de um episódio, em pé (1080x1920). A cena
// original aparece inteira no meio do quadro; em cima, a chamada; embaixo, a
// legenda palavra por palavra e o convite para o episódio completo.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ALTURA, aplicarTema, CANAL, COR, FONTE_TEXTO, FONTE_TITULO, LARGURA } from "../estilo";
import { aplicarIdioma, T } from "../textos";
import type { AudioCapitulo, Capitulo } from "../tipos";
import { ANTON } from "../vox/fontes";
import { CenaNaTela } from "./Capitulo";
import { montarLinhaDoTempo, palavrasDaCena, type Trecho } from "./tempo";

export const LARGURA_CORTE = 1080;
export const ALTURA_CORTE = 1920;
const ESCALA = LARGURA_CORTE / LARGURA;
const TOPO_CENA = 610;

export type PropsCorte = {
  capitulo: Capitulo;
  audio: AudioCapitulo;
  corte: string;
};

const colar = (texto: string) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");

// Primeira e última palavra de um trecho dentro da fala, como em scripts/cortes.mjs.
const acharTrecho = (palavras: { p: string }[], trecho?: string) => {
  const alvo = colar(trecho ?? "");
  if (!alvo) {
    return null;
  }
  const inicios: number[] = [];
  let fala = "";
  for (const w of palavras) {
    inicios.push(fala.length);
    fala += colar(w.p);
  }
  const posicao = fala.indexOf(alvo);
  if (posicao < 0) {
    return null;
  }
  const palavraEm = (onde: number) => inicios.filter((i) => i <= onde).length - 1;
  return { de: palavraEm(posicao), ate: palavraEm(posicao + alvo.length - 1) };
};

// Trechos do corte, com o início recontado a partir de zero. "pular" e "total"
// aparam o começo e o fim quando o corte tem "comeca" e "termina" (que só são
// achados na narração do idioma em que foram escritos: nas versões, o corte
// fica com as cenas inteiras).
export const trechosDoCorte = (
  capitulo: Capitulo,
  audio: AudioCapitulo,
  fps: number,
  corte: string,
) => {
  const dados = capitulo.cortes?.find((c) => c.id === corte);
  const { trechos } = montarLinhaDoTempo(capitulo, audio, fps);
  let inicio = 0;
  const escolhidos: Trecho[] = trechos
    .filter((t) => dados?.cenas.includes(t.cena.id))
    .map((t) => {
      const novo = { ...t, inicio };
      inicio += t.duracao;
      return novo;
    });
  let pular = 0;
  let fim = inicio;
  const primeiro = escolhidos[0];
  const ultimo = escolhidos[escolhidos.length - 1];
  if (primeiro && ultimo) {
    const falaInicial = palavrasDaCena(primeiro.cena, audio);
    const comeco = acharTrecho(falaInicial, dados?.comeca);
    if (comeco) {
      pular = Math.max(0, Math.round((falaInicial[comeco.de].i - 0.15) * fps));
    }
    const falaFinal = palavrasDaCena(ultimo.cena, audio);
    const final = acharTrecho(falaFinal, dados?.termina);
    if (final) {
      fim = Math.min(fim, ultimo.inicio + Math.round((falaFinal[final.ate].f + 0.35) * fps));
    }
  }
  return { dados, trechos: escolhidos, pular, total: Math.max(1, fim - pular) };
};

// Três palavras por vez; a que está sendo falada fica no vermelho do canal.
const LegendaDoCorte: React.FC<{ trecho: Trecho; audio: AudioCapitulo }> = ({ trecho, audio }) => {
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palavras = useMemo(() => palavrasDaCena(trecho.cena, audio), [trecho.cena, audio]);
  const segundo = quadro / fps;
  const atual = palavras.findIndex((w, n) => {
    const fim = palavras[n + 1] ? palavras[n + 1].i : w.f + 0.5;
    return segundo >= w.i && segundo < fim;
  });
  if (atual < 0) {
    return null;
  }
  const grupo = Math.floor(atual / 3) * 3;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        width: LARGURA_CORTE - 120,
        top: 1280,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "6px 22px",
        fontFamily: ANTON,
        fontSize: 92,
        lineHeight: 1.08,
        textTransform: "uppercase",
        textAlign: "center",
      }}
    >
      {palavras.slice(grupo, grupo + 3).map((w, n) => (
        <span
          key={grupo + n}
          style={{
            color: grupo + n === atual ? COR.dourado : COR.texto,
            textShadow: "0 5px 0 rgba(0,0,0,0.45)",
          }}
        >
          {w.p}
        </span>
      ))}
    </div>
  );
};

export const CorteVideo: React.FC<PropsCorte> = ({ capitulo, audio, corte }) => {
  aplicarTema(capitulo.tema);
  aplicarIdioma(capitulo.idioma);
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { dados, trechos, pular, total } = useMemo(
    () => trechosDoCorte(capitulo, audio, fps, corte),
    [capitulo, audio, fps, corte],
  );
  const pTitulo = interpolate(quadro, [4, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const desvio = (quadro * 0.25) % 120;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${COR.borda} 1px, transparent 1px), linear-gradient(90deg, ${COR.borda} 1px, transparent 1px)`,
          backgroundSize: "120px 120px",
          backgroundPosition: `${desvio}px ${desvio}px`,
          opacity: 0.25,
        }}
      />
      {/* Marca e chamada */}
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 170,
          fontFamily: FONTE_TITULO,
          fontWeight: 700,
          fontSize: 38,
          letterSpacing: 8,
          textTransform: "uppercase",
          color: COR.texto,
        }}
      >
        {CANAL.nome.split(" ")[0]} <span style={{ color: COR.dourado }}>{CANAL.nome.split(" ")[1]}</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 232,
          width: 150,
          height: 8,
          backgroundColor: COR.vermelho,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 70,
          width: LARGURA_CORTE - 140,
          top: dados?.contexto ? 322 : 270,
          height: dados?.contexto ? 262 : 310,
          display: "flex",
          alignItems: "center",
          fontFamily: ANTON,
          fontSize: (dados?.titulo.length ?? 0) > 44 ? 68 : 84,
          lineHeight: 1.06,
          textTransform: "uppercase",
          color: COR.texto,
          opacity: pTitulo,
          transform: `translateY(${(1 - pTitulo) * 20}px)`,
        }}
      >
        {dados?.titulo}
      </div>
      {dados?.contexto ? (
        <div
          style={{
            position: "absolute",
            left: 70,
            width: LARGURA_CORTE - 140,
            top: 262,
            fontFamily: FONTE_TEXTO,
            fontWeight: 700,
            fontSize: 32,
            lineHeight: 1.2,
            color: COR.dourado,
          }}
        >
          {dados.contexto}
        </div>
      ) : null}
      {/* A cena do episódio, inteira, reduzida à largura do quadro */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: TOPO_CENA,
          width: LARGURA,
          height: ALTURA,
          transform: `scale(${ESCALA})`,
          transformOrigin: "0 0",
          overflow: "hidden",
          backgroundColor: COR.fundo,
        }}
      >
        <Sequence from={-pular} durationInFrames={pular + total} width={LARGURA} height={ALTURA}>
          {trechos.map((trecho, indice) => (
            <Sequence
              key={trecho.cena.id}
              from={trecho.inicio}
              durationInFrames={trecho.duracao}
              width={LARGURA}
              height={ALTURA}
            >
              <CenaNaTela trecho={trecho} audio={audio} indice={indice} semLegenda />
            </Sequence>
          ))}
        </Sequence>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: TOPO_CENA - 6,
          width: LARGURA_CORTE,
          height: 6,
          backgroundColor: COR.vermelho,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: TOPO_CENA + ALTURA * ESCALA,
          width: LARGURA_CORTE,
          height: 6,
          backgroundColor: COR.vermelho,
        }}
      />
      <Sequence from={-pular} durationInFrames={pular + total} layout="none">
        {trechos.map((trecho) => (
          <Sequence
            key={trecho.cena.id}
            from={trecho.inicio}
            durationInFrames={trecho.duracao}
            layout="none"
          >
            <LegendaDoCorte trecho={trecho} audio={audio} />
          </Sequence>
        ))}
      </Sequence>
      {/* Convite: acima da faixa que os botões do Shorts cobrem */}
      <div
        style={{
          position: "absolute",
          left: 70,
          width: LARGURA_CORTE - 230,
          top: 1500,
          fontFamily: FONTE_TEXTO,
          fontWeight: 600,
          fontSize: 31,
          lineHeight: 1.25,
          color: COR.suave,
        }}
      >
        ▶ {dados?.chamada ?? T.completo}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: ALTURA_CORTE - 10,
          height: 10,
          width: (LARGURA_CORTE * quadro) / Math.max(1, total - 1),
          backgroundColor: COR.vermelho,
        }}
      />
    </AbsoluteFill>
  );
};
