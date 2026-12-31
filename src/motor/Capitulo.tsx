import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import {
  ALTURA,
  aplicarTema,
  COR,
  FONTE_TEXTO,
  FONTE_TITULO,
  LARGURA,
  MARGEM,
  VISOR,
} from "../estilo";
import { aplicarIdioma, T } from "../textos";
import type { AudioCapitulo, Capitulo, Cena } from "../tipos";
import fundos from "../fundos.json";
import logos from "../logos.json";
import fotos from "../fotos.json";
import {
  Cartao,
  Citacao,
  Comparacao,
  Linha,
  Linhagem,
  Perfil,
  Titulo,
} from "./cenas/basicas";
import { Mapa } from "./cenas/Mapa";
import { Cidade } from "./cenas/Cidade";
import { Esquema, Etapas, Quadros, Tabela } from "./cenas/tecnicas";
import { Atlas, Dossie, Mural, Numero } from "./cenas/latitude";
import {
  Abertura,
  Alerta,
  Capa,
  Encerramento,
  ListaMarcada,
  Pergunta,
  Radial,
} from "./cenas/uas";
import {
  criarRitmo,
  montarLegendas,
  montarLinhaDoTempo,
  palavrasDaCena,
  surgir,
  type Ritmo,
  type Trecho,
} from "./tempo";

export type PropsCapitulo = {
  capitulo: Capitulo;
  audio: AudioCapitulo;
  // Narrações do mesmo episódio em outros idiomas (ver segundosDaCena).
  // Sem a legenda queimada: para publicar com várias faixas de áudio e SRT.
  semLegenda?: boolean;
};

const desenhar = (cena: Cena, ritmo: Ritmo) => {
  switch (cena.tipo) {
    case "titulo":
      return <Titulo cena={cena} ritmo={ritmo} />;
    case "cartao":
      return <Cartao cena={cena} ritmo={ritmo} />;
    case "comparacao":
      return <Comparacao cena={cena} ritmo={ritmo} />;
    case "perfil":
      return <Perfil cena={cena} ritmo={ritmo} />;
    case "linha":
      return <Linha cena={cena} ritmo={ritmo} />;
    case "mapa":
      return <Mapa cena={cena} ritmo={ritmo} />;
    case "cidade":
      return <Cidade cena={cena} ritmo={ritmo} />;
    case "linhagem":
      return <Linhagem cena={cena} ritmo={ritmo} />;
    case "citacao":
      return <Citacao cena={cena} ritmo={ritmo} />;
    case "tabela":
      return <Tabela cena={cena} ritmo={ritmo} />;
    case "etapas":
      return <Etapas cena={cena} ritmo={ritmo} />;
    case "quadros":
      return <Quadros cena={cena} ritmo={ritmo} />;
    case "esquema":
      return <Esquema cena={cena} ritmo={ritmo} />;
    case "abertura":
      return <Abertura cena={cena} ritmo={ritmo} />;
    case "capa":
      return <Capa cena={cena} ritmo={ritmo} />;
    case "lista":
      return <ListaMarcada cena={cena} ritmo={ritmo} />;
    case "alerta":
      return <Alerta cena={cena} ritmo={ritmo} />;
    case "radial":
      return <Radial cena={cena} ritmo={ritmo} />;
    case "pergunta":
      return <Pergunta cena={cena} ritmo={ritmo} />;
    case "encerramento":
      return <Encerramento cena={cena} ritmo={ritmo} />;
    case "atlas":
      return <Atlas cena={cena} ritmo={ritmo} />;
    case "mural":
      return <Mural cena={cena} ritmo={ritmo} />;
    case "dossie":
      return <Dossie cena={cena} ritmo={ritmo} />;
    case "numero":
      return <Numero cena={cena} ritmo={ritmo} />;
  }
};

