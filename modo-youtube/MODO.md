# Modo "Vídeo do YouTube"

Produz vídeos do LATITUDE ZERO pelo [PROTOCOLO.md](PROTOCOLO.md). O motor normal faz o roteiro, a narração e as cenas. Este modo acrescenta uma camada por cima: planos rápidos, satélite, tipografia, som, inscrição e tela final. O fluxo normal do projeto não carrega nada daqui.

Se `modo-youtube/node_modules/` não existir, rode `bash modo-youtube/instalar.sh`.

## Do tema ao MP4

1. **Promessa.** Escreva título, ideia de thumbnail, pergunta central e a resposta que o vídeo entrega. Os três primeiros têm de dizer a mesma coisa que os 30 segundos iniciais.
2. **Pesquisa e roteiro.** Siga o `CLAUDE.md` para pesquisa, fontes e formato, em `src/capitulos/capitulo-N.json` (N a partir de 202, `semNumero: true`, `"tema": "latitude"`). Não registre em `src/capitulos/index.ts`. O protocolo muda isto:
   - A fala começa no gancho, sem saudação. Pergunta, contradição ou fato forte até 7 s; promessa até 30 s; primeira informação de valor logo em seguida.
   - Um microgancho a cada 30 a 60 s. Toda pergunta aberta é respondida.
   - Cenas de 40 a 80 palavras. A cena `titulo` é opcional: no máximo 3 s.
   - Se couber na narrativa, um convite falado para se inscrever entre 45% e 65%, ligado ao assunto. Nunca em cima de tensão ou revelação.
   - A penúltima cena entrega a resposta central. A última, `encerramento`, puxa o próximo documentário em até 15 s de fala: ela roda sobre a tela final.
   - Corte a cena que não informa, desperta curiosidade, mostra evidência, emociona nem avança a história.
3. **Edição.** Crie `modo-youtube/videos/N.json` no formato de `modo-youtube/tipos.ts` e registre em `modo-youtube/videos/index.ts`. `videos/201.json` é o exemplo.
   - Busque imagens com `node modo-youtube/scripts/imagens.mjs --buscar "termos"` (`--video` para vídeo) e baixe com `imagens.mjs N`. Cada imagem mostra algo que a fala cita.
   - Alterne os tipos: `imagem`, `video`, `documento`, `satelite`, `tipografia`, `numero`, `tamanho`, e as cenas do motor (mapa, linha do tempo, tabela). Referência: algo novo a cada 3 a 7 s, linguagem diferente a cada 15 a 30 s.
   - Deixe a cena do motor respirar quando ela traz lista, comparação ou linha do tempo.
4. **Conferência.** `node modo-youtube/scripts/protocolo.mjs N` (com `--tempos`, mostra a linha do tempo). Antes da narração os tempos são estimados. Corrija todo ERRO e decida cada aviso.
5. **Rascunho.** Veja um quadro de cada plano antes de gastar narração:
   `npx remotion still modo-youtube/entrada.tsx youtube-N out/q.png --frame=F --gl=swangle`
6. **Narração.** `npm run narrar -- N --custo` e depois `npm run narrar -- N`. Rode a conferência de novo, agora com os tempos reais.
7. **Render.** `bash modo-youtube/render.sh N`, em segundo plano. Sem `--gl=swangle` o mapa de satélite não abre na nuvem.
8. **Controle de qualidade.** Percorra a seção 8 do protocolo com uma folha de quadros do MP4 e diga ao usuário o que não pôde conferir, como a pronúncia ouvida.
9. **Entrega.** MP4, legenda `.srt` (`node scripts/legenda.mjs N out/youtube-N.srt`), título, ideia de thumbnail e a legenda do post (com os créditos das músicas) seguida do final padrão do canal. No YouTube Studio, a tela final entra nos últimos 20 s: um vídeo em cada moldura e a inscrição no círculo.

## Som

- Os efeitos (`impacto`, `transicao`, `subida`, `clique`, `papel`) e a base `tensao.mp3` são sintetizados por `scripts/sons.sh`: não têm dono.
- Música: `node modo-youtube/scripts/musica.mjs --lista` mostra 8 faixas de Kevin MacLeod (incompetech.com) por clima. No campo `trilha`, use `youtube/musicas/<nome>.mp3` com `de` e `ate`, e troque de faixa quando a história muda de fase, crescendo até o clímax. `musica.mjs N` baixa.
- A licença é CC BY 4.0: livre para monetizar, mas o crédito na descrição é obrigatório. Cole a saída de `musica.mjs N --creditos` na legenda do post, antes do final padrão. Sem ele, o YouTube pode acusar direitos autorais.
- Outra música, só arquivo que o usuário forneceu ou faixa com licença conferida na página do autor. Se um download falhar, use `youtube/sons/tensao.mp3`.
- A trilha baixa sozinha sob a voz. `silencios` a corta por alguns segundos antes de uma revelação.

## Imagens

- Wikimedia Commons com licença livre, sempre com crédito na tela. Satélite: `nasa` (domínio público, continentes e países) e `sentinel` (CC BY 4.0, regiões e cidades). Num plano, a câmera muda no máximo 1 nível de zoom.
- Material jornalístico licenciado ou imagem gerada por IA entra só se o usuário fornecer ou pedir. Anote em `imagens.json`; com `"ia": true` a tela mostra "Reconstituição gerada por IA".

## Idiomas

O usuário decidiu produzir só em português. A seção 7 do protocolo (inglês e espanhol) está desligada até ele mudar de ideia, e o código ainda não faz os outros idiomas.

## Depois de publicar

Quando o usuário mandar os dados do YouTube Studio (retenção, CTR, quedas e picos), rode `protocolo.mjs N --tempos` e diga qual cena ou plano estava na tela em cada queda e pico. Registre o que aprendeu em `modo-youtube/APRENDIZADOS.md`, sem dados pessoais nem receita, e leia esse arquivo antes do roteiro seguinte.
