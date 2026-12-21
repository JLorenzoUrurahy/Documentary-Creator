#!/usr/bin/env node
// Gera a legenda SRT de um capítulo já narrado, com os mesmos blocos e tempos
// que aparecem no vídeo.
//
//   node scripts/legenda.mjs 102 out/multiplas-uas.srt
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const [numero, saida] = process.argv.slice(2);
if (!numero || !saida) {
  console.error("Uso: node scripts/legenda.mjs <N> <arquivo.srt>");
  process.exit(1);
}
const ler = (nome) => JSON.parse(readFileSync(join(raiz, "src/capitulos", nome), "utf8"));
const capitulo = ler(`capitulo-${numero}.json`);
const audio = ler(`capitulo-${numero}.audio.json`);

// Mesmas regras de src/motor/tempo.ts.
const FPS = 30;
const PAUSA = 0.7;
const LIMITE = 64;
const blocosDe = (palavras) => {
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
    if (tamanho + palavra.p.length > LIMITE) fechar();
    atual.push(palavra);
    if (/[.!?:]$/.test(palavra.p) || (/[,;]$/.test(palavra.p) && tamanho > LIMITE * 0.6)) fechar();
  }
  fechar();
  return blocos;
};
const relogio = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, t = 2) => String(n).padStart(t, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

let inicio = 0;
const linhas = [];
for (const cena of capitulo.cenas) {
  const gravado = audio[cena.id];
  const espera = cena.espera ?? 0;
  const segundos = gravado ? espera + gravado.duracao + PAUSA + (cena.sobra ?? 0) : (cena.duracao ?? 4);
  if (gravado) {
    const blocos = blocosDe(gravado.palavras);
    blocos.forEach((bloco, n) => {
      const de = inicio + espera + bloco.i;
      const ate = inicio + espera + (blocos[n + 1] ? blocos[n + 1].i : bloco.f + 0.4);
      linhas.push(`${linhas.length + 1}\n${relogio(de)} --> ${relogio(ate)}\n${bloco.texto}\n`);
    });
  }
  inicio += Math.ceil(segundos * FPS) / FPS;
}
writeFileSync(saida, linhas.join("\n"));
console.log(`${linhas.length} legendas em ${saida}`);