// Tatame: grade discreta que desliza devagar, com as bordas escurecidas.
const Fundo: React.FC = () => {
  const quadro = useCurrentFrame();
  const desvio = (quadro * 0.25) % 120;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${COR.borda} 1px, transparent 1px), linear-gradient(90deg, ${COR.borda} 1px, transparent 1px)`,
          backgroundSize: "120px 120px",
          backgroundPosition: `${desvio}px ${desvio}px`,
          opacity: 0.22,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, transparent 35%, ${COR.fundo} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

type CreditoFundo = {
  arquivo: string;
  autor: string;
  licenca: string;
  // Imagem cedida pelo usuário: crédito próprio, sem "Wikimedia Commons".
  credito?: string;
  emPe?: boolean;
  // Mantém as cores da imagem (ex.: imagem gerada já na paleta do vídeo).
  cor?: boolean;
};
const indiceFundos = fundos as Record<string, CreditoFundo>;
const SEM_FUNDO: Cena["tipo"][] = ["mapa", "titulo", "perfil", "esquema", "tabela", "abertura", "alerta", "radial", "pergunta", "atlas", "mural", "dossie", "numero"];
// Cenas de papel claro: o cabeçalho e o ano trocam para tinta escura.
const PAPEL: Cena["tipo"][] = ["atlas", "mural", "numero"];
// Cenas de tela cheia: sem o cabeçalho do capítulo.
const TELA_CHEIA: Cena["tipo"][] = ["titulo", "abertura", "capa", "encerramento"];

// Imagem de uso livre atrás da cena: preto e branco, escurecida, com
// aproximação lenta. O crédito fica no canto, acima da barra de progresso.
const FundoDaCena: React.FC<{ cena: Cena; duracao: number; indice: number }> = ({
  cena,
  duracao,
  indice,
}) => {
  const quadro = useCurrentFrame();
  const dados = cena.fundo ? indiceFundos[cena.fundo] : undefined;
  if (!dados || SEM_FUNDO.includes(cena.tipo)) {
    return null;
  }
  const avanco = quadro / Math.max(1, duracao);
  // Alterna aproximar e afastar, e o lado para onde a imagem desliza.
  const zoom = indice % 2 === 0 ? 1.06 + avanco * 0.1 : 1.16 - avanco * 0.1;
  const desliza = (indice % 4 < 2 ? 1 : -1) * (avanco - 0.5) * 50;
  const opacidade = interpolate(
    quadro,
    [0, 24, duracao - 10, duracao],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <AbsoluteFill style={{ opacity: opacidade }}>
      {/* Imagem em pé (retrato): ocupa a metade direita, inteira, em vez de
          ser cortada para encher a tela. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: dados.emPe ? LARGURA * 0.5 : 0,
          width: dados.emPe ? LARGURA * 0.5 : LARGURA,
          height: ALTURA,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(dados.arquivo)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 25%",
            filter: dados.cor
              ? "brightness(0.9)"
              : "grayscale(1) contrast(1.1) brightness(0.8)",
            transform: `scale(${zoom}) translateX(${dados.emPe ? 0 : desliza}px)`,
          }}
        />
        {dados.emPe ? (
          <AbsoluteFill
            style={{
              background: `linear-gradient(90deg, ${COR.fundo} 0%, rgba(${COR.fundoRgb},0) 35%)`,
            }}
          />
        ) : null}
      </div>
      {/* Escurece à esquerda e embaixo, onde ficam o texto e a legenda. */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(90deg, rgba(${COR.fundoRgb},0.92) 0%, rgba(${COR.fundoRgb},0.74) 50%, rgba(${COR.fundoRgb},0.3) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(${COR.fundoRgb},0.6) 0%, rgba(${COR.fundoRgb},0) 20%, rgba(${COR.fundoRgb},0) 72%, rgba(${COR.fundoRgb},0.85) 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: MARGEM,
          top: ALTURA - 44,
          fontFamily: FONTE_TEXTO,
          fontSize: 20,
          color: COR.texto,
          opacity: 0.7,
        }}
      >
        {dados.credito
          ? `${T.imagem}: ${dados.credito}`
          : `${T.imagem}: ${dados.autor} · ${dados.licenca} · ${T.commons}`}
      </div>
    </AbsoluteFill>
  );
};

// "cartaz": a imagem é um cartaz ou capa (retrato), e a placa fica mais alta.
const indiceLogos = logos as Record<
  string,
  { arquivo: string; placa: string; cartaz?: boolean }
>;

// Logos das organizações citadas na cena, em plaquinhas no canto direito,
// abaixo do ano. Cada um entra quando o nome é falado.
const LogosDaCena: React.FC<{ cena: Cena; ritmo: Ritmo }> = ({ cena, ritmo }) => {
  const lista = (cena.logos ?? []).filter((l) => indiceLogos[l.id]);
  if (lista.length === 0) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        // No mapa, o canto de cima tem rótulos de lugares; no perfil, o nome da
        // pessoa: nos dois, vai para baixo, à esquerda (no perfil, sob o retrato).
        // Perfil sem retrato: o texto ocupa a esquerda, a logo volta para o canto.
        ...(cena.tipo === "mapa" ||
        (cena.tipo === "perfil" && cena.wiki && cena.wiki in fotos)
          ? { left: MARGEM, bottom: cena.tipo === "perfil" ? 182 : 200 }
          : { right: MARGEM, top: 150 }),
        display: "flex",
        flexDirection: "row",
        // Embaixo, a fileira se apoia na base: um cartaz mais alto cresce para cima.
        alignItems:
          cena.tipo === "mapa" || cena.tipo === "perfil" ? "flex-end" : "flex-start",
        gap: 16,
      }}
    >
      {lista.map((logo, n) => {
        const dados = indiceLogos[logo.id];
        const solta = dados.placa === "transparent";
        const p = surgir(ritmo, ritmo.entra(logo.quando, n, lista.length));
        return (
          <div
            key={logo.id}
            style={{
              // Cartaz: alto no mapa (há espaço), médio no canto de cima e, sob o
              // retrato do perfil, da altura de uma logo comum.
              width: dados.cartaz && cena.tipo !== "mapa" ? 160 : 230,
              height: !dados.cartaz
                ? 150
                : cena.tipo === "mapa"
                  ? 330
                  : cena.tipo === "perfil"
                    ? 150
                    : 215,
              // Placa "transparent": logo recortada, direto sobre a cena.
              padding: dados.cartaz ? 6 : solta ? 0 : 16,
              boxSizing: "border-box",
              backgroundColor: dados.placa,
              border: solta ? "none" : `1px solid ${COR.borda}`,
              borderRadius: 6,
              opacity: p,
              transform: `translateY(${(1 - p) * 12}px)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Img
              src={staticFile(dados.arquivo)}
              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
          </div>
        );
      })}
    </div>
  );
};

