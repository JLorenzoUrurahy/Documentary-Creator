// Formato de modo-youtube/videos/N.json: a camada de edição do modo "Vídeo do
// YouTube", por cima de src/capitulos/capitulo-N.json (roteiro e narração).
import type { Coord } from "../src/tipos";

// Um instante do vídeo: a cena e, se houver, o trecho da fala.
export type Momento = { cena: string; quando?: string };

type BasePlano = {
  // Trecho da fala em que o plano entra. Sem ele, entra no começo da cena.
  quando?: string;
  // Duração em segundos (padrão 5). Termina antes se outro plano da cena entrar.
  segundos?: number;
  // Texto curto por cima do plano.
  texto?: string;
};

// Foto, documento, vídeo ou imagem gerada, de modo-youtube/imagens.json.
export type PlanoImagem = BasePlano & {
  tipo: "imagem";
  arquivo: string;
  movimento?: "aproxima" | "afasta" | "esquerda" | "direita";
  // Ponto de interesse da imagem, de 0 a 1.
  foco?: [number, number];
  cor?: boolean;
};
// "corte": segundo do vídeo original em que o trecho começa (até 15 s).
export type PlanoVideo = BasePlano & {
  tipo: "video";
  arquivo: string;
  corte?: number;
  cor?: boolean;
};
// Documento histórico: aproxima da região e marca o trecho.
export type PlanoDocumento = BasePlano & {
  tipo: "documento";
  arquivo: string;
  // Região marcada: x, y, largura e altura, de 0 a 1.
  marca: [number, number, number, number];
};
// Satélite em MapLibre. Entre "de" e "ate", no máximo 1 nível de zoom.
export type Camera = { centro: Coord; zoom: number };
export type PlanoSatelite = BasePlano & {
  tipo: "satelite";
  base?: "nasa" | "sentinel";
  de: Camera;
  ate?: Camera;
  lugares?: { nome: string; coord: Coord; destaque?: boolean }[];
  rota?: Coord[];
  // Nomes em inglês, como no Natural Earth (ex.: "Iran").
  paises?: string[];
};
// Tipografia cinética: cada linha entra em sequência. A última sai em destaque.
export type PlanoTipografia = BasePlano & { tipo: "tipografia"; linhas: string[] };
// Número grande que conta até o valor.
export type PlanoNumero = BasePlano & {
  tipo: "numero";
  valor: number;
  prefixo?: string;
  sufixo?: string;
  legenda: string;
};
// Dois países na mesma escala (nomes em inglês do Natural Earth).
export type PlanoTamanho = BasePlano & {
  tipo: "tamanho";
  a: { pais: string; rotulo: string };
  b: { pais: string; rotulo: string };
};

export type Plano =
  | PlanoImagem
  | PlanoVideo
  | PlanoDocumento
  | PlanoSatelite
  | PlanoTipografia
  | PlanoNumero
  | PlanoTamanho;

export type Som = "impacto" | "transicao" | "subida" | "clique" | "papel";
export type Funcao = "informar" | "curiosidade" | "evidencia" | "emocao" | "avancar";

export type EdicaoYoutube = {
  numero: number;
  // Hoje só "pt". Ver MODO.md, "Idiomas".
  idiomas: string[];
  titulo: string;
  thumbnail: string;
  gancho: Momento;
  promessa: Momento;
  primeiraEntrega: Momento;
  climax: Momento;
  respostaCentral: Momento;
  // Pergunta aberta e o momento em que ela é respondida.
  lacos: { pergunta: string; abre: Momento; fecha: Momento }[];
  microganchos: Momento[];
  // Animação de inscrição: entre 15% e 25% do vídeo.
  inscrever: Momento;
  // Convite na fala: entre 45% e 65%. Opcional.
  chamadaVerbal?: Momento;
  proximo: string;
  // Arquivos em public/. "de" e "ate" são ids de cena.
  trilha: { arquivo: string; de?: string; ate?: string; volume?: number; licenca: string }[];
  // A trilha some por alguns segundos, para dar peso à frase.
  silencios?: (Momento & { segundos: number })[];
  efeitos?: (Momento & { som: Som; volume?: number })[];
  // Regra suprema: toda cena cumpre pelo menos uma função.
  funcoes: Record<string, Funcao[]>;
  planos: Record<string, Plano[]>;
};
