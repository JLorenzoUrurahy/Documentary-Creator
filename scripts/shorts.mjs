#!/usr/bin/env node
// Gera os Shorts verticais (1080x1920) dos cortes escolhidos de um ou mais
// capítulos. Cada Short traz o contexto em cima, o trecho do capítulo, a
// legenda grande e, no fim, a tela "Veja o documentário completo no canal".
//
//   node scripts/shorts.mjs 3            todos os cortes do capítulo 3
//   node scripts/shorts.mjs 3 5 7        vários capítulos
//   node scripts/shorts.mjs todos        todos os capítulos com cortes
//   node scripts/shorts.mjs 3 --so c3-kimura-braco   um corte só
//   node scripts/shorts.mjs 3 --refazer  renderiza de novo o que já existe
//   node scripts/shorts.mjs todos --capas    só as capas (PNG) e as legendas de publicação
//
// Antes: `npm run cortes -- N` (os tempos saem de lá). Saída: out/shorts/.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const refazer = args.includes("--refazer");
const capas = args.includes("--capas");
const so = args.includes("--so") ? args[args.indexOf("--so") + 1] : null;
const pastaCortes = join(raiz, "roteiro/cortes");
let numeros = args.filter((a) => /^\d+$/.test(a)).map(Number);
if (args.includes("todos")) {
  numeros = readdirSync(pastaCortes)
    .map((f) => /^capitulo-(\d+)\.json$/.exec(f)?.[1])
    .filter(Boolean)
    .map(Number)
    .sort((a, b) => a - b);
}
if (numeros.length === 0) {
  console.error("Uso: node scripts/shorts.mjs <capítulo...|todos> [--so id-do-corte] [--refazer]");
  process.exit(1);
}

const lista = [];
for (const numero of numeros) {
  const arquivo = join(pastaCortes, `capitulo-${numero}.json`);
  if (!existsSync(arquivo)) {
    console.error(`Falta ${arquivo}: escolha os cortes do capítulo ${numero} antes.`);
    process.exit(1);
  }
  const selecao = JSON.parse(readFileSync(arquivo, "utf8"));
  for (const corte of selecao.cortes ?? []) {
    if (so && corte.id !== so) continue;
    if (!corte.tempo) {
      console.error(`${corte.id}: sem tempo calculado. Rode npm run cortes -- ${numero}.`);
      process.exit(1);
    }
    lista.push({ numero, corte, canal: selecao.canal ?? "" });
  }
}
if (lista.length === 0) {
  console.error("Nenhum corte para renderizar.");
  process.exit(1);
}

const saida = join(raiz, "out/shorts");
mkdirSync(saida, { recursive: true });
// Legenda da publicação: título, a chamada e as marcações. Só afirma o que
// está no arquivo de cortes.
const MARCAS = "#jiujitsu #bjj #historiadojiujitsu #documentario #shorts";
for (const { corte, canal } of lista) {
  writeFileSync(
    join(saida, `${corte.id}.txt`),
    [corte.titulo, "", corte.cta, "", `Documentário completo no canal${canal ? ` ${canal}` : ""}.`, "", MARCAS, ""].join("\n"),
  );
}
const extensao = capas ? "png" : "mp4";
const pendentes = lista.filter(({ corte }) => refazer || !existsSync(join(saida, `${corte.id}.${extensao}`)));
console.log(`${lista.length} cortes, ${pendentes.length} para renderizar.`);
if (pendentes.length === 0) process.exit(0);

// Um pacote só para todos os Shorts: empacotar a cada um levaria minutos.
const pacote = join(raiz, "out/.pacote-shorts");
rmSync(pacote, { recursive: true, force: true });
execFileSync("npx", ["remotion", "bundle", "--out-dir", pacote], { cwd: raiz, stdio: ["ignore", "ignore", "inherit"] });

let feitos = 0;
for (const { numero, corte, canal } of pendentes) {
  const props = join(tmpdir(), `short-${corte.id}.json`);
  writeFileSync(
    props,
    JSON.stringify({ numero, inicio: corte.tempo.inicio, fim: corte.tempo.fim, contexto: corte.contexto, cta: corte.cta, canal, ...(capas ? { capa: corte.titulo } : {}) }),
  );
  const destino = join(saida, `${corte.id}.${extensao}`);
  try {
    if (capas) {
      // Quadro do meio do corte, quando a cena já está toda na tela.
      const quadro = Math.round(corte.tempo.duracao * 30 * 0.6);
      execFileSync("npx", ["remotion", "still", pacote, "short", destino, `--props=${props}`, `--frame=${quadro}`, "--log=error"], { cwd: raiz, stdio: ["ignore", "ignore", "inherit"] });
    } else {
      execFileSync("npx", ["remotion", "render", pacote, "short", destino, `--props=${props}`, "--log=error"], { cwd: raiz, stdio: ["ignore", "ignore", "inherit"] });
    }
    feitos++;
    console.log(`${feitos}/${pendentes.length}  out/shorts/${corte.id}.${extensao}${capas ? "" : `  (${Math.round(corte.tempo.duracao + 4.5)} s)`}`);
  } catch {
    console.log(`FALHOU  ${corte.id}`);
  }
  rmSync(props, { force: true });
}
rmSync(pacote, { recursive: true, force: true });
if (feitos < pendentes.length) process.exit(1);
