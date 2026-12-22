#!/usr/bin/env node
// Confere uma edição contra o PROTOCOLO.md antes do render.
//
//   node modo-youtube/scripts/protocolo.mjs 201            relatório
//   node modo-youtube/scripts/protocolo.mjs 201 --tempos   também lista cenas e planos com o tempo
//
// ERRO impede o render. "aviso" é para olhar e decidir. O que é julgamento
// (força do gancho, relevância da imagem, precisão) está no fim, para revisão.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import "./ts.mjs";

process.removeAllListeners("warning");
const { montarEdicao, TELA_FINAL } = await import("../tempo.ts");
const { segundoDoTrecho, textoMostrado } = await import("../../src/motor/tempo.ts");

const modo = join(dirname(fileURLToPath(import.meta.url)), "..");
const numero = process.argv[2];
if (!/^\d+$/.test(numero ?? "")) {
  console.error("Uso: node modo-youtube/scripts/protocolo.mjs <N> [--tempos]");
  process.exit(1);
}
const json = (...p) => JSON.parse(readFileSync(join(modo, ...p), "utf8"));
const capitulo = json(`../src/capitulos/capitulo-${numero}.json`);
const arquivoAudio = `../src/capitulos/capitulo-${numero}.audio.json`;
const audio = existsSync(join(modo, arquivoAudio)) ? json(arquivoAudio) : {};
const edicao = json(`videos/${numero}.json`);
const imagens = json("imagens.json");

const FPS = 30;
const erros = [];
const avisos = [];
const exigir = (certo, texto, lista = erros) => certo || lista.push(texto);
const relogio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

let m;
try {
  m = montarEdicao(capitulo, audio, edicao, FPS);
} catch (erro) {
  console.log(`ERRO:  ${erro.message}`);
  process.exit(1);
}
const total = m.total / FPS;
// Tempo de um momento, em segundos; se não existir, anota o erro.
const em = (momento, nome) => {
  if (!momento) {
    erros.push(`falta "${nome}"`);
    return NaN;
  }
  try {
    return m.quadroDe(momento) / FPS;
  } catch (erro) {
    erros.push(`${nome}: ${erro.message}`);
    return NaN;
  }
};
// NaN já gerou erro próprio.
const ate = (s, limite, texto) => exigir(Number.isNaN(s) || s <= limite, `${texto} (está em ${relogio(s)})`);

// 1. Abertura
ate(em(edicao.gancho, "gancho"), 7, "o gancho precisa entrar nos primeiros 7 s");
ate(em(edicao.promessa, "promessa"), 30, "a promessa precisa estar nos primeiros 30 s");
ate(em(edicao.primeiraEntrega, "primeiraEntrega"), total * 0.15, "a primeira entrega de valor demora mais de 15% do vídeo");
exigir(m.trechos[0].cena.narracao, "o vídeo precisa começar falando");
const inicioFalado = m.trechos
  .filter((t) => t.inicio < 30 * FPS)
  .map((t) => textoMostrado(t.cena.narracao ?? ""))
  .join(" ");
const saudacao = inicioFalado.match(/\b(ol[áa],|oi,|bem[- ]vindos?|sejam? bem|inscreva|se inscrev\w+|deixe o like|neste canal)/i);
exigir(!saudacao, `saudação ou pedido na abertura: "${saudacao?.[0]}"`);
m.trechos
  .filter((t) => !t.cena.narracao && t.duracao > 3 * FPS)
  .forEach((t) => avisos.push(`${t.cena.id}: ${t.duracao / FPS} s sem fala (vinheta longa?)`));

// 2. Retenção
const micro = (edicao.microganchos ?? []).map((x) => em(x, "microgancho"));
const fechos = [];
for (const laco of edicao.lacos ?? []) {
  const abre = em(laco.abre, `laço "${laco.pergunta}"`);
  const fecha = em(laco.fecha, `laço "${laco.pergunta}"`);
  exigir(!(fecha <= abre), `o laço "${laco.pergunta}" fecha antes de abrir`);
  micro.push(abre);
  fechos.push(fecha);
}
exigir(fechos.length > 0, "nenhum laço de curiosidade (\"lacos\")");
const pontos = [0, ...micro.filter((x) => !Number.isNaN(x)).sort((a, b) => a - b)];
const resposta = em(edicao.respostaCentral, "respostaCentral");
pontos.push(Number.isNaN(resposta) ? total : resposta);
pontos.slice(1).forEach((p, n) =>
  exigir(p - pontos[n] <= 60, `${relogio(pontos[n])} a ${relogio(p)}: ${Math.round(p - pontos[n])} s sem microgancho (máximo 60)`, avisos),
);
const climax = em(edicao.climax, "climax");
exigir(!(climax < total * 0.6), `clímax cedo demais (${relogio(climax)})`, avisos);

