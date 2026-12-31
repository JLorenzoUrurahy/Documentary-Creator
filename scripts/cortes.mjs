#!/usr/bin/env node
// Confere a seleção de cortes de um capítulo (roteiro/cortes/capitulo-N.json),
// soma as notas e calcula o início e o fim de cada corte a partir da narração
// gravada. Ninguém escreve segundos à mão: eles saem daqui.
//
//   node scripts/cortes.mjs 3            confere e grava nota e tempo de cada corte
//   node scripts/cortes.mjs 3 --ffmpeg   mostra os comandos para recortar out/capitulo-3.mp4
//   node scripts/cortes.mjs 3 --cortar   recorta para out/cortes/capitulo-3/
//
// As regras editoriais estão em .claude/skills/documentary-hook-intelligence.
// Os tempos valem para o MP4 do capítulo, não para out/documentario.mp4.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ler } from "./lib/tempo.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const numero = process.argv[2];
const opcoes = new Set(process.argv.slice(3));
if (!/^\d+$/.test(numero ?? "")) {
  console.error("Uso: node scripts/cortes.mjs <número do capítulo> [--ffmpeg] [--cortar]");
  process.exit(1);
}

// Pesos: os mesmos de references/pontuacao.md. Mudou lá, mude aqui.
const CRITERIOS = { curiosidade: 25, conversao: 20, inicio: 15, surpresa: 10, relevancia: 10, clareza: 10, visual: 5, cta: 5 };
const CRITERIOS_ABERTURA = { promessa: 25, primeira_frase: 20, lacuna: 20, aposta: 15, honestidade: 10, ponte: 10 };
const CATEGORIAS = ["revelacao", "contradicao", "misterio", "virada", "fato", "consequencia", "escalada", "evidencia", "conexao", "pergunta", "segredo", "cliffhanger"];
const NOTA_SELECAO = 80;
const NOTA_RESERVA = 70;
const MAXIMO_DE_CORTES = 5;
const DURACAO = { minima: 15, alvoDe: 25, alvoAte: 60, aviso: 90 };
const CONECTORES = ["e", "mas", "porem", "entao", "depois", "ele", "ela", "eles", "elas", "isso", "esse", "essa", "aquele", "aquela", "assim", "voltemos"];

// As quatro constantes abaixo repetem src/motor/tempo.ts e src/estilo.ts.
const FPS = 30;
const PAUSA = 0.7;
const PALAVRAS_POR_SEGUNDO = 2.5;
const FOLGA = { antes: 0.15, depois: 0.35 };

const arquivoCortes = join(raiz, "roteiro/cortes", `capitulo-${numero}.json`);
const arquivoCapitulo = join(raiz, "src/capitulos", `capitulo-${numero}.json`);
const arquivoAudio = join(raiz, "src/capitulos", `capitulo-${numero}.audio.json`);
for (const arquivo of [arquivoCortes, arquivoCapitulo]) {
  if (!existsSync(arquivo)) {
    console.error(`Falta ${arquivo}`);
    process.exit(1);
  }
}
const selecao = JSON.parse(readFileSync(arquivoCortes, "utf8"));
const capitulo = JSON.parse(readFileSync(arquivoCapitulo, "utf8"));
// Episódio do canal (201 em diante): a narração já no tempo que divide com as dublagens.
const audio = Number(numero) >= 201 ? ler(numero).audio : existsSync(arquivoAudio) ? JSON.parse(readFileSync(arquivoAudio, "utf8")) : {};

const mostrado = (texto) => texto.replace(/\[([^|\]]+)\|[^\]]+\]/g, "$1");
const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
const arredondar = (n) => Math.round(n * 100) / 100;

// Linha do tempo do capítulo, igual à de montarLinhaDoTempo.
const cenas = new Map();
let quadro = 0;
capitulo.cenas.forEach((cena, indice) => {
  const espera = cena.espera ?? 0;
  const gravado = audio[cena.id];
  let palavras = [];
  if (gravado) {
    palavras = gravado.palavras.map((w) => ({ p: w.p, i: w.i + espera, f: w.f + espera }));
  } else if (cena.narracao) {
    palavras = mostrado(cena.narracao)
      .split(/\s+/)
      .filter(Boolean)
      .map((p, n) => ({ p, i: espera + n / PALAVRAS_POR_SEGUNDO, f: espera + (n + 1) / PALAVRAS_POR_SEGUNDO }));
  }
  let segundos;
  if (gravado) segundos = espera + gravado.duracao + PAUSA + (cena.sobra ?? 0);
  else if (palavras.length > 0) segundos = palavras[palavras.length - 1].f + PAUSA + (cena.sobra ?? 0);
  else segundos = cena.duracao ?? 4;
  const quadros = Math.ceil(segundos * FPS);
  cenas.set(cena.id, { cena, indice, palavras, inicio: quadro / FPS, fim: (quadro + quadros) / FPS, estimado: !gravado && palavras.length > 0 });
  quadro += quadros;
});

