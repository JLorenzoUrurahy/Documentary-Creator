import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import paises50 from "world-atlas/countries-50m.json";
import { ALTURA, COR, FONTE_TEXTO, FONTE_TITULO, LARGURA } from "../src/estilo";
import { suave } from "../src/motor/tempo";
import indice from "./imagens.json";
import { MapaSatelite } from "./MapaSatelite";
import type {
  Plano,
  PlanoDocumento,
  PlanoImagem,
  PlanoNumero,
  PlanoTamanho,
  PlanoTipografia,
  PlanoVideo,
} from "./tipos";

const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Midia = { arquivo: string; credito: string; ia?: boolean };
const midias = indice as Record<string, Midia>;
const midiaDe = (nome: string) => {
  const midia = midias[nome];
  if (!midia) {
    throw new Error(`"${nome}" não está em modo-youtube/imagens.json.`);
  }
  return midia;
};

const Credito: React.FC<{ midia: Midia }> = ({ midia }) => (
  <>
    <div
      style={{
        position: "absolute",
        right: 60,
        top: ALTURA - 44,
        fontFamily: FONTE_TEXTO,
        fontSize: 20,
        color: COR.texto,
        opacity: 0.75,
        textShadow: "0 0 6px #000",
      }}
    >
      {midia.credito}
    </div>
    {midia.ia ? (
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 50,
          padding: "10px 20px",
          backgroundColor: "rgba(0,0,0,0.7)",
          fontFamily: FONTE_TEXTO,
          fontWeight: 600,
          fontSize: 26,
          color: COR.texto,
        }}
      >
        Reconstituição gerada por IA
      </div>
    ) : null}
  </>
);

// Escurece a base, onde fica a legenda.
const Sombra = () => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(${COR.fundoRgb},0.25) 0%, transparent 25%, transparent 60%, rgba(${COR.fundoRgb},0.85) 100%)`,
    }}
  />
);

const filtro = (cor?: boolean) =>
  cor ? "none" : "grayscale(0.85) contrast(1.12) brightness(0.88)";

const Imagem: React.FC<{ plano: PlanoImagem; duracao: number }> = ({ plano, duracao }) => {
  const p = useCurrentFrame() / duracao;
  const midia = midiaDe(plano.arquivo);
  const [fx, fy] = plano.foco ?? [0.5, 0.35];
  const movimento = plano.movimento ?? "aproxima";
  const zoom =
    movimento === "aproxima" ? 1.02 + p * 0.12 : movimento === "afasta" ? 1.16 - p * 0.12 : 1.12;
  const lado = movimento === "esquerda" ? -1 : movimento === "direita" ? 1 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo, overflow: "hidden" }}>
      <Img
        src={staticFile(midia.arquivo)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${fx * 100}% ${fy * 100}%`,
          transformOrigin: `${fx * 100}% ${fy * 100}%`,
          transform: `translateX(${lado * (p - 0.5) * 120}px) scale(${zoom})`,
          filter: filtro(plano.cor),
        }}
      />
      <Sombra />
      <Credito midia={midia} />
    </AbsoluteFill>
  );
};

const Video: React.FC<{ plano: PlanoVideo }> = ({ plano }) => {
  const midia = midiaDe(plano.arquivo);
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      <OffthreadVideo
        muted
        src={staticFile(midia.arquivo)}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: filtro(plano.cor) }}
      />
      <Sombra />
      <Credito midia={midia} />
    </AbsoluteFill>
  );
};

const Documento: React.FC<{ plano: PlanoDocumento; duracao: number }> = ({ plano, duracao }) => {
  const quadro = useCurrentFrame();
  const midia = midiaDe(plano.arquivo);
  const [x, y, l, a] = plano.marca;
  const p = suave(quadro, 6, duracao * 0.5);
  const risco = suave(quadro, duracao * 0.45, duracao * 0.75);
  // Leva o centro da marca ao meio da tela enquanto aproxima.
  const zoom = 1 + p * Math.min(1.4, 0.6 / l - 0.6);
  return (
    <AbsoluteFill
      style={{ backgroundColor: COR.fundo, alignItems: "center", overflow: "hidden" }}
    >
      <div
        style={{
          position: "relative",
          width: 1200,
          marginTop: 60,
          transformOrigin: `${(x + l / 2) * 100}% ${(y + a / 2) * 100}%`,
          transform: `scale(${zoom})`,
          boxShadow: "0 0 80px #000",
        }}
      >
        <Img src={staticFile(midia.arquivo)} style={{ width: "100%", display: "block" }} />
        <div
          style={{
            position: "absolute",
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            width: `${l * 100 * risco}%`,
            height: `${a * 100}%`,
            backgroundColor: COR.vermelho,
            opacity: 0.4,
            mixBlendMode: "multiply",
          }}
        />
      </div>
      <Sombra />
      <Credito midia={midia} />
    </AbsoluteFill>
  );
};

