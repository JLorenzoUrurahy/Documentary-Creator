#!/usr/bin/env node
// Confere um capítulo antes de gastar narração: ids repetidos, "quando" que não
// existe na fala, cenas longas ou curtas demais, tipos repetidos em sequência.
//
//   node scripts/validar.mjs 2
//   node scripts/validar.mjs caminho/para/arquivo.json   (aceita um bloco avulso)
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const alvo = process.argv[2];
if (!alvo) {
  console.error("Uso: node scripts/validar.mjs <número do capítulo | arquivo.json>");
  process.exit(1);
}
const arquivo = /^\d+(-[a-z]{2})?$/.test(alvo) ? join(raiz, "src/capitulos", `capitulo-${alvo}.json`) : alvo;
const capitulo = JSON.parse(readFileSync(arquivo, "utf8"));

const TIPOS = ["titulo", "mapa", "cidade", "cartao", "comparacao", "perfil", "linha", "linhagem", "citacao", "tabela", "etapas", "quadros", "esquema", "abertura", "capa", "lista", "alerta", "radial", "pergunta", "encerramento", "atlas", "mural", "dossie", "numero"];
const mostrado = (texto) => texto.replace(/\[([^|\]]+)\|[^\]]+\]/g, "$1");
const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/\s+/)
    .map((palavra) => palavra.replace(/[^a-z0-9]+/g, ""))
    .filter(Boolean)
    .join(" ");

// Nomes de países do Natural Earth (cena "atlas") e fotos já baixadas (cena "mural").
const PAISES = JSON.parse(readFileSync(join(raiz, "node_modules/world-atlas/countries-50m.json"), "utf8"))
  .objects.countries.geometries.map((g) => g.properties.name);
const FUNDOS = existsSync(join(raiz, "src/fundos.json")) ? JSON.parse(readFileSync(join(raiz, "src/fundos.json"), "utf8")) : {};

const erros = [];
const avisos = [];
const ids = new Set();
let palavrasTotal = 0;
let sequencia = 0;

capitulo.cenas.forEach((cena, n) => {
  const onde = `${cena.id ?? `cena ${n + 1}`}`;
  if (!cena.id || ids.has(cena.id)) erros.push(`${onde}: id ausente ou repetido`);
  ids.add(cena.id);
  if (!TIPOS.includes(cena.tipo)) erros.push(`${onde}: tipo desconhecido "${cena.tipo}"`);

  sequencia = n > 0 && capitulo.cenas[n - 1].tipo === cena.tipo ? sequencia + 1 : 1;
  if (sequencia === 3) avisos.push(`${onde}: terceira cena seguida do tipo "${cena.tipo}"`);

  const narracao = cena.narracao ?? "";
  if (/\s{2,}|\n/.test(narracao)) erros.push(`${onde}: espaço duplo ou quebra de linha na narração`);
  if ((capitulo.idioma ?? "pt") === "pt" && /\b(1[0-9]{3}|20[0-9]{2})\b/.test(narracao.replace(/\[[^\]]+\]/g, ""))) {
    avisos.push(`${onde}: ano fora do formato [1930|mil novecentos e trinta]`);
  }
  const fala = normalizar(mostrado(narracao));
  const palavras = fala ? fala.split(" ").length : 0;
  palavrasTotal += palavras;
  // A assinatura do canal (encerramento com "duracao") pode ficar sem fala.
  const mudo = ["titulo", "pergunta"].includes(cena.tipo) || (cena.tipo === "encerramento" && cena.duracao);
  if (!mudo && !narracao) erros.push(`${onde}: sem narração`);
  if (palavras > 120) avisos.push(`${onde}: ${palavras} palavras (longa)`);

  // Junta tudo o que pode ter "quando" na cena.
  const elementos = [
    ...(cena.itens ?? []),
    ...(cena.fatos ?? []),
    ...(cena.eventos ?? []),
    ...(cena.lugares ?? []),
    ...(cena.rotas ?? []),
    ...(cena.nos ?? []),
    ...(cena.linhas ?? []),
    ...(cena.etapas ?? []),
    ...(cena.quadros ?? []),
    ...(cena.papeis ?? []),
    ...(cena.paises ?? []),
    ...(cena.pecas ?? []),
    ...(cena.data ? [cena.data] : []),
    ...(cena.marca ? [cena.marca] : []),
    ...["rodapeQuando", "quandoSubtitulo", "quandoTexto", "quandoFinal", "quandoPalavra", "quandoCarimbo", "quandoValor"].map((c) => ({ quando: cena[c] })),
    ...(cena.marcos ?? []).map((quando) => ({ quando })),
    ...(cena.logos ?? []),
    ...(cena.esquerda?.itens ?? []),
    ...(cena.direita?.itens ?? []),
  ];
  for (const elemento of elementos) {
    if (typeof elemento === "string") continue;
    for (const campo of ["quando", "ate"]) {
      const trecho = elemento[campo];
      if (typeof trecho === "string" && !` ${fala} `.includes(` ${normalizar(trecho)} `)) {
        erros.push(`${onde}: "${campo}" não está na narração: "${trecho}"`);
      }
    }
  }
  if (cena.tipo === "linhagem") {
    const nos = new Set(cena.nos.map((no) => no.id));
    cena.nos.forEach((no) => {
      if (no.pai && !nos.has(no.pai)) erros.push(`${onde}: nó "${no.id}" aponta para pai inexistente`);
    });
  }
  if (cena.tipo === "cidade") {
    if (!existsSync(join(raiz, "public/osm", `${cena.area}.json`))) {
      erros.push(`${onde}: falta public/osm/${cena.area}.json (rode node scripts/osm.mjs ${cena.area} <latitude> <longitude>)`);
    }
  }
  if (cena.tipo === "atlas") {
    for (const pais of cena.paises ?? []) {
      if (!PAISES.includes(pais.nome)) {
        const perto = PAISES.filter((nome) => nome.toLowerCase().includes(pais.nome.toLowerCase().slice(0, 4)));
        erros.push(`${onde}: país "${pais.nome}" não existe no Natural Earth${perto.length ? ` (parecidos: ${perto.join(", ")})` : " (use o nome em inglês)"}`);
      }
    }
  }
  if (cena.tipo === "mural") {
    if (!cena.pecas?.length || cena.pecas.length > 5) erros.push(`${onde}: o mural leva de 1 a 5 peças`);
    for (const peca of cena.pecas ?? []) {
      if (peca.foto && !FUNDOS[peca.foto]) avisos.push(`${onde}: foto "${peca.foto}" ainda não baixada (npm run fundos -- N)`);
    }
  }
  if (cena.tipo === "dossie") {
    if ((cena.linhas ?? []).length > 9) erros.push(`${onde}: o dossiê leva até 9 linhas`);
    for (const linha of cena.linhas ?? []) {
      if (linha.texto.length > 58) erros.push(`${onde}: linha do dossiê com ${linha.texto.length} letras (máximo 58): "${linha.texto}"`);
      if (linha.tarja && !linha.texto.includes(linha.tarja)) erros.push(`${onde}: tarja "${linha.tarja}" não está na linha`);
    }
  }
  if (cena.tipo === "numero" && cena.valor.length > 14) avisos.push(`${onde}: valor com ${cena.valor.length} letras (fica pequeno)`);
  if (cena.tipo === "mapa" || cena.tipo === "cidade" || cena.tipo === "atlas") {
    const pontos = [...(cena.lugares ?? []).map((l) => l.coord), ...(cena.rotas ?? []).flatMap((r) => r.pontos), ...(cena.mares ?? []).map((m) => m.coord), ...(cena.marca ? [cena.marca.coord] : [])];
    for (const ponto of pontos) {
      if (!Array.isArray(ponto) || Math.abs(ponto[0]) > 180 || Math.abs(ponto[1]) > 90) {
        erros.push(`${onde}: coordenada inválida ${JSON.stringify(ponto)} (use [longitude, latitude])`);
      }
    }
  }
});

