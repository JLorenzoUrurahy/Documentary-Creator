#!/usr/bin/env node
// Baixa da Wikimedia Commons as fotos, documentos e vídeos que a edição pede.
//
//   node modo-youtube/scripts/imagens.mjs 201
//   node modo-youtube/scripts/imagens.mjs --buscar "termos" [quantos]   acrescente --video para vídeos
//
// Só entra domínio público, CC0, CC BY e CC BY-SA, com o crédito na tela.
// Arquivo cedido pelo usuário ou gerado por IA: ponha em public/youtube/N/ e
// anote à mão em imagens.json, com "credito" (e "ia": true se for gerado).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const modo = join(dirname(fileURLToPath(import.meta.url)), "..");
const publico = join(modo, "../public");
const agente = { "User-Agent": "DocumentaryCreator/1.0 (video project; node fetch)" };
const LIVRE = /^(public domain|pd\b|cc0|cc[ -]by(-sa)?[ -]\d|cc[ -]by(-sa)?$|no restrictions)/i;
const limpo = (t) =>
  (t ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

const pedir = async (url) => {
  for (let n = 0; n < 4; n++) {
    const r = await fetch(url, { headers: agente });
    if (r.status !== 429) return r;
    await new Promise((ok) => setTimeout(ok, 3000 * (n + 1)));
  }
  throw new Error("o Commons pediu para esperar (429)");
};
const consultar = async (extra) => {
  const r = await pedir(
    `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
      format: "json",
      action: "query",
      prop: "imageinfo",
      iiprop: "url|size|mime|extmetadata",
      iiurlwidth: "1920",
      ...extra,
    })}`,
  );
  if (!r.ok) throw new Error(`o Commons respondeu ${r.status}`);
  return Object.values((await r.json()).query?.pages ?? {}).sort((a, b) => a.index - b.index);
};
const ler = (pagina) => {
  const info = pagina?.imageinfo?.[0];
  if (!info) return null;
  const dado = (c) => limpo(info.extmetadata?.[c]?.value);
  const licenca = dado("LicenseShortName");
  return {
    ...info,
    licenca,
    livre: LIVRE.test(licenca) && !/\b(nc|nd)\b/i.test(licenca),
    autor: (dado("Artist") || "autor desconhecido").slice(0, 80),
    descricao: dado("ImageDescription").slice(0, 160),
  };
};

const [alvo, termos, quantos = "10"] = process.argv.slice(2).filter((a) => a !== "--video");
if (alvo === "--buscar") {
  const tipo = process.argv.includes("--video") ? "video" : "bitmap";
  const paginas = await consultar({
    generator: "search",
    gsrnamespace: "6",
    gsrlimit: quantos,
    gsrsearch: `${termos} filetype:${tipo}`,
  });
  for (const p of paginas) {
    const m = ler(p);
    if (m)
      console.log(
        `${m.livre ? "SERVE" : "NÃO  "}  ${p.title.slice(5)} | ${m.licenca} | ${m.width}x${m.height} | ${m.autor} | ${m.descricao}`,
      );
  }
  process.exit(0);
}
if (!/^\d+$/.test(alvo ?? "")) {
  console.error('Uso: imagens.mjs <N>  |  imagens.mjs --buscar "termos" [quantos] [--video]');
  process.exit(1);
}

const arquivoIndice = join(modo, "imagens.json");
const indice = existsSync(arquivoIndice) ? JSON.parse(readFileSync(arquivoIndice, "utf8")) : {};
const edicao = JSON.parse(readFileSync(join(modo, `videos/${alvo}.json`), "utf8"));
const fundos = JSON.parse(readFileSync(join(modo, "../src/fundos.json"), "utf8"));
const planos = Object.values(edicao.planos).flat().filter((p) => p.arquivo);
let faltam = 0;
for (const nome of new Set(planos.map((p) => p.arquivo))) {
  if (indice[nome] && existsSync(join(publico, indice[nome].arquivo))) continue;
  // Já baixada pelo projeto normal: usa o mesmo arquivo.
  const f = fundos[nome];
  if (f && existsSync(join(publico, f.arquivo))) {
    indice[nome] = {
      arquivo: f.arquivo,
      credito: f.credito ?? `${f.autor} · ${f.licenca} · Wikimedia Commons`,
    };
    console.log(`  ok (já no projeto) ${nome}`);
    continue;
  }
  try {
    const m = ler((await consultar({ titles: `File:${nome}` }))[0]);
    if (!m?.livre) throw new Error(m ? `licença não aceita: ${m.licenca}` : "não existe no Commons");
    const pasta = `youtube/${alvo}`;
    mkdirSync(join(publico, pasta), { recursive: true });
    const base = nome.replace(/\.[^.]+$/, "").normalize("NFD").replace(/[^A-Za-z0-9]+/g, "-").toLowerCase().slice(0, 70);
    const video = m.mime.startsWith("video/") || m.mime === "application/ogg";
    const resposta = await pedir(video ? m.url : (m.thumburl ?? m.url));
    if (!resposta.ok) throw new Error(`o download respondeu ${resposta.status}`);
    const dados = Buffer.from(await resposta.arrayBuffer());
    let arquivo = `${pasta}/${base}.${m.mime === "image/png" ? "png" : "jpg"}`;
    if (video) {
      // Corta o trecho usado ("corte": segundo inicial no plano) e tira o som.
      const usos = planos.filter((p) => p.arquivo === nome);
      const bruto = join(publico, pasta, `${base}.bruto`);
      arquivo = `${pasta}/${base}.mp4`;
      writeFileSync(bruto, dados);
      execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", String(usos[0].corte ?? 0), "-i", bruto, "-t", "15", "-an", "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30", "-c:v", "libx264", "-crf", "21", "-pix_fmt", "yuv420p", join(publico, arquivo)]);
      rmSync(bruto);
    } else {
      writeFileSync(join(publico, arquivo), dados);
    }
    const licenca = m.licenca.replace(/^public domain$/i, "domínio público");
    indice[nome] = { arquivo, credito: `${m.autor} · ${licenca} · Wikimedia Commons`, pagina: m.descriptionurl };
    console.log(`  ok ${nome}: ${licenca}`);
  } catch (erro) {
    faltam++;
    console.log(`  FALTA ${nome}: ${erro.message}`);
  }
}
writeFileSync(arquivoIndice, JSON.stringify(indice, null, 1) + "\n");
process.exit(faltam ? 1 : 0);
