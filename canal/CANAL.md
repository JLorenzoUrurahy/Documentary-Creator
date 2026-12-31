# Latitude Zero: como o canal é produzido aqui

Canal de documentários sem apresentador: "documentários sobre o mundo real". Este arquivo é o que o Claude lê antes de fazer um episódio. O catálogo dos 200 temas está em `canal/catalogo.json` (`npm run catalogo`).

## Formato

- Episódio de 8 a 15 minutos (cerca de 1.200 a 2.200 palavras, 16 a 28 cenas), 1920x1080 a 30 quadros por segundo. Para 4K, renderize com `--scale=2`.
- Três episódios por semana e dois ou três Shorts por episódio.
- Narração no ElevenLabs, original em português do Brasil, com versões em inglês e espanhol.
- Visual do tema `latitude`: fundo quase preto, vermelho e branco; mapas, documentos e murais em papel claro.
- Um vídeo só no YouTube, com o áudio original em português e faixas de áudio em inglês e espanhol. Por isso os três idiomas dividem a mesma linha do tempo.

## Estrutura de um episódio

| Trecho (12 min) | O que tem | Cenas que servem |
| --- | --- | --- |
| 0:00 a 0:20 | Gancho: o fato mais forte e a pergunta do título | `dossie`, `numero`, `atlas` |
| 0:20 a 0:25 | `titulo` (5 s, sem narração) | `titulo` |
| até 2:00 | Contexto: onde, quem, quanto | `atlas`, `numero`, `cartao` |
| até 5:00 | Origens: como chegou a esse ponto | `linha`, `mural`, `perfil` |
| até 8:30 | Evidências: documentos, números, mapas | `dossie`, `mural`, `tabela`, `comparacao` |
| até 11:00 | Consequências: o que muda e para quem | `atlas`, `comparacao`, `cartao` |
| até 12:00 | Resposta à pergunta do título e gancho para o próximo | `encerramento` |

Ponha `"marco": "..."` na primeira cena de cada trecho: vira capítulo na descrição do YouTube. São necessários pelo menos três, e o primeiro fica em 0:00.

## Ganchos

O critério de gancho é o da skill `documentary-hook-intelligence`: promessa do episódio numa frase, laços abertos que fecham algumas cenas depois, cenas que funcionam sozinhas e terminam em borda aberta (é delas que saem os Shorts) e a primeira cena escrita por último, com nota 80 ou mais na tabela de abertura. A abertura promete a resposta; o corte guarda a resposta.

## Regras editoriais

- Todo fato sai de fonte que você abriu. As fontes vão em `fontes` e aparecem na descrição.
- Fato e hipótese ficam separados na narração: "os documentos mostram", "segundo fulano", "não há registro de".
- Onde as fontes divergem, a narração dá as duas versões e diz quem afirma cada uma.
- Sem sensacionalismo: o título pergunta ou afirma o que o vídeo prova. Nada de "ninguém te contou".
- O que não deu para confirmar não entra na narração e vai para `conferir`.
- Em pessoas vivas, crimes e acusações: só o que está em sentença, documento oficial ou reportagem assinada, com atribuição.
- Documento refeito em cena (`dossie`) leva o rodapé "reconstituição gráfica" e a fonte: o tipo já põe.

## Tipos de cena do canal

| Tipo | Quando usar |
| --- | --- |
| `atlas` | Mapa gravado em papel: países pintados, rotas, cidades, câmera que se move. Os nomes em `paises[].nome` são os do Natural Earth, em inglês (`validar.mjs` confere); o que aparece na tela é `rotulo`. |
| `mural` | Mural de investigação: fotos de uso livre (`foto`, nome do arquivo no Commons), manchetes, bilhetes, alfinetes e fio vermelho. Até 5 peças. |
| `dossie` | Documento datilografado com carimbo e tarjas. Até 9 linhas de 58 letras. `tarja` cobre um trecho da linha. |
| `numero` | Um número grande em letras recortadas, com legenda, itens e fonte. |

Os tipos antigos (`mapa`, `cidade`, `cartao`, `comparacao`, `perfil`, `linha`, `linhagem`, `citacao`, `tabela`, `etapas`, `esquema`...) continuam valendo no tema `latitude`. Nunca mais de duas cenas seguidas do mesmo tipo. O campo `cenas` de cada pilar no catálogo sugere os tipos que combinam com ele.

## Arquivos de um episódio

Os episódios do canal começam no número 201.