// Posição (primeira e última palavra) de um trecho dentro da fala de uma cena.
const acharTrecho = (palavras, trecho) => {
  // Compara o texto colado, sem espaços: uma marcação como [Joe Louis|...]
  // vira uma palavra só na legenda, e o trecho pode pegar só parte dela.
  const alvo = normalizar(trecho);
  if (!alvo) return null;
  const inicios = [];
  let fala = "";
  for (const w of palavras) {
    inicios.push(fala.length);
    fala += normalizar(w.p);
  }
  const palavraEm = (posicao) => {
    let n = 0;
    while (n + 1 < inicios.length && inicios[n + 1] <= posicao) n++;
    return n;
  };
  const posicao = fala.indexOf(alvo);
  if (posicao < 0) return null;
  return { de: palavraEm(posicao), ate: palavraEm(posicao + alvo.length - 1) };
};

const erros = [];
const avisos = [];

const somar = (onde, notas, criterios) => {
  let soma = 0;
  for (const [criterio, maximo] of Object.entries(criterios)) {
    const nota = notas?.[criterio];
    if (typeof nota !== "number" || nota < 0 || nota > maximo) {
      erros.push(`${onde}: nota de "${criterio}" precisa ser um número de 0 a ${maximo}`);
    } else {
      soma += nota;
    }
  }
  for (const criterio of Object.keys(notas ?? {})) {
    if (!(criterio in criterios)) erros.push(`${onde}: critério desconhecido "${criterio}"`);
  }
  return soma;
};

// ----- Abertura
if (selecao.abertura) {
  const { abertura } = selecao;
  const primeira = capitulo.cenas[0];
  if (abertura.cena !== primeira.id) {
    erros.push(`abertura: a cena avaliada é "${abertura.cena}", mas a primeira do capítulo é "${primeira.id}"`);
  }
  abertura.nota = somar("abertura", abertura.notas, CRITERIOS_ABERTURA);
  const frase = mostrado(primeira.narracao ?? "").split(/(?<=[.!?])\s+/)[0] ?? "";
  const palavras = frase.split(/\s+/).filter(Boolean).length;
  if (palavras > 12) avisos.push(`abertura: a primeira frase tem ${palavras} palavras (até 12)`);
  if (abertura.nota < NOTA_SELECAO) avisos.push(`abertura: nota ${abertura.nota}, abaixo de ${NOTA_SELECAO}: reescrever`);
  if ((abertura.notas?.honestidade ?? 0) < 8) avisos.push("abertura: honestidade abaixo de 8 reprova a abertura");
}

// ----- Cortes
const desfecho = new Set(selecao.desfecho ?? []);
for (const id of desfecho) {
  if (!cenas.has(id)) erros.push(`desfecho: cena "${id}" não existe no capítulo`);
}
if (!selecao.promessa) erros.push("falta a promessa do capítulo");
if (desfecho.size === 0) erros.push("falta o desfecho (as cenas que respondem a promessa)");

