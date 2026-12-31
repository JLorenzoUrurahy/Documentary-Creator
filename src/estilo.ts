import { loadFont } from "@remotion/fonts";
// Fontes dentro do projeto (licença OFL): o render não depende de internet.
import oswald500 from "@fontsource/oswald/files/oswald-latin-500-normal.woff2";
import oswald700 from "@fontsource/oswald/files/oswald-latin-700-normal.woff2";
import inter400 from "@fontsource/inter/files/inter-latin-400-normal.woff2";
import inter600 from "@fontsource/inter/files/inter-latin-600-normal.woff2";
import grotesk500 from "@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff2";
import grotesk700 from "@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2";

// Padrão do guia: 30 quadros por segundo, 1920x1080.
export const FPS = 30;
export const LARGURA = 1920;
export const ALTURA = 1080;

// "let": o tema de um vídeo avulso pode trocar a fonte de título (aplicarTema).
export let FONTE_TITULO = "Oswald";
// Fontes mais largas que a Oswald pedem títulos menores.
export let ESCALA_TITULO = 1;
export const FONTE_TEXTO = "Inter";

const fontes: [string, string, string][] = [
  [FONTE_TITULO, "500", oswald500],
  [FONTE_TITULO, "700", oswald700],
  [FONTE_TEXTO, "400", inter400],
  [FONTE_TEXTO, "600", inter600],
  ["Space Grotesk", "500", grotesk500],
  ["Space Grotesk", "700", grotesk700],
];
fontes.forEach(([family, weight, url]) => {
  loadFont({ family, weight, url, format: "woff2" });
});

// Paleta "tatame à noite". Mudar aqui muda o documentário inteiro.
export const COR = {
  fundo: "#0c0d10",
  painel: "#171a20",
  borda: "#2a2f39",
  terra: "#303743",
  terraBorda: "#4a5261",
  texto: "#ece3cf",
  suave: "#9a9fa9",
  vermelho: "#c8372d",
  dourado: "#d9a441",
  azul: "#4f86c6",
  verde: "#5fae7a",
  // Alertas e riscos. No padrão é o mesmo vermelho do destaque.
  alerta: "#c8372d",
  // Fundo em "r,g,b", para os degradês sobre as imagens.
  fundoRgb: "12,13,16",
};

const PADRAO = { cor: { ...COR }, titulo: "Oswald", escala: 1 };

// Temas de vídeos avulsos ("tema" no JSON do capítulo). Sem tema, vale o padrão.
const TEMAS: Record<string, typeof PADRAO> = {
  // Azul-noite com âmbar; vermelho só em alerta.
  tatico: {
    cor: {
      fundo: "#0B1D33",
      painel: "#122B4A",
      borda: "#1F3E63",
      terra: "#122B4A",
      terraBorda: "#647D9E",
      texto: "#F0F4F8",
      suave: "#8095B0",
      vermelho: "#FFB627",
      dourado: "#FFB627",
      azul: "#647D9E",
      verde: "#5fae7a",
      alerta: "#E05A47",
      fundoRgb: "11,29,51",
    },
    titulo: "Space Grotesk",
    escala: 0.8,
  },
  // Canal Latitude Zero: quase preto, branco e vermelho.
  latitude: {
    cor: {
      ...PADRAO.cor,
      fundo: "#0e1116",
      painel: "#171b22",
      borda: "#2a303a",
      texto: "#f2f2f0",
      vermelho: "#d0343c",
      dourado: "#d0343c",
      alerta: "#d0343c",
      fundoRgb: "14,17,22",
    },
    titulo: "Oswald",
    escala: 1,
  },
  // Grafite/azul-marinho com ciano; âmbar só em alerta.
  revisao: {
    cor: {
      fundo: "#0D131F",
      painel: "#162033",
      borda: "#243349",
      terra: "#162033",
      terraBorda: "#4F6B8A",
      texto: "#EAF2F8",
      suave: "#8A9BB0",
      vermelho: "#22D3EE",
      dourado: "#22D3EE",
      azul: "#4F86C6",
      verde: "#5fae7a",
      alerta: "#F2A93B",
      fundoRgb: "13,19,31",
    },
    titulo: "Space Grotesk",
    escala: 0.8,
  },
};

export const aplicarTema = (nome?: string) => {
  const tema = (nome && TEMAS[nome]) || PADRAO;
  Object.assign(COR, tema.cor);
  FONTE_TITULO = tema.titulo;
  ESCALA_TITULO = tema.escala;
};

// Área útil: o rodapé fica reservado para a legenda.
export const MARGEM = 110;
export const TOPO = 130;
export const BASE_CONTEUDO = 860;