- `src/capitulos/capitulo-201.json`: o original, com `"tema": "latitude"`, `"semNumero": true`, `"idioma": "pt"`, `catalogo` (código do tema), `pilar`, `youtube` (três títulos de até 60 letras, descrição, tags), `miniatura` (texto de até 5 palavras, `destaque`, `fundo`, `selo`) e `cortes` (os Shorts; quem preenche é `registrar.mjs`, a partir de `roteiro/cortes/capitulo-201.json`).
- `src/capitulos/capitulo-201-en.json` e `capitulo-201-es.json`: as versões. Mesmas cenas, mesmos ids e tipos; muda o texto. Anos em inglês e espanhol vão em algarismos, sem `[ano|por extenso]`.
- `node scripts/registrar.mjs` cria as composições: `capitulo-201` (com legenda na tela), `limpo-201` (sem legenda, para subir com SRT), `corte-201-a` (Short 1080x1920), `capa-201-a|b|c` (miniaturas 1280x720), e as mesmas com `-en` e `-es`.

## Passo a passo

1. Escolha o tema: `npm run catalogo` mostra a fila de prioridades. Pesquise e anote as fontes.
2. Escreva o `capitulo-N.json` em português. `node scripts/registrar.mjs`, `npm run fundos -- N`, `node scripts/validar.mjs N`.
3. `npm run lint` e `bash scripts/rascunho.sh N <pasta>`: olhe a folha de quadros e corrija.
4. `npm run narrar -- N` (antes, `--custo`).
5. Cortes: dispare o subagente `documentary-hook-analyst` com o número do episódio. Ele dá nota à abertura e grava `roteiro/cortes/capitulo-N.json`; `npm run cortes -- N` confere. `node scripts/registrar.mjs` copia os cortes escolhidos para o campo `cortes` do episódio e cria as composições `corte-N-<id>` (Short em pé, com `contexto`, título, legenda palavra por palavra e chamada). Se o episódio render menos de três cortes bons, entregue menos.
6. Traduza para `N-en` e `N-es`, incluindo `titulo`, `contexto` e `chamada` de cada corte (o `registrar.mjs` avisa os que faltam e mantém os já traduzidos). `comeca` e `termina` só aparam o corte no idioma original; nas versões o Short fica com as cenas inteiras. A tradução tem de ser enxuta: a fala de uma dublagem pode ser acelerada em até 12% para caber na cena do original; acima disso a cena estica e sobra silêncio no português. `validar.mjs N-en` avisa as cenas longas. Narre as duas.
7. Renderize para `out/episodio-N/`: `capitulo-N`, os `corte-N-*`, as `capa-N-*` (`npx remotion still`).
8. `npm run dublagem -- N-en out/episodio-N/faixa-en.m4a` (e `-es`): as faixas de áudio para o mesmo vídeo.
9. `npm run youtube -- N`: grava em `canal/episodios/N/` os títulos, a descrição com capítulos, fontes e créditos, as tags e a legenda SRT de cada idioma.
10. `npm run creditos -- N` e confira as imagens sem origem registrada.
11. `npm run catalogo -- 01.02 pronto N` marca o tema.

## Imagens

Só imagens trazidas ou registradas por `npm run fundos` (Wikimedia Commons, Openverse, Flickr Commons, museus de acervo aberto e, para ambientação, bancos de imagem; ver `roteiro/BRIEFING-FUNDOS.md`), com licença conferida e crédito na tela, e as de `npm run fotos`. Foto de banco de imagens nunca ilustra um fato específico. Fontes que costumam ter material em domínio público e estão no Commons: forças armadas e agências dos EUA (NASA, USAF, NARA, Library of Congress), arquivos nacionais e fotos antigas. Vídeo de arquivo e música só entram se o dono do canal fornecer o arquivo.

## Vozes

Em `narracao.config.json`. O português usa a voz do canal. Inglês e espanhol estão em `idiomas`, com `speed` 1.1. A voz do espanhol é provisória (uma voz multilíngue de sotaque inglês): troque por uma voz nativa quando houver.

## De onde vem o visual

Os tipos `atlas`, `mural`, `dossie` e `numero` usam o kit do [vox-style-suite](https://github.com/mrgoraya/vox-style-suite), de Mehran Rasheed (licença MIT), copiado para `src/vox/` e adaptado às cores do canal. Os efeitos sonoros de `public/vox/sfx/` vêm do mesmo kit.
