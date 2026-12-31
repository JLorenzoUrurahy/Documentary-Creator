# Documentary Creator

Projeto Remotion que transforma um parágrafo do usuário em documentário narrado: pesquisa, roteiro, narração no ElevenLabs e vídeo em código. Fale com o usuário em português do Brasil.

## Antes de qualquer coisa

Se `node_modules/` ou `pack/` não existirem (clone novo ou sessão nova na nuvem), rode `bash scripts/instalar-pack.sh`.

## Modo de trabalho: do parágrafo ao MP4, sem parar para pedir aprovação

O usuário dá o tema num parágrafo e espera o vídeo. Siga sozinho por todas as etapas e entregue o MP4. Pare só se faltar algo que apenas ele pode dar (chave, arquivo, decisão de gasto fora do normal).

1. **Plano.** Se o tema for novo, escreva `roteiro/PLANO.md`: capítulos (6 a 10), o que cada um conta, a promessa de cada um (a pergunta que o capítulo responde) e o estilo visual. Se o plano já existe, siga a tabela dele e atualize a coluna "Situação".
2. **Pesquisa.** Pesquise na internet cada capítulo antes de escrever. Não invente fatos. Onde as fontes divergem, a narração cita as duas informações e diz quem afirma cada uma. O que faltar e for inofensivo, inclua sem perguntar; pergunte ao usuário só quando houver conflito de verdade.
3. **Capítulo em dados.** Cada capítulo é `src/capitulos/capitulo-N.json`, no formato de `src/tipos.ts`. Para capítulos longos, dispare um subagente por bloco (o plano diz quantos), todos em paralelo, cada um com um pedido curto que manda ler `roteiro/BRIEFING-BLOCO.md` e diz o recorte do bloco, a letra dos ids, o número de cenas e o arquivo de entrega. Depois junte com `node scripts/montar.mjs N <pasta> "<título>" "<subtítulo>"`, que também registra o capítulo. Leia o texto inteiro uma vez para tirar repetições e contradições entre blocos. Com o capítulo inteiro à vista, reescreva a primeira cena pela skill `documentary-hook-intelligence` (Modo 2): o gancho que veio do bloco A é rascunho.
4. **Fotos e validação.** `npm run fotos -- N` busca na Wikimedia Commons as fotos de uso livre dos perfis com `wiki` (não gasta nada). Para os fundos, dispare um subagente por capítulo com `roteiro/BRIEFING-FUNDOS.md`, grave o nome do arquivo do Commons no campo `fundo` de cada cena e rode `npm run fundos -- N`. `node scripts/validar.mjs N` aponta `quando` que não existe na fala, ids repetidos e cenas longas: corrija todos os erros.
5. **Rascunho.** `npm run lint`, depois `bash scripts/rascunho.sh N <pasta>` gera folhas com um quadro por cena: olhe todas e corrija o visual antes de gastar narração.
6. **Narração.** `npm run narrar -- N`. Confira o gasto antes com `npm run narrar -- N --custo`. O script só grava de novo as cenas cujo texto mudou.
7. **Roteiro.** `npm run roteiro -- N` gera `roteiro/capitulo-N.md`.
8. **Render.** `npx remotion render capitulo-N out/capitulo-N.mp4` (meia hora de vídeo leva perto de 50 minutos: rode em segundo plano e adiante a pesquisa do capítulo seguinte). Confira uma folha de quadros do resultado antes de entregar.
9. **Cortes.** Enquanto o render roda, dispare o subagente `documentary-hook-analyst` com o número do capítulo. Ele avalia a abertura e escolhe de três a cinco trechos para Shorts, Reels e TikToks em `roteiro/cortes/capitulo-N.json`. `npm run cortes -- N` confere a seleção e calcula início e fim de cada corte pela narração gravada; `npm run cortes -- N --cortar` recorta o MP4 para `out/cortes/capitulo-N/`. Se o capítulo render menos de três cortes bons, entregue menos.
10. **Juntar.** Com todos os capítulos prontos, `npm run juntar` cria `out/documentario.mp4` sem recodificar.
11. **Entrega.** Envie o MP4 ao usuário, diga a duração, liste os pontos de `conferir`, rode `npm run creditos -- N` e avise das imagens sem origem registrada, mostre a tabela de cortes (título, duração, nota, o que cada um guarda) e faça commit e push (os MP3 da narração entram no git; `out/` não).

