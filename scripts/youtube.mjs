#!/usr/bin/env node
// Pacote de publicação de um episódio do canal, para cada idioma que existir:
// títulos, descrição com capítulos, fontes, créditos das imagens e avisos,
// tags, legenda SRT e a lista do que fazer no YouTube Studio.
//
//   node scripts/youtube.mjs 201     grava em canal/episodios/201/
//
// Os capítulos vêm das cenas com "marco". Os títulos, a descrição e as tags vêm
// do campo "youtube" de cada arquivo (capitulo-201.json, capitulo-201-en.json...).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { linhaDoTempo, raiz, srt, versoes } from "./lib/tempo.mjs";

const numero = process.argv[2];
if (!/^\d+$/.test(numero ?? "")) {
  console.error("Uso: node scripts/youtube.mjs <número do episódio>");
  process.exit(1);
}
const ler = (arquivo) => (existsSync(join(raiz, arquivo)) ? JSON.parse(readFileSync(join(raiz, arquivo), "utf8")) : {});
const fundos = ler("src/fundos.json");
const fotos = ler("src/fotos.json");
const config = ler("narracao.config.json");

const T = {
  pt: {
    titulos: "Títulos (o primeiro é o recomendado)", descricao: "Descrição (copie o bloco inteiro)", capitulos: "Capítulos", inicio: "Abertura",
    fontes: "Fontes", imagens: "Imagens", mapas: "Mapas: Natural Earth (domínio público)", osm: "Dados de cidade: © colaboradores do OpenStreetMap (ODbL)",
    aviso: "Narração feita com voz sintética (ElevenLabs). Mapas, gráficos e reconstituições desenhados em código. Imagens de arquivo de uso livre, com crédito acima.",
    tags: "Tags", conferir: "Conferir antes de publicar", lista: "No YouTube Studio", duracao: "Duração",
    passos: (outros) => [
      "Envie o vídeo com o áudio original e marque o idioma do vídeo.",
      "Em Detalhes, cole o título e a descrição deste arquivo; escolha a miniatura (capa-N-a, b ou c).",
      "Em Legendas, envie o SRT deste idioma.",
      ...(outros.length ? [`Em Idiomas, adicione ${outros.join(" e ")}: título e descrição do arquivo de cada idioma, o SRT e, em Dublagem, a faixa de áudio (faixa-<idioma>.m4a).`] : []),
      "Em Conteúdo alterado, declare a voz sintética se a narração puder ser confundida com a de uma pessoa real.",
      "Adicione o vídeo à playlist do pilar e, na tela final, aponte para o episódio relacionado.",
    ],
  },
  en: {
    titulos: "Titles (the first one is the recommended)", descricao: "Description (copy the whole block)", capitulos: "Chapters", inicio: "Intro",
    fontes: "Sources", imagens: "Images", mapas: "Maps: Natural Earth (public domain)", osm: "City data: © OpenStreetMap contributors (ODbL)",
    aviso: "Narration made with a synthetic voice (ElevenLabs). Maps, charts and reconstructions drawn in code. Free-licence archive images, credited above.",
    tags: "Tags", conferir: "Check before publishing", lista: "In YouTube Studio", duracao: "Length",
    passos: () => ["Add this language under Languages: title, description, the SRT and the dubbed audio track."],
  },
  es: {
    titulos: "Títulos (el primero es el recomendado)", descricao: "Descripción (copia el bloque entero)", capitulos: "Capítulos", inicio: "Inicio",
    fontes: "Fuentes", imagens: "Imágenes", mapas: "Mapas: Natural Earth (dominio público)", osm: "Datos de ciudad: © colaboradores de OpenStreetMap (ODbL)",
    aviso: "Narración hecha con voz sintética (ElevenLabs). Mapas, gráficos y reconstrucciones dibujados en código. Imágenes de archivo de uso libre, con crédito arriba.",
    tags: "Tags", conferir: "Revisar antes de publicar", lista: "En YouTube Studio", duracao: "Duración",
    passos: () => ["Añade este idioma en Idiomas: título, descripción, el SRT y la pista de audio doblada."],
  },
};
const NOMES = { pt: "português", en: "inglês", es: "espanhol" };
const minuto = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const pasta = join(raiz, "canal/episodios", numero);
mkdirSync(pasta, { recursive: true });
const ids = versoes(numero);
const idiomaDe = (id) => id.split("-")[1] ?? ler(`src/capitulos/capitulo-${id}.json`).idioma ?? "pt";

