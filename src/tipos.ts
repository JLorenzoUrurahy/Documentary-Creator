// Formato dos arquivos src/capitulos/capitulo-N.json.
//
// Narração: texto corrido em português falado. Para mostrar uma coisa na
// legenda e falar outra, use [mostrado|falado], por exemplo
// "Em [1882|mil oitocentos e oitenta e dois], Kano abre a escola."
//
// "quando": trecho da narração da própria cena. O elemento aparece na tela
// no instante em que esse trecho é falado.

export type Item = string | { texto: string; quando?: string };

export type Coord = [number, number]; // [longitude, latitude]

// escala 1 = mundo inteiro na tela.
export type Vista = { lon: number; lat: number; escala: number };

export type Coluna = {
  titulo: string;
  itens: Item[];
  tom?: "bom" | "ruim" | "neutro";
};

type Base = {
  id: string;
  ano?: number | string;
  narracao?: string;
  // Só para cenas sem narração, em segundos.
  duracao?: number;
  // Segundos de silêncio antes da fala (ex.: para dar tempo de ler uma tabela).
  espera?: number;
  // Segundos a mais depois da fala (ex.: tempo de resposta de um quiz).
  sobra?: number;
  // Nota curta no pé da cena. Entra em "rodapeQuando" ou no meio da cena.
  rodape?: string;
  rodapeQuando?: string;
  // Nota em cor de alerta.
  rodapeAlerta?: boolean;
  // Nome de um arquivo da Wikimedia Commons (ex.: "Belem-TeatroPaz1.jpg") para
  // o fundo da cena. scripts/fundos.mjs baixa só os de uso livre e anota o
  // crédito, que aparece na tela. Não vale para mapa, título e perfil.
  fundo?: string;
  // Logos de src/logos.json (arquivos fornecidos pelo usuário em
  // public/cedidas/logos). Cada um entra quando o trecho é falado.
  // scripts/logos.mjs marca a primeira citação de cada organização no capítulo.
  logos?: { id: string; quando?: string }[];
  // Cena em que a logo cobriria o desenho: scripts/logos.mjs pula.
  semLogos?: boolean;
};

export type CenaTitulo = Base & {
  tipo: "titulo";
  numero: number;
  // Substitui "Capítulo N" acima do título (ex.: vídeo avulso).
  rotulo?: string;
  titulo: string;
  subtitulo?: string;
};

export type CenaCartao = Base & {
  tipo: "cartao";
  rotulo?: string;
  titulo: string;
  destaque?: string;
  itens?: Item[];
};

export type CenaComparacao = Base & {
  tipo: "comparacao";
  titulo?: string;
  esquerda: Coluna;
  direita: Coluna;
};

export type CenaPerfil = Base & {
  tipo: "perfil";
  nome: string;
  anos?: string;
  papel?: string;
  fatos?: Item[];
  // Título do artigo da pessoa na Wikipedia (ex.: "Hélio_Gracie"), usado por
  // scripts/fotos.mjs para buscar uma foto de uso livre. Sem foto livre, a
  // cena mostra as iniciais.
  wiki?: string;
};

export type CenaLinha = Base & {
  tipo: "linha";
  titulo?: string;
  eventos: { ano: string; texto: string; quando?: string }[];
};

export type CenaMapa = Base & {
  tipo: "mapa";
  titulo?: string;
  vista: Vista;
  // Se existir, a câmera viaja de "vista" até aqui ao longo da cena.
  ate?: Vista;
  // "sobe": desloca o rótulo na vertical (px, negativo sobe) quando dois pontos próximos se cobrem.
  lugares?: { nome: string; coord: Coord; quando?: string; destaque?: boolean; sobe?: number }[];
  rotas?: { pontos: Coord[]; quando?: string; ate?: string }[];
};

// Cidade em 3D com dados do OpenStreetMap. "area" é o nome usado em
// scripts/osm.mjs (public/osm/<area>.json). "camera": ângulos em graus de
// onde a órbita começa e termina; distância e altura em múltiplos do raio.
export type CenaCidade = Base & {
  tipo: "cidade";
  titulo?: string;
  area: string;
  camera?: { de?: number; ate?: number; distancia?: number; altura?: number };
  // Nomes de prédios (como estão no OpenStreetMap) que não devem ser desenhados.
  ocultar?: string[];
  lugares?: { nome: string; coord: Coord; altura?: number; quando?: string; destaque?: boolean }[];
};

export type CenaLinhagem = Base & {
  tipo: "linhagem";
  titulo?: string;
  nos: {
    id: string;
    nome: string;
    sub?: string;
    pai?: string;
    quando?: string;
    // Ligação contestada pelos historiadores: desenhada tracejada.
    incerto?: boolean;
  }[];
};

export type CenaCitacao = Base & {
  tipo: "citacao";
  texto: string;
  autor?: string;
};

