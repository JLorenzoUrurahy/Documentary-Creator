#!/usr/bin/env node
// Monta a faixa de áudio de uma versão (inglês, espanhol) no tempo do vídeo
// original, para subir no YouTube como faixa de áudio adicional do mesmo vídeo.
// A fala mais longa que a do original é acelerada (até 12%) para caber na cena.
//
//   node scripts/dublagem.mjs 201-en out/episodio-201/faixa-en.m4a
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ID, linhaDoTempo, raiz } from "./lib/tempo.mjs";

const [id, saida] = process.argv.slice(2);
if (!ID.test(id ?? "") || !saida) {
  console.error("Uso: node scripts/dublagem.mjs <N-idioma> <arquivo.m4a>");
  process.exit(1);
}
const { trechos, total } = linhaDoTempo(id);
const faltam = trechos.filter((t) => t.cena.narracao && !t.gravado).map((t) => t.cena.id);
if (faltam.length) {
  console.error(`Cenas sem narração gravada: ${faltam.join(", ")}. Rode npm run narrar -- ${id}`);
  process.exit(1);
}
const pasta = mkdtempSync(join(tmpdir(), "dublagem-"));
const ffmpeg = (args) => execFileSync("ffmpeg", ["-y", "-v", "error", ...args]);
const lista = [];
trechos.forEach((trecho, n) => {
  const pedaco = join(pasta, `${String(n).padStart(4, "0")}.wav`);
  const formato = ["-ar", "44100", "-ac", "2", "-t", trecho.duracao.toFixed(4), pedaco];
  if (trecho.gravado) {
    // A fala entra depois da "espera" e o resto da cena é silêncio.
    ffmpeg(["-i", join(raiz, "public", trecho.gravado.arquivo), "-af", `atempo=${(trecho.gravado.ritmo ?? 1).toFixed(4)},adelay=${Math.round(trecho.espera * 1000)}:all=1,apad`, ...formato]);
  } else {
    ffmpeg(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", ...formato]);
  }
  lista.push(`file '${pedaco}'`);
});
writeFileSync(join(pasta, "lista.txt"), lista.join("\n"));
mkdirSync(dirname(saida), { recursive: true });
ffmpeg(["-f", "concat", "-safe", "0", "-i", join(pasta, "lista.txt"), "-c:a", "aac", "-b:a", "192k", saida]);
rmSync(pasta, { recursive: true, force: true });
console.log(`Faixa de ${Math.round(total)}s em ${saida}`);
