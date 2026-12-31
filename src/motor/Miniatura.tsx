// Miniatura do episódio (1280x720), em três arranjos: "a" texto à esquerda,
// "b" texto embaixo sobre a imagem, "c" faixa vermelha. Use
// "npx remotion still capa-N-a out/capa.png".
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { aplicarTema, CANAL, COR, FONTE_TITULO } from "../estilo";
import indiceFundos from "../fundos.json";
import type { Capitulo } from "../tipos";
import { ANTON } from "../vox/fontes";

export const LARGURA_CAPA = 1280;
export const ALTURA_CAPA = 720;

export type PropsMiniatura = { capitulo: Capitulo; arranjo: "a" | "b" | "c" };

const fundos = indiceFundos as Record<string, { arquivo: string }>;

export const Miniatura: React.FC<PropsMiniatura> = ({ capitulo, arranjo }) => {
  aplicarTema(capitulo.tema);
  const dados = capitulo.miniatura ?? { texto: capitulo.titulo };
  const imagem = dados.fundo ? fundos[dados.fundo] : undefined;
  const palavras = dados.texto.split(/\s+/);
  const maior = Math.max(...palavras.map((p) => p.length));
  const texto = (tamanho: number, centro = false) => (
    <div
      style={{
        fontFamily: ANTON,
        fontSize: tamanho,
        lineHeight: 0.98,
        textTransform: "uppercase",
        color: "#FFFFFF",
        textAlign: centro ? "center" : "left",
        textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 40px rgba(0,0,0,0.6)",
        display: "flex",
        flexWrap: "wrap",
        gap: `0 ${tamanho * 0.22}px`,
        justifyContent: centro ? "center" : "flex-start",
      }}
    >
      {palavras.map((palavra, n) => (
        <span
          key={n}
          style={
            dados.destaque && palavra.toLowerCase().includes(dados.destaque.toLowerCase())
              ? { color: arranjo === "c" ? "#FFFFFF" : COR.dourado }
              : undefined
          }
        >
          {palavra}
        </span>
      ))}
    </div>
  );
  const marca = (
    <div
      style={{
        position: "absolute",
        left: 48,
        top: 36,
        fontFamily: FONTE_TITULO,
        fontWeight: 700,
        fontSize: 26,
        letterSpacing: 6,
        textTransform: "uppercase",
        color: "#FFFFFF",
        textShadow: "0 0 14px rgba(0,0,0,0.9)",
      }}
    >
      {CANAL.nome.split(" ")[0]} <span style={{ color: COR.dourado }}>{CANAL.nome.split(" ")[1]}</span>
    </div>
  );
  const selo = dados.selo ? (
    <div
      style={{
        position: "absolute",
        right: 44,
        top: 40,
        padding: "6px 20px",
        border: "5px solid #FFFFFF",
        fontFamily: ANTON,
        fontSize: 34,
        letterSpacing: 3,
        textTransform: "uppercase",
        color: "#FFFFFF",
        backgroundColor: COR.vermelho,
        transform: "rotate(4deg)",
      }}
    >
      {dados.selo}
    </div>
  ) : null;
  const foto = (estilo: React.CSSProperties, filtro: string) =>
    imagem ? (
      <div style={{ position: "absolute", overflow: "hidden", ...estilo }}>
        <Img
          src={staticFile(imagem.arquivo)}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: filtro }}
        />
      </div>
    ) : null;
  // A palavra mais comprida manda no tamanho: tem de caber na coluna.
  const cabe = (largura: number, teto: number) => Math.min(teto, (largura / maior) * 1.9);

  if (arranjo === "b") {
    return (
      <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
        {foto({ inset: 0 }, "grayscale(1) contrast(1.2) brightness(0.75)")}
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(${COR.fundoRgb},0.35) 0%, rgba(${COR.fundoRgb},0.1) 35%, rgba(${COR.fundoRgb},0.95) 100%)`,
          }}
        />
        <div style={{ position: "absolute", left: 48, right: 48, bottom: 44 }}>
          {texto(cabe(1180, palavras.length > 3 ? 120 : 150))}
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: LARGURA_CAPA, height: 14, backgroundColor: COR.vermelho }} />
        {marca}
        {selo}
      </AbsoluteFill>
    );
  }
  if (arranjo === "c") {
    return (
      <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
        {foto({ inset: 0 }, "grayscale(1) contrast(1.25) brightness(0.6)")}
        <div
          style={{
            position: "absolute",
            left: -40,
            right: -40,
            top: 250,
            padding: "26px 90px",
            backgroundColor: COR.vermelho,
            transform: "rotate(-3deg)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
          }}
        >
          {texto(cabe(1100, palavras.length > 3 ? 104 : 132), true)}
        </div>
        {marca}
        {selo}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      {foto({ left: 520, top: 0, width: 760, height: ALTURA_CAPA }, "grayscale(1) contrast(1.2) brightness(0.9)")}
      <AbsoluteFill
        style={{
          background: `linear-gradient(90deg, ${COR.fundo} 0%, ${COR.fundo} 38%, rgba(${COR.fundoRgb},0) 72%)`,
        }}
      />
      <div style={{ position: "absolute", left: 48, top: 120, width: 14, height: 500, backgroundColor: COR.vermelho }} />
      <div
        style={{
          position: "absolute",
          left: 92,
          top: 110,
          width: 640,
          height: 520,
          display: "flex",
          alignItems: "center",
        }}
      >
        {texto(cabe(640, 150))}
      </div>
      {marca}
      {selo}
    </AbsoluteFill>
  );
};