const ids = new Set();
const conferir = (corte, lista) => {
  const onde = corte.id ?? `${lista} sem id`;
  if (!corte.id || ids.has(corte.id)) erros.push(`${onde}: id ausente ou repetido`);
  ids.add(corte.id);
  if (!CATEGORIAS.includes(corte.categoria)) erros.push(`${onde}: categoria desconhecida "${corte.categoria}"`);
  for (const campo of ["titulo", "contexto", "revela", "guarda", "cta", "porque"]) {
    if (!corte[campo]) erros.push(`${onde}: falta "${campo}"`);
  }
  if (corte.contexto && corte.contexto.split(/\s+/).length > 10) avisos.push(`${onde}: contexto com mais de 10 palavras`);

  const soma = somar(onde, corte.notas, CRITERIOS);
  let desconto = 0;
  for (const penalidade of corte.penalidades ?? []) {
    if (!penalidade.motivo || typeof penalidade.pontos !== "number" || penalidade.pontos <= 0) {
      erros.push(`${onde}: penalidade precisa de "motivo" e "pontos" maior que zero`);
    } else {
      desconto += penalidade.pontos;
    }
  }
  corte.nota = Math.max(0, soma - desconto);

  const de = cenas.get(corte.de);
  const ate = cenas.get(corte.ate);
  if (!de || !ate) {
    erros.push(`${onde}: cena "${!de ? corte.de : corte.ate}" não existe no capítulo`);
    return;
  }
  if (ate.indice < de.indice) {
    erros.push(`${onde}: "ate" vem antes de "de"`);
    return;
  }
  const faixa = capitulo.cenas.slice(de.indice, ate.indice + 1);
  for (const cena of faixa) {
    if (cena.tipo === "titulo") erros.push(`${onde}: o corte atravessa a cena de título`);
    if (desfecho.has(cena.id)) erros.push(`${onde}: contém a cena de desfecho "${cena.id}": o corte entregaria a resposta do capítulo`);
  }

  // O que o corte guarda tem de ser respondido no vídeo, fora do corte.
  if (!corte.resposta_em) {
    erros.push(`${onde}: falta "resposta_em" (a cena em que o vídeo responde o que o corte guarda)`);
  } else if (/^capitulo-\d+$/.test(corte.resposta_em)) {
    avisos.push(`${onde}: a resposta está em outro capítulo (${corte.resposta_em}); a chamada precisa dizer isso`);
  } else {
    const resposta = cenas.get(corte.resposta_em);
    if (!resposta) erros.push(`${onde}: "resposta_em" aponta para cena inexistente "${corte.resposta_em}"`);
    else if (resposta.indice === ate.indice && corte.termina) {
      // A resposta vem na mesma cena, depois do ponto em que o corte termina.
    } else if (resposta.indice >= de.indice && resposta.indice <= ate.indice) {
      erros.push(`${onde}: a resposta ("${corte.resposta_em}") está dentro do corte: nada ficou guardado`);
    } else if (resposta.indice < de.indice) {
      avisos.push(`${onde}: a resposta vem antes do corte no vídeo; confira se é isso mesmo`);
    }
  }

  // Limites, sempre a partir das palavras da narração.
  let inicio = de.inicio;
  let primeiraPalavra = de.palavras[0]?.p ?? "";
  if (corte.comeca) {
    const achado = acharTrecho(de.palavras, corte.comeca);
    if (!achado) erros.push(`${onde}: "comeca" não está na narração de ${corte.de}: "${corte.comeca}"`);
    else {
      inicio = Math.max(de.inicio, de.inicio + de.palavras[achado.de].i - FOLGA.antes);
      primeiraPalavra = de.palavras[achado.de].p;
    }
  }
  let fim = ate.palavras.length > 0 ? ate.inicio + ate.palavras[ate.palavras.length - 1].f + FOLGA.depois : ate.fim;
  if (corte.termina) {
    const achado = acharTrecho(ate.palavras, corte.termina);
    if (!achado) erros.push(`${onde}: "termina" não está na narração de ${corte.ate}: "${corte.termina}"`);
    else fim = ate.inicio + ate.palavras[achado.ate].f + FOLGA.depois;
  }
  fim = Math.min(fim, ate.fim);
  const duracao = fim - inicio;
  const estimado = faixa.some((cena) => cenas.get(cena.id).estimado);
  corte.tempo = { inicio: arredondar(inicio), fim: arredondar(fim), duracao: arredondar(duracao), estimado };

  if (duracao < DURACAO.minima) erros.push(`${onde}: ${Math.round(duracao)} s é curto demais (mínimo ${DURACAO.minima})`);
  else if (duracao > DURACAO.aviso) avisos.push(`${onde}: ${Math.round(duracao)} s (longo; o alvo é de ${DURACAO.alvoDe} a ${DURACAO.alvoAte})`);
  else if (duracao > DURACAO.alvoAte && !(corte.penalidades ?? []).some((p) => /60/.test(p.motivo))) {
    avisos.push(`${onde}: ${Math.round(duracao)} s passa de ${DURACAO.alvoAte}: registre a penalidade ou encurte com "comeca" e "termina"`);
  }
  if (CONECTORES.includes(normalizar(primeiraPalavra))) {
    avisos.push(`${onde}: começa com "${primeiraPalavra}": confira se funciona sozinho ou use "comeca"`);
  }

  if (lista === "cortes" && corte.nota < NOTA_SELECAO) {
    erros.push(`${onde}: nota ${corte.nota} não chega a ${NOTA_SELECAO}: passe para "reserva" ou "descartados"`);
  }
  if (lista === "reserva" && (corte.nota < NOTA_RESERVA || corte.nota >= NOTA_SELECAO) && !corte.por_que_reserva) {
    avisos.push(`${onde}: nota ${corte.nota} fora da faixa da reserva (${NOTA_RESERVA} a ${NOTA_SELECAO - 1}); diga o motivo em "por_que_reserva"`);
  }
  return { de: de.indice, ate: ate.indice };
};