const Tipografia: React.FC<{ plano: PlanoTipografia; duracao: number }> = ({ plano, duracao }) => {
  const quadro = useCurrentFrame();
  const { linhas } = plano;
  const passo = Math.min(22, (duracao * 0.5) / linhas.length);
  const maior = Math.max(...linhas.map((l) => l.length));
  const tamanho = Math.min(190, 3300 / maior, 640 / linhas.length);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COR.fundo,
        justifyContent: "center",
        padding: "0 130px 150px",
        transform: `scale(${1 + (quadro / duracao) * 0.04})`,
      }}
    >
      {linhas.map((linha, n) => {
        const p = suave(quadro, n * passo, n * passo + 10);
        return (
          <div key={n} style={{ overflow: "hidden", padding: "0.2em 0", margin: "-0.2em 0", fontSize: tamanho }}>
            <div
              style={{
                fontFamily: FONTE_TITULO,
                fontWeight: 700,
                fontSize: tamanho,
                lineHeight: 1.18,
                textTransform: "uppercase",
                color: n === linhas.length - 1 ? COR.vermelho : COR.texto,
                transform: `translateY(${(1 - p) * 140}%)`,
              }}
            >
              {linha}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Numero: React.FC<{ plano: PlanoNumero; duracao: number }> = ({ plano, duracao }) => {
  const quadro = useCurrentFrame();
  const p = suave(quadro, 0, Math.min(36, duracao * 0.5));
  return (
    <AbsoluteFill
      style={{ backgroundColor: COR.fundo, justifyContent: "center", alignItems: "center", paddingBottom: 130 }}
    >
      <div
        style={{
          fontFamily: FONTE_TITULO,
          fontWeight: 700,
          fontSize: 300,
          lineHeight: 1.1,
          color: COR.vermelho,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {plano.prefixo}
        {Math.round(plano.valor * p).toLocaleString("pt-BR")}
        {plano.sufixo}
      </div>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 600, fontSize: 54, color: COR.texto }}>
        {plano.legenda}
      </div>
    </AbsoluteFill>
  );
};

const topologia = paises50 as unknown as Topology<{
  countries: GeometryCollection<{ name: string }>;
}>;
const paises = feature(topologia, topologia.objects.countries).features;

// Dois países sobrepostos na mesma escala, em projeção que preserva a área.
const Tamanho: React.FC<{ plano: PlanoTamanho; duracao: number }> = ({ plano, duracao }) => {
  const quadro = useCurrentFrame();
  const formas = useMemo(() => {
    const lados = [plano.a, plano.b].map(({ pais }) => {
      const f = paises.find((c) => c.properties.name === pais);
      if (!f) {
        throw new Error(`País "${pais}" não existe no mapa (use o nome em inglês).`);
      }
      const [lon, lat] = geoCentroid(f);
      return { f, giro: [-lon, -lat] as [number, number] };
    });
    // A maior escala em que os dois cabem.
    const escala = Math.min(
      ...lados.map(({ f, giro }) =>
        geoAzimuthalEqualArea().rotate(giro).fitSize([1500, 640], f).scale(),
      ),
    );
    return lados.map(
      ({ f, giro }) =>
        geoPath(
          geoAzimuthalEqualArea().rotate(giro).scale(escala).translate([LARGURA / 2, 440]),
        )(f) ?? "",
    );
  }, [plano.a, plano.b]);
  const junta = suave(quadro, duracao * 0.3, duracao * 0.6);
  const lados = [
    { d: formas[0], cor: COR.suave, rotulo: plano.a.rotulo, x: -420 },
    { d: formas[1], cor: COR.vermelho, rotulo: plano.b.rotulo, x: 420 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      <svg width={LARGURA} height={ALTURA}>
        {lados.map(({ d, cor, x }) => (
          <g key={cor} transform={`translate(${x * (1 - junta)} 0)`}>
            <path d={d} fill={cor} fillOpacity={0.45} stroke={cor} strokeWidth={3} />
          </g>
        ))}
      </svg>
      {lados.map(({ cor, rotulo }, n) => (
        <div
          key={cor}
          style={{
            position: "absolute",
            top: 70,
            left: n === 0 ? 110 : undefined,
            right: n === 1 ? 110 : undefined,
            fontFamily: FONTE_TITULO,
            fontWeight: 700,
            fontSize: 64,
            color: cor,
          }}
        >
          {rotulo}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          right: 60,
          top: ALTURA - 44,
          fontFamily: FONTE_TEXTO,
          fontSize: 20,
          color: COR.suave,
        }}
      >
        Mesma escala · Natural Earth
      </div>
    </AbsoluteFill>
  );
};

const desenhar = (plano: Plano, duracao: number) => {
  switch (plano.tipo) {
    case "imagem":
      return <Imagem plano={plano} duracao={duracao} />;
    case "video":
      return <Video plano={plano} />;
    case "documento":
      return <Documento plano={plano} duracao={duracao} />;
    case "satelite":
      return <MapaSatelite plano={plano} duracao={duracao} />;
    case "tipografia":
      return <Tipografia plano={plano} duracao={duracao} />;
    case "numero":
      return <Numero plano={plano} duracao={duracao} />;
    case "tamanho":
      return <Tamanho plano={plano} duracao={duracao} />;
  }
};

export const PlanoNaTela: React.FC<{ plano: Plano; duracao: number }> = ({ plano, duracao }) => {
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Entrada em fusão curta; a saída é corte seco.
  const opacity = interpolate(quadro, [0, 5], [0, 1], preso);
  const texto = suave(quadro, fps * 0.4, fps * 0.9);
  return (
    <AbsoluteFill style={{ opacity }}>
      {desenhar(plano, duracao)}
      {plano.texto ? (
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 720,
            maxWidth: 1500,
            borderLeft: `12px solid ${COR.vermelho}`,
            paddingLeft: 28,
            fontFamily: FONTE_TITULO,
            fontWeight: 700,
            fontSize: 76,
            lineHeight: 1.1,
            color: COR.texto,
            textShadow: "0 2px 20px #000",
            opacity: texto,
            transform: `translateX(${(1 - texto) * -30}px)`,
          }}
        >
          {plano.texto}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
