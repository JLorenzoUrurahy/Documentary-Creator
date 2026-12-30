// Textos fixos que o motor escreve na tela, por idioma do episódio.
// "idioma" no JSON do capítulo escolhe a coluna; sem ele, vale o português.

export type Idioma = "pt" | "en" | "es";

const TEXTOS = {
  pt: {
    imagem: "Imagem",
    imagens: "Imagens",
    fonte: "Fonte",
    figura: "FIG.",
    reconstituicao: "Reconstituição gráfica",
    completo: "Documentário completo no canal",
    lema: "Documentários sobre o mundo real",
    commons: "Wikimedia Commons",
  },
  en: {
    imagem: "Image",
    imagens: "Images",
    fonte: "Source",
    figura: "FIG.",
    reconstituicao: "Graphic reconstruction",
    completo: "Full documentary on the channel",
    lema: "Documentaries about the real world",
    commons: "Wikimedia Commons",
  },
  es: {
    imagem: "Imagen",
    imagens: "Imágenes",
    fonte: "Fuente",
    figura: "FIG.",
    reconstituicao: "Reconstrucción gráfica",
    completo: "Documental completo en el canal",
    lema: "Documentales sobre el mundo real",
    commons: "Wikimedia Commons",
  },
};

// Trocado por aplicarIdioma no começo de cada vídeo, como as cores do tema.
export const T = { ...TEXTOS.pt };

export const aplicarIdioma = (idioma?: Idioma) => {
  Object.assign(T, TEXTOS[idioma ?? "pt"] ?? TEXTOS.pt);
};