const escolhidos = selecao.cortes ?? [];
const faixas = escolhidos.map((corte) => ({ corte, faixa: conferir(corte, "cortes") }));
(selecao.reserva ?? []).forEach((corte) => conferir(corte, "reserva"));

if (escolhidos.length > MAXIMO_DE_CORTES) erros.push(`${escolhidos.length} cortes escolhidos (máximo ${MAXIMO_DE_CORTES})`);
if (escolhidos.length < 3) avisos.push(`${escolhidos.length} cortes escolhidos: tudo bem se o capítulo não rendeu mais, mas diga o motivo ao usuário`);
for (let a = 0; a < faixas.length; a++) {
  for (let b = a + 1; b < faixas.length; b++) {
    const [x, y] = [faixas[a], faixas[b]];
    if (x.faixa && y.faixa && x.faixa.de <= y.faixa.ate && y.faixa.de <= x.faixa.ate) {
      erros.push(`${x.corte.id} e ${y.corte.id} usam as mesmas cenas`);
    }
  }
}
const porCategoria = {};
for (const corte of escolhidos) porCategoria[corte.categoria] = (porCategoria[corte.categoria] ?? 0) + 1;
for (const [categoria, quantos] of Object.entries(porCategoria)) {
  if (quantos > 2) avisos.push(`${quantos} cortes da categoria "${categoria}": varie`);
}
for (const descartado of selecao.descartados ?? []) {
  if (!cenas.has(descartado.cena) || !descartado.motivo) erros.push(`descartados: cada item precisa de "cena" existente e "motivo"`);
}

// ----- Resultado
const relogio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
if (selecao.abertura) console.log(`Abertura (${selecao.abertura.cena}): nota ${selecao.abertura.nota}`);
const linha = (corte) =>
  corte.tempo
    ? `  ${String(corte.nota).padStart(3)}  ${relogio(corte.tempo.inicio)} a ${relogio(corte.tempo.fim)}  ${String(Math.round(corte.tempo.duracao)).padStart(3)} s${corte.tempo.estimado ? " (estimado)" : ""}  ${corte.id}  [${corte.categoria}]  ${corte.titulo ?? ""}`
    : `  ${String(corte.nota).padStart(3)}  ${corte.id}`;
console.log("Cortes:");
escolhidos.forEach((corte) => console.log(linha(corte)));
if ((selecao.reserva ?? []).length > 0) {
  console.log("Reserva:");
  selecao.reserva.forEach((corte) => console.log(linha(corte)));
}
for (const aviso of avisos) console.log(`aviso: ${aviso}`);
for (const erro of erros) console.log(`ERRO:  ${erro}`);
console.log(`${escolhidos.length} cortes, ${(selecao.reserva ?? []).length} na reserva. ${erros.length} erros, ${avisos.length} avisos.`);
if (erros.length > 0) process.exit(1);

if ([...escolhidos, ...(selecao.reserva ?? [])].some((corte) => corte.tempo?.estimado)) {
  console.log("Há tempos estimados: rode de novo depois de narrar o capítulo.");
}
writeFileSync(arquivoCortes, JSON.stringify(selecao, null, 2) + "\n");

if (opcoes.has("--ffmpeg") || opcoes.has("--cortar")) {
  // Corte na horizontal, do MP4 do capítulo. O Short em pé do canal é a composição corte-N-<id>.
  const video = join("out", `capitulo-${numero}.mp4`);
  const pasta = join("out/cortes", `capitulo-${numero}`);
  for (const corte of escolhidos) {
    const argumentos = ["-y", "-ss", String(corte.tempo.inicio), "-to", String(corte.tempo.fim), "-i", video, "-c:v", "libx264", "-crf", "18", "-c:a", "aac", join(pasta, `${corte.id}.mp4`)];
    if (opcoes.has("--cortar")) {
      if (!existsSync(join(raiz, video))) {
        console.error(`Falta ${video}: renderize o capítulo antes.`);
        process.exit(1);
      }
      mkdirSync(join(raiz, pasta), { recursive: true });
      execFileSync("ffmpeg", ["-loglevel", "error", ...argumentos], { cwd: raiz, stdio: "inherit" });
      console.log(`Escrito ${join(pasta, `${corte.id}.mp4`)}`);
    } else {
      console.log(`ffmpeg ${argumentos.join(" ")}`);
    }
  }
}
