import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import {
  ALTURA,
  COR,
  ESCALA_TITULO,
  FONTE_TEXTO,
  FONTE_TITULO,
  LARGURA,
  MARGEM,
} from "../../estilo";
import type {
  CenaAbertura,
  CenaAlerta,
  CenaCapa,
  CenaEncerramento,
  CenaLista,
  CenaPergunta,
  CenaRadial,
} from "../../tipos";
import { fimDaFala, type Ritmo, surgir } from "../tempo";
import { area, Rotulo, TituloCena } from "./basicas";
import { Drone, Piloto } from "./tecnicas";

// Cenas do vídeo avulso "Múltiplas UAS". Usam as cores e a fonte do tema.

const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const tt = (n: number) => Math.round(n * ESCALA_TITULO);

// Texto com um trecho na cor de destaque.
const ComDestaque: React.FC<{ texto: string; destaque?: string }> = ({
  texto,
  destaque,
}) => {
  const n = destaque ? texto.indexOf(destaque) : -1;
  if (!destaque || n < 0) {
    return <>{texto}</>;
  }
  return (
    <>
      {texto.slice(0, n)}
      <span style={{ color: COR.dourado }}>{destaque}</span>
      {texto.slice(n + destaque.length)}
    </>
  );
};

const Check: React.FC<{ p: number; tamanho: number }> = ({ p, tamanho }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
    <rect x={2} y={2} width={36} height={36} fill="none" stroke={COR.terraBorda} strokeWidth={3} />
    <path
      d="M9 21 L17 29 L32 11"
      fill="none"
      stroke={COR.dourado}
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={40}
      strokeDashoffset={40 * (1 - p)}
    />
  </svg>
);

// ---------------------------------------------------------------- Abertura