// 3. Ritmo visual: entrada de cena, de plano ou de elemento na tela.
const mudancas = new Set([0]);
const linguagens = [];
for (const t of m.trechos) {
  mudancas.add(t.inicio / FPS);
  const planos = m.planos.filter((p) => p.cena === t.cena.id);
  const fimDoTrecho = t.inicio + t.duracao;
  const coberto = (q) => planos.some((p) => q >= p.inicio && q < p.inicio + p.duracao);
  if (!coberto(t.inicio)) linguagens.push([t.inicio / FPS, `cena ${t.cena.tipo}`]);
  for (const p of planos) {
    const fim = p.inicio + p.duracao;
    mudancas.add(p.inicio / FPS);
    linguagens.push([p.inicio / FPS, p.plano.tipo]);
    if (fim < fimDoTrecho && !coberto(fim)) {
      mudancas.add(fim / FPS);
      linguagens.push([fim / FPS, `cena ${t.cena.tipo}`]);
    }
  }
  const palavras = m.palavras.get(t.cena.id);
  const procurar = (v) => {
    if (Array.isArray(v)) v.forEach(procurar);
    else if (v && typeof v === "object") {
      if (typeof v.quando === "string") {
        const s = segundoDoTrecho(palavras, v.quando);
        // Elemento que entra atrás de um plano não conta.
        if (s !== null && !coberto(t.inicio + s * FPS)) mudancas.add(t.inicio / FPS + s);
      }
      Object.values(v).forEach(procurar);
    }
  };
  procurar(t.cena);
}
const corpo = m.inicioTelaFinal / FPS;
const seq = [...[...mudancas].filter((s) => s < corpo).sort((a, b) => a - b), corpo];
let parados = 0;
seq.slice(1).forEach((s, n) => {
  if (s - seq[n] > 7.5) {
    parados++;
    avisos.push(`${relogio(seq[n])}: ${(s - seq[n]).toFixed(1)} s sem novidade na tela (referência: 3 a 7)`);
  }
});
linguagens.sort((a, b) => a[0] - b[0]);
let bloco = linguagens[0];
for (const l of [...linguagens.slice(1), [corpo, null]]) {
  if (l[1] === bloco[1]) continue;
  exigir(l[0] - bloco[0] <= 30, `${relogio(bloco[0])}: ${Math.round(l[0] - bloco[0])} s na mesma linguagem visual, ${bloco[1]} (referência: 15 a 30)`, avisos);
  bloco = l;
}
for (const { plano, cena } of m.planos) {
  if (plano.arquivo) exigir(imagens[plano.arquivo]?.credito, `${cena}: "${plano.arquivo}" sem licença anotada (rode imagens.mjs)`);
  if (plano.tipo === "satelite") {
    const dif = plano.ate ? Math.abs(plano.ate.zoom - plano.de.zoom) : 0;
    exigir(dif <= 1, `${cena}: o satélite só pode mudar 1 nível de zoom por plano (são ${dif})`);
  }
}

// 4. Som
exigir(edicao.trilha?.length, "sem trilha sonora", avisos);
for (const f of edicao.trilha ?? []) {
  exigir(f.licenca, `trilha ${f.arquivo} sem licença anotada`);
  exigir(existsSync(join(modo, "../public", f.arquivo)), `trilha não encontrada: public/${f.arquivo}`);
  exigir((f.volume ?? 0.5) <= 0.7, `trilha ${f.arquivo} alta demais para a narração`, avisos);
}
exigir(edicao.silencios?.length, "nenhum silêncio intencional", avisos);
[...(edicao.silencios ?? []), ...(edicao.efeitos ?? [])].forEach((x) => em(x, "som"));

// 5. Chamadas
const parte = (s) => `${Math.round((s / total) * 100)}%`;
const inscrever = em(edicao.inscrever, "inscrever");
exigir(!(inscrever < total * 0.15 || inscrever > total * 0.25), `a inscrição animada está em ${parte(inscrever)} (tem de ser de 15% a 25%)`);
if (edicao.chamadaVerbal) {
  const s = em(edicao.chamadaVerbal, "chamadaVerbal");
  exigir(!(s < total * 0.45 || s > total * 0.65), `a chamada verbal está em ${parte(s)} (tem de ser de 45% a 65%)`);
}
if (Math.abs(inscrever - climax) < 15) avisos.push("a inscrição está em cima do clímax");

// 6. Encerramento
exigir(!(resposta > corpo), "a resposta central só chega depois da tela final");
exigir(edicao.proximo, "falta \"proximo\", o documentário seguinte");
const ultimaFala = m.falas[m.falas.length - 1]?.[1] / FPS;
exigir(!(ultimaFala > total - 1), "a fala vai até o último segundo da tela final", avisos);

// 7. Idiomas
exigir(edicao.idiomas?.join() === "pt", "este modo produz só em português (ver MODO.md, Idiomas)");

// Regra suprema
const FUNCOES = ["informar", "curiosidade", "evidencia", "emocao", "avancar"];
for (const { cena } of m.trechos) {
  const f = edicao.funcoes?.[cena.id];
  exigir(f?.length && f.every((x) => FUNCOES.includes(x)), `${cena.id}: sem função na narrativa. Defina ou corte a cena`);
}

if (process.argv.includes("--tempos")) {
  for (const t of m.trechos) {
    console.log(`${relogio(t.inicio / FPS)}  ${t.cena.id} (${t.cena.tipo}, ${Math.round(t.duracao / FPS)} s)`);
    m.planos.filter((p) => p.cena === t.cena.id).forEach((p) =>
      console.log(`   ${relogio(p.inicio / FPS)}  ${p.plano.tipo} ${(p.duracao / FPS).toFixed(1)} s`),
    );
  }
}
avisos.forEach((a) => console.log(`aviso: ${a}`));
erros.forEach((e) => console.log(`ERRO:  ${e}`));
console.log(
  `\nVídeo ${numero}: ${relogio(total)}, tela final em ${relogio(corpo)} (${TELA_FINAL} s), ${m.planos.length} planos, ${parados} trechos parados. ${erros.length} erros, ${avisos.length} avisos.`,
);
console.log(
  "Revisar com os olhos: força do gancho; título, thumbnail e abertura dizendo a mesma coisa; imagem ligada à fala; fatos e mapas certos; voz clara sobre a trilha.",
);
process.exit(erros.length ? 1 : 0);
