#!/usr/bin/env node
// Lista todas as imagens de um capítulo (fotos de perfil, fundos e logos), com
// autor, licença, link da licença e página de origem, pronta para colar na
// descrição do vídeo. Aponta as imagens sem origem registrada.
//
//   node scripts/creditos.mjs 3        grava roteiro/creditos-3.md
//   node scripts/creditos.mjs todos    um arquivo por capítulo e o resumo geral
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const alvo = process.argv[2];
if (!/^(\d+|todos)$/.test(alvo ?? "")) {
  console.error("Uso: node scripts/creditos.mjs <número do capítulo | todos>");
  process.exit(1);
}
const ler = (caminho) => (existsSync(join(raiz, caminho)) ? JSON.parse(readFileSync(join(raiz, caminho), "utf8")) : {});
const fotos = ler("src/fotos.json");
const fundos = ler("src/fundos.json");
const logos = ler("src/logos.json");

// Endereço da licença Creative Commons, que a atribuição precisa trazer.
const linkDaLicenca = (licenca) => {
  if (/^cc0/i.test(licenca)) return "https://creativecommons.org/publicdomain/zero/1.0/";
  const achado = licenca.match(/^cc[ -](by(?:-sa)?)[ -](\d\.\d)(?: ([a-z]{2}))?$/i);
  if (!achado) return null;
  const [, tipo, versao, pais] = achado;
  return `https://creativecommons.org/licenses/${tipo.toLowerCase()}/${versao}/${pais ? `${pais.toLowerCase()}/` : ""}`;
};

// Situação de uma imagem: "livre" (licença e origem registradas), "propria"
// (ilustração do autor ou gerada por IA) ou "sem-origem" (cedida sem autor,
// licença nem página).
const situacao = (dados) => {
  if (dados.pagina && dados.licenca) return "livre";
  if (/ilustra[cç][aã]o original|gerada por ia/i.test(dados.credito ?? "")) return "propria";
  return "sem-origem";
};

const linhaDeCredito = (nome, dados) => {
  if (situacao(dados) !== "livre") return `- ${nome}: ${dados.credito || "sem crédito registrado"}`;
  const link = dados.licencaUrl ?? linkDaLicenca(dados.licenca);
  const licenca = link ? `[${dados.licenca}](${link})` : dados.licenca;
  // As imagens entram recortadas, e os fundos em preto e branco e escurecidos:
  // as licenças CC pedem que a alteração seja indicada.
  return `- ${nome}: ${dados.autor}, ${licenca}, via [${dados.fonte ?? "Wikimedia Commons"}](${dados.pagina}). Imagem recortada e tratada.`;
};