for (const id of ids) {
  const { capitulo, trechos, total } = linhaDoTempo(id);
  const idioma = idiomaDe(id);
  const t = T[idioma] ?? T.pt;
  const yt = capitulo.youtube ?? { titulos: [capitulo.titulo], descricao: capitulo.subtitulo ?? "" };

  const capitulos = trechos.filter((x) => x.cena.marco).map((x) => ({ em: x.inicio, nome: x.cena.marco }));
  if (capitulos.length && capitulos[0].em > 0) capitulos.unshift({ em: 0, nome: t.inicio });
  const avisos = [];
  if (capitulos.length < 3) avisos.push("menos de 3 capítulos: o YouTube não mostra a lista (ponha \"marco\" em mais cenas)");
  capitulos.forEach((c, n) => {
    const fim = capitulos[n + 1]?.em ?? total;
    if (fim - c.em < 10) avisos.push(`capítulo "${c.nome}" com menos de 10 segundos`);
  });

  const nomes = [...new Set([...capitulo.cenas.flatMap((c) => [c.fundo, ...(c.pecas ?? []).map((p) => p.foto)]), capitulo.miniatura?.fundo].filter(Boolean))];
  const creditos = nomes.filter((n) => fundos[n]).map((n) => `${n}: ${fundos[n].credito ?? `${fundos[n].autor}, ${fundos[n].licenca}`}${fundos[n].pagina ? ` (${fundos[n].pagina})` : ""}`);
  for (const cena of capitulo.cenas) {
    const foto = cena.tipo === "perfil" && cena.wiki ? fotos[cena.wiki] : undefined;
    if (foto) creditos.push(`${cena.nome}: ${foto.autor ?? ""}${foto.licenca ? `, ${foto.licenca}` : ""}${foto.pagina ? ` (${foto.pagina})` : ""}`);
  }
  const temCidade = capitulo.cenas.some((c) => c.tipo === "cidade");
  const temMapa = capitulo.cenas.some((c) => ["mapa", "atlas"].includes(c.tipo));

  const descricao = [
    yt.descricao,
    capitulos.length ? `${t.capitulos}\n${capitulos.map((c) => `${minuto(c.em)} ${c.nome}`).join("\n")}` : null,
    capitulo.fontes?.length ? `${t.fontes}\n${capitulo.fontes.map((f) => `${f.titulo}: ${f.url}`).join("\n")}` : null,
    creditos.length || temMapa || temCidade
      ? `${t.imagens}\n${[...creditos, temMapa ? t.mapas : null, temCidade ? t.osm : null].filter(Boolean).join("\n")}`
      : null,
    t.aviso,
  ].filter(Boolean).join("\n\n");
  if (descricao.length > 5000) avisos.push(`descrição com ${descricao.length} letras (o YouTube aceita 5.000)`);

  const outros = ids.filter((o) => o !== id).map((o) => NOMES[idiomaDe(o)] ?? idiomaDe(o));
  const voz = (idioma !== (ler(`src/capitulos/capitulo-${numero}.json`).idioma ?? "pt") ? config.idiomas?.[idioma]?.nomeDaVoz : null) ?? config.nomeDaVoz;
  const texto = [
    `# ${capitulo.titulo}`,
    `${t.duracao}: ${minuto(total)} · ${idioma.toUpperCase()} · ${voz}`,
    `## ${t.titulos}\n\n${yt.titulos.map((x, n) => `${n + 1}. ${x} (${x.length})`).join("\n")}`,
    `## ${t.descricao}\n\n\`\`\`\n${descricao}\n\`\`\``,
    yt.tags?.length ? `## ${t.tags}\n\n${yt.tags.join(", ")}` : null,
    capitulo.conferir?.length ? `## ${t.conferir}\n\n${capitulo.conferir.map((c) => `- ${c}`).join("\n")}` : null,
    `## ${t.lista}\n\n${t.passos(id === numero ? outros : []).map((p, n) => `${n + 1}. ${p}`).join("\n")}`,
    "",
  ].filter((x) => x !== null).join("\n\n");
  writeFileSync(join(pasta, `youtube-${idioma}.md`), texto);
  const legenda = srt(trechos);
  if (legenda) writeFileSync(join(pasta, `legenda-${idioma}.srt`), legenda);
  console.log(`${id}: ${minuto(total)}, ${capitulos.length} capítulos, ${creditos.length} créditos${legenda ? ", SRT" : ", sem narração gravada (sem SRT)"}`);
  avisos.forEach((a) => console.log(`  aviso: ${a}`));
}
console.log(`Pacote em canal/episodios/${numero}/`);
