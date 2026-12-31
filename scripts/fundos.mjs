#!/usr/bin/env node
// Imagens de fundo de uso livre (lugares, eventos, objetos, jornais de época),
// vindas da Wikimedia Commons.
//
//   node scripts/fundos.mjs 2                       baixa os fundos que faltam no capítulo 2
//   node scripts/fundos.mjs 2 --refazer             baixa de novo
//   node scripts/fundos.mjs --buscar "Theatro da Paz Belém" [quantos]
//                                                   procura no Commons e diz quais servem
//   node scripts/fundos.mjs --conferir "Arquivo.jpg" ["Outro.jpg" ...]
//                                                   só diz se cada arquivo serve (licença e tamanho)
//   node scripts/fundos.mjs --buscar "aurora boreal" 8 --fonte todas
//                                                   procura também fora do Commons. Fontes: commons (padrão),
//                                                   openverse, flickr, met, aic, cleveland, pexels, pixabay,
//                                                   unsplash, todas. O resultado traz o identificador
//                                                   (ex.: "pexels:123") para pôr no campo "fundo".
//   node scripts/fundos.mjs --registrar "nome" caminho/arquivo.jpg --fonte "Mixkit" --pagina https://...
//                           [--autor "Fulano"] [--licenca "Licença Mixkit"] [--em-pe]
//                                                   registra uma imagem baixada à mão, com a página de origem.
//                                                   No campo "fundo" ela entra como "registrada: nome".
//
// As fontes fora do Commons e as chaves de cada uma estão em scripts/fontes.mjs.
//
// Cada cena pode ter "fundo": "Nome do arquivo no Commons.jpg". Só entram
// arquivos em domínio público ou Creative Commons que permita uso comercial e
// adaptação (CC0, CC BY, CC BY-SA). Autor e licença vão para src/fundos.json e
// aparecem na tela. Não usa chave nem serviço pago.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { FONTES, ORDEM_TODAS, buscarFonte, conferirFonte, separar } from "./fontes.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const agente = { "User-Agent": "DocumentaryCreator/1.0 (video project; node fetch)" };
const LARGURA_MINIMA = 500;

const semHtml = (texto) =>
  (texto ?? "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, "").replace(/\.mw-parser-output[\s\S]*$/, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

const pedir = async (url) => {
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    const resposta = await fetch(url, { headers: agente });
    if (resposta.status !== 429) {
      return resposta;
    }
    await esperar(4000 * (tentativa + 1));
  }
  throw new Error("Commons pediu para esperar (429)");
};

