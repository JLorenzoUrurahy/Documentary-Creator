// Cenas do canal Latitude Zero: atlas, mural, dossiê e número. Desenhadas em
// papel claro com o kit do vox-style-suite (src/vox, licença MIT), e ligadas à
// narração pelos mesmos "quando" das outras cenas.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, staticFile } from "remotion";
import {
  geoAzimuthalEqualArea,
  geoCentroid,
  geoGraticule10,
  geoInterpolate,
  geoNaturalEarth1,
  geoPath,
  type GeoProjection,
} from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
// Natural Earth (domínio público), via world-atlas.
import paises50 from "world-atlas/countries-50m.json";
import terra50 from "world-atlas/land-50m.json";
import terra110 from "world-atlas/land-110m.json";
import { ALTURA, LARGURA, MARGEM } from "../../estilo";
import indiceFundos from "../../fundos.json";
import { T } from "../../textos";
import { CASLON } from "../../vox/fontes";
import type {
  CenaAtlas,
  CenaDossie,
  CenaMural,
  CenaNumero,
  Coord,
  PecaMural,
} from "../../tipos";
import {
  applyTheme,
  type Cam,
  CircleMark,
  CityDot,
  clamp01,
  DateStamp,
  EngravedMap,
  FONT,
  Grain,
  type MapData,
  type MapFill,
  type MapLabel,
  PaperBase,
  PaperTexture,
  prog,
  Ransom,
  Route,
  Scribble,
  TapeTag,
  tornPolygon,
  toScreen,
  useTime,
  Vignette,
  VOX,
} from "../../vox/VoxKit";
import { DarkPaper, Pin, StringLine, TornWindow, WallBackdrop } from "../../vox/VoxStyles";
import { quandoDoItem, type Ritmo, suave, textoDoItem } from "../tempo";

applyTheme("latitude");

const CLARO = "#F4F1EA";
// Faixa útil das cenas de papel: abaixo do cabeçalho, acima da legenda.
const TOPO_PAPEL = 120;
const BASE_PAPEL = 850;

const Papel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <PaperBase />
    <PaperTexture opacity={0.9} />
    {children}
    <Vignette strength={0.26} />
    <Grain opacity={0.06} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- atlas

type Paises = Topology<{ countries: GeometryCollection<{ name: string }> }>;
const topoPaises = paises50 as unknown as Paises;
const topoTerra = terra50 as unknown as Topology<{ land: GeometryCollection }>;
const mundo = feature(topoPaises, topoPaises.objects.countries);
const terra = feature(topoTerra, topoTerra.objects.land);
const topoTerraSimples = terra110 as unknown as Topology<{ land: GeometryCollection }>;
const terraSimples = feature(topoTerraSimples, topoTerraSimples.objects.land);
const grade = geoGraticule10();

// Com escala 1 o mundo inteiro cabe na largura. Até 1,8 a vista é de mundo ou
// continente (Natural Earth, como na cena "mapa"); acima disso, a projeção é
// centrada no lugar, sem a deformação do Mercator perto dos polos.
const projetar = (lon: number, lat: number, escala: number): GeoProjection => {
  const largo = escala < 1.8;
  const p = largo
    ? geoNaturalEarth1().scale(335 * escala).rotate([-lon, 0])
    : geoAzimuthalEqualArea().scale(300 * escala).rotate([-lon, -lat]);
  p.translate([LARGURA / 2, ALTURA / 2]);
  const centro = p([lon, lat]);
  if (centro) {
    p.translate([LARGURA / 2, ALTURA / 2 + (ALTURA / 2 - centro[1])]);
  }
  // Sobra de mapa em volta do quadro, para a câmera andar.
  return p.clipExtent([
    [-LARGURA * 1.5, -ALTURA * 1.5],
    [LARGURA * 2.5, ALTURA * 2.5],
  ]);
};

const tracar = (pontos: Coord[]): Coord[] => {
  const saida: Coord[] = [];
  for (let n = 0; n < pontos.length - 1; n++) {
    const entre = geoInterpolate(pontos[n], pontos[n + 1]);
    for (let k = 0; k < 8; k++) {
      saida.push(entre(k / 8) as Coord);
    }
  }
  saida.push(pontos[pontos.length - 1]);
  return saida;
};