// Tabela que entra linha por linha. A primeira coluna é o nome da linha.
export type CenaTabela = Base & {
  tipo: "tabela";
  titulo?: string;
  colunas: string[];
  linhas: { celulas: string[]; quando?: string; alerta?: boolean }[];
};

// Sequência de etapas que acendem uma a uma.
export type CenaEtapas = Base & {
  tipo: "etapas";
  rotulo?: string;
  titulo?: string;
  etapas: { nome: string; texto?: string; quando?: string }[];
  // A última etapa em vermelho (ex.: "mitigar vem por último").
  ultimaVermelha?: boolean;
};

// Grade de quadros (2, 3 ou 4), cada um com título e texto.
export type CenaQuadros = Base & {
  tipo: "quadros";
  titulo?: string;
  quadros: { titulo: string; texto?: string; tom?: "bom" | "ruim" | "neutro"; quando?: string }[];
};

// Texto à esquerda e um desenho técnico animado à direita. "marcos" são
// trechos da narração: cada um dispara um passo do desenho.
export type CenaEsquema = Base & {
  tipo: "esquema";
  rotulo?: string;
  titulo: string;
  itens?: Item[];
  desenho: string;
  marcos?: string[];
};

// ----- Cenas do vídeo avulso "Múltiplas UAS" (src/motor/cenas/uas.tsx)

// Abertura institucional: formas diagonais, drone, marca e nome do curso.
// Trechos entre parênteses nas linhas saem na cor de destaque.
export type CenaAbertura = Base & {
  tipo: "abertura";
  marca: string;
  linhas: string[];
};

// Capa do módulo: título, parte em destaque, subtítulo e linha de dados.
export type CenaCapa = Base & {
  tipo: "capa";
  titulo: string;
  destaque?: string;
  subtitulo?: string;
  quandoSubtitulo?: string;
  meta?: string;
};

// Lista com marcador: "check" (checklist), "numero" ou "barra".
export type CenaLista = Base & {
  tipo: "lista";
  rotulo?: string;
  titulo: string;
  marca?: "check" | "numero" | "barra";
  // "destaque": trecho do texto que sai na cor de destaque.
  itens: { texto: string; destaque?: string; quando?: string }[];
};

// Cartela de alerta, no centro da tela.
export type CenaAlerta = Base & {
  tipo: "alerta";
  tom?: "alerta" | "ambar";
  titulo: string;
  texto?: string;
  quandoTexto?: string;
};

// Organograma radial: um centro e papéis ao redor (metade de cada lado).
export type CenaRadial = Base & {
  tipo: "radial";
  titulo?: string;
  centro: string;
  papeis: { nome: string; texto?: string; quando?: string; principal?: boolean }[];
  // Trecho em que o papel principal pulsa e as ligações engrossam.
  quandoFinal?: string;
};

// Cartão de quiz. Use duas cenas seguidas: a pergunta (com "sobra" para o
// tempo de resposta) e a mesma pergunta com "revelada" e a resposta.
export type CenaPergunta = Base & {
  tipo: "pergunta";
  numero: number;
  total: number;
  pergunta: string;
  revelada?: boolean;
  resposta?: string;
  justificativa?: string;
};

// Fecho: frase, palavra grande e marca no canto. Termina em preto.
export type CenaEncerramento = Base & {
  tipo: "encerramento";
  titulo?: string;
  frase?: string;
  palavra: string;
  quandoPalavra?: string;
  marca?: string;
};

export type Cena =
  | CenaAbertura
  | CenaCapa
  | CenaLista
  | CenaAlerta
  | CenaRadial
  | CenaPergunta
  | CenaEncerramento
  | CenaTabela
  | CenaEtapas
  | CenaQuadros
  | CenaEsquema
  | CenaTitulo
  | CenaCartao
  | CenaComparacao
  | CenaPerfil
  | CenaLinha
  | CenaMapa
  | CenaCidade
  | CenaLinhagem
  | CenaCitacao;

export type Capitulo = {
  numero: number;
  // Vídeo avulso: não mostra o número no cabeçalho.
  semNumero?: boolean;
  // Tema de src/estilo.ts (ex.: "tatico"). Sem tema, vale o padrão.
  tema?: string;
  titulo: string;
  subtitulo?: string;
  fontes: { titulo: string; url: string }[];
  // Pontos que o usuário precisa conferir antes de publicar.
  conferir?: string[];
  cenas: Cena[];
};

export type Palavra = { p: string; i: number; f: number };

// Gerado por scripts/narrar.mjs em src/capitulos/capitulo-N.audio.json.
export type AudioCena = {
  arquivo: string;
  duracao: number;
  palavras: Palavra[];
  hash: string;
};

export type AudioCapitulo = Record<string, AudioCena>;
