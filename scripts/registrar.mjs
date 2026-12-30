#!/usr/bin/env node
// Registra os episódios do canal: lê src/capitulos/capitulo-2NN*.json (números
// a partir de 201 e suas versões -en, -es) e escreve src/capitulos/canal.ts,
// de onde saem as composições. Cria o .audio.json que faltar.
//
//   node scripts/registrar.mjs
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const pasta = join(raiz, "src/capitulos");
const achados = readdirSync(pasta)
  .map((nome) => nome.match(/^capitulo-(\d+)(?:-([a-z]{2}))?\.json$/))
  .filter((m) => m && Number(m[1]) >= 201)
  .map((m) => ({ numero: Number(m[1]), idioma: m[2] ?? "", id: m[2] ? `${m[1]}-${m[2]}` : m[1] }))
  .sort((a, b) => a.numero - b.numero || a.idioma.localeCompare(b.idioma));

for (const { id } of achados) {
  const audio = join(pasta, `capitulo-${id}.audio.json`);
  if (!existsSync(audio)) {
    writeFileSync(audio, "{}\n");
  }
}

const nome = (id) => id.replace("-", "_");
const linhas = [
  "// Gerado por scripts/registrar.mjs. Não edite à mão.",
  'import type { PropsCapitulo } from "../motor/Capitulo";',
  ...(achados.length
    ? ['import { encaixar } from "../motor/tempo";', 'import type { AudioCapitulo, Capitulo } from "../tipos";']
    : []),
  ...achados.flatMap(({ id }) => [
    `import capitulo${nome(id)} from "./capitulo-${id}.json";`,
    `import audio${nome(id)} from "./capitulo-${id}.audio.json";`,
  ]),
  "",
  "// Os idiomas de um episódio dividem a linha do tempo do original (ver",
  "// encaixar em src/motor/tempo.ts). \"original\": o arquivo sem sufixo.",
  "export const canal: (PropsCapitulo & { original: boolean })[] = [",
  ...achados.map(({ id, numero, idioma }) => {
    const audio = (o) => `audio${nome(o)} as AudioCapitulo`;
    const dublagens = achados.filter((o) => o.numero === numero && o.idioma !== "" && o.id !== id);
    const outras = `[${dublagens.map((o) => audio(o.id)).join(", ")}]`;
    const encaixe = idioma === "" ? `encaixar(${audio(id)}, null, ${outras})` : `encaixar(${audio(id)}, ${audio(String(numero))}, ${outras})`;
    return `  { capitulo: capitulo${nome(id)} as Capitulo, audio: ${encaixe}, original: ${idioma === ""} },`;
  }),
  "];",
  "",
];
writeFileSync(join(pasta, "canal.ts"), linhas.join("\n"));
console.log(`${achados.length} arquivo(s) do canal: ${achados.map((a) => a.id).join(", ") || "nenhum"}`);