export const CenaNaTela: React.FC<{
  trecho: Trecho;
  audio: AudioCapitulo;
  indice: number;
  temaTatico?: boolean;
  semLegenda?: boolean;
  // Som curto de passagem no começo da cena (tema do canal).
  passagem?: boolean;
}> = ({ trecho, audio, indice, temaTatico, semLegenda, passagem }) => {
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cena, duracao } = trecho;
  const palavras = useMemo(() => palavrasDaCena(cena, audio), [cena, audio]);
  const legendas = useMemo(() => montarLegendas(palavras), [palavras]);
  const ritmo = criarRitmo(quadro, duracao, fps, palavras);

  // Pergunta e resposta do quiz são duas cenas com a mesma tela: sem corte entre elas.
  const emenda = cena.tipo === "pergunta";
  const opacidade = interpolate(
    quadro,
    [0, 10, duracao - 8, duracao],
    [
      emenda && cena.revelada ? 1 : 0,
      1,
      1,
      // O encerramento escurece sozinho até o preto.
      (emenda && !cena.revelada) || cena.tipo === "encerramento" ? 1 : 0,
    ],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const pRodape = cena.rodape
    ? surgir(
        ritmo,
        cena.rodapeQuando
          ? ritmo.entra(cena.rodapeQuando, 0, 1)
          : Math.round(duracao * 0.55),
      )
    : 0;
  const segundo = quadro / fps;
  const legenda = legendas.find(
    (bloco, n) =>
      segundo >= bloco.i &&
      segundo < (legendas[n + 1] ? legendas[n + 1].i : bloco.f + 0.4),
  );
  const gravado = audio[cena.id];

  return (
    <AbsoluteFill>
      <FundoDaCena cena={cena} duracao={duracao} indice={indice} />
      <AbsoluteFill style={{ opacity: opacidade }}>
        {desenhar(cena, ritmo)}
        <LogosDaCena cena={cena} ritmo={ritmo} />
        {cena.rodape ? (
          <div
            style={{
              position: "absolute",
              left: MARGEM,
              top: 800,
              display: "flex",
              alignItems: "center",
              gap: 18,
              opacity: pRodape,
              transform: `translateY(${(1 - pRodape) * 10}px)`,
            }}
          >
            <div
              style={{
                width: 10,
                height: 40,
                backgroundColor: cena.rodapeAlerta ? COR.alerta : COR.dourado,
              }}
            />
            <div
              style={{
                fontFamily: FONTE_TEXTO,
                fontWeight: 600,
                fontSize: 32,
                color: cena.rodapeAlerta ? COR.alerta : COR.suave,
              }}
            >
              {cena.rodape}
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
      {temaTatico && !(emenda && cena.revelada) && quadro < 16 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            width: LARGURA,
            top: (ALTURA * quadro) / 16,
            height: 4,
            backgroundColor: COR.dourado,
            boxShadow: `0 0 26px 6px ${COR.dourado}`,
            opacity: 0.8,
          }}
        />
      ) : null}
      {gravado ? (
        <Sequence from={Math.round((cena.espera ?? 0) * fps)} layout="none">
          <Audio src={staticFile(gravado.arquivo)} playbackRate={gravado.ritmo ?? 1} />
        </Sequence>
      ) : null}
      {passagem ? <Audio src={staticFile("vox/sfx/whoosh.wav")} volume={0.16} /> : null}
      {legenda && !semLegenda ? (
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
            {legenda.texto}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Ano no canto: corre do ano da cena anterior até o da cena atual.
const Ano: React.FC<{ trechos: Trecho[]; desce?: boolean }> = ({ trechos, desce }) => {
  const quadro = useCurrentFrame();
  const indice = trechos.findIndex(
    (t) => quadro >= t.inicio && quadro < t.inicio + t.duracao,
  );
  const atual = trechos[Math.max(0, indice)];
  const alvo = atual.cena.ano;
  if (alvo === undefined) {
    return null;
  }
  let anterior: number | string | undefined;
  for (let n = indice - 1; n >= 0 && anterior === undefined; n--) {
    anterior = trechos[n].cena.ano;
  }
  const texto =
    typeof alvo === "number" && typeof anterior === "number"
      ? Math.round(
          interpolate(quadro - atual.inicio, [0, 36], [anterior, alvo], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        )
      : alvo;
  return (
    <div
      style={{
        position: "absolute",
        right: MARGEM,
        // Com a marca do visor no canto, o ano fica logo abaixo dela.
        top: desce ? 92 : 44,
        fontFamily: FONTE_TITULO,
        fontWeight: 700,
        fontSize: 76,
        color: PAPEL.includes(atual.cena.tipo) ? COR.vermelho : COR.dourado,
        fontVariantNumeric: "tabular-nums",
        textShadow: PAPEL.includes(atual.cena.tipo) ? "none" : `0 0 20px ${COR.fundo}`,
      }}
    >
      {texto}
    </div>
  );
};

// Moldura de visor do tema "tatico": cantos em L e coordenadas no alto.
const Visor: React.FC<{ coordenadas: boolean; papel?: boolean }> = ({ coordenadas, papel }) => {
  const c = 34;
  const t = 46;
  const canto = (x: number, y: number, sx: number, sy: number) => (
    <path
      key={`${x}-${y}`}
      d={`M${x} ${y + sy * t} L${x} ${y} L${x + sx * t} ${y}`}
      stroke={COR.dourado}
      strokeWidth={3}
      fill="none"
      opacity={0.55}
    />
  );
  return (
    <AbsoluteFill>
      <svg width={LARGURA} height={ALTURA}>
        {canto(c, c, 1, 1)}
        {canto(LARGURA - c, c, -1, 1)}
        {canto(c, ALTURA - c - 6, 1, -1)}
        {canto(LARGURA - c, ALTURA - c - 6, -1, -1)}
      </svg>
      {coordenadas ? (
        <div
          style={{
            position: "absolute",
            right: MARGEM,
            top: 66,
            fontFamily: FONTE_TITULO,
            fontWeight: 500,
            fontSize: 22,
            letterSpacing: 3,
            color: papel ? "#3A3F48" : COR.suave,
          }}
        >
          {VISOR}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const CapituloVideo: React.FC<PropsCapitulo> = ({
  capitulo,
  audio,
  semLegenda,
}) => {
  // Antes de desenhar qualquer coisa: cores e fonte do tema deste vídeo.
  aplicarTema(capitulo.tema);
  aplicarIdioma(capitulo.idioma);
  const canal = capitulo.tema === "latitude";
  // Todo tema de vídeo avulso usa a moldura de visor.
  const tatico = Boolean(capitulo.tema);
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { trechos, total } = useMemo(
    () => montarLinhaDoTempo(capitulo, audio, fps),
    [capitulo, audio, fps],
  );
  const cenaAtual =
    trechos.find((t) => quadro >= t.inicio && quadro < t.inicio + t.duracao) ??
    trechos[trechos.length - 1];
  const emPapel = PAPEL.includes(cenaAtual.cena.tipo);
  const naAbertura = trechos.some(
    (t) =>
      TELA_CHEIA.includes(t.cena.tipo) &&
      quadro >= t.inicio &&
      quadro < t.inicio + t.duracao,
  );

  return (
    <AbsoluteFill>
      <Fundo />
      {trechos.map((trecho, indice) => (
        <Sequence
          key={trecho.cena.id}
          from={trecho.inicio}
          durationInFrames={trecho.duracao}
        >
          <CenaNaTela
            trecho={trecho}
            audio={audio}
            indice={indice}
            temaTatico={tatico}
            semLegenda={semLegenda}
            passagem={canal && indice > 0 && trecho.cena.tipo !== "encerramento"}
          />
        </Sequence>
      ))}
      {naAbertura ? null : (
        <div
          style={{
            position: "absolute",
            left: MARGEM,
            top: 62,
            fontFamily: FONTE_TITULO,
            fontWeight: 500,
            fontSize: tatico ? 22 : 28,
            letterSpacing: tatico ? 3 : 6,
            textTransform: "uppercase",
            color: emPapel ? "#3A3F47" : COR.suave,
          }}
        >
          {capitulo.semNumero ? null : (
            <>
              <span style={{ color: COR.vermelho }}>
                {String(capitulo.numero).padStart(2, "0")}
              </span>
              {"  "}
            </>
          )}
          {capitulo.titulo}
        </div>
      )}
      {tatico ? <Visor coordenadas={!naAbertura} papel={emPapel} /> : null}
      <Ano trechos={trechos} desce={tatico} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: ALTURA - 6,
          height: 6,
          width: (LARGURA * quadro) / Math.max(1, total - 1),
          backgroundColor: COR.vermelho,
        }}
      />
    </AbsoluteFill>
  );
};