## Ganchos: roteiro, abertura e cortes

A skill `documentary-hook-intelligence` (`.claude/skills/`) guarda o critério editorial e vale em três momentos: ao planejar e escrever (promessa do capítulo, laços abertos, pontos de corte plantados), ao escrever a primeira cena e ao escolher os cortes. A abertura promete a resposta; o corte guarda a resposta. Nenhum dos dois promete o que o vídeo não entrega, e nada disso autoriza exagerar fato ou tirar a ressalva de uma fonte. Quando o usuário trocar um corte ou trouxer números dos Shorts publicados, registre em `roteiro/cortes/desempenho.json` como manda `references/aprendizado.md`.

## Como escrever um capítulo

- Tipos de cena: `titulo`, `mapa`, `cidade`, `cartao`, `comparacao`, `perfil`, `linha`, `linhagem`, `citacao`. Varie: nunca mais de duas cenas seguidas do mesmo tipo.
- Cada cena narrada tem de 60 a 110 palavras. O tamanho do capítulo segue `roteiro/PLANO.md`. Um capítulo de 30 minutos tem 4 blocos de 12 a 13 cenas (cerca de 4.200 palavras); pesquise e escreva os blocos em paralelo com subagentes, um arquivo por bloco, e junte depois.
- `cidade` mostra um lugar em 3D (three.js) com prédios, ruas, rios e parques do OpenStreetMap, câmera em órbita e `lugares` marcados. Antes, baixe a área com `node scripts/osm.mjs <nome> <latitude> <longitude> [raio até 1500]`, que grava `public/osm/<nome>.json` (entra no git). O mapa é o de hoje: em cena histórica é ambientação, não reconstituição. Monumento pode sair como bloco: o script lista os prédios altos com nome e `ocultar` tira os que atrapalham. O crédito do OpenStreetMap aparece sozinho e é obrigatório (ODbL). Renderiza devagar (cerca de 4 quadros por segundo): use em uma ou duas cenas por capítulo.
- Em todo `perfil` de pessoa real, preencha `wiki` com o título do artigo dela na Wikipedia: é o que permite buscar a foto.
- A segunda cena é sempre o `titulo` do capítulo, sem narração, com `duracao: 5`. A primeira é um gancho, com nota 80 ou mais na tabela de abertura da skill. A última puxa o capítulo seguinte.
- `"quando": "trecho da narração"` faz o elemento entrar na hora em que o trecho é falado. Use em todo item, lugar, evento e nó. O trecho precisa existir na narração da cena, com as mesmas palavras.
- Anos e palavras estrangeiras: `[1882|mil oitocentos e oitenta e dois]` e `[newaza|ne-uaza]` mostram a primeira forma na legenda e falam a segunda. Sempre escreva anos assim.
- `comparacao` com `tom` `bom` e `ruim` serve para prós e contras.
- `linhagem` com `incerto: true` desenha a ligação tracejada: use quando os historiadores contestam.
- Vídeos avulsos (aulas, explicativos) usam números a partir de 101, com `semNumero: true`, e saem com outro nome em `out/` para não entrarem em `npm run juntar`. Tipos técnicos disponíveis: `tabela`, `etapas`, `quadros`, `esquema`, `lista`, `alerta`, `radial`, `pergunta`, `abertura`, `capa`, `encerramento`. `"tema": "tatico"` no capítulo troca cores e fonte (ver `src/estilo.ts`). `espera` e `sobra` dão silêncio antes e depois da fala; `rodape` põe uma nota no pé da cena. `node scripts/legenda.mjs N arquivo.srt` gera a legenda.
- Para um visual que os tipos não cobrem, crie um tipo novo em `src/tipos.ts` e um componente em `src/motor/cenas/`, no mesmo estilo.

## Canal Latitude Zero (episódios a partir de 201)

O dono do projeto tem um canal de documentários sem apresentador, em português, inglês e espanhol. Quando o pedido for um episódio do canal (ou um tema do catálogo), leia `canal/CANAL.md` e siga o passo a passo de lá. Em resumo:

