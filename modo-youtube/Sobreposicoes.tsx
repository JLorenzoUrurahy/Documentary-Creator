import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COR, FONTE_TEXTO, FONTE_TITULO, LARGURA } from "../src/estilo";
import { montarLegendas, suave } from "../src/motor/tempo";
import type { Montagem } from "./tempo";

const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const SEGUNDOS_INSCREVER = 5;

// Aviso discreto no canto: entra, o botão é "clicado" e sai.
export const Inscrever: React.FC = () => {
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fim = SEGUNDOS_INSCREVER * fps;
  const p = Math.min(suave(quadro, 0, 16), 1 - suave(quadro, fim - 16, fim));
  const clicado = quadro > fps * 2.2;
  const aperto = interpolate(quadro, [fps * 2.1, fps * 2.2, fps * 2.4], [1, 0.92, 1], preso);
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        top: 770,
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "16px 20px 16px 28px",
        backgroundColor: "rgba(0,0,0,0.8)",
        borderRadius: 8,
        opacity: p,
        transform: `translateX(${(1 - p) * -80}px)`,
      }}
    >
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 700, fontSize: 38, color: COR.texto }}>
        LATITUDE ZERO
      </div>
      <div
        style={{
          fontFamily: FONTE_TEXTO,
          fontWeight: 600,
          fontSize: 30,
          padding: "12px 26px",
          borderRadius: 40,
          color: clicado ? COR.texto : "#fff",
          backgroundColor: clicado ? "#3a3f48" : COR.vermelho,
          transform: `scale(${aperto})`,
        }}
      >
        {clicado ? "Inscrito" : "Inscreva-se"}
      </div>
    </div>
  );
};

// Fundo dos últimos 20 segundos. Os elementos clicáveis são postos no YouTube
// Studio por cima das molduras: um vídeo de cada lado e a inscrição no meio.
export const TelaFinal: React.FC<{ proximo: string }> = ({ proximo }) => {
  const quadro = useCurrentFrame();
  const p = suave(quadro, 0, 20);
  const moldura = (left: number) => (
    <div
      style={{
        position: "absolute",
        left,
        top: 300,
        width: 640,
        height: 360,
        border: `3px solid ${COR.borda}`,
        backgroundColor: COR.painel,
      }}
    />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo, opacity: p }}>
      <div
        style={{
          position: "absolute",
          left: 130,
          top: 96,
          width: LARGURA - 260,
          fontFamily: FONTE_TITULO,
          color: COR.texto,
        }}
      >
        <div style={{ fontWeight: 500, fontSize: 30, letterSpacing: 6, color: COR.vermelho }}>
          A SEGUIR
        </div>
        <div style={{ fontWeight: 700, fontSize: 64, lineHeight: 1.15 }}>{proximo}</div>
      </div>
      {moldura(130)}
      {moldura(LARGURA - 130 - 640)}
      <div
        style={{
          position: "absolute",
          left: LARGURA / 2 - 110,
          top: 370,
          width: 220,
          height: 220,
          borderRadius: 110,
          border: `3px solid ${COR.vermelho}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          width: LARGURA,
          top: 730,
          textAlign: "center",
          fontFamily: FONTE_TITULO,
          fontWeight: 700,
          fontSize: 54,
          letterSpacing: 10,
          color: COR.texto,
        }}
      >
        LATITUDE ZERO
      </div>
    </AbsoluteFill>
  );
};

// A legenda do motor fica por baixo dos planos: esta repete o mesmo desenho.
export const Legenda: React.FC<{ montagem: Montagem }> = ({ montagem }) => {
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const trecho = montagem.trechos.find(
    (t) => quadro >= t.inicio && quadro < t.inicio + t.duracao,
  );
  if (!trecho) {
    return null;
  }
  const segundo = (quadro - trecho.inicio) / fps;
  const blocos = montarLegendas(montagem.palavras.get(trecho.cena.id) ?? []);
  const bloco = blocos.find(
    (b, n) => segundo >= b.i && segundo < (blocos[n + 1] ? blocos[n + 1].i : b.f + 0.4),
  );
  return bloco ? (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: LARGURA,
        top: 905,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONTE_TEXTO,
          fontWeight: 600,
          fontSize: 42,
          lineHeight: 1.25,
          color: COR.texto,
          backgroundColor: "rgba(0,0,0,0.72)",
          padding: "14px 34px",
          maxWidth: 1500,
          textAlign: "center",
        }}
      >
        {bloco.texto}
      </div>
    </div>
  ) : null;
};
