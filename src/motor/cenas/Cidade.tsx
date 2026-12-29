import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  ALTURA,
  COR,
  FONTE_TEXTO,
  FONTE_TITULO,
  LARGURA,
  MARGEM,
  TOPO,
} from "../../estilo";
import type { CenaCidade } from "../../tipos";
import { type Ritmo, suave, surgir } from "../tempo";

// Cena "cidade": prédios, ruas e águas do OpenStreetMap em 3D (three.js), com
// câmera em órbita e lugares marcados. Os dados vêm de public/osm/<area>.json,
// baixados por scripts/osm.mjs.
type Par = [number, number];
type Area = {
  centro: Par;
  raio: number;
  predios: { p: Par[]; h: number; b?: number; n?: string }[];
  ruas: { p: Par[]; l: number }[];
  aguas: { p: Par[] }[];
  rios?: { p: Par[]; l: number }[];
  parques: { p: Par[] }[];
};

const forma = (pontos: Par[]) =>
  new THREE.Shape(pontos.map(([x, z]) => new THREE.Vector2(x, -z)));

// Geometria plana (no chão) de um polígono.
const chao = (pontos: Par[], y: number) => {
  const g = new THREE.ShapeGeometry(forma(pontos));
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return g;
};

// Fita de largura fixa ao longo de uma rua.
const fita = (pontos: Par[], largura: number, y: number) => {
  const vertices: number[] = [];
  for (let k = 0; k < pontos.length - 1; k++) {
    const [x0, z0] = pontos[k];
    const [x1, z1] = pontos[k + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const n = Math.hypot(dx, dz) || 1;
    const ox = (-dz / n) * (largura / 2);
    const oz = (dx / n) * (largura / 2);
    vertices.push(
      x0 + ox,
      y,
      z0 + oz,
      x0 - ox,
      y,
      z0 - oz,
      x1 + ox,
      y,
      z1 + oz,
      x1 + ox,
      y,
      z1 + oz,
      x0 - ox,
      y,
      z0 - oz,
      x1 - ox,
      y,
      z1 - oz,
    );
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  g.computeVertexNormals();
  return g;
};

const juntar = (geometrias: THREE.BufferGeometry[]) =>
  geometrias.length
    ? mergeGeometries(geometrias.map((g) => g.toNonIndexed()))
    : null;

export const Cidade: React.FC<{ cena: CenaCidade; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  const [area, setArea] = useState<Area | null>(null);
  const [espera] = useState(() => delayRender(`osm ${cena.area}`));
  useEffect(() => {
    fetch(staticFile(`osm/${cena.area}.json`))
      .then((r) => r.json())
      .then((dados: Area) => {
        setArea(dados);
        continueRender(espera);
      })
      .catch(() => continueRender(espera));
  }, [cena.area, espera]);

  const malhas = useMemo(() => {
    if (!area) return null;
    const fora = new Set(cena.ocultar ?? []);
    const predios = area.predios
      .filter((predio) => !(predio.n && fora.has(predio.n)))
      .map((predio) => {
        const g = new THREE.ExtrudeGeometry(forma(predio.p), {
          depth: Math.max(1, predio.h - (predio.b ?? 0)),
          bevelEnabled: false,
        });
        g.rotateX(-Math.PI / 2);
        g.translate(0, predio.b ?? 0, 0);
        return g;
      });
    return {
      predios: juntar(predios),
      ruas: juntar(area.ruas.map((rua) => fita(rua.p, rua.l, 0.3))),
      aguas: juntar([
        ...area.aguas.map((agua) => chao(agua.p, 0.15)),
        ...(area.rios ?? []).map((rio) => fita(rio.p, rio.l, 0.15)),
      ]),
      parques: juntar(area.parques.map((parque) => chao(parque.p, 0.1))),
    };
  }, [area, cena.ocultar]);

  // Câmera em órbita lenta em volta do centro; "camera" na cena ajusta.
  const raio = area?.raio ?? 500;
  const giro = suave(ritmo.quadro, 0, ritmo.duracao);
  const cam = cena.camera ?? {};
  const angulo =
    (((cam.de ?? 20) + ((cam.ate ?? 75) - (cam.de ?? 20)) * giro) * Math.PI) /
    180;
  const distancia = raio * (cam.distancia ?? 1.5) * (1.12 - 0.12 * giro);
  const alturaCam = raio * (cam.altura ?? 0.75);
  const camera = useMemo(() => {
    const c = new THREE.PerspectiveCamera(38, LARGURA / ALTURA, 5, raio * 12);
    c.position.set(
      Math.sin(angulo) * distancia,
      alturaCam,
      Math.cos(angulo) * distancia,
    );
    c.lookAt(0, raio * 0.08, 0);
    c.updateMatrixWorld();
    c.updateProjectionMatrix();
    return c;
  }, [angulo, distancia, alturaCam, raio]);

  // Os prédios sobem do chão no começo da cena.
  const subida = suave(ritmo.quadro, 4, 44);
  const lugares = cena.lugares ?? [];
  const naTela = (coord: Par, altura: number) => {
    if (!area) return null;
    const mLon = 111320 * Math.cos((area.centro[1] * Math.PI) / 180);
    const v = new THREE.Vector3(
      (coord[0] - area.centro[0]) * mLon,
      altura,
      (area.centro[1] - coord[1]) * 111320,
    ).project(camera);
    return v.z > 1
      ? null
      : ([(v.x * 0.5 + 0.5) * LARGURA, (-v.y * 0.5 + 0.5) * ALTURA] as Par);
  };

  return (
    <AbsoluteFill>
      <ThreeCanvas
        width={LARGURA}
        height={ALTURA}
        camera={camera}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[COR.fundo]} />
        <fog attach="fog" args={[COR.fundo, raio * 1.6, raio * 4.2]} />
        <ambientLight intensity={1.1} />
        <directionalLight
          position={[raio, raio * 1.6, raio * 0.6]}
          intensity={2.2}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[raio * 12, raio * 12]} />
          <meshStandardMaterial color={COR.painel} />
        </mesh>
        {malhas?.parques ? (
          <mesh geometry={malhas.parques}>
            <meshStandardMaterial
              color={COR.verde}
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
        ) : null}
        {malhas?.aguas ? (
          <mesh geometry={malhas.aguas}>
            <meshBasicMaterial color="#27425f" side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        {malhas?.ruas ? (
          <mesh geometry={malhas.ruas}>
            <meshBasicMaterial color={COR.terraBorda} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        {malhas?.predios ? (
          <mesh
            geometry={malhas.predios}
            scale={[1, Math.max(0.001, subida), 1]}
          >
            <meshStandardMaterial color={COR.terra} roughness={0.9} />
          </mesh>
        ) : null}
      </ThreeCanvas>

      <svg width={LARGURA} height={ALTURA} style={{ position: "absolute" }}>
        {lugares.map((lugar, k) => {
          const base = naTela(lugar.coord, 0);
          const topo = naTela(lugar.coord, lugar.altura ?? 60);
          if (!base || !topo) return null;
          const p = surgir(ritmo, ritmo.entra(lugar.quando, k, lugares.length));
          const cor = lugar.destaque ? COR.dourado : COR.texto;
          const y = base[1] + (topo[1] - base[1]) * p;
          return (
            <g key={lugar.nome} opacity={p}>
              <line
                x1={base[0]}
                y1={base[1]}
                x2={topo[0]}
                y2={y}
                stroke={cor}
                strokeWidth={3}
              />
              <circle cx={base[0]} cy={base[1]} r={7} fill={cor} />
              <text
                x={topo[0]}
                y={y - 18}
                textAnchor="middle"
                fontFamily={lugar.destaque ? FONTE_TITULO : FONTE_TEXTO}
                fontWeight={lugar.destaque ? 700 : 600}
                fontSize={lugar.destaque ? 44 : 32}
                fill={cor}
                stroke={COR.fundo}
                strokeWidth={8}
                paintOrder="stroke"
                style={{ textTransform: lugar.destaque ? "uppercase" : "none" }}
              >
                {lugar.nome}
              </text>
            </g>
          );
        })}
      </svg>

      {cena.titulo ? (
        <div
          style={{
            position: "absolute",
            left: MARGEM,
            top: TOPO,
            fontFamily: FONTE_TITULO,
            fontWeight: 700,
            fontSize: 56,
            color: COR.texto,
            textTransform: "uppercase",
            textShadow: `0 0 24px ${COR.fundo}`,
            opacity: surgir(ritmo, 0),
          }}
        >
          {cena.titulo}
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          right: MARGEM,
          bottom: 22,
          fontFamily: FONTE_TEXTO,
          fontSize: 16,
          color: COR.suave,
          opacity: 0.8,
        }}
      >
        Mapa: © colaboradores do OpenStreetMap (ODbL)
      </div>
    </AbsoluteFill>
  );
};
