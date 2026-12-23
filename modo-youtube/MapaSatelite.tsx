import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import paises50 from "world-atlas/countries-50m.json";
import { ALTURA, COR, FONTE_TEXTO, FONTE_TITULO, LARGURA } from "../src/estilo";
import { suave } from "../src/motor/tempo";
import type { PlanoSatelite } from "./tipos";

const topologia = paises50 as unknown as Topology<{
  countries: GeometryCollection<{ name: string }>;
}>;
const todos = feature(topologia, topologia.objects.countries);

// O mapa é desenhado uma vez, maior que a tela, e a câmera move a chapa pronta:
// é o que evita o tremor de quadro a quadro.
const CHAPA = { largura: 3840, altura: 2160 };
export const CREDITO = {
  nasa: "Imagem de satélite: NASA Blue Marble",
  sentinel:
    "Sentinel-2 cloudless (s2maps.eu), EOX IT Services GmbH, CC BY 4.0. Contém dados Copernicus Sentinel modificados 2016 e 2017",
};

export const MapaSatelite: React.FC<{ plano: PlanoSatelite; duracao: number }> = ({
  plano,
  duracao,
}) => {
  const alvo = useRef<HTMLDivElement>(null);
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { delayRender, continueRender } = useDelayRender();
  const [espera] = useState(() => delayRender("Montando o mapa de satélite", { timeoutInMilliseconds: 150_000 }));
  const [mapa, setMapa] = useState<maplibregl.Map | null>(null);
  const base = plano.base ?? "sentinel";
  const de = plano.de;
  const ate = plano.ate ?? { centro: de.centro, zoom: de.zoom + 0.3 };
  const zoomDaChapa = Math.max(de.zoom, ate.zoom);
  const destaque = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: todos.features.filter((f) => plano.paises?.includes(f.properties.name)),
    }),
    [plano.paises],
  );

  useEffect(() => {
    if (!alvo.current) {
      return;
    }
    const m = new maplibregl.Map({
      container: alvo.current,
      interactive: false,
      attributionControl: false,
      fadeDuration: 0,
      pixelRatio: 1,
      canvasContextAttributes: { preserveDrawingBuffer: true },
      center: [
        (de.centro[0] + ate.centro[0]) / 2,
        (de.centro[1] + ate.centro[1]) / 2,
      ],
      zoom: zoomDaChapa,
      style: {
        version: 8,
        sources: {
          satelite: {
            type: "raster",
            tileSize: 256,
            maxzoom: base === "nasa" ? 8 : 13,
            tiles: [
              new URL(staticFile(`youtube/satelite/${base}`), window.location.href).href +
                "/{z}/{x}/{y}.jpg",
            ],
          },
          paises: { type: "geojson", data: destaque },
        },
        layers: [
          {
            id: "satelite",
            type: "raster",
            source: "satelite",
            paint: { "raster-saturation": -0.45, "raster-brightness-max": 0.8, "raster-contrast": 0.12 },
          },
          {
            id: "pais",
            type: "fill",
            source: "paises",
            paint: { "fill-color": COR.vermelho, "fill-opacity": 0.28 },
          },
          {
            id: "contorno",
            type: "line",
            source: "paises",
            paint: { "line-color": COR.vermelho, "line-width": 4 },
          },
        ],
      },
    });
    m.on("error", (e) => console.error("Mapa de satélite:", e.error?.message));
    m.once("idle", () => {
      setMapa(m);
      continueRender(espera);
    });
    // O plano não muda durante o vídeo: o mapa é montado uma vez só.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const p = suave(quadro, 0, duracao);
  const zoom = de.zoom + (ate.zoom - de.zoom) * p;
  const escala = Math.pow(2, zoom - zoomDaChapa);
  const centro: [number, number] = [
    de.centro[0] + (ate.centro[0] - de.centro[0]) * p,
    de.centro[1] + (ate.centro[1] - de.centro[1]) * p,
  ];
  const naChapa = mapa?.project(centro) ?? { x: CHAPA.largura / 2, y: CHAPA.altura / 2 };
  const dx = LARGURA / 2 - naChapa.x * escala;
  const dy = ALTURA / 2 - naChapa.y * escala;
  const naTela = (coord: [number, number]) => {
    const ponto = mapa?.project(coord) ?? { x: 0, y: 0 };
    return { x: ponto.x * escala + dx, y: ponto.y * escala + dy };
  };
  const rota = (plano.rota ?? []).map(naTela);
  const tamanho = rota
    .slice(1)
    .reduce((s, r, n) => s + Math.hypot(r.x - rota[n].x, r.y - rota[n].y), 0);
  const avanco = suave(quadro, fps * 0.5, duracao * 0.75);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: CHAPA.largura,
          height: CHAPA.altura,
          transformOrigin: "0 0",
          transform: `translate(${dx}px, ${dy}px) scale(${escala})`,
        }}
      >
        <div ref={alvo} style={{ width: "100%", height: "100%" }} />
      </div>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, transparent 45%, rgba(${COR.fundoRgb},0.85) 100%), linear-gradient(180deg, transparent 75%, rgba(${COR.fundoRgb},0.85) 100%)`,
        }}
      />
      <svg width={LARGURA} height={ALTURA} style={{ position: "absolute" }}>
        {mapa && rota.length > 1 ? (
          <polyline
            points={rota.map((r) => `${r.x},${r.y}`).join(" ")}
            fill="none"
            stroke={COR.vermelho}
            strokeWidth={6}
            strokeDasharray={tamanho}
            strokeDashoffset={tamanho * (1 - avanco)}
          />
        ) : null}
      </svg>
      {mapa
        ? (plano.lugares ?? []).map((lugar, n) => {
            const { x, y } = naTela(lugar.coord);
            const entra = interpolate(quadro, [8 + n * 12, 20 + n * 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const cor = lugar.destaque ? COR.vermelho : COR.texto;
            return (
              <div key={lugar.nome} style={{ position: "absolute", left: x, top: y, opacity: entra }}>
                <div
                  style={{
                    position: "absolute",
                    left: -11,
                    top: -11,
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: cor,
                    boxShadow: `0 0 0 ${8 + 5 * Math.sin(quadro / 8)}px rgba(255,255,255,0.18)`,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 30,
                    top: -26,
                    whiteSpace: "nowrap",
                    fontFamily: FONTE_TITULO,
                    fontWeight: 700,
                    fontSize: lugar.destaque ? 48 : 38,
                    color: COR.texto,
                    textShadow: "0 2px 14px #000, 0 0 4px #000",
                  }}
                >
                  {lugar.nome}
                </div>
              </div>
            );
          })
        : null}
      <div
        style={{
          position: "absolute",
          right: 60,
          top: ALTURA - 44,
          fontFamily: FONTE_TEXTO,
          fontSize: 18,
          color: COR.texto,
          opacity: 0.75,
          textShadow: "0 0 6px #000",
        }}
      >
        {CREDITO[base]}
      </div>
    </AbsoluteFill>
  );
};