// Cartão rasgado do canto: "FIG. 01" na fita e o título datilografado.
const CartaoAtlas: React.FC<{ titulo: string; at: number }> = ({ titulo, at }) => {
  const t = useTime();
  const p = prog(t, at, 0.4);
  // Quebra o título em linhas de até 22 letras.
  const linhas: string[] = [];
  for (const palavra of titulo.split(/\s+/)) {
    const ultima = linhas[linhas.length - 1];
    if (ultima !== undefined && (ultima + " " + palavra).length <= 22) {
      linhas[linhas.length - 1] = ultima + " " + palavra;
    } else {
      linhas.push(palavra);
    }
  }
  const w = 560;
  const h = 86 + linhas.length * 58;
  const letras = Math.max(0, Math.floor((t - at - 0.3) * 30));
  let gasto = 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 116,
        width: w,
        height: h,
        opacity: p,
        transform: `translateY(${(1 - p) * -24}px)`,
        filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.22)) drop-shadow(0 1px 1px rgba(0,0,0,0.25))",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: VOX.cardPaper,
          clipPath: tornPolygon("atlas", w, h, [1, 1.5, 4, 1.5]),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -4,
          top: 12,
          background: VOX.red,
          padding: "3px 16px 2px 12px",
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: "0.12em",
          color: CLARO,
        }}
      >
        {`${T.figura} 01`}
      </div>
      <div
        style={{
          position: "absolute",
          left: 30,
          top: 60,
          fontFamily: FONT.serif,
          fontWeight: 700,
          fontSize: 44,
          lineHeight: "58px",
          color: VOX.ink,
        }}
      >
        {linhas.map((linha, n) => {
          const mostra = linha.slice(0, Math.max(0, letras - gasto));
          gasto += linha.length;
          return (
            <div key={n} style={{ height: 58, whiteSpace: "nowrap" }}>
              {mostra}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Atlas: React.FC<{ cena: CenaAtlas; ritmo: Ritmo }> = ({ cena, ritmo }) => {
  const destino = cena.ate ?? cena.vista;
  // O mapa é desenhado uma vez, na vista mais aberta; a câmera faz o resto.
  const aberta = destino.escala < cena.vista.escala ? destino : cena.vista;
  const segundos = (quadro: number) => quadro / ritmo.fps;
  const paises = useMemo(() => cena.paises ?? [], [cena.paises]);

  const { dados, projecao, centros, caminhoGrade } = useMemo(() => {
    const p = projetar(aberta.lon, aberta.lat, aberta.escala);
    // Só desenha o que a câmera pode ver: o mundo inteiro em traço grosso
    // deixava o render a menos de um quadro por segundo.
    const pontas = [cena.vista, destino].map((v) => p([v.lon, v.lat]) ?? [LARGURA / 2, ALTURA / 2]);
    const xs = pontas.map((xy) => xy[0]);
    const ys = pontas.map((xy) => xy[1]);
    p.clipExtent([
      [Math.min(...xs) - LARGURA / 2 - 120, Math.min(...ys) - ALTURA / 2 - 120],
      [Math.max(...xs) + LARGURA / 2 + 120, Math.max(...ys) + ALTURA / 2 + 120],
    ]);
    const caminho = geoPath(p).digits(1);
    const formas: Record<string, string> = {};
    const meio: Record<string, [number, number]> = {};
    for (const pais of paises) {
      const achado = mundo.features.find((f) => f.properties.name === pais.nome);
      if (achado) {
        formas[pais.nome] = caminho(achado) ?? "";
        const xy = p(geoCentroid(achado));
        if (xy) {
          meio[pais.nome] = xy;
        }
      }
    }
    const mapa: MapData = {
      width: LARGURA,
      height: ALTURA,
      land: caminho(terra) ?? "",
      landCoarse: caminho(terraSimples) ?? "",
      countries: formas,
      routes: {},
      points: {},
      graticule: { lon: [], lat: [] },
    };
    return { dados: mapa, projecao: p, centros: meio, caminhoGrade: caminho(grade) ?? "" };
  }, [aberta.lon, aberta.lat, aberta.escala, paises, cena.vista, destino]);

  const avanco = suave(ritmo.quadro, ritmo.duracao * 0.08, ritmo.duracao * 0.85);
  const de = projecao([cena.vista.lon, cena.vista.lat]) ?? [LARGURA / 2, ALTURA / 2];
  const ate = projecao([destino.lon, destino.lat]) ?? de;
  const z0 = cena.vista.escala / aberta.escala;
  const z1 = destino.escala / aberta.escala;
  const cam: Cam = {
    cx: de[0] + (ate[0] - de[0]) * avanco,
    cy: de[1] + (ate[1] - de[1]) * avanco,
    z: z0 * Math.pow(z1 / z0, avanco),
  };
  const naTela = (c: Coord) => {
    const xy = projecao(c);
    return xy ? toScreen(xy, cam, LARGURA, ALTURA) : null;
  };

  const preenchidos: MapFill[] = paises.map((pais, n) => ({
    name: pais.nome,
    at: segundos(ritmo.entra(pais.quando, n, paises.length)),
    dur: 0.9,
  }));
  const rotulos: MapLabel[] = (cena.mares ?? []).flatMap((mar) => {
    const xy = projecao(mar.coord);
    return xy ? [{ text: mar.nome, at: xy, kind: "sea" as const, size: 26, appear: 0.6 }] : [];
  });
  // Nome dos países por cima do preenchimento, em claro com contorno escuro.
  const nomes = paises
    .filter((pais) => pais.rotulo && centros[pais.nome])
    .map((pais) => ({
      texto: (pais.rotulo ?? "").toUpperCase(),
      xy: pais.em ? naTela(pais.em) ?? [0, 0] : toScreen(centros[pais.nome] as [number, number], cam, LARGURA, ALTURA),
      em: ritmo.entra(pais.quando, paises.indexOf(pais), paises.length) + 15,
    }));
  const lugares = cena.lugares ?? [];
  const rotas = cena.rotas ?? [];
  const marca = cena.marca ? naTela(cena.marca.coord) : null;
  const marcaEm = cena.marca ? segundos(ritmo.entra(cena.marca.quando, 0, 1)) : 0;

  return (
    <Papel>
      <EngravedMap data={dados} cam={cam} fills={preenchidos} labels={rotulos} />
      <svg width={LARGURA} height={ALTURA} style={{ position: "absolute" }}>
        <g
          transform={`translate(${LARGURA / 2} ${ALTURA / 2}) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}
        >
          <path
            d={caminhoGrade}
            fill="none"
            stroke={VOX.ink}
            strokeWidth={1.2}
            strokeDasharray="9 7"
            opacity={0.32}
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      {nomes.map((nome) => (
        <div
          key={nome.texto}
          style={{
            position: "absolute",
            left: nome.xy[0],
            top: nome.xy[1],
            transform: "translate(-50%, -50%)",
            fontFamily: CASLON,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: "0.22em",
            whiteSpace: "nowrap",
            color: CLARO,
            WebkitTextStroke: `7px ${VOX.ink}`,
            paintOrder: "stroke fill",
            opacity: suave(ritmo.quadro, nome.em, nome.em + 10),
          }}
        >
          {nome.texto}
        </div>
      ))}
      {rotas.map((rota, r) => {
        const inicio = ritmo.entra(rota.quando, r, rotas.length);
        const fim = rota.ate
          ? ritmo.entra(rota.ate, r + 1, rotas.length)
          : inicio + Math.round(ritmo.duracao * 0.4);
        const pontos = tracar(rota.pontos)
          .map((c) => projecao(c))
          .filter((c): c is [number, number] => c !== null);
        if (pontos.length < 2) {
          return null;
        }
        return (
          <Route
            key={r}
            pts={pontos}
            cam={cam}
            at={segundos(inicio)}
            dur={Math.max(0.8, segundos(fim - inicio))}
            dashed={!rota.cheia}
            color={VOX.red}
            width={5}
            ship={rota.navio}
          />
        );
      })}
      {lugares.map((lugar, k) => {
        const xy = naTela(lugar.coord);
        if (!xy) {
          return null;
        }
        const at = segundos(ritmo.entra(lugar.quando, k, lugares.length));
        const esquerda = xy[0] > LARGURA - 460;
        return (
          <React.Fragment key={lugar.nome}>
            <CityDot x={xy[0]} y={xy[1]} at={at} r={lugar.destaque ? 9 : 7} />
            <TapeTag
              text={lugar.nome.toUpperCase()}
              at={at + 0.12}
              x={xy[0] + (esquerda ? -24 : 24)}
              y={xy[1]}
              size={lugar.destaque ? 30 : 24}
              anchor={esquerda ? "right" : "left"}
              color={lugar.destaque ? VOX.red : VOX.tape}
              ink={CLARO}
            />
          </React.Fragment>
        );
      })}
      {cena.marca && marca ? (
        <>
          <CircleMark x={marca[0]} y={marca[1]} rx={86} ry={54} at={marcaEm} />
          <Scribble
            text={cena.marca.texto}
            at={marcaEm + 0.35}
            x={marca[0]}
            y={marca[1] - 98}
            size={52}
            color={VOX.red}
          />
        </>
      ) : null}
      {cena.titulo ? <CartaoAtlas titulo={cena.titulo} at={0.25} /> : null}
    </Papel>
  );
};

// ---------------------------------------------------------------- mural

type Credito = { arquivo: string; autor: string; licenca: string; credito?: string };
const fundos = indiceFundos as Record<string, Credito>;

// Onde cada peça fica na parede: linhas de cima e de baixo, com leve desalinho.
const encaixes = (total: number, esquerda: number) => {
  const largura = LARGURA - MARGEM - esquerda;
  const linhas = total <= 2 ? 1 : 2;
  const emCima = linhas === 1 ? total : Math.ceil(total / 2);
  const altura = BASE_PAPEL - TOPO_PAPEL - 30;
  return Array.from({ length: total }).map((_, n) => {
    const linha = n < emCima ? 0 : 1;
    const naLinha = linha === 0 ? emCima : total - emCima;
    const coluna = linha === 0 ? n : n - emCima;
    const passo = largura / naLinha;
    const w = Math.min(passo * 0.82, linhas === 1 ? 640 : 520);
    const h = Math.min((altura / linhas) * 0.8, w * 0.72);
    return {
      x: esquerda + passo * (coluna + 0.5) + (random(`mx${n}`) - 0.5) * 30,
      y:
        TOPO_PAPEL +
        40 +
        (altura / linhas) * (linha + 0.5) +
        (random(`my${n}`) - 0.5) * 26,
      w,
      h,
      rot: (random(`mr${n}`) - 0.5) * 6,
    };
  });
};

type Encaixe = ReturnType<typeof encaixes>[number];

const Recorte: React.FC<{
  peca: Extract<PecaMural, { manchete: string }>;
  em: Encaixe;
  at: number;
}> = ({ peca, em, at }) => {
  const t = useTime();
  if (t < at) {
    return null;
  }
  const p = prog(t, at, 0.5, Easing.out(Easing.back(1.3)));
  const w = em.w;
  const h = em.h;
  const tamanho = Math.min(w * 0.105, (h * 0.5) / Math.ceil(peca.manchete.length / 16));
  return (
    <div
      style={{
        position: "absolute",
        left: em.x,
        top: em.y,
        width: w,
        height: h,
        transform: `translate(-50%,-50%) rotate(${em.rot + (1 - p) * 10}deg) scale(${0.85 + 0.15 * p})`,
        opacity: clamp01(p * 2),
        filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.35))",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#EDE7DA",
          clipPath: tornPolygon(`rc${peca.manchete}`, w, h, [3, 4, 5, 4], 9),
          padding: w * 0.06,
          boxSizing: "border-box",
          color: "#1A1712",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {peca.jornal ? (
          <div
            style={{
              fontFamily: FONT.didone,
              fontWeight: 800,
              fontSize: w * 0.055,
              textAlign: "center",
              borderBottom: "3px double #1A1712",
              paddingBottom: 6,
              textTransform: "uppercase",
            }}
          >
            {peca.jornal}
          </div>
        ) : null}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: FONT.didone,
              fontWeight: 800,
              fontSize: tamanho,
              lineHeight: 1.04,
              textTransform: "uppercase",
            }}
          >
            {peca.manchete}
          </div>
          {peca.sub ? (
            <div
              style={{
                fontFamily: FONT.serifItalic,
                fontStyle: "italic",
                fontSize: w * 0.045,
                marginTop: 10,
              }}
            >
              {peca.sub}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const Bilhete: React.FC<{ texto: string; em: Encaixe; at: number }> = ({ texto, em, at }) => {
  const t = useTime();
  if (t < at) {
    return null;
  }
  const p = prog(t, at, 0.4, Easing.out(Easing.back(1.6)));
  const w = Math.min(em.w, 440);
  const h = Math.min(em.h, 300);
  const letras = Math.floor((t - at - 0.2) * 30);
  return (
    <div
      style={{
        position: "absolute",
        left: em.x,
        top: em.y,
        width: w,
        height: h,
        transform: `translate(-50%,-50%) rotate(${em.rot - 2 + (1 - p) * 8}deg) scale(${0.85 + 0.15 * p})`,
        opacity: clamp01(p * 2),
        filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.3))",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: VOX.cardPaper,
          clipPath: tornPolygon(`bl${texto}`, w, h, [2, 2, 5, 2], 8),
          padding: 30,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: Math.min(34, (w * 1.75) / Math.sqrt(texto.length + 8)),
          lineHeight: 1.3,
          color: VOX.ink,
        }}
      >
        <span>
          {texto.split("").map((letra, n) => (
            <span key={n} style={{ opacity: n < letras ? 1 : 0 }}>
              {letra}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
};

export const Mural: React.FC<{ cena: CenaMural; ritmo: Ritmo }> = ({ cena, ritmo }) => {
  const t = useTime();
  const pecas = cena.pecas.slice(0, 5);
  const temColuna = Boolean(cena.data);
  const lugares = encaixes(pecas.length, temColuna ? 620 : MARGEM);
  const segundos = (quadro: number) => quadro / ritmo.fps;
  const tempos = pecas.map((peca, n) => segundos(ritmo.entra(peca.quando, n, pecas.length)));
  // Alfinete no alto de cada peça; o barbante liga um ao seguinte.
  const alfinetes = lugares.map((em) => [em.x, em.y - em.h / 2 + 6]);
  const creditos = pecas.flatMap((peca) => {
    if (!("foto" in peca)) {
      return [];
    }
    const dados = fundos[peca.foto];
    return dados ? [dados.credito ?? `${dados.autor} · ${dados.licenca} · ${T.commons}`] : [];
  });
  const pTitulo = prog(t, 0.15, 0.5);

  return (
    <AbsoluteFill>
      <WallBackdrop shaftX={LARGURA * 0.62} shaftOpacity={0.45} />
      <PaperTexture opacity={0.35} />
      {cena.titulo ? (
        <div
          style={{
            position: "absolute",
            left: MARGEM,
            top: TOPO_PAPEL - 8,
            fontFamily: FONT.didone,
            fontWeight: 800,
            fontSize: 62,
            color: VOX.ink,
            opacity: pTitulo,
            transform: `translateY(${(1 - pTitulo) * 14}px)`,
            maxWidth: temColuna ? 520 : LARGURA - MARGEM * 2,
            lineHeight: 1.05,
          }}
        >
          {cena.titulo}
        </div>
      ) : null}
      {cena.data ? (
        <DateStamp
          small={cena.data.pequeno}
          big={cena.data.grande}
          at={segundos(ritmo.entra(cena.data.quando, 0, 4))}
          x={MARGEM + 250}
          y={cena.titulo ? 420 : 300}
          size={cena.data.grande.length > 4 ? 130 : 190}
        />
      ) : null}
      {pecas.map((peca, n) => {
        const em = lugares[n];
        const at = tempos[n];
        if ("foto" in peca) {
          const dados = fundos[peca.foto];
          return (
            <React.Fragment key={n}>
              {dados ? (
                <TornWindow
                  src={staticFile(dados.arquivo)}
                  at={at}
                  x={em.x}
                  y={em.y}
                  w={em.w}
                  h={em.h}
                  rot={em.rot}
                />
              ) : (
                <Bilhete texto={peca.legenda ?? peca.foto} em={em} at={at} />
              )}
              {peca.legenda && dados ? (
                <TapeTag
                  text={peca.legenda.toUpperCase()}
                  at={at + 0.4}
                  x={em.x}
                  y={em.y + em.h / 2 + 4}
                  size={22}
                  anchor="center"
                  color={VOX.tape}
                  ink={CLARO}
                />
              ) : null}
            </React.Fragment>
          );
        }
        if ("manchete" in peca) {
          return <Recorte key={n} peca={peca} em={em} at={at} />;
        }
        return <Bilhete key={n} texto={peca.nota} em={em} at={at} />;
      })}
      {cena.semFio
        ? null
        : alfinetes.slice(1).map((ate, n) => (
            <StringLine key={n} from={alfinetes[n]} to={ate} at={tempos[n + 1] + 0.25} dur={0.5} />
          ))}
      {alfinetes.map((xy, n) => (
        <Pin key={n} x={xy[0]} y={xy[1]} at={tempos[n] + 0.2} />
      ))}
      {creditos.length > 0 ? (
        <div
          style={{
            position: "absolute",
            right: MARGEM,
            top: ALTURA - 44,
            maxWidth: LARGURA - MARGEM * 2,
            fontFamily: "Inter",
            fontSize: 18,
            color: VOX.ink,
            opacity: 0.75,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          {`${creditos.length > 1 ? T.imagens : T.imagem}: ${creditos.join(" | ")}`}
        </div>
      ) : null}
      <Vignette strength={0.3} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- dossiê

// Courier Prime: cada letra ocupa 0,6 do tamanho da fonte.
const LETRA = 0.6;

export const Dossie: React.FC<{ cena: CenaDossie; ritmo: Ritmo }> = ({ cena, ritmo }) => {
  const t = useTime();
  const segundos = (quadro: number) => quadro / ritmo.fps;
  const w = 1240;
  const h = 800;
  // A letra cresce quando as linhas são curtas e poucas.
  const maior = Math.max(...cena.linhas.map((linha) => linha.texto.length), 20);
  const tamanho = Math.min(42, (w - 150) / (maior * LETRA), 480 / (cena.linhas.length * 1.75));
  const entrada = prog(t, 0.1, 0.5, Easing.out(Easing.cubic));
  const carimboEm = segundos(
    cena.quandoCarimbo ? ritmo.entra(cena.quandoCarimbo, 0, 1) : Math.round(ritmo.duracao * 0.75),
  );
  const pCarimbo = prog(t, carimboEm, 0.18, Easing.out(Easing.back(2.5)));
  return (
    <AbsoluteFill>
      <DarkPaper />
      <div
        style={{
          position: "absolute",
          left: (LARGURA - w) / 2,
          top: 92,
          width: w,
          height: h,
          transform: `rotate(${-0.8 + (1 - entrada) * 3}deg) translateY(${(1 - entrada) * 60}px)`,
          opacity: entrada,
          filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.55))",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#EFEADD",
            clipPath: tornPolygon(`ds${cena.id}`, w, h, [1, 1.5, 2, 1.5], 12),
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 70,
            right: 70,
            top: 44,
            fontFamily: FONT.mono,
            color: "#1E1B16",
          }}
        >
          {cena.cabecalho ? (
            <div
              style={{
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: "0.14em",
                textAlign: "center",
                textTransform: "uppercase",
              }}
            >
              {cena.cabecalho}
            </div>
          ) : null}
          {cena.assunto ? (
            <div
              style={{
                fontSize: 24,
                marginTop: 14,
                paddingBottom: 12,
                borderBottom: "2px solid #1E1B16",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              {cena.assunto}
            </div>
          ) : null}
          <div style={{ marginTop: 26 }}>
            {cena.linhas.map((linha, n) => {
              const at = segundos(ritmo.entra(linha.quando, n, cena.linhas.length));
              const letras = Math.max(0, Math.floor((t - at) * 42));
              const de = linha.tarja ? linha.texto.indexOf(linha.tarja) : -1;
              const pTarja = prog(t, at + linha.texto.length / 42 + 0.25, 0.3);
              return (
                <div
                  key={n}
                  style={{
                    position: "relative",
                    height: tamanho * 1.75,
                    fontSize: tamanho,
                    lineHeight: `${tamanho * 1.75}px`,
                    whiteSpace: "pre",
                  }}
                >
                  {linha.texto.slice(0, letras)}
                  {de >= 0 && linha.tarja ? (
                    <div
                      style={{
                        position: "absolute",
                        left: de * tamanho * LETRA - 4,
                        top: tamanho * 0.3,
                        width: (linha.tarja.length * tamanho * LETRA + 8) * pTarja,
                        height: tamanho * 1.15,
                        background: "#0D0D0D",
                      }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
        {cena.carimbo && t >= carimboEm ? (
          <div
            style={{
              position: "absolute",
              right: 70,
              bottom: 96,
              padding: "8px 26px",
              border: `7px solid ${VOX.red}`,
              color: VOX.red,
              fontFamily: FONT.ransom[0].f,
              fontSize: 58,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              transform: `rotate(-9deg) scale(${2.2 - 1.2 * pCarimbo})`,
              opacity: 0.86 * clamp01(pCarimbo * 2),
              mixBlendMode: "multiply",
            }}
          >
            {cena.carimbo}
          </div>
        ) : null}
        <div
          style={{
            position: "absolute",
            left: 70,
            bottom: 34,
            fontFamily: FONT.mono,
            fontSize: 20,
            color: "#5A554B",
            letterSpacing: "0.04em",
          }}
        >
          {`${T.reconstituicao.toUpperCase()}${cena.origem ? ` · ${T.fonte}: ${cena.origem}` : ""}`}
        </div>
      </div>
      <Vignette strength={0.35} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- número

export const Numero: React.FC<{ cena: CenaNumero; ritmo: Ritmo }> = ({ cena, ritmo }) => {
  const t = useTime();
  const segundos = (quadro: number) => quadro / ritmo.fps;
  const valorEm = segundos(
    cena.quandoValor ? ritmo.entra(cena.quandoValor, 0, 1) : Math.round(ritmo.fps * 0.4),
  );
  const itens = cena.itens ?? [];
  const tamanho = Math.min(230, 1500 / (cena.valor.length * 0.7));
  const meio = itens.length > 0 ? 330 : 400;
  const pLegenda = prog(t, valorEm + cena.valor.length * 0.07 + 0.15, 0.5);
  return (
    <Papel>
      {cena.rotulo ? (
        <TapeTag
          text={cena.rotulo.toUpperCase()}
          at={0.2}
          x={LARGURA / 2}
          y={TOPO_PAPEL + 36}
          size={26}
          anchor="center"
          color={VOX.tape}
          ink={CLARO}
        />
      ) : null}
      <Ransom
        text={cena.valor}
        at={valorEm}
        x={LARGURA / 2}
        y={meio}
        size={tamanho}
        stagger={0.07}
        seed={cena.id}
        styles={[0, 1, 0, 2]}
      />
      <div
        style={{
          position: "absolute",
          left: MARGEM,
          width: LARGURA - MARGEM * 2,
          top: meio + tamanho * 0.75,
          textAlign: "center",
          fontFamily: FONT.serif,
          fontSize: 52,
          lineHeight: 1.2,
          color: VOX.ink,
          opacity: pLegenda,
          transform: `translateY(${(1 - pLegenda) * 12}px)`,
        }}
      >
        {cena.legenda}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: LARGURA,
          top: meio + tamanho * 0.75 + 150,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        {itens.map((item, n) => {
          const at = segundos(ritmo.entra(quandoDoItem(item), n, itens.length));
          const texto = `— ${textoDoItem(item)}`;
          const letras = Math.max(0, Math.floor((t - at) * 40));
          return (
            <div
              key={n}
              style={{
                fontFamily: FONT.mono,
                fontWeight: 700,
                fontSize: 34,
                color: VOX.ink,
                height: 44,
                whiteSpace: "pre",
              }}
            >
              {texto.slice(0, letras)}
            </div>
          );
        })}
      </div>
      {cena.fonte ? (
        <div
          style={{
            position: "absolute",
            left: MARGEM,
            top: BASE_PAPEL - 4,
            fontFamily: FONT.mono,
            fontSize: 22,
            color: VOX.ink,
            opacity: 0.7,
          }}
        >
          {`${T.fonte}: ${cena.fonte}`}
        </div>
      ) : null}
    </Papel>
  );
};
