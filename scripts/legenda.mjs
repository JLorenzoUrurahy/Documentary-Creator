#!/usr/bin/env node
// Gera a legenda SRT de um capítulo já narrado, com os mesmos blocos e tempos
// que aparecem no vídeo.
//
//   node scripts/legenda.mjs 102 out/multiplas-uas.srt
//   node scripts/legenda.mjs 201-en out/episodio-201/legenda-en.srt
import { writeFileSync } from "node:fs";
import { ID, linhaDoTempo, srt } from "./lib/tempo.mjs";

const [numero, saida] = process.argv.slice(2);
if (!ID.test(numero ?? "") || !saida) {
  console.error("Uso: node scripts/legenda.mjs <N | N-idioma> <arquivo.srt>");
  process.exit(1);
}
const texto = srt(linhaDoTempo(numero).trechos);
writeFileSync(saida, texto);
console.log(`${texto.split("\n\n").length} legendas em ${saida}`);