// Devolve { serve, motivo, ... } para um arquivo do Commons.
export const conferir = async (nome) => {
  if (separar(nome)) {
    const r = await conferirFonte(nome);
    if (r.serve && r.largura && r.largura < LARGURA_MINIMA) {
      return { serve: false, motivo: `pequena demais (${r.largura} px)`, pagina: r.pagina };
    }
    return r;
  }
  const titulo = `File:${nome.replace(/^(File|Ficheiro|Arquivo):/i, "").replace(/_/g, " ")}`;
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    format: "json",
    action: "query",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1920",
    titles: titulo,
  })}`;
  const dados = await (await pedir(url)).json();
  const info = Object.values(dados.query?.pages ?? {})[0]?.imageinfo?.[0];
  if (!info) {
    return { serve: false, motivo: "não existe no Commons" };
  }
  const licenca = semHtml(info.extmetadata?.LicenseShortName?.value);
  const livre =
    /^(public domain|pd\b|cc0|cc[ -]by(-sa)?[ -]\d|cc[ -]by(-sa)?$|no restrictions)/i.test(licenca) &&
    !/\b(nc|nd)\b/i.test(licenca);
  const base = { licenca, largura: info.width, altura: info.height, pagina: info.descriptionurl };
  if (!livre) {
    return { serve: false, motivo: `licença não aceita: ${licenca || "sem licença"}`, ...base };
  }
  // TIFF serve: o Commons entrega a miniatura em JPEG.
  if (!/^image\/(jpeg|png|tiff)$/.test(info.mime) || !/\.(jpe?g|png)$/i.test((info.thumburl ?? info.url).split("?")[0])) {
    return { serve: false, motivo: `formato ${info.mime}`, ...base };
  }
  if (info.width < LARGURA_MINIMA) {
    return { serve: false, motivo: `pequena demais (${info.width} px)`, ...base };
  }
  const autor = semHtml(info.extmetadata?.Artist?.value);
  return {
    serve: true,
    ...base,
    autor: !autor || /unknown/i.test(autor) ? "autor desconhecido" : autor.slice(0, 80),
    licenca: licenca.replace(/^public domain$/i, "domínio público"),
    descricao: semHtml(info.extmetadata?.ImageDescription?.value).slice(0, 200),
    url: info.thumburl ?? info.url,
    png: info.mime === "image/png",
  };
};

// Separa as opções com valor (--fonte X) do resto dos argumentos.
const opcoes = {};
const argumentos = [];
for (let n = 2; n < process.argv.length; n++) {
  const achado = process.argv[n].match(/^--(fonte|pagina|autor|licenca)$/);
  if (achado) opcoes[achado[1]] = process.argv[++n];
  else argumentos.push(process.argv[n]);
}
const slug = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase()
    .slice(0, 70);
const mostrar = (nome, r) =>
  console.log(
    r.serve
      ? `SERVE  ${nome} | ${r.licenca} | ${r.largura ?? "?"}x${r.altura ?? "?"} | ${r.autor} | ${r.descricao}`
      : `NÃO    ${nome} | ${r.motivo}`,
  );

if (argumentos[0] === "--registrar") {
  // Imagem baixada à mão (Mixkit, quadro de um filme de arquivo, acervo sem API).
  const [, nome, origem] = argumentos;
  if (!nome || !origem || !opcoes.fonte || !/^https?:\/\//.test(opcoes.pagina ?? "")) {
    console.error('Uso: node scripts/fundos.mjs --registrar "nome" <arquivo> --fonte "Site" --pagina https://... [--autor "..."] [--licenca "..."] [--em-pe]');
    process.exit(1);
  }
  const extensao = extname(origem).toLowerCase().replace("jpeg", "jpg");
  if (![".jpg", ".png"].includes(extensao) || !existsSync(origem)) {
    console.error("O arquivo precisa existir e ser JPG ou PNG.");
    process.exit(1);
  }
  const arquivoIndice = join(raiz, "src/fundos.json");
  const indice = existsSync(arquivoIndice) ? JSON.parse(readFileSync(arquivoIndice, "utf8")) : {};
  mkdirSync(join(raiz, "public/fundos"), { recursive: true });
  const arquivo = `fundos/${slug(nome)}${extensao}`;
  copyFileSync(origem, join(raiz, "public", arquivo));
  const autor = opcoes.autor ?? "autor não informado";
  const licenca = opcoes.licenca ?? `uso livre conforme ${opcoes.fonte}`;
  indice[`registrada: ${nome}`] = {
    arquivo,
    autor,
    licenca,
    pagina: opcoes.pagina,
    fonte: opcoes.fonte,
    credito: `${autor === "autor não informado" ? "" : `${autor} · `}${opcoes.fonte}`,
    emPe: argumentos.includes("--em-pe"),
  };
  writeFileSync(arquivoIndice, JSON.stringify(indice, null, 1) + "\n");
  console.log(`Registrada. No campo "fundo" da cena, use: "registrada: ${nome}"`);
  process.exit(0);
}

if (argumentos[0] === "--conferir") {
  for (const nome of argumentos.slice(1)) {
    try {
      mostrar(nome, await conferir(nome));
    } catch (erro) {
      console.log(`NÃO    ${nome} | ${erro.message}`);
    }
    await esperar(300);
  }
  process.exit(0);
}

if (argumentos[0] === "--buscar" && opcoes.fonte && opcoes.fonte !== "commons") {
  // Procura nas fontes de scripts/fontes.mjs. "todas" inclui o Commons no fim.
  const quantos = Number(argumentos[2] ?? 8);
  const lista = opcoes.fonte === "todas" ? ORDEM_TODAS : [opcoes.fonte];
  for (const fonte of lista) {
    if (!FONTES[fonte]) {
      console.error(`Fonte desconhecida: ${fonte}. Use: commons, ${ORDEM_TODAS.join(", ")} ou todas.`);
      process.exit(1);
    }
    console.log(`--- ${FONTES[fonte].nome}`);
    try {
      const achados = await buscarFonte(fonte, argumentos[1], quantos);
      if (achados.length === 0) console.log("  nada encontrado");
      for (const r of achados) mostrar(r.id ?? "(sem identificador)", r);
    } catch (erro) {
      console.log(`  pulada: ${erro.message}`);
    }
  }
  if (opcoes.fonte !== "todas") process.exit(0);
  console.log("--- Wikimedia Commons");
}

if (argumentos[0] === "--buscar") {
  // Procura arquivos no Commons e já diz quais servem.
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    format: "json",
    action: "query",
    list: "search",
    srnamespace: "6",
    srlimit: argumentos[2] ?? "12",
    srsearch: `${argumentos[1]} filetype:bitmap`,
  })}`;
  const dados = await (await pedir(url)).json();
  for (const achado of dados.query?.search ?? []) {
    const nome = achado.title.replace(/^File:/, "");
    const r = await conferir(nome);
    console.log(
      r.serve
        ? `SERVE  ${nome} | ${r.licenca} | ${r.largura}x${r.altura} | ${r.autor} | ${r.descricao}`
        : `NÃO    ${nome} | ${r.motivo}`,
    );
    await esperar(250);
  }
  process.exit(0);
}

