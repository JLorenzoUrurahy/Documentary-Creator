// Linha do tempo de um capítulo, com as mesmas regras de src/motor/tempo.ts.
// "id" é o número ("12") ou o número com idioma ("201-en").
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const raiz = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const FPS = 30;
const PAUSA = 0.7;
const PALAVRAS_POR_SEGUNDO = 2.5;
const pasta = join(raiz, "src/capitulos");

export const ID = /^\d+(-[a-z]{2})?$/;
const json = (arquivo) => JSON.parse(readFileSync(arquivo, "utf8"));
export const mostrado = (texto) => texto.replace(/\[([^|\]]+)\|[^\]]+\]/g, "$1");

// Os arquivos do mesmo episódio: o original e as versões em outros idiomas.
export const versoes = (id) => {
  const numero = id.split("-")[0];
  return readdirSync(pasta)
    .map((nome) => nome.match(new RegExp(`^capitulo-(${numero}(?:-([a-z]{2}))?)\\.json$`)))
    .filter(Boolean)
    .map((m) => m[1])
    .sort();
};

export const ACELERA = 1.12;

// A narração de "id" já encaixada na linha do tempo do episódio, como
// encaixar em src/motor/tempo.ts. Só os episódios do canal (201 em diante)
// dividem a linha do tempo entre idiomas.
export const ler = (id) => {
  const capitulo = json(join(pasta, `capitulo-${id}.json`));
  const lerAudio = (qual) => {
    const arquivo = join(pasta, `capitulo-${qual}.audio.json`);
    return existsSync(arquivo) ? json(arquivo) : {};
  };
  const audio = lerAudio(id);
  const numero = id.split("-")[0];
  if (Number(numero) < 201) return { capitulo, audio };
  const dublado = id !== numero;
  const base = dublado ? lerAudio(numero) : audio;
  const dublagens = versoes(id).filter((v) => v !== numero).map(lerAudio);
  for (const [cena, gravado] of Object.entries(audio)) {
    const espaco = Math.max(base[cena]?.duracao ?? 0, ...dublagens.map((d) => (d[cena]?.duracao ?? 0) / ACELERA));
    const ritmo = dublado ? Math.min(ACELERA, Math.max(1, gravado.duracao / espaco)) : 1;
    audio[cena] = { ...gravado, duracao: espaco, ritmo, palavras: gravado.palavras.map((w) => ({ ...w, i: w.i / ritmo, f: w.f / ritmo })) };
  }
  return { capitulo, audio };
};

// Cada cena com o segundo em que começa e a duração, já arredondada em quadros.
export const linhaDoTempo = (id) => {
  const { capitulo, audio } = ler(id);
  let quadro = 0;
  const trechos = capitulo.cenas.map((cena) => {
    const gravado = audio[cena.id];
    const espera = cena.espera ?? 0;
    const sobra = cena.sobra ?? 0;
    let segundos;
    if (gravado) {
      segundos = espera + gravado.duracao + PAUSA + sobra;
    } else if (cena.narracao) {
      const palavras = mostrado(cena.narracao).split(/\s+/).filter(Boolean).length;
      segundos = espera + palavras / PALAVRAS_POR_SEGUNDO + PAUSA + sobra;
    } else {
      segundos = cena.duracao ?? 4;
    }
    const quadros = Math.ceil(segundos * FPS);
    const trecho = { cena, gravado, espera, quadroInicial: quadro, quadros, inicio: quadro / FPS, duracao: quadros / FPS };
    quadro += quadros;
    return trecho;
  });
  return { capitulo, audio, trechos, total: quadro / FPS, quadros: quadro };
};

// Blocos de legenda, como em montarLegendas.
export const blocosDe = (palavras, limite = 64) => {
  const blocos = [];
  let atual = [];
  const fechar = () => {
    if (atual.length) {
      blocos.push({ texto: atual.map((w) => w.p).join(" "), i: atual[0].i, f: atual[atual.length - 1].f });
      atual = [];
    }
  };
  for (const palavra of palavras) {
    const tamanho = atual.reduce((s, w) => s + w.p.length + 1, 0);
    if (tamanho + palavra.p.length > limite) fechar();
    atual.push(palavra);
    if (/[.!?:]$/.test(palavra.p) || (/[,;]$/.test(palavra.p) && tamanho > limite * 0.6)) fechar();
  }
  fechar();
  return blocos;
};

const relogio = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, t = 2) => String(n).padStart(t, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

// Texto do arquivo SRT. "trechos": por padrão, o capítulo inteiro.
export const srt = (trechos) => {
  const linhas = [];
  const zero = trechos[0]?.inicio ?? 0;
  for (const { gravado, espera, inicio } of trechos) {
    if (!gravado) continue;
    const blocos = blocosDe(gravado.palavras);
    blocos.forEach((bloco, n) => {
      const de = inicio - zero + espera + bloco.i;
      const ate = inicio - zero + espera + (blocos[n + 1] ? blocos[n + 1].i : bloco.f + 0.4);
      linhas.push(`${linhas.length + 1}\n${relogio(de)} --> ${relogio(ate)}\n${bloco.texto}\n`);
    });
  }
  return linhas.join("\n");
};
