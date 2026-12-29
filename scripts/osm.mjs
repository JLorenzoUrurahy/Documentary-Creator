#!/usr/bin/env node
// Baixa do OpenStreetMap os prédios, ruas e águas em volta de um ponto, para a
// cena "cidade" (mapa em 3D). Grava em public/osm/<nome>.json.
//
//   node scripts/osm.mjs <nome> <latitude> <longitude> [raio em metros, padrão 450]
//   node scripts/osm.mjs torre-eiffel 48.8584 2.2945 500
//
// Dados © colaboradores do OpenStreetMap, licença ODbL: o crédito aparece na
// tela. Não usa chave nem serviço pago.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const [nome, latTexto, lonTexto, raioTexto] = process.argv.slice(2);
const lat = Number(latTexto);
const lon = Number(lonTexto);
const raio = Math.min(1500, Number(raioTexto ?? 450));
if (!/^[a-z0-9-]+$/.test(nome ?? "") || !Number.isFinite(lat) || !Number.isFinite(lon) || !(raio > 0)) {
  console.error("Uso: node scripts/osm.mjs <nome-com-hifens> <latitude> <longitude> [raio em metros, até 1500]");
  process.exit(1);
}

const SERVIDORES = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
const em = `(around:${raio},${lat},${lon})`;
const consulta = `[out:json][timeout:40];(way["building"]${em};way["building:part"]${em};way["highway"]${em};way["natural"="water"]${em};way["waterway"="riverbank"]${em};way["leisure"="park"]${em};way["waterway"~"^(river|canal)$"]${em};relation["natural"="water"]${em};relation["waterway"="riverbank"]${em};);out geom;`;

let dados;
for (const servidor of SERVIDORES) {
  try {
    const resposta = await fetch(servidor, {
      method: "POST",
      headers: { "User-Agent": "DocumentaryCreator/1.0 (video project; node fetch)", "Content-Type": "application/x-www-form-urlencoded" },
      body: `data=${encodeURIComponent(consulta)}`,
      signal: AbortSignal.timeout(70000),
    });
    if (!resposta.ok) throw new Error(`respondeu ${resposta.status}`);
    dados = await resposta.json();
    break;
  } catch (erro) {
    console.log(`  ${new URL(servidor).host}: ${erro.message}`);
  }
}
if (!dados) {
  console.error("Nenhum servidor do OpenStreetMap respondeu. Tente de novo em alguns minutos.");
  process.exit(1);
}

// Metros a partir do centro: x para leste, z para sul.
const mLat = 111320;
const mLon = 111320 * Math.cos((lat * Math.PI) / 180);
const ponto = (g) => [Math.round((g.lon - lon) * mLon * 10) / 10, Math.round((lat - g.lat) * mLat * 10) / 10];
const numero = (texto) => {
  const n = parseFloat(String(texto ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const LARGURAS = { motorway: 16, trunk: 14, primary: 12, secondary: 10, tertiary: 8, residential: 6, unclassified: 6, living_street: 5, pedestrian: 5, service: 3.5, footway: 2, path: 2, cycleway: 2, steps: 2 };

// Rios e lagos grandes vêm como "relação": vários trechos de margem que, emendados
// pelas pontas, fecham o contorno.
const aneis = (trechos) => {
  const livres = trechos.map((t) => [...t]);
  const fechados = [];
  while (livres.length) {
    let anel = livres.pop();
    let achou = true;
    while (achou) {
      achou = false;
      const fim = anel[anel.length - 1];
      for (let k = 0; k < livres.length; k++) {
        const t = livres[k];
        const igual = (a, b) => a[0] === b[0] && a[1] === b[1];
        if (igual(t[0], fim)) anel = anel.concat(t.slice(1));
        else if (igual(t[t.length - 1], fim)) anel = anel.concat([...t].reverse().slice(1));
        else continue;
        livres.splice(k, 1);
        achou = true;
        break;
      }
    }
    if (anel.length >= 4) fechados.push(anel);
  }
  return fechados;
};
// Corta o que fica longe demais do centro (um rio vem inteiro, por quilômetros).
const LIMITE = raio * 4;
const perto = (pontos) => pontos.map(([x, z]) => [Math.max(-LIMITE, Math.min(LIMITE, x)), Math.max(-LIMITE, Math.min(LIMITE, z))]);

const saida = { centro: [lon, lat], raio, predios: [], ruas: [], aguas: [], rios: [], parques: [] };
for (const via of dados.elements ?? []) {
  if (via.type === "relation") {
    const externos = (via.members ?? []).filter((m) => m.type === "way" && m.role !== "inner" && m.geometry).map((m) => m.geometry.map(ponto));
    for (const anel of aneis(externos)) saida.aguas.push({ p: perto(anel) });
    continue;
  }
  const pontos = (via.geometry ?? []).map(ponto);
  if (pontos.length < 2) continue;
  const t = via.tags ?? {};
  if (t.building || t["building:part"]) {
    if (pontos.length < 4) continue;
    const altura = numero(t.height) ?? (numero(t["building:levels"]) ? numero(t["building:levels"]) * 3.2 : null);
    const base = numero(t.min_height) ?? 0;
    saida.predios.push({ p: pontos, h: Math.round((altura ?? 9) * 10) / 10, b: base || undefined, n: t.name, parte: t["building:part"] ? 1 : undefined });
  } else if (t.highway) {
    if (LARGURAS[t.highway]) saida.ruas.push({ p: pontos, l: LARGURAS[t.highway] });
  } else if (t.waterway === "river" || t.waterway === "canal") {
    saida.rios.push({ p: perto(pontos), l: numero(t.width) ?? (t.waterway === "river" ? 40 : 12) });
  } else if (t.leisure === "park") {
    if (pontos.length >= 4) saida.parques.push({ p: pontos });
  } else if (pontos.length >= 4) {
    saida.aguas.push({ p: perto(pontos) });
  }
}

// Monumento com as partes desenhadas (torre, cúpula): fica só com as partes,
// sem o bloco do contorno, que esconderia o formato.
if (saida.predios.some((x) => x.parte && x.h > 60)) {
  saida.predios = saida.predios.filter((x) => x.parte || x.h <= 60);
}

// Com o contorno do rio desenhado, a linha do meio não é necessária.
if (saida.aguas.length > 0) saida.rios = [];

mkdirSync(join(raiz, "public/osm"), { recursive: true });
const destino = join(raiz, "public/osm", `${nome}.json`);
writeFileSync(destino, JSON.stringify(saida));
const altos = saida.predios.filter((x) => x.n && x.h >= 60).map((x) => `${x.n} (${x.h} m)`);
if (altos.length) {
  console.log(`Prédios altos com nome (saem como bloco; para esconder um, use "ocultar" na cena): ${[...new Set(altos)].join(", ")}`);
}
console.log(
  `${destino}: ${saida.predios.length} prédios, ${saida.ruas.length} ruas, ${saida.aguas.length} águas, ${saida.parques.length} parques. ` +
    `Na cena: "tipo": "cidade", "area": "${nome}"`,
);
