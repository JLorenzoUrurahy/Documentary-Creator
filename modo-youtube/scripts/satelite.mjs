#!/usr/bin/env node
// Baixa os recortes de satélite que os planos "satelite" de um vídeo usam. O
// render lê tudo do disco, sem internet.
//
//   node modo-youtube/scripts/satelite.mjs 201
//
// nasa:     Blue Marble, domínio público, zoom até 7 (continentes e países).
// sentinel: Sentinel-2 cloudless 2016, EOX, CC BY 4.0, zoom até 12 (regiões e cidades).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const modo = join(dirname(fileURLToPath(import.meta.url)), "..");
const numero = process.argv[2];
if (!/^\d+$/.test(numero ?? "")) {
  console.error("Uso: node modo-youtube/scripts/satelite.mjs <N>");
  process.exit(1);
}
const BASES = {
  nasa: {
    max: 8,
    url: (z, x, y) =>
      `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief/default/GoogleMapsCompatible_Level8/${z}/${y}/${x}.jpeg`,
  },
  sentinel: {
    max: 13,
    url: (z, x, y) =>
      `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/${z}/${y}/${x}.jpg`,
  },
};
const mercator = ([lon, lat]) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return [(lon + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)];
};

const edicao = JSON.parse(readFileSync(join(modo, `videos/${numero}.json`), "utf8"));
const pedidos = new Map();
for (const p of Object.values(edicao.planos).flat().filter((p) => p.tipo === "satelite")) {
  const base = p.base ?? "sentinel";
  const ate = p.ate ?? { centro: p.de.centro, zoom: p.de.zoom + 0.3 };
  // Igual a MapaSatelite.tsx: chapa de 3840x2160 no maior zoom do plano.
  const zoom = Math.max(p.de.zoom, ate.zoom);
  const [cx, cy] = mercator([
    (p.de.centro[0] + ate.centro[0]) / 2,
    (p.de.centro[1] + ate.centro[1]) / 2,
  ]);
  const mundo = 512 * 2 ** zoom;
  for (const z of new Set([Math.floor(zoom + 1), Math.round(zoom + 1)].map((n) => Math.min(n, BASES[base].max)))) {
    const n = 2 ** z;
    const de = (c, meia) => Math.floor((c - meia / mundo) * n);
    const ateT = (c, meia) => Math.floor((c + meia / mundo) * n);
    for (let x = de(cx, 1920); x <= ateT(cx, 1920); x++) {
      for (let y = Math.max(0, de(cy, 1080)); y <= Math.min(n - 1, ateT(cy, 1080)); y++) {
        const xx = ((x % n) + n) % n;
        pedidos.set(`${base}/${z}/${xx}/${y}`, BASES[base].url(z, xx, y));
      }
    }
  }
}
const pendentes = [...pedidos].filter(
  ([nome]) => !existsSync(join(modo, "../public/youtube/satelite", `${nome}.jpg`)),
);
let falhas = 0;
const baixar = async () => {
  for (let item = pendentes.pop(); item; item = pendentes.pop()) {
    const destino = join(modo, "../public/youtube/satelite", `${item[0]}.jpg`);
    let r;
    for (let n = 0; n < 3 && !r?.ok; n++) r = await fetch(item[1]).catch(() => undefined);
    if (!r?.ok) {
      falhas++;
      console.log(`  falhou ${item[0]} (${r?.status ?? "sem resposta"})`);
      continue;
    }
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
  }
};
const novos = pendentes.length;
await Promise.all(Array.from({ length: 6 }, baixar));
console.log(`Satélite: ${pedidos.size} recortes, ${novos} novos, ${falhas} falhas.`);
process.exit(falhas ? 1 : 0);