const gerar = (numero) => {
  const capitulo = ler(`src/capitulos/capitulo-${numero}.json`);
  if (!capitulo.cenas) return null;
  const grupos = { fotos: new Map(), fundos: new Map(), logos: new Set(), faltando: [] };
  for (const cena of capitulo.cenas) {
    if (cena.tipo === "perfil" && cena.wiki) {
      if (fotos[cena.wiki]) grupos.fotos.set(cena.nome, fotos[cena.wiki]);
    }
    if (cena.fundo) {
      if (fundos[cena.fundo]) grupos.fundos.set(fundos[cena.fundo].titulo || cena.fundo.replace(/\.[A-Za-z]+$/, "").replace(/^registrada: /, ""), fundos[cena.fundo]);
      else grupos.faltando.push(`${cena.id}: fundo "${cena.fundo}" não está em src/fundos.json`);
    }
    // Fotos do mural de investigação (episódios do canal).
    for (const peca of cena.pecas ?? []) {
      if (!peca.foto) continue;
      if (fundos[peca.foto]) grupos.fundos.set(fundos[peca.foto].titulo || peca.foto.replace(/\.[A-Za-z]+$/, ""), fundos[peca.foto]);
      else grupos.faltando.push(`${cena.id}: foto "${peca.foto}" não está em src/fundos.json`);
    }
    for (const logo of cena.logos ?? []) grupos.logos.add(logo.id);
  }
  const capa = capitulo.miniatura?.fundo;
  if (capa && fundos[capa]) grupos.fundos.set(fundos[capa].titulo || capa.replace(/\.[A-Za-z]+$/, ""), fundos[capa]);
  const todas = [...grupos.fotos, ...grupos.fundos];
  const semOrigem = todas.filter(([, dados]) => situacao(dados) === "sem-origem");
  const dominio = todas.filter(([, dados]) => /dom[ií]nio p[uú]blico|no restrictions|sem restri/i.test(dados.licenca ?? ""));

  const linhas = [
    `# Créditos das imagens: capítulo ${capitulo.numero}, ${capitulo.titulo}`,
    "",
    "Gerado por `scripts/creditos.mjs`. A primeira parte vai na descrição do vídeo; a segunda é para conferir antes de publicar.",
    "",
    "## Para a descrição do vídeo",
    "",
  ];
  if (grupos.fotos.size > 0) {
    linhas.push("Fotos:", "", ...[...grupos.fotos].map(([nome, dados]) => linhaDeCredito(nome, dados)), "");
  }
  if (grupos.fundos.size > 0) {
    linhas.push("Imagens de fundo:", "", ...[...grupos.fundos].map(([nome, dados]) => linhaDeCredito(nome, dados)), "");
  }
  if (capitulo.cenas.some((cena) => cena.tipo === "cidade")) {
    linhas.push("Mapas de cidade: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL.", "");
  }
  linhas.push("## Conferir antes de publicar", "");
  if (semOrigem.length > 0) {
    linhas.push(
      `**Sem origem registrada (${semOrigem.length}).** Não há autor, licença nem página. Troque por imagem com licença, consiga a autorização por escrito ou tire do capítulo:`,
      "",
      ...semOrigem.map(([nome, dados]) => `- ${nome} (${dados.arquivo})`),
      "",
    );
  }
  if (grupos.logos.size > 0) {
    linhas.push(
      `**Logos (${grupos.logos.size}).** Marca registrada, uso editorial. Guarde a autorização de cada organização (modelo em \`roteiro/PEDIDO-AUTORIZACAO.md\`):`,
      "",
      `${[...grupos.logos].sort().join(", ")}.`,
      "",
    );
  }
  if (dominio.length > 0) {
    linhas.push(
      `**Marcadas como domínio público (${dominio.length}).** A marcação vem do site de origem e pode valer só em alguns países. Abra a página das que aparecem mais tempo na tela e confira o motivo.`,
      "",
    );
  }
  for (const falta of grupos.faltando) linhas.push(`- ${falta}`);
  if (semOrigem.length + grupos.logos.size + dominio.length + grupos.faltando.length === 0) linhas.push("Nada a conferir.");

  mkdirSync(join(raiz, "roteiro"), { recursive: true });
  writeFileSync(join(raiz, "roteiro", `creditos-${numero}.md`), linhas.join("\n").trimEnd() + "\n");
  const resumo = { numero, fotos: grupos.fotos.size, fundos: grupos.fundos.size, logos: grupos.logos.size, semOrigem: semOrigem.length };
  console.log(
    `Capítulo ${numero}: ${resumo.fotos} fotos, ${resumo.fundos} fundos, ${resumo.logos} logos, ${resumo.semOrigem} sem origem registrada. Escrito roteiro/creditos-${numero}.md`,
  );
  return resumo;
};

if (alvo === "todos") {
  const numeros = readdirSync(join(raiz, "src/capitulos"))
    .map((nome) => nome.match(/^capitulo-(\d+)\.json$/)?.[1])
    .filter(Boolean)
    .sort((a, b) => a - b);
  const resumos = numeros.map(gerar).filter(Boolean);
  const total = resumos.reduce((soma, r) => soma + r.semOrigem, 0);
  console.log(`${resumos.length} capítulos. Imagens sem origem registrada em uso: ${total}.`);
} else if (!gerar(alvo)) {
  console.error(`Não achei src/capitulos/capitulo-${alvo}.json`);
  process.exit(1);
}
