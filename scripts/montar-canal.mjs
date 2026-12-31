#!/usr/bin/env node
// Monta um episódio do canal a partir dos blocos de cenas (a.json, b.json...)
// e do cabeçalho episodio.json da mesma pasta: insere a cena de título depois
// do gancho, acrescenta a assinatura do canal e grava
// src/capitulos/capitulo-N.json. Depois rode node scripts/registrar.mjs.
//
//   node scripts/montar-canal.mjs <N> [pasta, padrão canal/blocos/N]
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const numero = process.argv[2];
if (!/^2\d\d$/.test(numero ?? "")) {
  console.error("Uso: node scripts/montar-canal.mjs <N a partir de 201> [pasta dos blocos]");
  process.exit(1);
}
const pasta = process.argv[3] ?? join(raiz, "canal/blocos", numero);
const ler = (nome) => JSON.parse(readFileSync(join(pasta, nome), "utf8"));
if (!existsSync(join(pasta, "episodio.json"))) {
  console.error(`Falta ${join(pasta, "episodio.json")} (título, pilar, fontes, youtube, miniatura, fecho).`);
  process.exit(1);
}
const { fecho, ...cabecalho } = ler("episodio.json");
const arquivos = readdirSync(pasta).filter((nome) => /^[a-z]\.json$/.test(nome)).sort();
if (arquivos.length === 0) {
  console.error(`Nenhum bloco <letra>.json em ${pasta}`);
  process.exit(1);
}

const cenas = [];
const conferir = [...(cabecalho.conferir ?? [])];
const candidatos = [];
for (const nome of arquivos) {
  const bloco = ler(nome);
  cenas.push(...bloco.cenas);
  conferir.push(...(bloco.conferir ?? []));
  candidatos.push(...(bloco.cortes ?? []));
}
const titulo = {
  id: "t00-titulo",
  tipo: "titulo",
  numero: Number(numero),
  rotulo: cabecalho.pilar,
  titulo: cabecalho.titulo,
  ...(cabecalho.subtitulo ? { subtitulo: cabecalho.subtitulo } : {}),
  duracao: 5,
};
// A assinatura não tem fala: o texto do dono termina na cena anterior.
const assinatura = { id: "z99-assinatura", tipo: "encerramento", palavra: "LATITUDE ZERO", duracao: 6, ...fecho };
const episodio = {
  numero: Number(numero),
  semNumero: true,
  tema: "latitude",
  idioma: "pt",
  ...cabecalho,
  conferir,
  // Os cortes quem preenche é registrar.mjs, a partir de roteiro/cortes.
  cortes: [],
  cenas: [cenas[0], titulo, ...cenas.slice(1), assinatura],
};
const destino = join(raiz, "src/capitulos", `capitulo-${numero}.json`);
if (existsSync(destino)) {
  episodio.cortes = JSON.parse(readFileSync(destino, "utf8")).cortes ?? [];
}
writeFileSync(destino, JSON.stringify(episodio, null, 2) + "\n");
const audio = join(raiz, "src/capitulos", `capitulo-${numero}.audio.json`);
if (!existsSync(audio)) writeFileSync(audio, "{}\n");
if (candidatos.length > 0) {
  mkdirSync(join(raiz, "roteiro/cortes"), { recursive: true });
  writeFileSync(
    join(raiz, "roteiro/cortes", `capitulo-${numero}.candidatos.json`),
    JSON.stringify(candidatos, null, 2) + "\n",
  );
}
console.log(
  `Episódio ${numero}: ${arquivos.length} blocos, ${episodio.cenas.length} cenas, ${conferir.length} pontos a conferir, ${candidatos.length} candidatos a corte.`,
);