- O catálogo de 200 temas e a fila de prioridades: `npm run catalogo`.
- Episódio em `src/capitulos/capitulo-2NN.json` com `"tema": "latitude"`, `"semNumero": true`, `"idioma": "pt"`, `catalogo`, `pilar`, `marco` nas cenas que abrem trecho, `youtube`, `miniatura` e `cortes`. Versões em `capitulo-2NN-en.json` e `capitulo-2NN-es.json`, com as mesmas cenas.
- Tipos de cena do canal: `atlas` (mapa gravado em papel), `mural` (mural de investigação com fotos de uso livre), `dossie` (documento com carimbo e tarjas), `numero` (número em letras recortadas). Código em `src/motor/cenas/latitude.tsx`, sobre o kit de `src/vox/` (MIT, ver `src/vox/LICENSE`).
- `node scripts/registrar.mjs` depois de criar ou apagar um arquivo de episódio: gera `src/capitulos/canal.ts` e as composições `capitulo-`, `limpo-`, `corte-` e `capa-`.
- Os idiomas dividem a linha do tempo do original; a dublagem é acelerada em até 12% para caber. `npm run dublagem` monta a faixa de áudio de cada idioma e `npm run youtube -- N` grava o pacote de publicação em `canal/episodios/N/`.
- Shorts do canal: o subagente `documentary-hook-analyst` grava `roteiro/cortes/capitulo-N.json`, `npm run cortes -- N` confere e `registrar.mjs` leva os cortes escolhidos para o campo `cortes` do episódio. O Short em pé é a composição `corte-N-<id>` (não use `--cortar`, que recorta o MP4 deitado).
- A entrega de um episódio vai em `out/episodio-N/`: vídeo, Shorts, miniaturas e faixas de áudio.

## Padrões

- 1920x1080, 30 quadros por segundo. Cores e fontes em `src/estilo.ts`: mudar ali muda o documentário inteiro.
- Texto, mapas e gráficos desenhados em código. Fotos de pessoas só as de uso livre trazidas por `scripts/fotos.mjs`, e imagens de fundo (lugares, eventos, objetos, jornais de época, ambientação) só as trazidas ou registradas por `scripts/fundos.mjs`, sempre com crédito na tela. As fontes são a Wikimedia Commons, o Openverse, o Flickr Commons, museus de acervo aberto (Met, Art Institute of Chicago, Cleveland) e, para textura e ambientação, Pexels, Pixabay e Unsplash (`roteiro/BRIEFING-FUNDOS.md` diz quando usar cada uma). O que não tem busca automática (Mixkit, NASA, DVIDS, acervos nacionais, quadro de filme de arquivo) entra por `--registrar`, com a página de origem. A regra é uma só: toda imagem tem fonte, licença e página registradas, para o crédito sair em `npm run creditos`. Nunca baixe foto de busca de imagens, de site de notícia ou de rede social. Música e outras imagens só se o usuário fornecer o arquivo.
- O contorno dos continentes vem do Natural Earth (domínio público). Para fronteiras históricas, use `pack/historical-basemaps/geojson/world_<ano>.geojson` (GPL-3.0, trabalho em andamento: conferir).
- Voz e modelo do ElevenLabs em `narracao.config.json`. A chave vem da variável `ELEVENLABS_API_KEY`; nunca a escreva em arquivo.
- As fontes ficam dentro do projeto (`@fontsource`); o render não depende de internet.

## O pack

- **Skills** (`.claude/skills/`): Remotion oficial e, do motion-skills, mapa, explicativo, gráficos de dados e YouTube. Da casa: `documentary-hook-intelligence`, com o subagente `documentary-hook-analyst` em `.claude/agents/`.
- **Plugins** (`.claude/settings.json`): `lemo-opuscar` (66 estilos de cinema) e `hyperframes` (HTML que vira MP4).
- **Referências** em `pack/` (fora do git, só leitura): `vox-style-suite` (origem do kit de `src/vox/`), `ClaudeAnimationBase`, `PDoomVideo`, `functional-emotions-video` (método de capítulos com subagentes em paralelo), `opus-video-prompts`, `awesome-opus5-5-videos`, `motion-skills`, `historical-basemaps`.
