#!/usr/bin/env node
// Trilhas de Kevin MacLeod (incompetech.com), CC BY 4.0: uso e monetização
// liberados no YouTube, com o crédito obrigatório na descrição do vídeo.
//
//   node modo-youtube/scripts/musica.mjs --lista
//   node modo-youtube/scripts/musica.mjs 201              baixa as trilhas do vídeo
//   node modo-youtube/scripts/musica.mjs 201 --creditos   texto para a descrição
//
// Para outra faixa do catálogo, acrescente o título exato em musicas.json.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const modo = join(dirname(fileURLToPath(import.meta.url)), "..");
const pasta = join(modo, "../public/youtube/musicas");
const musicas = JSON.parse(readFileSync(join(modo, "musicas.json"), "utf8"));
const [alvo, opcao] = process.argv.slice(2);

if (alvo === "--lista") {
  for (const [nome, m] of Object.entries(musicas)) console.log(`${nome.padEnd(13)} ${m.titulo.padEnd(22)} ${m.uso}`);
  process.exit(0);
}
if (!/^\d+$/.test(alvo ?? "")) {
  console.error("Uso: musica.mjs <N> [--creditos]  |  musica.mjs --lista");
  process.exit(1);
}
const { trilha } = JSON.parse(readFileSync(join(modo, `videos/${alvo}.json`), "utf8"));
const nomes = [
  ...new Set(trilha.map((t) => t.arquivo.match(/^youtube\/musicas\/(.+)\.mp3$/)?.[1]).filter(Boolean)),
];
for (const nome of nomes) {
  if (!musicas[nome]) {
    console.error(`"${nome}" não está em musicas.json.`);
    process.exit(1);
  }
}
if (opcao === "--creditos") {
  if (nomes.length) {
    console.log("🎵 Músicas:");
    for (const nome of nomes) console.log(`"${musicas[nome].titulo}" by Kevin MacLeod (incompetech.com)`);
    console.log("Licensed under Creative Commons: By Attribution 4.0\nhttps://creativecommons.org/licenses/by/4.0/");
    console.log("Volume e duração das faixas ajustados.");
  }
  process.exit(0);
}

mkdirSync(pasta, { recursive: true });
let falhas = 0;
await Promise.all(
  nomes.map(async (nome) => {
    const destino = join(pasta, `${nome}.mp3`);
    if (existsSync(destino)) return;
    const { titulo } = musicas[nome];
    const url = `https://incompetech.com/music/royalty-free/mp3-royaltyfree/${encodeURIComponent(titulo)}.mp3`;
    const r = await fetch(url).catch(() => undefined);
    if (!r?.ok || !/audio|octet/.test(r.headers.get("content-type") ?? "")) {
      falhas++;
      console.log(`  FALTA ${titulo} (${r?.status ?? "sem resposta"})`);
      return;
    }
    const bruto = `${destino}.bruto`;
    writeFileSync(bruto, Buffer.from(await r.arrayBuffer()));
    // Iguala o volume das faixas em -23 LUFS, sem comprimir a dinâmica.
    const medida = spawnSync("ffmpeg", ["-hide_banner", "-i", bruto, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1e8 }).stderr;
    const lufs = Number(medida.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s)/)?.[1] ?? -23);
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", bruto, "-map", "0:a", "-af", `volume=${-23 - lufs}dB,alimiter=limit=0.9:level=false`, "-ar", "44100", "-b:a", "160k", destino]);
    rmSync(bruto);
    console.log(`  ok ${titulo} (era ${lufs} LUFS)`);
  }),
);
process.exit(falhas ? 1 : 0);
