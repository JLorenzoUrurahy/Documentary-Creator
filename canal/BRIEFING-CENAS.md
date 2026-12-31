# Como transformar um roteiro pronto em cenas

O dono do canal entrega o roteiro de narração já escrito (`canal/roteiros/EPnn_*.md`). Você vai transformar ALGUNS SEGMENTOS dele em cenas do vídeo: decide o visual de cada trecho, sincroniza os elementos com a fala e escolhe as imagens de uso livre. Outros segmentos são feitos por outras pessoas ao mesmo tempo: fique nos seus.

## Leia antes

- `canal/CANAL.md` e, em `CLAUDE.md`, as seções "Como escrever um capítulo" e "Canal Latitude Zero".
- `src/tipos.ts`: formato exato de cada tipo de cena.
- `src/capitulos/capitulo-201.json`: episódio pronto do canal (veja `dossie`, `numero`, `atlas`, `mural`, `cartao`, `linha`).
- O roteiro inteiro, incluindo "Direção audiovisual por segmento" e "Matriz de evidências": a direção diz o que o dono quer ver em cada segmento.
- `roteiro/BRIEFING-FUNDOS.md`: como escolher as imagens.

## O texto é do dono: não reescreva

- A narração de cada cena é o texto do roteiro, palavra por palavra e na ordem. Não corte, não resuma, não acrescente frase.
- Só o que você muda: anos viram `[2021|dois mil e vinte e um]`; nomes e siglas difíceis ganham a forma falada (`[SIGAR|Sígar]`, `[Kabul|Cabul]`, `[Hindu Kush|Rindu Cuch]`); um espaço só entre palavras, sem quebra de linha.
- Cada cena tem de 55 a 110 palavras. Parágrafo maior que isso é dividido entre duas cenas, sempre em fim de frase. Parágrafos curtos do mesmo segmento se juntam numa cena. Nunca junte texto de segmentos diferentes.
- Se achar erro de fato, ambiguidade ou frase que as fontes do roteiro não sustentam, não corrija: anote em `conferir`.

## Cenas

- A primeira cena de cada segmento leva `"marco": "<título do segmento>"` (vira capítulo no YouTube).
- `id`: a letra do seu bloco, dois dígitos e uma palavra (`b03-hindu-kush`). `ano` (número) só quando a cena fala de um ano específico.
- Tipos do canal: `atlas`, `mural`, `dossie`, `numero`. Tipos gerais: `cartao`, `comparacao`, `linha`, `citacao`, `perfil`, `mapa`, `tabela`, `etapas`, `esquema`, `lista`, `pergunta`. Não use `titulo`, `abertura`, `capa` nem `encerramento` (quem monta o episódio põe). Nunca mais de duas cenas seguidas do mesmo tipo, e varie: um bloco de 10 cenas usa pelo menos 5 tipos.
- O roteiro do canal é analítico. O visual tem de dar corpo ao raciocínio: mapa quando fala de lugar, linha do tempo quando fala de datas, `comparacao` quando opõe duas ideias, `etapas` ou `esquema` quando descreve um mecanismo, `dossie` quando cita um relatório, `mural` quando há fotos do assunto, `cartao` com `fundo` quando é reflexão.
- Todo item, lugar, país, evento, linha e peça tem `quando`: trecho de 2 a 4 palavras copiado EXATAMENTE da narração da própria cena, na forma mostrada (para `[1979|...]` o trecho usa `1979`). Os `quando` seguem a ordem da fala e se espalham pela cena inteira, não só pelo começo.
- Texto na tela é curto e não repete a narração por extenso: itens de até 9 palavras, títulos de até 6.
- Nada de número, data, nome ou citação na tela que não esteja na narração ou nas fontes do roteiro. `citacao` só com citação real e fonte. `dossie` só para documento que existe (as linhas resumem o que ele diz, sem fingir o original; a cena já sai marcada como reconstituição).
- `atlas`: `paises[].nome` é o nome do país no Natural Earth, em inglês (`Afghanistan`, `Pakistan`, `Iran`...), e `rotulo` o que aparece. Coordenadas `[longitude, latitude]`. Em `vista` e `ate`, escala 1 = mundo, 3 = um continente, 6 = uma região, 9 = um país médio.
- Sem posicionamento militar, setas táticas ou imagem sensacionalista quando a direção do roteiro pedir assim.

## Imagens

- Em cenas `cartao`, `comparacao`, `linha`, `citacao` e `lista`, preencha `fundo` quando houver imagem boa. Em `mural`, cada `foto`.
- Busque com `node scripts/fundos.mjs --buscar "termos" 8` (Commons) e `--fonte todas`. Confira cada escolha com `node scripts/fundos.mjs --conferir "<identificador>"`: só entra o que responder SERVE. Não baixe nada.
- Preferência: imagem do próprio fato ou lugar; depois imagem de época do mesmo assunto; por último ambientação. Foto de banco de imagens nunca ilustra um fato específico. Sem imagem boa, deixe sem `fundo`.
- Não repita a mesma imagem no bloco.

## Entrega

Grave o arquivo pedido com exatamente este formato:

```json
{ "cenas": [ ... ], "conferir": [ "..." ], "cortes": [ { "de": "b04-...", "ate": "b04-...", "categoria": "cliffhanger", "guarda": "o que fica sem resposta", "resposta_em": "b05-..." } ] }
```

`cortes`: um ou dois trechos do seu bloco que funcionariam como Short (categorias em `.claude/skills/documentary-hook-intelligence/references/categorias.md`). Se nenhum servir, lista vazia.

Valide com `node scripts/validar.mjs <seu arquivo>` e corrija todos os erros e avisos. Confira que o texto das narrações, tirando as marcações `[a|b]`, é igual ao do roteiro. Não edite nenhum outro arquivo do repositório e não faça commit. Resposta final curta: número de cenas, total de palavras, tipos usados, imagens escolhidas e os pontos de `conferir`.