// Episódio do canal: cortes com cenas que existem e seguidas; versões com as mesmas cenas.
// (Num bloco avulso, "cortes" são candidatos com "de" e "ate": ficam de fora daqui.)
for (const corte of (capitulo.cortes ?? []).filter((c) => Array.isArray(c.cenas))) {
  const posicoes = corte.cenas.map((id) => capitulo.cenas.findIndex((c) => c.id === id));
  if (posicoes.includes(-1)) erros.push(`corte ${corte.id}: cena inexistente`);
  else if (posicoes.some((p, n) => n > 0 && p !== posicoes[n - 1] + 1)) erros.push(`corte ${corte.id}: as cenas precisam ser seguidas e na ordem do episódio`);
  if (corte.titulo.length > 60) avisos.push(`corte ${corte.id}: título com ${corte.titulo.length} letras (máximo 60)`);
}
const versao = /^(\d+)-([a-z]{2})$/.exec(alvo);
if (versao) {
  const original = JSON.parse(readFileSync(join(raiz, "src/capitulos", `capitulo-${versao[1]}.json`), "utf8"));
  const a = original.cenas.map((c) => `${c.id}:${c.tipo}`).join(" ");
  const b = capitulo.cenas.map((c) => `${c.id}:${c.tipo}`).join(" ");
  if (a !== b) erros.push(`a versão ${versao[2]} não tem as mesmas cenas (ids e tipos) do original`);
  if (capitulo.idioma !== versao[2]) erros.push(`falta "idioma": "${versao[2]}" no arquivo`);
  // Dublagem bem mais longa que o original estica a cena e deixa silêncio no original.
  const lerAudio = (id) => {
    const arquivo = join(raiz, "src/capitulos", `capitulo-${id}.audio.json`);
    return existsSync(arquivo) ? JSON.parse(readFileSync(arquivo, "utf8")) : {};
  };
  const [falaOriginal, fala] = [lerAudio(versao[1]), lerAudio(alvo)];
  for (const cena of capitulo.cenas) {
    const razao = (fala[cena.id]?.duracao ?? 0) / (falaOriginal[cena.id]?.duracao ?? Infinity);
    if (razao > 1.15) avisos.push(`${cena.id}: a fala dura ${Math.round(razao * 100)}% da original (acima de 112% a cena estica): encurte a tradução`);
  }
}
if (capitulo.youtube) {
  for (const titulo of capitulo.youtube.titulos ?? []) {
    if (titulo.length > 70) avisos.push(`título do YouTube com ${titulo.length} letras (ideal até 70): "${titulo}"`);
  }
}

for (const aviso of avisos) console.log(`aviso: ${aviso}`);
for (const erro of erros) console.log(`ERRO:  ${erro}`);
console.log(
  `${capitulo.cenas.length} cenas, ${palavrasTotal} palavras, cerca de ${Math.round(palavrasTotal / 134)} min. ${erros.length} erros, ${avisos.length} avisos.`,
);
process.exit(erros.length > 0 ? 1 : 0);
