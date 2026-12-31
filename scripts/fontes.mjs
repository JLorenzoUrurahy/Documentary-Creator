// Fontes de imagem além da Wikimedia Commons, usadas por scripts/fundos.mjs.
//
// No campo "fundo" de uma cena, a fonte vem antes do identificador:
//   "openverse:<id>"  "flickr:<id>"  "met:<id>"  "aic:<id>"  "cleveland:<id>"
//   "pexels:<id>"  "pixabay:<id>"  "unsplash:<id>"
// Sem prefixo, o nome continua sendo um arquivo da Wikimedia Commons.
//
// Toda imagem entra com autor, licença e página de origem: é o que permite dar
// o crédito e provar de onde ela veio. Chaves (todas gratuitas), em variáveis
// de ambiente, nunca em arquivo:
//   OPENVERSE_TOKEN      opcional; sem ele a busca funciona, com limite menor
//   FLICKR_API_KEY       flickr e Flickr Commons
//   PEXELS_API_KEY  PIXABAY_API_KEY  UNSPLASH_ACCESS_KEY
const agente = { "User-Agent": "DocumentaryCreator/1.0 (video project; node fetch)" };

const semHtml = (texto) => (texto ?? "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const curto = (texto, limite = 200) => semHtml(String(texto ?? "")).slice(0, limite);

const pedirJson = async (url, cabecalhos = {}) => {
  const resposta = await fetch(url, { headers: { ...agente, ...cabecalhos } });
  if (resposta.status === 429) throw new Error("a fonte pediu para esperar (limite de pedidos)");
  if (resposta.status === 401 || resposta.status === 403) throw new Error(`chave recusada (${resposta.status})`);
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error(`respondeu ${resposta.status}`);
  return resposta.json();
};

const chave = (variavel) => {
  const valor = process.env[variavel];
  if (!valor) throw new Error(`defina a variável ${variavel}`);
  return valor;
};

const png = (url) => /\.png(\?|$)/i.test(url ?? "");
const recusa = (motivo, extra = {}) => ({ serve: false, motivo, ...extra });

// ----- Openverse: buscador de conteúdo aberto (Flickr, museus, Wikimedia...)
const LICENCAS_OPENVERSE = {
  cc0: () => "CC0",
  pdm: () => "domínio público",
  by: (versao) => `CC BY ${versao}`,
  "by-sa": (versao) => `CC BY-SA ${versao}`,
};
const cabecalhoOpenverse = () =>
  process.env.OPENVERSE_TOKEN ? { Authorization: `Bearer ${process.env.OPENVERSE_TOKEN}` } : {};
const deOpenverse = (item) => {
  const pagina = item.foreign_landing_url;
  const rotulo = LICENCAS_OPENVERSE[item.license];
  if (!rotulo) return recusa(`licença não aceita: ${item.license}`, { pagina });
  if (item.mature) return recusa("marcada como conteúdo sensível", { pagina });
  if (!/^(jpe?g|png)$/i.test(item.filetype ?? "") && !/\.(jpe?g|png)(\?|$)/i.test(item.url ?? "")) {
    return recusa(`formato ${item.filetype ?? "desconhecido"}`, { pagina });
  }
  return {
    serve: true,
    id: `openverse:${item.id}`,
    fonte: `${item.source ?? item.provider} via Openverse`,
    autor: item.creator || "autor desconhecido",
    licenca: rotulo(item.license_version ?? ""),
    licencaUrl: item.license_url,
    pagina,
    largura: item.width,
    altura: item.height,
    descricao: curto(item.title),
    url: item.url,
  };
};
const openverse = {
  nome: "Openverse",
  conferir: async (id) => {
    const item = await pedirJson(`https://api.openverse.org/v1/images/${id}/`, cabecalhoOpenverse());
    return item ? deOpenverse(item) : recusa("não existe no Openverse");
  },
  buscar: async (termos, quantos) => {
    const dados = await pedirJson(
      `https://api.openverse.org/v1/images/?${new URLSearchParams({ q: termos, license_type: "commercial,modification", page_size: String(quantos) })}`,
      cabecalhoOpenverse(),
    );
    return (dados?.results ?? []).map(deOpenverse);
  },
};

// ----- Flickr e Flickr Commons
// Códigos de licença do Flickr que entram: atribuição, atribuição com
// compartilhamento igual, "sem restrições conhecidas" (Flickr Commons), obra do
// governo dos EUA, CC0 e marca de domínio público.
const LICENCAS_FLICKR = {
  4: "CC BY 2.0",
  5: "CC BY-SA 2.0",
  7: "sem restrições de direitos autorais conhecidas",
  8: "obra do governo dos EUA",
  9: "CC0",
  10: "domínio público",
};
const flickrApi = (metodo, parametros) =>
  pedirJson(
    `https://www.flickr.com/services/rest/?${new URLSearchParams({ method: metodo, api_key: chave("FLICKR_API_KEY"), format: "json", nojsoncallback: "1", ...parametros })}`,
  );
const flickr = {
  nome: "Flickr",
  conferir: async (id) => {
    const info = (await flickrApi("flickr.photos.getInfo", { photo_id: id }))?.photo;
    if (!info) return recusa("não existe no Flickr");
    const pagina = info.urls?.url?.[0]?._content ?? `https://www.flickr.com/photos/${info.owner?.nsid}/${id}`;
    const licenca = LICENCAS_FLICKR[info.license];
    if (!licenca) return recusa("licença não aceita (direitos reservados, uso não comercial ou sem derivações)", { pagina });
    const tamanhos = (await flickrApi("flickr.photos.getSizes", { photo_id: id }))?.sizes?.size ?? [];
    const escolhido = tamanhos.filter((t) => Number(t.width) <= 2400).pop() ?? tamanhos[tamanhos.length - 1];
    if (!escolhido) return recusa("sem arquivo para baixar", { pagina });
    return {
      serve: true,
      id: `flickr:${id}`,
      fonte: info.license === "7" || info.license === 7 ? "Flickr Commons" : "Flickr",
      autor: info.owner?.realname || info.owner?.username || "autor desconhecido",
      licenca,
      pagina,
      largura: Number(escolhido.width),
      altura: Number(escolhido.height),
      descricao: curto(info.title?._content),
      url: escolhido.source,
    };
  },
  // Busca só no Flickr Commons (acervos de instituições). Para o Flickr geral
  // com licença aberta, use a fonte "openverse".
  buscar: async (termos, quantos) => {
    const dados = await flickrApi("flickr.photos.search", { text: termos, is_commons: "true", per_page: String(quantos), sort: "relevance" });
    const achados = [];
    for (const foto of dados?.photos?.photo ?? []) achados.push(await flickr.conferir(foto.id));
    return achados;
  },
};

// ----- Museus com acervo em CC0
const met = {
  nome: "The Met",
  conferir: async (id) => {
    const obra = await pedirJson(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`);
    if (!obra?.objectID) return recusa("não existe no acervo do Met");
    if (!obra.isPublicDomain || !obra.primaryImage) return recusa("fora do acesso aberto do museu", { pagina: obra.objectURL });
    return {
      serve: true,
      id: `met:${id}`,
      fonte: "The Metropolitan Museum of Art",
      autor: obra.artistDisplayName || "autor desconhecido",
      licenca: "CC0",
      pagina: obra.objectURL,
      descricao: curto(`${obra.title}${obra.objectDate ? `, ${obra.objectDate}` : ""}`),
      url: obra.primaryImage,
    };
  },
  buscar: async (termos, quantos) => {
    const dados = await pedirJson(
      `https://collectionapi.metmuseum.org/public/collection/v1.1/search?${new URLSearchParams({ q: termos, hasImages: "true", isPublicDomain: "true", limit: String(quantos * 4) })}`,
    );
    // A busca do museu devolve também obras fora do acesso aberto: fica só com as que servem.
    const achados = [];
    for (const id of dados?.objectIDs ?? []) {
      const r = await met.conferir(id);
      if (r.serve) achados.push(r);
      if (achados.length >= quantos) break;
    }
    return achados;
  },
};

const CAMPOS_AIC = "id,title,artist_title,image_id,is_public_domain,date_display,thumbnail";
const deAic = (obra) => {
  const pagina = `https://www.artic.edu/artworks/${obra.id}`;
  if (!obra.is_public_domain || !obra.image_id) return recusa("fora do acesso aberto do museu", { pagina });
  return {
    serve: true,
    id: `aic:${obra.id}`,
    fonte: "Art Institute of Chicago",
    autor: obra.artist_title || "autor desconhecido",
    licenca: "CC0",
    pagina,
    largura: obra.thumbnail?.width,
    altura: obra.thumbnail?.height,
    descricao: curto(`${obra.title}${obra.date_display ? `, ${obra.date_display}` : ""}`),
    url: `https://www.artic.edu/iiif/2/${obra.image_id}/full/1686,/0/default.jpg`,
  };
};
const aic = {
  nome: "Art Institute of Chicago",
  conferir: async (id) => {
    const dados = await pedirJson(`https://api.artic.edu/api/v1/artworks/${id}?fields=${CAMPOS_AIC}`);
    return dados?.data ? deAic(dados.data) : recusa("não existe no acervo do Art Institute of Chicago");
  },
  buscar: async (termos, quantos) => {
    const dados = await pedirJson(
      `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(termos)}&query[term][is_public_domain]=true&fields=${CAMPOS_AIC}&limit=${quantos}`,
    );
    return (dados?.data ?? []).map(deAic);
  },
};

const deCleveland = (obra) => {
  const imagem = obra.images?.print ?? obra.images?.web;
  if (obra.share_license_status !== "CC0" || !imagem?.url) return recusa("fora do acesso aberto do museu", { pagina: obra.url });
  return {
    serve: true,
    id: `cleveland:${obra.id}`,
    fonte: "The Cleveland Museum of Art",
    autor: curto((obra.creators ?? []).map((c) => c.description).join("; "), 80) || "autor desconhecido",
    licenca: "CC0",
    pagina: obra.url,
    largura: Number(imagem.width) || undefined,
    altura: Number(imagem.height) || undefined,
    descricao: curto(`${obra.title}${obra.creation_date ? `, ${obra.creation_date}` : ""}`),
    url: imagem.url,
  };
};
const cleveland = {
  nome: "Cleveland Museum of Art",
  conferir: async (id) => {
    const dados = await pedirJson(`https://openaccess-api.clevelandart.org/api/artworks/${id}`);
    return dados?.data ? deCleveland(dados.data) : recusa("não existe no acervo de Cleveland");
  },
  buscar: async (termos, quantos) => {
    const dados = await pedirJson(
      `https://openaccess-api.clevelandart.org/api/artworks/?${new URLSearchParams({ q: termos, cc0: "1", has_image: "1", limit: String(quantos) })}`,
    );
    return (dados?.data ?? []).map(deCleveland);
  },
};

// ----- Bancos de imagem: ambientação e textura. Licença própria de cada site
// (uso comercial e alteração liberados, sem crédito obrigatório). O crédito
// entra mesmo assim, com a página de origem.
const dePexels = (foto) => ({
  serve: true,
  id: `pexels:${foto.id}`,
  fonte: "Pexels",
  autor: foto.photographer || "autor desconhecido",
  licenca: "Licença Pexels",
  licencaUrl: "https://www.pexels.com/license/",
  pagina: foto.url,
  largura: foto.width,
  altura: foto.height,
  descricao: curto(foto.alt),
  url: foto.src?.large2x ?? foto.src?.original,
});
const pexels = {
  nome: "Pexels",
  conferir: async (id) => {
    const foto = await pedirJson(`https://api.pexels.com/v1/photos/${id}`, { Authorization: chave("PEXELS_API_KEY") });
    return foto?.id ? dePexels(foto) : recusa("não existe no Pexels");
  },
  buscar: async (termos, quantos) => {
    const dados = await pedirJson(
      `https://api.pexels.com/v1/search?${new URLSearchParams({ query: termos, per_page: String(quantos), orientation: "landscape" })}`,
      { Authorization: chave("PEXELS_API_KEY") },
    );
    return (dados?.photos ?? []).map(dePexels);
  },
};

const dePixabay = (foto) => ({
  serve: true,
  id: `pixabay:${foto.id}`,
  fonte: "Pixabay",
  autor: foto.user || "autor desconhecido",
  licenca: "Licença de Conteúdo Pixabay",
  licencaUrl: "https://pixabay.com/service/license-summary/",
  pagina: foto.pageURL,
  largura: foto.imageWidth,
  altura: foto.imageHeight,
  descricao: curto(foto.tags),
  url: foto.largeImageURL,
});
const pixabayApi = (parametros) =>
  pedirJson(`https://pixabay.com/api/?${new URLSearchParams({ key: chave("PIXABAY_API_KEY"), ...parametros })}`);
const pixabay = {
  nome: "Pixabay",
  conferir: async (id) => {
    const foto = (await pixabayApi({ id: String(id) }))?.hits?.[0];
    return foto ? dePixabay(foto) : recusa("não existe no Pixabay");
  },
  buscar: async (termos, quantos) => {
    const dados = await pixabayApi({ q: termos, image_type: "photo", orientation: "horizontal", safesearch: "true", per_page: String(Math.max(3, quantos)) });
    return (dados?.hits ?? []).slice(0, quantos).map(dePixabay);
  },
};

const cabecalhoUnsplash = () => ({ Authorization: `Client-ID ${chave("UNSPLASH_ACCESS_KEY")}`, "Accept-Version": "v1" });
const deUnsplash = (foto) => ({
  serve: true,
  id: `unsplash:${foto.id}`,
  fonte: "Unsplash",
  autor: foto.user?.name || "autor desconhecido",
  licenca: "Licença Unsplash",
  licencaUrl: "https://unsplash.com/license",
  pagina: foto.links?.html,
  largura: foto.width,
  altura: foto.height,
  descricao: curto(foto.description ?? foto.alt_description),
  url: `${foto.urls?.raw}&w=1920&fm=jpg&q=85`,
  // O Unsplash pede que o download seja avisado por este endereço.
  avisar: foto.links?.download_location,
});
const unsplash = {
  nome: "Unsplash",
  conferir: async (id) => {
    const foto = await pedirJson(`https://api.unsplash.com/photos/${id}`, cabecalhoUnsplash());
    return foto?.id ? deUnsplash(foto) : recusa("não existe no Unsplash");
  },
  buscar: async (termos, quantos) => {
    const dados = await pedirJson(
      `https://api.unsplash.com/search/photos?${new URLSearchParams({ query: termos, per_page: String(quantos), orientation: "landscape" })}`,
      cabecalhoUnsplash(),
    );
    return (dados?.results ?? []).map(deUnsplash);
  },
  aoBaixar: async (r) => {
    if (r.avisar) await fetch(r.avisar, { headers: { ...agente, ...cabecalhoUnsplash() } }).catch(() => {});
  },
};

export const FONTES = { openverse, flickr, met, aic, cleveland, pexels, pixabay, unsplash };
// Acervo e arquivo histórico primeiro; bancos de imagem por último.
export const ORDEM_TODAS = ["openverse", "met", "aic", "cleveland", "flickr", "pexels", "pixabay", "unsplash"];

// "pexels:123" -> { fonte: "pexels", id: "123" }. Nome sem fonte conhecida: null.
export const separar = (nome) => {
  const achado = String(nome).match(/^([a-z]+):\s*(.+)$/);
  return achado && FONTES[achado[1]] ? { fonte: achado[1], id: achado[2].trim() } : null;
};

export const conferirFonte = async (nome) => {
  const { fonte, id } = separar(nome);
  const r = await FONTES[fonte].conferir(id);
  if (r.serve) {
    r.png = png(r.url);
    // Texto do crédito que aparece na tela.
    r.credito = `${curto(r.autor, 60)} · ${r.licenca} · ${r.fonte}`;
    r.aoBaixar = FONTES[fonte].aoBaixar;
  }
  return r;
};

export const buscarFonte = async (fonte, termos, quantos) => {
  const achados = await FONTES[fonte].buscar(termos, quantos);
  return achados.map((r) => (r.serve ? { ...r, png: png(r.url), credito: `${curto(r.autor, 60)} · ${r.licenca} · ${r.fonte}` } : r));
};
