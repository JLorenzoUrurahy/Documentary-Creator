#!/usr/bin/env node
// Consulta o catálogo de 200 temas do canal (canal/catalogo.json).
//
//   node scripts/catalogo.mjs                 a fila: as 20 prioridades e a situação de cada uma
//   node scripts/catalogo.mjs 02              os 20 temas do pilar 02
//   node scripts/catalogo.mjs groenl          busca por palavra no título (pt, en ou es)
//   node scripts/catalogo.mjs 01.02 pronto 201   marca o tema como "pronto", no episódio 201
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const arquivo = join(dirname(fileURLToPath(import.meta.url)), "../canal/catalogo.json");
const catalogo = JSON.parse(readFileSync(arquivo, "utf8"));
const [alvo, situacao, episodio] = process.argv.slice(2);
const linha = (i) =>
  `${i.codigo}  ${i.pt}  [${i.situacao}${i.episodio ? `, episódio ${i.episodio}` : ""}]\n       ${i.en} | ${i.es}`;
const semAcento = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

if (alvo && situacao) {
  const ideia = catalogo.ideias.find((i) => i.codigo === alvo);
  if (!ideia) {
    console.error(`Não existe o tema ${alvo}.`);
    process.exit(1);
  }
  ideia.situacao = situacao;
  if (episodio) ideia.episodio = Number(episodio);
  writeFileSync(arquivo, JSON.stringify(catalogo, null, 1) + "\n");
  console.log(linha(ideia));
} else if (!alvo) {
  console.log("Prioridades de lançamento (avaliação editorial do dossiê, não métrica de audiência):\n");
  catalogo.prioridades.forEach((codigo, n) => {
    console.log(`${String(n + 1).padStart(2)}. ${linha(catalogo.ideias.find((i) => i.codigo === codigo))}`);
  });
  const feitos = catalogo.ideias.filter((i) => i.situacao !== "a fazer").length;
  console.log(`\n${feitos} de ${catalogo.ideias.length} temas começados.`);
} else if (/^\d\d$/.test(alvo)) {
  const pilar = catalogo.pilares.find((p) => p.numero === alvo);
  console.log(`Pilar ${alvo}: ${pilar.tema}. Playlist "${pilar.playlist.pt}", ${pilar.fatia}% das publicações. Cenas que mais combinam: ${pilar.cenas.join(", ")}.\n`);
  catalogo.ideias.filter((i) => i.codigo.startsWith(alvo)).forEach((i) => console.log(linha(i)));
} else {
  const achados = catalogo.ideias.filter((i) => i.codigo === alvo || [i.pt, i.en, i.es].some((t) => semAcento(t).includes(semAcento(alvo))));
  achados.forEach((i) => console.log(linha(i)));
  if (achados.length === 0) console.log("Nenhum tema com esse texto.");
}
