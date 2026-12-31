#!/usr/bin/env node
// Registra os episódios do canal: lê src/capitulos/capitulo-2NN*.json (números
// a partir de 201 e suas versões -en, -es) e escreve src/capitulos/canal.ts,
// de onde saem as composições. Cria o .audio.json que faltar.
//
//   node scripts/registrar.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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

// Cortes escolhidos pela skill documentary-hook-intelligence
// (roteiro/cortes/capitulo-N.json) viram o campo "cortes" do episódio, que é o
// que as composições corte-N-<id> leem. Nas versões, o título, o contexto e a
// chamada já traduzidos são mantidos; os que faltam entram em português.
for (const { id, numero, idioma } of achados) {
  const arquivoSelecao = join(raiz, "roteiro/cortes", `capitulo-${numero}.json`);
  if (!existsSync(arquivoSelecao)) continue;
  const selecao = JSON.parse(readFileSync(arquivoSelecao, "utf8"));
  const arquivo = join(pasta, `capitulo-${id}.json`);
  const capitulo = JSON.parse(readFileSync(arquivo, "utf8"));
  const ordem = capitulo.cenas.map((c) => c.id);
  const antigos = new Map((capitulo.cortes ?? []).map((c) => [c.id, c]));
  const semTraducao = [];
  // Um corte da reserva com "usar": true também vira Short (pedido do dono).
  const pedidos = (selecao.reserva ?? []).filter((corte) => corte.usar);
  const cortes = [...(selecao.cortes ?? []), ...pedidos].map((corte) => {
    const antigo = idioma ? antigos.get(corte.id) : undefined;
    if (idioma && !antigo) semTraducao.push(corte.id);
    return {
      id: corte.id,
      titulo: antigo?.titulo ?? corte.titulo,
      cenas: ordem.slice(ordem.indexOf(corte.de), ordem.indexOf(corte.ate) + 1),
      contexto: antigo?.contexto ?? corte.contexto,
      chamada: antigo?.chamada ?? corte.cta,
      ...(corte.comeca ? { comeca: corte.comeca } : {}),
      ...(corte.termina ? { termina: corte.termina } : {}),
    };
  });
  if (JSON.stringify(cortes) !== JSON.stringify(capitulo.cortes ?? [])) {
    capitulo.cortes = cortes;
    writeFileSync(arquivo, JSON.stringify(capitulo, null, 2) + "\n");
    console.log(`${id}: ${cortes.length} cortes de roteiro/cortes/capitulo-${numero}.json`);
  }
  if (semTraducao.length) console.log(`${id}: traduza titulo, contexto e chamada dos cortes ${semTraducao.join(", ")}`);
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