export const Abertura: React.FC<{ cena: CenaAbertura; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  const q = ritmo.quadro;
  const formas = interpolate(q, [12, 40], [0, 1], preso);
  const visor = interpolate(q, [38, 58], [0, 1], preso);
  const marca = surgir(ritmo, 62);
  const faixa = interpolate(q, [84, 112], [0, 1], preso);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111318" }}>
      <svg width={LARGURA} height={ALTURA} style={{ position: "absolute" }}>
        <g transform={`translate(${(formas - 1) * 700} 0)`}>
          <polygon points="0,0 560,0 250,1080 0,1080" fill="#1a1d23" />
          <polygon points="560,0 640,0 330,1080 250,1080" fill="#22262d" />
        </g>
        <g transform={`translate(${(1 - formas) * 900} 0)`}>
          <polygon points="1920,0 1920,1080 1010,1080 1330,0" fill="#181b21" />
          <polygon points="1330,0 1390,0 1070,1080 1010,1080" fill="#22262d" />
          {/* Morro em cinza, ao fundo. */}
          <path
            d="M1180 1080 Q1300 930 1400 930 Q1470 930 1510 990 Q1570 790 1670 770 Q1780 790 1860 1080 Z"
            fill="#262a32"
          />
        </g>
        {/* Drone no visor, com retícula. */}
        <g opacity={visor}>
          <circle cx={1440} cy={400} r={230} fill="none" stroke={COR.suave} strokeWidth={2} opacity={0.5} />
          <circle cx={1440} cy={400} r={150} fill="none" stroke={COR.suave} strokeWidth={1.5} strokeDasharray="6 10" opacity={0.5} />
          {[0, 90, 180, 270].map((a) => (
            <line
              key={a}
              x1={1440}
              y1={400 - 250}
              x2={1440}
              y2={400 - 205}
              stroke={COR.dourado}
              strokeWidth={4}
              transform={`rotate(${a} 1440 400)`}
            />
          ))}
          <path d="M1170 190 L1170 150 L1210 150 M1670 150 L1710 150 L1710 190 M1710 610 L1710 650 L1670 650 M1210 650 L1170 650 L1170 610" stroke={COR.dourado} strokeWidth={4} fill="none" />
          <Drone x={1440} y={400 + Math.sin(q / 16) * 8} q={q} s={2.6} cor={COR.texto} />
          <text x={1440} y={640} textAnchor="middle" fontFamily={FONTE_TITULO} fontSize={22} letterSpacing={3} fill={COR.suave}>
            LAT 22.9 S / LON 43.2 W
          </text>
        </g>
        {/* Varredura âmbar sobre o visor. */}
        {q > 36 && q < 62 ? (
          <rect x={1170} y={150 + ((q - 36) / 26) * 500} width={540} height={4} fill={COR.dourado} opacity={0.9} />
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: 150, top: 215, width: 900 }}>
        <div style={{ overflow: "hidden", height: 150 }}>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 700,
              fontSize: 132,
              lineHeight: 1.1,
              color: COR.texto,
              transform: `translateY(${(1 - marca) * 150}px)`,
            }}
          >
            {cena.marca.split(" ")[0]}
          </div>
        </div>
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontWeight: 500,
            fontSize: 54,
            letterSpacing: 10,
            color: COR.dourado,
            opacity: marca,
          }}
        >
          {cena.marca.split(" ").slice(1).join(" ")}
        </div>
        <div
          style={{
            marginTop: 34,
            height: 8,
            width: 880 * faixa,
            backgroundColor: COR.dourado,
          }}
        />
        <div style={{ marginTop: 40 }}>
          {cena.linhas.map((linha, k) => {
            const p = surgir(ritmo, 118 + k * 16);
            return (
              <div
                key={k}
                style={{
                  fontFamily: FONTE_TITULO,
                  fontWeight: 500,
                  fontSize: 39,
                  lineHeight: 1.45,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  color: COR.texto,
                  whiteSpace: "nowrap",
                  opacity: p,
                  transform: `translateX(${(1 - p) * 30}px)`,
                }}
              >
                {linha.split(/(\([^)]*\))/).map((parte, n) =>
                  parte.startsWith("(") ? (
                    <span key={n} style={{ color: COR.dourado, fontWeight: 700 }}>
                      {parte}
                    </span>
                  ) : (
                    <React.Fragment key={n}>{parte}</React.Fragment>
                  ),
                )}
              </div>
            );
          })}
        </div>
      </div>
      <AbsoluteFill
        style={{
          backgroundColor: "#000",
          opacity: interpolate(q, [8, 22], [1, 0], preso),
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Capa

export const Capa: React.FC<{ cena: CenaCapa; ritmo: Ritmo }> = ({ cena, ritmo }) => {
  const p0 = surgir(ritmo, 6);
  const p1 = surgir(ritmo, 30);
  const p2 = surgir(ritmo, ritmo.entra(cena.quandoSubtitulo, 1, 2));
  const p3 = surgir(ritmo, ritmo.entra(cena.quandoSubtitulo, 1, 2) + 24);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: MARGEM + 20,
          top: 190,
          width: 1500,
        }}
      >
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontWeight: 700,
            fontSize: 76,
            lineHeight: 1.1,
            textTransform: "uppercase",
            color: COR.texto,
            opacity: p0,
            transform: `translateY(${(1 - p0) * 24}px)`,
          }}
        >
          {cena.titulo}
        </div>
        {cena.destaque ? (
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 700,
              fontSize: 168,
              lineHeight: 1.1,
              textTransform: "uppercase",
              color: COR.dourado,
              opacity: p1,
              transform: `translateY(${(1 - p1) * 30}px)`,
            }}
          >
            {cena.destaque}
          </div>
        ) : null}
        <div style={{ height: 6, width: 300 * p1, backgroundColor: COR.dourado, marginTop: 18 }} />
        {cena.subtitulo ? (
          <div style={{ overflow: "hidden", marginTop: 34 }}>
            <div
              style={{
                fontFamily: FONTE_TEXTO,
                fontWeight: 600,
                fontSize: 52,
                color: COR.texto,
                transform: `translateY(${(1 - p2) * 80}px)`,
              }}
            >
              {cena.subtitulo}
            </div>
          </div>
        ) : null}
        {cena.meta ? (
          <div
            style={{
              marginTop: 44,
              fontFamily: FONTE_TITULO,
              fontWeight: 500,
              fontSize: 28,
              letterSpacing: 5,
              color: COR.suave,
              opacity: p3,
            }}
          >
            {cena.meta}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Lista marcada

export const ListaMarcada: React.FC<{ cena: CenaLista; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  const total = cena.itens.length;
  const tamanho = total >= 6 ? 42 : total === 5 ? 46 : 52;
  const marca = cena.marca ?? "barra";
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          ...area,
          height: (area.height as number) - (cena.rodape ? 70 : 0),
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={{ maxWidth: cena.fundo ? 1250 : 1560 }}>
          {cena.rotulo ? (
            <div style={{ opacity: surgir(ritmo, 0), marginBottom: 16 }}>
              <Rotulo>{cena.rotulo}</Rotulo>
            </div>
          ) : null}
          <TituloCena ritmo={ritmo} tamanho={88}>
            {cena.titulo}
          </TituloCena>
          <div
            style={{
              marginTop: 40,
              display: "flex",
              flexDirection: "column",
              gap: tamanho * 0.55,
            }}
          >
            {cena.itens.map((item, n) => {
              const p = surgir(ritmo, ritmo.entra(item.quando, n, total));
              return (
                <div
                  key={n}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 26,
                    opacity: p,
                    transform: `translateX(${(1 - p) * 40}px)`,
                  }}
                >
                  {marca === "check" ? (
                    <Check p={p} tamanho={tamanho * 1.15} />
                  ) : marca === "numero" ? (
                    <div
                      style={{
                        width: tamanho * 1.3,
                        fontFamily: FONTE_TITULO,
                        fontWeight: 700,
                        fontSize: tamanho * 1.15,
                        color: COR.dourado,
                        flexShrink: 0,
                      }}
                    >
                      {String(n + 1).padStart(2, "0")}
                    </div>
                  ) : (
                    <div
                      style={{
                        width: 12,
                        height: tamanho * 0.95,
                        backgroundColor: COR.dourado,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div
                    style={{
                      fontFamily: FONTE_TEXTO,
                      fontWeight: 400,
                      fontSize: tamanho,
                      lineHeight: 1.25,
                      color: COR.texto,
                    }}
                  >
                    <ComDestaque texto={item.texto} destaque={item.destaque} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Alerta

export const Alerta: React.FC<{ cena: CenaAlerta; ritmo: Ritmo }> = ({ cena, ritmo }) => {
  const cor = cena.tom === "ambar" ? COR.dourado : COR.alerta;
  const p = surgir(ritmo, 4);
  const pTexto = surgir(ritmo, cena.quandoTexto ? ritmo.entra(cena.quandoTexto, 0, 1) : 26);
  const pisca = interpolate(ritmo.quadro, [4, 10, 16, 22], [0, 0.35, 0, 0], preso);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          ...area,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 1400,
            padding: "56px 70px 60px",
            backgroundColor: COR.painel,
            border: `4px solid ${cor}`,
            opacity: p,
            transform: `scale(${1.04 - 0.04 * p})`,
            position: "relative",
            boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <svg width={120} height={110} viewBox="0 0 120 110" style={{ flexShrink: 0 }}>
              <path d="M60 8 L112 100 L8 100 Z" fill="none" stroke={cor} strokeWidth={8} strokeLinejoin="round" />
              <path d="M60 40 L60 70" stroke={cor} strokeWidth={9} strokeLinecap="round" />
              <circle cx={60} cy={86} r={5.5} fill={cor} />
            </svg>
            <div
              style={{
                fontFamily: FONTE_TITULO,
                fontWeight: 700,
                fontSize: tt(cena.titulo.length > 22 ? 84 : 108),
                lineHeight: 1.08,
                textTransform: "uppercase",
                color: cor,
              }}
            >
              {cena.titulo}
            </div>
          </div>
          {cena.texto ? (
            <div style={{ marginTop: 40, opacity: pTexto }}>
              <div
                style={{
                  fontFamily: FONTE_TEXTO,
                  fontWeight: 600,
                  fontSize: 42,
                  lineHeight: 1.3,
                  color: COR.texto,
                }}
              >
                {cena.texto}
              </div>
              <div
                style={{
                  marginTop: 18,
                  height: 5,
                  width: `${pTexto * 100}%`,
                  backgroundColor: COR.dourado,
                }}
              />
            </div>
          ) : null}
          <div style={{ position: "absolute", inset: 0, backgroundColor: cor, opacity: pisca }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Radial

export const Radial: React.FC<{ cena: CenaRadial; ritmo: Ritmo }> = ({ cena, ritmo }) => {
  const largura = area.width as number;
  const altura = (area.height as number) - (cena.rodape ? 100 : 0);
  const cw = 560;
  const ch = 150;
  const metade = Math.ceil(cena.papeis.length / 2);
  const cx = largura / 2;
  const cy = altura / 2;
  const inicios = cena.papeis.map((papel, n) =>
    ritmo.entra(papel.quando, n, cena.papeis.length),
  );
  const pFinal = cena.quandoFinal
    ? surgir(ritmo, ritmo.entra(cena.quandoFinal, 0, 1))
    : 0;
  // O papel citado por último fica em destaque.
  let ativo = -1;
  inicios.forEach((i, n) => {
    if (ritmo.quadro >= i && (ativo < 0 || i >= inicios[ativo])) {
      ativo = n;
    }
  });
  const lugar = (n: number) => {
    const esquerda = n < metade;
    const k = esquerda ? n : n - metade;
    const linhas = esquerda ? metade : cena.papeis.length - metade;
    const passo = (altura - ch) / Math.max(1, linhas - 1);
    return { x: esquerda ? 0 : largura - cw, y: k * passo, esquerda };
  };
  const pCentro = surgir(ritmo, 2);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", ...area, height: altura }}>
        <svg width={largura} height={altura} style={{ position: "absolute" }}>
          {cena.papeis.map((papel, n) => {
            const { x, y, esquerda } = lugar(n);
            const p = surgir(ritmo, inicios[n]);
            const fim = pFinal > 0.5 && papel.principal;
            const destaque = pFinal > 0.5 ? fim : ativo === n;
            const bx = esquerda ? x + cw : x;
            const by = y + ch / 2;
            return (
              <line
                key={n}
                x1={cx}
                y1={cy}
                x2={cx + (bx - cx) * p}
                y2={cy + (by - cy) * p}
                stroke={destaque ? COR.dourado : COR.terraBorda}
                strokeWidth={(destaque ? 5 : 3) + (fim ? 3 : 0) * pFinal}
                opacity={p}
              />
            );
          })}
          <circle cx={cx} cy={cy} r={128} fill={COR.painel} stroke={COR.dourado} strokeWidth={5} opacity={pCentro} />
          <circle cx={cx} cy={cy} r={146} fill="none" stroke={COR.dourado} strokeWidth={1.5} strokeDasharray="5 9" opacity={pCentro * 0.7} />
          <g opacity={pCentro}>
            <Piloto x={cx} y={cy + 26} s={1.25} cor={COR.texto} />
            <text x={cx} y={cy + 66} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={500} fontSize={17} letterSpacing={1} fill={COR.suave}>
              {cena.centro.toUpperCase()}
            </text>
          </g>
        </svg>
        {cena.papeis.map((papel, n) => {
          const { x, y } = lugar(n);
          const p = surgir(ritmo, inicios[n]);
          const fim = pFinal > 0.5 && papel.principal;
          const destaque = pFinal > 0.5 ? fim : ativo === n;
          const pulso = fim ? 1 + 0.04 * Math.sin(Math.min(1, pFinal) * Math.PI) : 1;
          return (
            <div
              key={n}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: cw,
                height: ch,
                boxSizing: "border-box",
                padding: "18px 26px",
                backgroundColor: COR.painel,
                border: `2px solid ${destaque ? COR.dourado : COR.terraBorda}`,
                borderLeft: `10px solid ${COR.dourado}`,
                opacity: p * (destaque || pFinal > 0.5 ? 1 : 0.72),
                transform: `scale(${pulso})`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  fontFamily: FONTE_TITULO,
                  fontWeight: 700,
                  fontSize: 31,
                  textTransform: "uppercase",
                  color: COR.dourado,
                }}
              >
                {papel.nome}
              </div>
              {papel.texto ? (
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: FONTE_TEXTO,
                    fontSize: 27,
                    lineHeight: 1.25,
                    color: COR.texto,
                  }}
                >
                  {papel.texto}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Pergunta

export const Pergunta: React.FC<{ cena: CenaPergunta; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  // Na cena da resposta, a pergunta já está na tela: nada se mexe.
  const p = cena.revelada ? 1 : surgir(ritmo, 4);
  const fim = fimDaFala(ritmo, cena.sobra ?? 0);
  const relogio = interpolate(ritmo.quadro, [fim, ritmo.duracao], [0, 1], preso);
  const pResposta = surgir(ritmo, 2);
  const pJust = surgir(ritmo, 20);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", ...area }}>
        <div style={{ position: "absolute", left: 0, top: 50, opacity: p }}>
          <Rotulo>{`Pergunta ${cena.numero} de ${cena.total}`}</Rotulo>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 120,
            width: 1600,
            fontFamily: FONTE_TITULO,
            fontWeight: 700,
            fontSize: 74,
            lineHeight: 1.18,
            color: COR.texto,
            opacity: p,
            transform: `translateY(${(1 - p) * 20}px)`,
          }}
        >
          {cena.pergunta}
        </div>
        <div style={{ position: "absolute", left: 0, top: 450, width: 1600 }}>
          {cena.revelada ? (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 28, opacity: pResposta }}>
                <Check p={pResposta} tamanho={76} />
                <div
                  style={{
                    fontFamily: FONTE_TITULO,
                    fontWeight: 700,
                    fontSize: (cena.resposta ?? "").length > 30 ? 58 : 84,
                    lineHeight: 1.15,
                    color: COR.dourado,
                  }}
                >
                  {cena.resposta}
                </div>
              </div>
              {cena.justificativa ? (
                <div
                  style={{
                    marginTop: 26,
                    marginLeft: 104,
                    fontFamily: FONTE_TEXTO,
                    fontSize: 40,
                    color: COR.suave,
                    opacity: pJust,
                  }}
                >
                  {cena.justificativa}
                </div>
              ) : null}
            </div>
          ) : (
            <div style={{ opacity: relogio > 0 ? 1 : 0 }}>
              <div
                style={{
                  fontFamily: FONTE_TEXTO,
                  fontWeight: 600,
                  fontSize: 34,
                  color: COR.suave,
                  marginBottom: 20,
                }}
              >
                Qual é a sua resposta?
              </div>
              <div style={{ width: 700, height: 12, backgroundColor: COR.borda }}>
                <div style={{ width: 700 * relogio, height: 12, backgroundColor: COR.dourado }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Encerramento

export const Encerramento: React.FC<{ cena: CenaEncerramento; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  const q = ritmo.quadro;
  const p0 = surgir(ritmo, 6);
  const inicio = ritmo.entra(cena.quandoPalavra, 1, 2);
  const p1 = surgir(ritmo, inicio);
  const pMarca = surgir(ritmo, 30);
  const varre = interpolate(q, [inicio, inicio + 20], [0, 1], preso);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: MARGEM + 20, top: 170, width: 1500 }}>
        {cena.titulo ? (
          <div style={{ opacity: p0, marginBottom: 26 }}>
            <Rotulo>{cena.titulo}</Rotulo>
          </div>
        ) : null}
        {cena.frase ? (
          <div
            style={{
              fontFamily: FONTE_TEXTO,
              fontWeight: 600,
              fontSize: 54,
              lineHeight: 1.25,
              color: COR.texto,
              width: 1200,
              opacity: p0,
              transform: `translateY(${(1 - p0) * 20}px)`,
            }}
          >
            {cena.frase}
          </div>
        ) : null}
        <div style={{ position: "relative", marginTop: 30, display: "inline-block" }}>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 700,
              fontSize: 220,
              lineHeight: 1.1,
              color: COR.dourado,
              clipPath: `inset(0 0 ${(1 - varre) * 100}% 0)`,
              opacity: p1 > 0 ? 1 : 0,
            }}
          >
            {cena.palavra}
          </div>
          {varre > 0 && varre < 1 ? (
            <div
              style={{
                position: "absolute",
                left: -20,
                right: -20,
                top: `${varre * 100}%`,
                height: 5,
                backgroundColor: COR.dourado,
                boxShadow: `0 0 24px 6px ${COR.dourado}`,
              }}
            />
          ) : null}
        </div>
      </div>
      {cena.marca ? (
        <div
          style={{
            position: "absolute",
            left: MARGEM + 20,
            top: 770,
            opacity: pMarca * 0.9,
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div style={{ width: 60, height: 5, backgroundColor: COR.dourado }} />
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 700,
              fontSize: 30,
              letterSpacing: 5,
              color: COR.texto,
            }}
          >
            {cena.marca}
          </div>
        </div>
      ) : null}
      <AbsoluteFill
        style={{
          backgroundColor: "#000",
          opacity: interpolate(q, [ritmo.duracao - 30, ritmo.duracao - 4], [0, 1], preso),
        }}
      />
    </AbsoluteFill>
  );
};
