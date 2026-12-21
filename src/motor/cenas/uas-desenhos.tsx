import React from "react";
import { COR, FONTE_TITULO } from "../../estilo";
import { type Arte, Drone, Mini, Piloto, Tag, Xis } from "./tecnicas";

// Desenhos do vídeo "Múltiplas UAS". Mesmo quadro de 800 x 640 dos demais.

const rampa = (v: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (v - a) / (b - a)));
const mistura = (a: number, b: number, t: number) => a + (b - a) * t;
const flutua = (q: number, amp = 6) => Math.sin(q / 14) * amp;

const Selo: React.FC<{ x: number; y: number; op: number; children: string }> = ({
  x,
  y,
  op,
  children,
}) => (
  <g opacity={op} transform={`translate(${x} ${y}) rotate(-4)`}>
    <rect x={-105} y={-30} width={210} height={56} rx={6} fill={COR.fundo} stroke={COR.dourado} strokeWidth={3} />
    <text
      x={0}
      y={9}
      textAnchor="middle"
      fontFamily={FONTE_TITULO}
      fontWeight={700}
      fontSize={32}
      fill={COR.dourado}
    >
      {children}
    </text>
  </g>
);

export const DESENHOS_UAS: Record<string, React.FC<Arte>> = {
  // Blocos de prioridade da prova: os dois primeiros somam 45%.
  prioridades: ({ p }) => {
    const blocos: [string, number][] = [
      ["MÁXIMA", 25],
      ["ALTA", 20],
      ["INTERMEDIÁRIA", 30],
      ["NORMAL", 25],
    ];
    return (
      <g>
        {blocos.map(([nome, valor], k) => {
          const y = 70 + k * 130;
          const forte = k < 2 && p(1) > 0.5;
          const cor = k < 2 ? COR.dourado : COR.terraBorda;
          return (
            <g key={nome} opacity={0.35 + 0.65 * p(0)}>
              <Tag x={20} y={y} ancora="start" tam={22} cor={forte ? COR.dourado : COR.texto}>{nome}</Tag>
              <rect x={20} y={y + 16} width={560} height={46} fill={COR.painel} stroke={COR.borda} strokeWidth={2} />
              <rect x={20} y={y + 16} width={(560 * valor * p(0)) / 30} height={46} fill={cor} opacity={forte || k >= 2 ? 1 : 0.8} />
              <text x={600} y={y + 54} fontFamily={FONTE_TITULO} fontWeight={700} fontSize={42} fill={forte ? COR.dourado : COR.texto}>
                {`${Math.round(valor * p(0))}%`}
              </text>
            </g>
          );
        })}
        <g opacity={p(1)}>
          <path d="M716 70 L730 70 L730 262 L716 262" stroke={COR.dourado} strokeWidth={4} fill="none" />
          <text x={745} y={185} fontFamily={FONTE_TITULO} fontWeight={700} fontSize={40} fill={COR.dourado} transform="rotate(90 745 185)" textAnchor="middle">
            45%
          </text>
        </g>
      </g>
    );
  },

  // Um piloto, uma aeronave. Depois: a segunda aeronave é barrada e a troca
  // de piloto pede procedimento.
  umpiloto: ({ q, p, d }) => {
    const t = d(2);
    const selos = rampa(t, 14, 28);
    const intruso = rampa(t, 60, 76);
    const xis = rampa(t, 92, 102);
    const troca = rampa(t, 140, 158);
    const ponto = (q % 50) / 50;
    return (
      <g>
        <Piloto x={150} y={520} s={1.5} op={p(1)} />
        <Drone x={560} y={120 + flutua(q)} q={q} s={1.3} cor={COR.dourado} op={p(2)} />
        <line x1={195} y1={420} x2={520} y2={160} stroke={COR.dourado} strokeWidth={4} opacity={p(2)} />
        <circle cx={mistura(195, 520, ponto)} cy={mistura(420, 160, ponto)} r={8} fill={COR.dourado} opacity={p(2)} />
        <Selo x={640} y={250} op={selos}>100.23(b)</Selo>
        <Selo x={640} y={322} op={rampa(t, 24, 38)}>art. 17</Selo>
        <Drone x={640} y={470} q={q} s={0.85} cor={COR.suave} op={intruso * (1 - 0.45 * xis)} />
        <line
          x1={205}
          y1={470}
          x2={575}
          y2={468}
          stroke={COR.alerta}
          strokeWidth={4}
          strokeDasharray="12 12"
          opacity={intruso}
        />
        <Xis x={400} y={469} r={22} op={xis} />
        <g opacity={troca}>
          <Piloto x={300} y={610} s={1.05} cor={COR.suave} />
          <path
            d="M200 565 L255 565 M242 554 L257 565 L242 576"
            stroke={COR.suave}
            strokeWidth={3.5}
            strokeDasharray="10 8"
            fill="none"
          />
          <Tag x={345} y={560} ancora="start" tam={21} cor={COR.suave}>troca de piloto: procedimento</Tag>
          <Tag x={345} y={592} ancora="start" tam={21} cor={COR.suave}>que preserve o comando</Tag>
        </g>
      </g>
    );
  },

  // Quatro rotas separadas que convergem para o mesmo ponto.
  rotas: ({ q, p, d }) => {
    const conv = p(1);
    const zonas = [
      [170, 150],
      [630, 150],
      [170, 490],
      [630, 490],
    ];
    const saidas = [
      [20, 30],
      [780, 30],
      [20, 610],
      [780, 610],
    ];
    const pulso = 1 + 0.25 * Math.sin(q / 5);
    const pisca = d(1) > 12 && d(1) < 30 ? Math.sin(((d(1) - 12) / 18) * Math.PI) * 0.3 : 0;
    return (
      <g>
        <rect x={2} y={2} width={796} height={636} fill={COR.painel} stroke={COR.terraBorda} strokeWidth={2} />
        {Array.from({ length: 9 }).map((_, k) => (
          <line key={`v${k}`} x1={80 * (k + 1)} y1={2} x2={80 * (k + 1)} y2={638} stroke={COR.borda} strokeWidth={1.5} />
        ))}
        {Array.from({ length: 7 }).map((_, k) => (
          <line key={`h${k}`} x1={2} y1={80 * (k + 1)} x2={798} y2={80 * (k + 1)} stroke={COR.borda} strokeWidth={1.5} />
        ))}
        {zonas.map(([zx, zy], k) => {
          const cx = mistura(zx, 400, conv);
          const cy = mistura(zy, 320, conv);
          const raio = 62 * (1 - conv);
          const a = q / 20 + k * 1.7;
          const x = cx + Math.cos(a) * raio;
          const y = cy + Math.sin(a) * raio * 0.7;
          const cor = k % 2 === 0 ? COR.dourado : COR.azul;
          return (
            <g key={k} opacity={p(0)}>
              <ellipse
                cx={zx}
                cy={zy}
                rx={62}
                ry={44}
                fill="none"
                stroke={cor}
                strokeWidth={2.5}
                strokeDasharray="8 8"
                opacity={1 - conv}
              />
              <line x1={saidas[k][0]} y1={saidas[k][1]} x2={x} y2={y} stroke={cor} strokeWidth={3.5} />
              <Mini x={x} y={y} s={1.25} cor={COR.texto} />
            </g>
          );
        })}
        <circle cx={400} cy={320} r={34 * pulso} fill={COR.alerta} opacity={0.35 * rampa(conv, 0.6, 1)} />
        <circle cx={400} cy={320} r={58} fill="none" stroke={COR.alerta} strokeWidth={4} opacity={rampa(conv, 0.6, 1)} />
        <Tag x={400} y={430} cor={COR.alerta} tam={28} op={rampa(conv, 0.7, 1)}>RISCO AGREGADO</Tag>
        <rect x={2} y={2} width={796} height={636} fill={COR.alerta} opacity={pisca} />
      </g>
    );
  },

  // Zonas UTM: U1 cheia, U2 a U4 em contorno tracejado.
  zonas: ({ p }) => {
    const alturas = [150, 250, 350, 450];
    return (
      <g>
        <line x1={40} y1={520} x2={770} y2={520} stroke={COR.terraBorda} strokeWidth={3} />
        {alturas.map((h, k) => {
          const x = 70 + k * 180;
          const alt = h * p(k);
          return (
            <g key={k} opacity={p(k)}>
              <rect
                x={x}
                y={520 - alt}
                width={140}
                height={alt}
                fill={k === 0 ? COR.dourado : "none"}
                fillOpacity={0.9}
                stroke={COR.dourado}
                strokeWidth={4}
                strokeDasharray={k === 0 ? undefined : "14 10"}
              />
              <text
                x={x + 70}
                y={572}
                textAnchor="middle"
                fontFamily={FONTE_TITULO}
                fontWeight={700}
                fontSize={44}
                fill={k === 0 ? COR.dourado : COR.texto}
              >
                U{k + 1}
              </text>
            </g>
          );
        })}
        <g opacity={p(3)}>
          <path d="M250 596 L250 588 L750 588 L750 596" stroke={COR.suave} strokeWidth={3} fill="none" />
          <Tag x={500} y={628} cor={COR.suave} tam={22}>conforme desenvolvimento</Tag>
        </g>
      </g>
    );
  },

  // Quadro operacional: lista de aeronaves, dado ausente, três enlaces e relógios.
  quadro: ({ q, p, d }) => {
    const linhas = [
      ["UAS-01", "EM VOO", "14:32", "OK"],
      ["UAS-02", "EM SOLO", "14:31", "OK"],
      ["UAS-03", "EM VOO", "", ""],
    ];
    const colunas = [36, 200, 410, 590];
    const quebra = p(3);
    const enlaces = ["TELEMETRIA", "FONIA", "VÍDEO"];
    const ponto = (q % 45) / 45;
    return (
      <g>
        <rect x={4} y={4} width={792} height={632} fill={COR.painel} stroke={COR.terraBorda} strokeWidth={2} />
        <Tag x={36} y={52} ancora="start" tam={20} cor={COR.suave}>QUADRO OPERACIONAL COMPARTILHADO</Tag>
        <line x1={36} y1={70} x2={764} y2={70} stroke={COR.borda} strokeWidth={2} />
        {["ID", "ESTADO", "HORÁRIO", "CONDIÇÃO"].map((c, k) => (
          <Tag key={c} x={colunas[k]} y={104} ancora="start" tam={17} cor={COR.dourado} op={p(0)}>{c}</Tag>
        ))}
        {linhas.map((linha, k) => (
          <g key={k} opacity={rampa(d(0), k * 10, k * 10 + 12)}>
            {linha.map((texto, c) => (
              <Tag key={c} x={colunas[c]} y={152 + k * 48} ancora="start" tam={23}>{texto}</Tag>
            ))}
          </g>
        ))}
        <g opacity={p(1)}>
          <rect x={400} y={222} width={364} height={40} fill="none" stroke={COR.dourado} strokeWidth={3} strokeDasharray="10 8" />
          <Tag x={582} y={251} cor={COR.dourado} tam={22}>DESCONHECIDO</Tag>
        </g>
        {enlaces.map((nome, k) => {
          const y = 330 + k * 52;
          const video = k === 2;
          const cor = video
            ? quebra > 0.5 ? COR.alerta : COR.texto
            : quebra > 0.5 ? COR.verde : COR.texto;
          return (
            <g key={nome} opacity={p(2)}>
              <Tag x={36} y={y + 8} ancora="start" tam={20} cor={cor}>{nome}</Tag>
              {video ? (
                <g>
                  <line x1={250} y1={y} x2={mistura(764, 470, quebra)} y2={y} stroke={cor} strokeWidth={5} />
                  <line x1={mistura(764, 550, quebra)} y1={y} x2={764} y2={y} stroke={cor} strokeWidth={5} opacity={quebra} />
                  <Xis x={510} y={y} r={14} op={quebra} />
                </g>
              ) : (
                <g>
                  <line x1={250} y1={y} x2={764} y2={y} stroke={cor} strokeWidth={5} />
                  <circle cx={mistura(250, 764, (ponto + k * 0.4) % 1)} cy={y} r={8} fill={cor} />
                </g>
              )}
            </g>
          );
        })}
        <g opacity={p(4)}>
          {[
            [36, "RELÓGIO DO PAINEL", "14:32", COR.texto],
            [424, "RELÓGIO DO DISPLAY", "14:29", COR.dourado],
          ].map(([x, nome, hora, cor]) => (
            <g key={nome as string}>
              <rect x={x as number} y={500} width={340} height={108} fill={COR.fundo} stroke={COR.terraBorda} strokeWidth={2} />
              <Tag x={(x as number) + 20} y={534} ancora="start" tam={16} cor={COR.suave}>{nome as string}</Tag>
              <text
                x={(x as number) + 20}
                y={592}
                fontFamily={FONTE_TITULO}
                fontWeight={700}
                fontSize={52}
                fill={cor as string}
              >
                {hora as string}
              </text>
            </g>
          ))}
          <text x={400} y={572} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={700} fontSize={44} fill={COR.alerta}>
            ≠
          </text>
        </g>
      </g>
    );
  },

  // Doze aeronaves: três em manutenção, duas em verificação, sete disponíveis.
  frota: ({ p, d }) => {
    const disponiveis = [
      [70, 110], [170, 110], [270, 110], [370, 110],
      [70, 215], [170, 215], [270, 215],
    ];
    const manutencao = [[60, 350], [150, 350], [240, 350]];
    const verificacao = [[350, 350], [440, 350]];
    const avanco = rampa(d(3), 0, 45);
    const raio = 105;
    const volta = 2 * Math.PI * raio;
    const fracao = 0.583 * avanco;
    return (
      <g>
        {disponiveis.map(([x, y], k) => (
          <Mini key={`d${k}`} x={x} y={y} s={1.6} cor={p(3) > 0.5 ? COR.dourado : COR.texto} op={p(0)} />
        ))}
        {manutencao.map(([x, y], k) => (
          <Mini key={`m${k}`} x={x} y={y} s={1.6} cor={p(1) > 0.5 ? COR.suave : COR.texto} op={p(0) * (1 - 0.45 * p(1))} />
        ))}
        {verificacao.map(([x, y], k) => (
          <Mini key={`v${k}`} x={x} y={y} s={1.6} cor={p(2) > 0.5 ? COR.suave : COR.texto} op={p(0) * (1 - 0.45 * p(2))} />
        ))}
        <g opacity={p(1)}>
          <path d="M30 392 L30 400 L270 400 L270 392" stroke={COR.suave} strokeWidth={2.5} fill="none" />
          <Tag x={150} y={432} cor={COR.suave} tam={19}>MANUTENÇÃO</Tag>
        </g>
        <g opacity={p(2)}>
          <path d="M320 392 L320 400 L470 400 L470 392" stroke={COR.suave} strokeWidth={2.5} fill="none" />
          <Tag x={395} y={432} cor={COR.suave} tam={19}>VERIFICAÇÃO</Tag>
        </g>
        <g opacity={p(3)}>
          <circle cx={630} cy={190} r={raio} fill="none" stroke={COR.borda} strokeWidth={30} />
          <circle
            cx={630}
            cy={190}
            r={raio}
            fill="none"
            stroke={COR.dourado}
            strokeWidth={30}
            strokeDasharray={`${volta * fracao} ${volta}`}
            transform="rotate(-90 630 190)"
          />
          <text x={630} y={206} textAnchor="middle" fontFamily={FONTE_TITULO} fontWeight={700} fontSize={46} fill={COR.texto}>
            {`${(58.3 * avanco).toFixed(1).replace(".", ",")}%`}
          </text>
          <Tag x={630} y={372} cor={COR.dourado} tam={32} op={rampa(d(3), 40, 55)}>≈ 7 ÷ 12</Tag>
          <Tag x={630} y={410} cor={COR.suave} tam={18} op={rampa(d(3), 40, 55)}>disponibilidade técnica</Tag>
        </g>
        <line x1={30} y1={500} x2={770} y2={500} stroke={COR.borda} strokeWidth={2} opacity={p(3)} />
        <Tag x={400} y={560} tam={26} op={rampa(d(3), 50, 65)}>7 disponíveis não são 7 voos simultâneos</Tag>
      </g>
    );
  },
};