const numero = argumentos[0];
const refazer = argumentos.includes("--refazer");
if (!/^\d+(-[a-z]{2})?$/.test(numero ?? "")) {
  console.error('Uso: node scripts/fundos.mjs <capítulo> [--refazer]  |  --conferir "Arquivo.jpg"');
  process.exit(1);
}
const arquivoIndice = join(raiz, "src/fundos.json");
const indice = existsSync(arquivoIndice) ? JSON.parse(readFileSync(arquivoIndice, "utf8")) : {};
const capitulo = JSON.parse(readFileSync(join(raiz, "src/capitulos", `capitulo-${numero}.json`), "utf8"));
mkdirSync(join(raiz, "public/fundos"), { recursive: true });

// Fundos das cenas, fotos das peças do mural e imagem da miniatura.
const nomes = [
  ...new Set(
    [
      ...capitulo.cenas.flatMap((cena) => [cena.fundo, ...(cena.pecas ?? []).map((peca) => peca.foto)]),
      capitulo.miniatura?.fundo,
    ].filter(Boolean),
  ),
];
let novas = 0;
let recusadas = 0;
for (const nome of nomes) {
  if (indice[nome] && !refazer) {
    continue;
  }
  if (/^(cedida|gerada|registrada):/.test(nome)) {
    if (!indice[nome]) console.log(`  falta registrar: ${nome}`);
    continue;
  }
  try {
    const r = await conferir(nome);
    if (!r.serve) {
      recusadas++;
      console.log(`  recusada: ${nome} (${r.motivo})`);
      continue;
    }
    const imagem = await pedir(r.url);
    if (!imagem.ok) {
      throw new Error(`download respondeu ${imagem.status}`);
    }
    const base = nome
      .replace(/\.[A-Za-z]+$/, "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .toLowerCase()
      .slice(0, 70);
    const arquivo = `fundos/${base}.${r.png ? "png" : "jpg"}`;
    writeFileSync(join(raiz, "public", arquivo), Buffer.from(await imagem.arrayBuffer()));
    if (r.aoBaixar) await r.aoBaixar(r);
    indice[nome] = {
      arquivo,
      autor: r.autor,
      licenca: r.licenca,
      pagina: r.pagina,
      // Fora do Commons: fonte, link da licença e o crédito que vai para a tela.
      ...(r.fonte ? { fonte: r.fonte, titulo: r.descricao, credito: r.credito, ...(r.licencaUrl ? { licencaUrl: r.licencaUrl } : {}) } : {}),
      emPe: Boolean(r.altura && r.largura && r.altura > r.largura * 1.1),
    };
    writeFileSync(arquivoIndice, JSON.stringify(indice, null, 1) + "\n");
    novas++;
    console.log(`  ok ${nome}: ${r.licenca}`);
    await esperar(400);
  } catch (erro) {
    console.log(`  falhou ${nome}: ${erro.message}`);
  }
}
if (!existsSync(arquivoIndice)) {
  writeFileSync(arquivoIndice, "{}\n");
}
console.log(`Capítulo ${numero}: ${nomes.length} fundos pedidos, ${novas} novos, ${recusadas} recusados.`);
