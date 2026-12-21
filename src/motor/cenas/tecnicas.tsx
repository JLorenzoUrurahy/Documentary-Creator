import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { COR, ESCALA_TITULO, FONTE_TEXTO, FONTE_TITULO } from "../../estilo";
import { DESENHOS_UAS } from "./uas-desenhos";
import type {
  CenaEsquema,
  CenaEtapas,
  CenaQuadros,
  CenaTabela,
} from "../../tipos";
import { type Ritmo, surgir } from "../tempo";
import { area, Lista, Rotulo, TituloCena } from "./basicas";

// ---------------------------------------------------------------- Tabela

export const Tabela: React.FC<{ cena: CenaTabela; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  const n = cena.colunas.length;
  const grade = `1fr ${Array(n - 1).fill("1.45fr").join(" ")}`;
  const apertada = cena.linhas.length > 5;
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
          gap: 26,
        }}
      >
        {cena.titulo ? (
          <TituloCena ritmo={ritmo} tamanho={58}>
            {cena.titulo}
          </TituloCena>
        ) : null}
        <div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: grade,
              columnGap: 30,
              padding: "0 26px 14px",
              borderBottom: `3px solid ${COR.vermelho}`,
              opacity: surgir(ritmo, 6),
            }}
          >
            {cena.colunas.map((c) => (
              <div
                key={c}
                style={{
                  fontFamily: FONTE_TITULO,
                  fontWeight: 500,
                  fontSize: 30,
                  letterSpacing: 4,
                  textTransform: "uppercase",
                  color: COR.suave,
                }}
              >
                {c}
              </div>
            ))}
          </div>
          {cena.linhas.map((linha, k) => {
            // Com "espera", as linhas entram no silêncio, antes da fala.
            const p = surgir(
              ritmo,
              cena.espera && !linha.quando
                ? Math.round(cena.espera * ritmo.fps * (0.08 + (0.8 * k) / cena.linhas.length))
                : ritmo.entra(linha.quando, k, cena.linhas.length),
            );
            return (
              <div
                key={k}
                style={{
                  display: "grid",
                  gridTemplateColumns: grade,
                  columnGap: 30,
                  alignItems: "center",
                  padding: `${apertada ? 13 : 18}px 26px`,
                  backgroundColor: k % 2 === 0 ? COR.painel : "transparent",
                  borderBottom: `1px solid ${COR.borda}`,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 16}px)`,
                }}
              >
                {linha.celulas.map((texto, c) => (
                  <div
                    key={c}
                    style={
                      c === 0
                        ? {
                            fontFamily: FONTE_TITULO,
                            fontWeight: 700,
                            fontSize: Math.round(38 * ESCALA_TITULO),
                            textTransform: "uppercase",
                            color: linha.alerta ? COR.alerta : COR.dourado,
                            lineHeight: 1.1,
                          }
                        : {
                            fontFamily: FONTE_TEXTO,
                            fontSize: apertada ? 30 : 32,
                            lineHeight: 1.22,
                            color: COR.texto,
                          }
                    }
                  >
                    {texto}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Etapas

export const Etapas: React.FC<{ cena: CenaEtapas; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  const total = cena.etapas.length;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          ...area,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 60,
        }}
      >
        <div>
          {cena.rotulo ? (
            <div style={{ opacity: surgir(ritmo, 0), marginBottom: 18 }}>
              <Rotulo>{cena.rotulo}</Rotulo>
            </div>
          ) : null}
          {cena.titulo ? (
            <TituloCena ritmo={ritmo} tamanho={72}>
              {cena.titulo}
            </TituloCena>
          ) : null}
        </div>
        <div style={{ display: "flex", alignItems: "stretch", gap: 0 }}>
          {cena.etapas.map((etapa, k) => {
            const p = surgir(ritmo, ritmo.entra(etapa.quando, k, total));
            const ultima = k === total - 1;
            const alerta = ultima && cena.ultimaVermelha;
            return (
              <React.Fragment key={etapa.nome}>
                <div
                  style={{
                    flex: 1,
                    padding: "26px 22px 28px",
                    backgroundColor: COR.painel,
                    borderTop: `6px solid ${p > 0.5 ? (alerta ? COR.vermelho : COR.dourado) : COR.borda}`,
                    opacity: 0.28 + 0.72 * p,
                    transform: `translateY(${(1 - p) * 10}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTE_TITULO,
                      fontWeight: 700,
                      fontSize: 40,
                      color: alerta ? COR.vermelho : COR.dourado,
                    }}
                  >
                    {k + 1}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTE_TITULO,
                      fontWeight: 700,
                      fontSize: total > 4 ? 50 : 58,
                      textTransform: "uppercase",
                      color: COR.texto,
                      lineHeight: 1.1,
                      marginTop: 6,
                    }}
                  >
                    {etapa.nome}
                  </div>
                  {etapa.texto ? (
                    <div
                      style={{
                        fontFamily: FONTE_TEXTO,
                        fontSize: 29,
                        lineHeight: 1.25,
                        color: COR.suave,
                        marginTop: 14,
                        opacity: p,
                      }}
                    >
                      {etapa.texto}
                    </div>
                  ) : null}
                </div>
                {ultima ? null : (
                  <div
                    style={{
                      width: 44,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: FONTE_TITULO,
                      fontSize: 44,
                      color: COR.suave,
                      opacity: 0.3 + 0.7 * p,
                    }}
                  >
                    ›
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Quadros

const corDoTom = (tom?: "bom" | "ruim" | "neutro") =>
  tom === "bom" ? COR.verde : tom === "ruim" ? COR.alerta : COR.azul;

export const Quadros: React.FC<{ cena: CenaQuadros; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  const total = cena.quadros.length;
  const colunas = total === 4 ? 2 : total;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          ...area,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 40,
        }}
      >
        {cena.titulo ? (
          <TituloCena ritmo={ritmo} tamanho={64}>
            {cena.titulo}
          </TituloCena>
        ) : null}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${colunas}, 1fr)`,
            gap: 34,
          }}
        >
          {cena.quadros.map((quadro, k) => {
            const p = surgir(ritmo, ritmo.entra(quadro.quando, k, total));
            const cor = corDoTom(quadro.tom);
            return (
              <div
                key={quadro.titulo}
                style={{
                  backgroundColor: COR.painel,
                  borderTop: `6px solid ${cor}`,
                  padding: total === 4 ? "24px 34px 28px" : "34px 34px 40px",
                  opacity: p,
                  transform: `translateY(${(1 - p) * 20}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONTE_TITULO,
                    fontWeight: 700,
                    fontSize: 50,
                    textTransform: "uppercase",
                    color: cor,
                    lineHeight: 1.1,
                  }}
                >
                  {quadro.titulo}
                </div>
                {quadro.texto ? (
                  <div
                    style={{
                      fontFamily: FONTE_TEXTO,
                      fontSize: 34,
                      lineHeight: 1.28,
                      color: COR.texto,
                      marginTop: 14,
                    }}
                  >
                    {quadro.texto}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Esquema

// Peças dos desenhos. Tudo em um quadro de 800 x 640.
type Peca = { x: number; y: number; s?: number; cor?: string; op?: number };

export const Drone: React.FC<Peca & { q: number; rot?: number }> = ({
  x,
  y,
  s = 1,
  cor = COR.texto,
  op = 1,
  q,
  rot = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <line x1={-58} y1={-6} x2={58} y2={-6} stroke={cor} strokeWidth={6} strokeLinecap="round" />
    <rect x={-24} y={-12} width={48} height={22} rx={8} fill={cor} />
    {[-58, 58].map((dx) => (
      <g key={dx}>
        <line x1={dx} y1={-6} x2={dx} y2={-20} stroke={cor} strokeWidth={5} />
        <ellipse
          cx={dx}
          cy={-22}
          rx={8 + 24 * Math.abs(Math.sin(q * 0.8 + dx))}
          ry={3.5}
          fill={cor}
          opacity={0.75}
        />
      </g>
    ))}
    <path d="M-14 10 L-24 26 M14 10 L24 26" stroke={cor} strokeWidth={4} strokeLinecap="round" />
    <circle cx={0} cy={12} r={6} fill={COR.fundo} stroke={cor} strokeWidth={2.5} />
  </g>
);

// Drone visto de cima, pequeno.
export const Mini: React.FC<Peca> = ({ x, y, s = 1, cor = COR.texto, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke={cor} strokeWidth={4} strokeLinecap="round" />
    {[
      [-12, -12],
      [12, -12],
      [-12, 12],
      [12, 12],
    ].map(([a, b]) => (
      <circle key={`${a}${b}`} cx={a} cy={b} r={7} fill="none" stroke={cor} strokeWidth={2.5} />
    ))}
    <rect x={-5} y={-5} width={10} height={10} rx={2} fill={cor} />
  </g>
);

export const Piloto: React.FC<Peca> = ({ x, y, s = 1, cor = COR.texto, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <circle cx={0} cy={-62} r={15} fill={cor} />
    <path d="M-24 0 Q-24 -42 0 -42 Q24 -42 24 0 Z" fill={cor} />
    <rect x={-17} y={-26} width={34} height={16} rx={4} fill={COR.fundo} stroke={cor} strokeWidth={2.5} />
    <line x1={10} y1={-26} x2={16} y2={-40} stroke={cor} strokeWidth={2.5} />
  </g>
);

const Antena: React.FC<Peca> = ({ x, y, s = 1, cor = COR.texto, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M-22 0 L0 -70 L22 0 M-13 -28 L13 -28" stroke={cor} strokeWidth={4.5} fill="none" strokeLinejoin="round" />
    <circle cx={0} cy={-76} r={7} fill={cor} />
  </g>
);

const Veiculo: React.FC<Peca & { painel?: boolean }> = ({
  x,
  y,
  s = 1,
  cor = COR.texto,
  op = 1,
  painel,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M-90 0 L-90 -38 L-40 -38 L-26 -62 L30 -62 L44 -38 L90 -38 L90 0 Z" fill={cor} />
    <circle cx={-52} cy={2} r={17} fill={COR.fundo} stroke={cor} strokeWidth={6} />
    <circle cx={52} cy={2} r={17} fill={COR.fundo} stroke={cor} strokeWidth={6} />
    {painel ? (
      <g transform="translate(40 -66) rotate(-38)">
        <rect x={-8} y={-52} width={14} height={76} fill={COR.dourado} />
      </g>
    ) : (
      <g>
        <rect x={32} y={-84} width={12} height={24} fill={cor} />
        <circle cx={38} cy={-90} r={12} fill={COR.dourado} />
      </g>
    )}
  </g>
);

// Ondas que se afastam de um ponto. "de" e "ate" em graus limitam o leque.
const Ondas: React.FC<{
  x: number;
  y: number;
  q: number;
  cor?: string;
  max?: number;
  n?: number;
  de?: number;
  ate?: number;
  op?: number;
  vel?: number;
}> = ({ x, y, q, cor = COR.dourado, max = 140, n = 3, de, ate, op = 1, vel = 1.2 }) => (
  <g opacity={op}>
    {Array.from({ length: n }).map((_, k) => {
      const r = (q * vel + (k * max) / n) % max;
      const o = 1 - r / max;
      if (de === undefined || ate === undefined) {
        return <circle key={k} cx={x} cy={y} r={r} fill="none" stroke={cor} strokeWidth={3} opacity={o} />;
      }
      const a = (de * Math.PI) / 180;
      const b = (ate * Math.PI) / 180;
      const d = `M${x + r * Math.cos(a)} ${y + r * Math.sin(a)} A${r} ${r} 0 0 1 ${x + r * Math.cos(b)} ${y + r * Math.sin(b)}`;
      return <path key={k} d={d} fill="none" stroke={cor} strokeWidth={3.5} opacity={o} strokeLinecap="round" />;
    })}
  </g>
);

export const Tag: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  cor?: string;
  op?: number;
  ancora?: "start" | "middle" | "end";
  tam?: number;
}> = ({ x, y, children, cor = COR.texto, op = 1, ancora = "middle", tam = 26 }) => (
  <text
    x={x}
    y={y}
    fill={cor}
    opacity={op}
    textAnchor={ancora}
    fontFamily={FONTE_TEXTO}
    fontWeight={600}
    fontSize={Math.round(tam * 1.18)}
  >
    {children}
  </text>
);

const PREDIOS = [
  [0, 150, 90],
  [95, 90, 70],
  [170, 190, 110],
  [285, 120, 80],
  [370, 70, 100],
  [475, 160, 90],
  [570, 100, 80],
  [655, 200, 145],
];
const Cidade: React.FC<{ base?: number; op?: number; alto?: number }> = ({
  base = 640,
  op = 1,
  alto = 1,
}) => (
  <g opacity={op}>
    {PREDIOS.map(([x, h, w]) => (
      <rect key={x} x={x} y={base - h * alto} width={w} height={h * alto} fill={COR.terra} stroke={COR.terraBorda} strokeWidth={2} />
    ))}
  </g>
);

export const Xis: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 16, op = 1 }) => (
  <path
    d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`}
    stroke={COR.alerta}
    strokeWidth={6}
    strokeLinecap="round"
    opacity={op}
  />
);

// "d(n)": quadros passados desde o marco n (negativo antes dele).
export type Arte = { q: number; p: (n: number) => number; d: (n: number) => number };
const mistura = (a: number, b: number, t: number) => a + (b - a) * t;
const flutua = (q: number, amp = 6) => Math.sin(q / 14) * amp;

const DESENHOS: Record<string, React.FC<Arte>> = {
  // Viela vista de baixo, drone parado no alto e as perguntas.
  gancho: ({ q, p }) => (
    <g>
      <path d="M0 0 L0 640 L230 640 L270 0 Z" fill={COR.terra} stroke={COR.terraBorda} strokeWidth={2} />
      <path d="M800 0 L800 640 L570 640 L530 0 Z" fill={COR.terra} stroke={COR.terraBorda} strokeWidth={2} />
      {[110, 250, 390].map((y) => (
        <g key={y}>
          <rect x={60} y={y} width={70} height={60} fill={COR.fundo} opacity={0.6} />
          <rect x={670} y={y + 20} width={70} height={60} fill={COR.fundo} opacity={0.6} />
        </g>
      ))}
      <path d="M262 150 Q400 190 538 140" stroke={COR.terraBorda} strokeWidth={3} fill="none" />
      <Drone x={400} y={95 + flutua(q)} q={q} s={1.25} cor={COR.dourado} />
      <Tag x={400} y={250} op={p(0)} tam={34}>De quem é?</Tag>
      <Tag x={400} y={320} op={p(1)} tam={34}>O que carrega?</Tag>
      <Tag x={400} y={390} op={p(2)} tam={34}>Quem pilota?</Tag>
      <Tag x={400} y={500} op={p(3)} tam={32} cor={COR.vermelho}>Como eu derrubo?</Tag>
    </g>
  ),

  // Aeronave, enlace e piloto.
  elementos: ({ q, p }) => {
    const t = (q % 60) / 60;
    return (
      <g>
        <Drone x={590} y={140 + flutua(q)} q={q} s={1.3} op={p(0)} />
        <Tag x={590} y={235} op={p(0)} cor={COR.dourado} tam={32}>Aeronave</Tag>
        <Tag x={590} y={270} op={p(0)} cor={COR.suave} tam={22}>imagem · calor · som · eco</Tag>
        <line x1={250} y1={470} x2={540} y2={185} stroke={COR.dourado} strokeWidth={4} strokeDasharray="14 12" opacity={p(1)} />
        <circle cx={mistura(250, 540, t)} cy={mistura(470, 185, t)} r={9} fill={COR.dourado} opacity={p(1)} />
        <Tag x={340} y={300} op={p(1)} cor={COR.dourado} tam={32}>Enlace</Tag>
        <Tag x={340} y={335} op={p(1)} cor={COR.suave} tam={22}>rádio entre controle e drone</Tag>
        <Piloto x={200} y={540} s={1.3} op={p(2)} />
        <Tag x={200} y={595} op={p(2)} cor={COR.dourado} tam={32}>Piloto</Tag>
      </g>
    );
  },

  // Sensor passivo escutando o enlace e localizando drone e piloto.
  rf: ({ q, p }) => (
    <g>
      <Piloto x={130} y={520} s={1.1} />
      <Drone x={640} y={130 + flutua(q)} q={q} s={1.1} />
      <line x1={170} y1={460} x2={590} y2={160} stroke={COR.suave} strokeWidth={3} strokeDasharray="10 10" />
      <Ondas x={160} y={465} q={q} de={-60} ate={-10} max={220} cor={COR.suave} />
      <Ondas x={600} y={155} q={q} de={120} ate={170} max={220} cor={COR.suave} />
      <Antena x={520} y={560} s={1.5} cor={COR.dourado} op={p(0)} />
      <Tag x={520} y={600} op={p(0)} cor={COR.dourado}>Sensor de RF: só escuta</Tag>
      <g opacity={p(1)}>
        <circle cx={640} cy={130} r={70} fill="none" stroke={COR.dourado} strokeWidth={4} />
        <Tag x={640} y={240} cor={COR.dourado}>marca, modelo, posição</Tag>
      </g>
      <g opacity={p(2)}>
        <circle cx={130} cy={480} r={78} fill="none" stroke={COR.dourado} strokeWidth={4} />
        <Tag x={130} y={385} cor={COR.dourado}>posição do piloto</Tag>
      </g>
    </g>
  ),

  // Drone transmitindo a própria identificação; outro que não transmite.
  remoteid: ({ q, p }) => (
    <g>
      <Drone x={230} y={130 + flutua(q)} q={q} s={1.15} />
      <Ondas x={230} y={130} q={q} max={170} op={p(0)} />
      <g opacity={p(0)} transform={`translate(20 ${250 + (1 - p(0)) * 20})`}>
        <rect width={400} height={212} rx={10} fill={COR.painel} stroke={COR.dourado} strokeWidth={3} />
        <Tag x={22} y={42} ancora="start" cor={COR.dourado} tam={22}>IDENTIFICAÇÃO TRANSMITIDA</Tag>
        {["Número de série", "Posição e altitude", "Estação de controle"].map((t, k) => (
          <Tag key={t} x={22} y={92 + k * 46} ancora="start" tam={28}>{t}</Tag>
        ))}
      </g>
      <g opacity={p(1)}>
        <Drone x={610} y={150 - flutua(q)} q={q} s={1.15} cor={COR.suave} />
        <Xis x={610} y={250} r={20} />
        <Tag x={625} y={320} cor={COR.suave} tam={20}>montado ou modificado:</Tag>
        <Tag x={625} y={350} cor={COR.suave} tam={20}>não transmite</Tag>
      </g>
      <g opacity={p(2)}>
        <rect x={440} y={470} width={340} height={96} rx={10} fill={COR.painel} stroke={COR.vermelho} strokeWidth={3} />
        <Tag x={610} y={510} tam={24}>Brasil: RBAC-E 100</Tag>
        <Tag x={610} y={544} tam={24} cor={COR.vermelho}>não exige Remote ID</Tag>
      </g>
    </g>
  ),

  // Tela de radar com varredura, o drone e os alarmes falsos.
  radar: ({ q, p }) => {
    const ang = (q * 3) % 360;
    const cx = 400;
    const cy = 320;
    const r = 270;
    const fim = [cx + r * Math.cos((ang * Math.PI) / 180), cy + r * Math.sin((ang * Math.PI) / 180)];
    return (
      <g>
        {[90, 180, 270].map((k) => (
          <circle key={k} cx={cx} cy={cy} r={k} fill="none" stroke={COR.terraBorda} strokeWidth={2} />
        ))}
        <path d={`M${cx - r} ${cy} L${cx + r} ${cy} M${cx} ${cy - r} L${cx} ${cy + r}`} stroke={COR.terraBorda} strokeWidth={1.5} />
        <line x1={cx} y1={cy} x2={fim[0]} y2={fim[1]} stroke={COR.verde} strokeWidth={5} />
        <path
          d={`M${cx} ${cy} L${fim[0]} ${fim[1]} A${r} ${r} 0 0 0 ${cx + r * Math.cos(((ang - 40) * Math.PI) / 180)} ${cy + r * Math.sin(((ang - 40) * Math.PI) / 180)} Z`}
          fill={COR.verde}
          opacity={0.18}
        />
        <g opacity={p(0)}>
          <circle cx={520} cy={210} r={11} fill={COR.dourado} />
          <path d="M520 210 L470 250" stroke={COR.dourado} strokeWidth={3} strokeDasharray="6 6" />
          <Tag x={540} y={200} ancora="start" cor={COR.dourado}>drone</Tag>
        </g>
        <g opacity={p(1)}>
          {[
            [300, 240, "ave"],
            [250, 420, "ave"],
            [500, 440, "prédio"],
          ].map(([x, y, t]) => (
            <g key={`${x}${y}`}>
              <circle cx={x as number} cy={y as number} r={9} fill={COR.suave} />
              <Tag x={(x as number) + 16} y={(y as number) + 8} ancora="start" cor={COR.suave} tam={22}>{t}</Tag>
            </g>
          ))}
        </g>
        <g opacity={p(2)}>
          <rect x={470} y={90} width={300} height={62} rx={8} fill={COR.painel} stroke={COR.dourado} strokeWidth={2.5} />
          <Tag x={620} y={130} cor={COR.dourado} tam={24}>micro-Doppler: hélices</Tag>
        </g>
      </g>
    );
  },

  // Câmera térmica apontada para o drone; depois, o conjunto de microfones.
  sensores: ({ q, p }) => (
    <g>
      <g opacity={p(0)}>
        <path d="M150 250 L560 80 L560 200 Z" fill={COR.dourado} opacity={0.12} />
        <rect x={70} y={225} width={90} height={56} rx={8} fill={COR.texto} />
        <circle cx={160} cy={253} r={20} fill={COR.fundo} stroke={COR.texto} strokeWidth={5} />
        <rect x={104} y={281} width={12} height={44} fill={COR.texto} />
        <circle cx={600} cy={135} r={66} fill={COR.vermelho} opacity={0.25 + 0.1 * Math.sin(q / 8)} />
        <circle cx={600} cy={135} r={40} fill={COR.dourado} opacity={0.3} />
        <Drone x={600} y={135 + flutua(q, 4)} q={q} />
        <Tag x={115} y={365} cor={COR.dourado}>Câmera EO/IR</Tag>
        <Tag x={600} y={245} cor={COR.suave} tam={22}>confirma e grava</Tag>
      </g>
      <g opacity={p(1)}>
        {[0, 1, 2, 3].map((k) => (
          <g key={k} transform={`translate(${470 + k * 64} 520)`}>
            <rect x={-11} y={-40} width={22} height={40} rx={11} fill={COR.texto} />
            <line x1={0} y1={0} x2={0} y2={34} stroke={COR.texto} strokeWidth={4} />
          </g>
        ))}
        <line x1={450} y1={555} x2={690} y2={555} stroke={COR.texto} strokeWidth={5} />
        <Ondas x={566} y={470} q={q} de={-150} ate={-30} max={150} cor={COR.azul} />
        <Tag x={566} y={600} cor={COR.dourado}>Sensor acústico</Tag>
      </g>
    </g>
  ),

  // Ruído cobrindo o enlace; o que o drone faz depois depende dele.
  jammer: ({ q, p }) => {
    const treme = p(0) * Math.sin(q / 2.2) * 5;
    return (
      <g>
        <Piloto x={110} y={470} s={1.05} />
        <Drone x={630 + treme} y={130 + flutua(q)} q={q} s={1.1} rot={treme} />
        <line x1={150} y1={410} x2={580} y2={160} stroke={p(0) > 0.5 ? COR.vermelho : COR.suave} strokeWidth={3.5} strokeDasharray="10 10" />
        <Xis x={365} y={285} r={22} op={p(0)} />
        <g opacity={p(0)}>
          <rect x={352} y={520} width={96} height={60} rx={8} fill={COR.vermelho} />
          <Antena x={400} y={522} s={0.9} cor={COR.vermelho} />
          <Ondas x={400} y={450} q={q} max={330} n={5} cor={COR.vermelho} de={-165} ate={-15} vel={2.2} />
          <Tag x={400} y={620} cor={COR.vermelho}>Bloqueador: ruído</Tag>
        </g>
        <g opacity={p(1)}>
          <Tag x={790} y={235} ancora="end" cor={COR.dourado} tam={24}>pousar · pairar · voltar</Tag>
          <Tag x={790} y={268} ancora="end" cor={COR.suave} tam={21}>decide a programação do drone</Tag>
        </g>
        <g opacity={p(2)}>
          {["rádio", "celular", "GPS"].map((t, k) => (
            <g key={t}>
              <rect x={30 + k * 104} y={545} width={94} height={44} rx={6} fill={COR.painel} stroke={COR.vermelho} strokeWidth={2} />
              <Tag x={77 + k * 104} y={575} tam={22}>{t}</Tag>
            </g>
          ))}
          <Tag x={183} y={530} cor={COR.vermelho} tam={22}>também atingidos</Tag>
        </g>
      </g>
    );
  },

  // Mapa em que a posição acreditada escorrega para um ponto falso.
  spoofing: ({ q, p }) => {
    const t = p(0) * Math.min(1, ((q % 150) / 150) * 1.4);
    const fx = mistura(300, 600, t);
    const fy = mistura(400, 250, t);
    return (
      <g>
        {Array.from({ length: 9 }).map((_, k) => (
          <path key={k} d={`M${k * 100} 160 L${k * 100} 600 M0 ${160 + k * 55} L800 ${160 + k * 55}`} stroke={COR.terraBorda} strokeWidth={1.2} opacity={0.7} />
        ))}
        <g transform="translate(400 70)">
          <rect x={-22} y={-14} width={44} height={28} fill={COR.texto} />
          <rect x={-74} y={-9} width={44} height={18} fill={COR.azul} />
          <rect x={30} y={-9} width={44} height={18} fill={COR.azul} />
        </g>
        <Ondas x={400} y={90} q={q} de={60} ate={120} max={260} cor={COR.vermelho} op={p(0)} />
        <Tag x={400} y={34} cor={COR.vermelho} op={p(0)} tam={22}>coordenadas e horário falsos</Tag>
        <Mini x={300} y={400} s={1.4} />
        <Tag x={300} y={460} cor={COR.texto} tam={22}>posição real</Tag>
        <g opacity={p(0)}>
          <line x1={300} y1={400} x2={fx} y2={fy} stroke={COR.dourado} strokeWidth={3} strokeDasharray="8 8" />
          <Mini x={fx} y={fy} s={1.4} cor={COR.dourado} op={0.9} />
          <Tag x={fx} y={fy - 36} cor={COR.dourado} tam={22}>onde ele acredita estar</Tag>
        </g>
      </g>
    );
  },

  // Tela de sistema: drone identificado e conduzido ao ponto de pouso.
  tomada: ({ q, p }) => {
    const t = p(1);
    const x = mistura(600, 230, t);
    const y = mistura(200, 470, t);
    return (
      <g>
        <rect x={30} y={60} width={740} height={520} rx={14} fill={COR.painel} stroke={COR.borda} strokeWidth={3} />
        <rect x={30} y={60} width={740} height={48} rx={14} fill={COR.borda} />
        <Tag x={54} y={93} ancora="start" cor={COR.suave} tam={22}>SISTEMA · PROTOCOLO RECONHECIDO</Tag>
        <path d="M600 200 Q420 260 230 470" stroke={COR.dourado} strokeWidth={3} strokeDasharray="10 10" fill="none" opacity={p(1)} />
        <g opacity={p(1)}>
          <circle cx={230} cy={490} r={44} fill="none" stroke={COR.verde} strokeWidth={4} />
          <Tag x={230} y={500} cor={COR.verde} tam={30}>P</Tag>
          <Tag x={230} y={562} cor={COR.verde} tam={22}>ponto de pouso</Tag>
        </g>
        <Drone x={x} y={y - 6 + flutua(q, 3)} q={q} s={0.95} />
        <g opacity={p(0) * (1 - t)}>
          <rect x={540} y={130} width={120} height={120} fill="none" stroke={COR.dourado} strokeWidth={3} strokeDasharray="20 20" />
          <Tag x={600} y={290} cor={COR.dourado} tam={22}>identificado</Tag>
        </g>
        <Tag x={530} y={545} op={p(2)} cor={COR.suave} tam={22}>drone inteiro, registros preservados</Tag>
      </g>
    );
  },

  // Interceptador lançando rede; depois, destroços caindo sobre a rua.
  rede: ({ q, p }) => {
    const abre = p(0);
    const cai = p(1);
    return (
      <g>
        <Cidade alto={0.7} />
        <g opacity={1 - p(1)}>
          <Drone x={250} y={110 + flutua(q)} q={q} cor={COR.dourado} />
          <g opacity={abre}>
            <path d={`M250 135 L${390 - 60 * abre} ${250 - 30 * abre} L${390 + 70 * abre} ${250 - 40 * abre} L${390 + 80 * abre} ${250 + 50 * abre} L${390 - 50 * abre} ${250 + 60 * abre} Z`} fill="none" stroke={COR.dourado} strokeWidth={2.5} />
            <path d={`M250 135 L400 260 M${390 - 60 * abre} ${250 - 30 * abre} L${390 + 80 * abre} ${250 + 50 * abre} M${390 + 70 * abre} ${250 - 40 * abre} L${390 - 50 * abre} ${250 + 60 * abre}`} stroke={COR.dourado} strokeWidth={1.8} />
          </g>
          <Drone x={400} y={255} q={q} />
          <Tag x={250} y={60} cor={COR.dourado} tam={22}>interceptador com rede</Tag>
        </g>
        <g opacity={p(1)}>
          {[
            [520, 20, 30],
            [570, -10, -50],
            [610, 30, 80],
            [660, 0, 20],
            [590, 50, -20],
          ].map(([x, y0, r], k) => (
            <rect
              key={k}
              x={x - 9}
              y={mistura(150 + y0, 400 + y0 + k * 12, cai)}
              width={22}
              height={11}
              fill={COR.vermelho}
              transform={`rotate(${r + q * 3} ${x} ${mistura(150 + y0, 400 + y0 + k * 12, cai)})`}
            />
          ))}
          <Tag x={600} y={110} cor={COR.vermelho}>o que sobe, cai</Tag>
        </g>
      </g>
    );
  },

  // Dezenas de drones: iscas, malha e saturação.
  enxame: ({ q, p }) => {
    const pontos = Array.from({ length: 28 }).map((_, k) => {
      const col = k % 7;
      const lin = Math.floor(k / 7);
      return [
        110 + col * 96 + Math.sin(k * 2.1 + q / 20) * 16 + (lin % 2) * 40,
        110 + lin * 92 + Math.cos(k * 1.3 + q / 17) * 12,
      ];
    });
    return (
      <g>
        <g opacity={p(2)}>
          {pontos.map(([x, y], k) =>
            k % 7 < 6 && k + 1 < pontos.length ? (
              <line key={k} x1={x} y1={y} x2={pontos[k + 1][0]} y2={pontos[k + 1][1]} stroke={COR.azul} strokeWidth={1.6} opacity={0.7} />
            ) : null,
          )}
          {pontos.slice(0, 21).map(([x, y], k) => (
            <line key={`v${k}`} x1={x} y1={y} x2={pontos[k + 7][0]} y2={pontos[k + 7][1]} stroke={COR.azul} strokeWidth={1.6} opacity={0.7} />
          ))}
        </g>
        {pontos.map(([x, y], k) => {
          const op = interpolate(q, [k * 2, k * 2 + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const isca = k % 5 === 2;
          return <Mini key={k} x={x} y={y} op={op} cor={isca && p(1) > 0.5 ? COR.vermelho : COR.texto} />;
        })}
        <Tag x={400} y={520} op={p(0)} cor={COR.dourado} tam={28}>satura o sensor, o operador e a munição</Tag>
        <Tag x={400} y={562} op={p(1)} cor={COR.vermelho} tam={24}>em vermelho: iscas</Tag>
        <Tag x={400} y={600} op={p(2)} cor={COR.azul} tam={24}>em malha, sem controle central</Tag>
      </g>
    );
  },

  // Feixe fino de uma viatura até um ponto do drone.
  laser: ({ q, p }) => {
    const cai = p(2);
    const dx = 610;
    const dy = mistura(130, 430, cai * cai);
    return (
      <g>
        <line x1={0} y1={590} x2={800} y2={590} stroke={COR.terraBorda} strokeWidth={3} />
        <Veiculo x={170} y={570} s={1.2} />
        <g opacity={p(0) * (1 - cai)}>
          <line x1={216} y1={462} x2={dx - 50} y2={dy - 8} stroke={COR.vermelho} strokeWidth={5} />
          <line x1={216} y1={462} x2={dx - 50} y2={dy - 8} stroke={COR.texto} strokeWidth={1.5} />
          <circle cx={dx - 52} cy={dy - 8} r={14 + 5 * Math.sin(q / 2)} fill={COR.dourado} opacity={0.85} />
          <circle cx={dx - 52} cy={dy - 8} r={30 + 8 * Math.sin(q / 3)} fill={COR.vermelho} opacity={0.3} />
        </g>
        <Drone x={dx} y={dy + flutua(q) * (1 - cai)} q={q * (1 - cai)} s={1.15} rot={cai * 55} />
        <Tag x={400} y={250} op={p(0)} cor={COR.dourado} tam={24}>um ponto, um alvo de cada vez</Tag>
        <g opacity={p(1)}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <ellipse key={k} cx={330 + k * 34 + Math.sin(q / 20 + k) * 10} cy={360 - k * 22} rx={46} ry={16} fill={COR.suave} opacity={0.16} />
          ))}
          <Tag x={420} y={420} cor={COR.suave} tam={22}>chuva, neblina, fumaça, poeira</Tag>
        </g>
      </g>
    );
  },

  // Painel emitindo um cone largo; o que está dentro cai.
  hpm: ({ q, p }) => {
    const cai = p(1);
    const dentro = [
      [470, 150],
      [560, 250],
      [640, 130],
      [690, 300],
      [560, 60],
    ];
    return (
      <g>
        <line x1={0} y1={590} x2={800} y2={590} stroke={COR.terraBorda} strokeWidth={3} />
        <Veiculo x={150} y={570} s={1.15} painel />
        <g opacity={p(0)}>
          <path d="M205 480 L800 -40 L800 520 Z" fill={COR.dourado} opacity={0.14 + 0.05 * Math.sin(q / 5)} />
          <Ondas x={205} y={480} q={q} de={-50} ate={-2} max={620} n={5} vel={3} />
        </g>
        {dentro.map(([x, y], k) => (
          <Mini key={k} x={x} y={mistura(y, 560, cai * cai)} s={1.3} cor={cai > 0.1 ? COR.suave : COR.texto} />
        ))}
        <Mini x={330} y={90} s={1.3} />
        <Tag x={330} y={140} op={p(2)} cor={COR.suave} tam={21}>fora do cone</Tag>
        <Tag x={560} y={470} op={p(0)} cor={COR.dourado} tam={24}>cone largo: não escolhe</Tag>
      </g>
    );
  },

  // Vista de cima: de dia e, depois, em térmico.
  termico: ({ q, p }) => {
    const t = p(1);
    const quente = (a: string) => (t > 0.5 ? COR.dourado : a);
    return (
      <g>
        <rect x={20} y={40} width={760} height={560} rx={10} fill={t > 0.5 ? "#05060a" : COR.painel} stroke={COR.borda} strokeWidth={3} />
        <rect x={20} y={250} width={760} height={150} fill={t > 0.5 ? "#0b0d14" : COR.terra} />
        <rect x={60} y={70} width={230} height={150} fill={t > 0.5 ? "#0b0d14" : COR.terraBorda} stroke={COR.suave} strokeWidth={2} />
        <Tag x={175} y={152} cor={COR.suave} tam={22}>laje</Tag>
        <rect x={520} y={430} width={220} height={140} fill={t > 0.5 ? "#0b0d14" : COR.terraBorda} stroke={COR.suave} strokeWidth={2} />
        {[0, 1, 2].map((k) => (
          <g key={k} opacity={p(0)}>
            <rect x={100 + k * 150} y={300} width={104} height={50} rx={8} fill={quente(COR.texto)} opacity={t > 0.5 ? 0.6 : 1} />
            <circle cx={112 + k * 150} cy={325} r={t > 0.5 ? 18 + 3 * Math.sin(q / 6) : 0} fill={COR.vermelho} />
          </g>
        ))}
        {[
          [600, 300],
          [630, 330],
          [660, 295],
          [690, 335],
          [640, 365],
        ].map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r={11} fill={quente(COR.texto)} opacity={p(0)} />
        ))}
        {[
          [120, 120],
          [170, 160],
          [230, 110],
        ].map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r={11} fill={COR.texto} opacity={p(0) * (1 - t) * 0.55} />
        ))}
        <Tag x={400} y={445} op={1 - t} cor={COR.dourado} tam={24}>De dia: forma, cor, movimento</Tag>
        <Tag x={300} y={470} op={t} cor={COR.dourado} tam={24}>À noite: calor</Tag>
        <Tag x={175} y={245} op={p(2)} cor={COR.verde} tam={22}>sob a laje: some do térmico</Tag>
      </g>
    );
  },

  // Duas rotas no mesmo trecho: rua aberta e rota coberta.
  rota: ({ q, p }) => {
    const anda = (q % 120) / 120;
    return (
      <g>
        {[
          [40, 60, 220, 150],
          [320, 60, 180, 150],
          [560, 60, 200, 150],
          [40, 330, 220, 250],
          [320, 330, 180, 250],
          [560, 330, 200, 250],
        ].map(([x, y, w, h], k) => (
          <rect key={k} x={x} y={y} width={w} height={h} fill={COR.terra} stroke={COR.terraBorda} strokeWidth={2} />
        ))}
        {[
          [40, 300, 220],
          [320, 300, 180],
          [560, 300, 200],
        ].map(([x, y, w], k) => (
          <rect key={k} x={x} y={y} width={w} height={30} fill={COR.verde} opacity={0.35 * p(1)} />
        ))}
        {[290, 530].map((x) => (
          <circle key={x} cx={x} cy={318} r={30} fill={COR.verde} opacity={0.4 * p(1)} />
        ))}
        <g opacity={p(0)}>
          <path d="M20 255 L780 255" stroke={COR.vermelho} strokeWidth={5} strokeDasharray="16 12" />
          <circle cx={mistura(20, 780, anda)} cy={255} r={11} fill={COR.vermelho} />
          <Tag x={400} y={236} cor={COR.vermelho} tam={22}>rua aberta: fácil de acompanhar</Tag>
        </g>
        <g opacity={p(1)}>
          <path d="M20 315 L780 315" stroke={COR.verde} strokeWidth={5} strokeDasharray="16 12" />
          <Tag x={400} y={372} cor={COR.texto} tam={22}>marquise · beco coberto · copa de árvore</Tag>
        </g>
        <Mini x={640} y={30 + flutua(q, 4)} cor={COR.dourado} />
      </g>
    );
  },

  // Grupo compacto e a mesma equipe espaçada; à noite, a tela acesa.
  dispersar: ({ q, p }) => (
    <g>
      <rect x={30} y={70} width={350} height={400} rx={10} fill={COR.painel} stroke={COR.vermelho} strokeWidth={3} />
      <rect x={420} y={70} width={350} height={400} rx={10} fill={COR.painel} stroke={COR.verde} strokeWidth={3} opacity={p(0)} />
      {[
        [190, 250],
        [215, 262],
        [200, 285],
        [228, 290],
        [178, 275],
        [208, 235],
      ].map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={11} fill={COR.texto} />
      ))}
      <Tag x={205} y={520} cor={COR.vermelho}>agrupado</Tag>
      <g opacity={p(0)}>
        {[
          [470, 130],
          [600, 180],
          [720, 150],
          [500, 330],
          [640, 390],
          [730, 300],
        ].map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r={11} fill={COR.texto} />
        ))}
        <Tag x={595} y={520} cor={COR.verde}>espaçado</Tag>
      </g>
      <g opacity={p(1)}>
        <circle cx={228} cy={290} r={40 + 6 * Math.sin(q / 5)} fill={COR.dourado} opacity={0.35} />
        <circle cx={228} cy={290} r={13} fill={COR.dourado} />
        <Tag x={400} y={580} cor={COR.dourado} tam={24}>à noite, a tela acesa aparece</Tag>
      </g>
    </g>
  ),

  // Linha de visada entre o drone e quem pilota, numa laje.
  visada: ({ q, p }) => (
    <g>
      <Cidade alto={0.9} />
      <rect x={60} y={300} width={220} height={340} fill={COR.terra} stroke={COR.terraBorda} strokeWidth={2} />
      <Piloto x={170} y={300} s={0.95} cor={p(1) > 0.5 ? COR.dourado : COR.texto} />
      <Drone x={620} y={120 + flutua(q)} q={q} s={1.1} />
      <line x1={205} y1={250} x2={565} y2={132} stroke={COR.dourado} strokeWidth={3.5} strokeDasharray="12 10" opacity={p(0)} />
      <Tag x={400} y={170} op={p(0)} cor={COR.dourado}>linha de visada</Tag>
      <g opacity={p(1)}>
        <circle cx={170} cy={262} r={72} fill="none" stroke={COR.dourado} strokeWidth={4} />
        <Tag x={170} y={170} cor={COR.dourado}>operador</Tag>
      </g>
    </g>
  ),
};

export const Esquema: React.FC<{ cena: CenaEsquema; ritmo: Ritmo }> = ({
  cena,
  ritmo,
}) => {
  const marcos = cena.marcos ?? [];
  const inicio = (n: number) =>
    ritmo.entra(marcos[n], n, Math.max(1, marcos.length || 3));
  const p = (n: number) => surgir(ritmo, inicio(n));
  const d = (n: number) => ritmo.quadro - inicio(n);
  const Desenho = DESENHOS[cena.desenho] ?? DESENHOS_UAS[cena.desenho];
  const cheio = (cena.itens?.length ?? 0) > 3;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          ...area,
          height: (area.height as number) - (cena.rodape ? 70 : 0),
          display: "flex",
          alignItems: "center",
          gap: 70,
        }}
      >
        <div style={{ flex: 1 }}>
          {cena.rotulo ? (
            <div style={{ opacity: surgir(ritmo, 0), marginBottom: 20 }}>
              <Rotulo>{cena.rotulo}</Rotulo>
            </div>
          ) : null}
          <TituloCena ritmo={ritmo} tamanho={cheio ? 64 : 74}>
            {cena.titulo}
          </TituloCena>
          {cena.itens ? (
            <div style={{ marginTop: cheio ? 36 : 50 }}>
              <Lista itens={cena.itens} ritmo={ritmo} tamanho={cheio ? 35 : 40} />
            </div>
          ) : null}
        </div>
        <svg
          width={800}
          height={640}
          viewBox="0 0 800 640"
          style={{ flexShrink: 0, opacity: surgir(ritmo, 6), overflow: "hidden" }}
        >
          {Desenho ? <Desenho q={ritmo.quadro} p={p} d={d} /> : null}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
