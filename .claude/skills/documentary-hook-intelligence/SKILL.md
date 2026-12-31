---
name: documentary-hook-intelligence
description: Inteligência editorial de ganchos do Documentary Creator. Use sempre que for planejar ou escrever o roteiro de um capítulo (plano, blocos, cena de abertura), avaliar ou reescrever o gancho de abertura de um vídeo, ou escolher os trechos de um capítulo que viram Shorts, Reels e TikToks ("cortes", "shorts", "os 5 melhores momentos", "gancho", "abertura fraca", "por que ninguém passa dos 30 segundos"). Também quando chegarem métricas de Shorts publicados para recalibrar os critérios. Não cuida de edição, render, legenda nem do vídeo vertical em si.
---

# Documentary Hook Intelligence

Um julgamento só, usado em três momentos: ao escrever o roteiro, ao abrir o vídeo e ao escolher os cortes. O objetivo não é viralizar. É fazer quem viu 40 segundos querer ver os 30 minutos, e fazer quem abriu o vídeo ficar.

A base é a lacuna de informação: a curiosidade aparece quando a pessoa percebe a distância entre o que já sabe e o que quer saber. Um bom gancho dá o bastante para a pessoa enxergar a lacuna e não dá o que a fecha.

## As duas regras que não se confundem

A abertura e o corte leem o mesmo capítulo com regras opostas.

- **Abertura (dentro do vídeo):** quem está ali já clicou. A abertura promete a resposta e diz quando ela vem. Pode mostrar o clímax de relance, desde que não o resolva.
- **Corte (fora do vídeo):** quem está ali não clicou em nada. O corte abre a pergunta, entrega uma parte de valor real e guarda a resposta. Se entregar a resposta, vira um bom Short que não leva ninguém ao documentário.

Nos dois casos, o que foi prometido tem de estar no vídeo. Gancho que o vídeo não cumpre é isca: derruba a retenção e a confiança no canal.

## Modo 1: roteiro

Vale para o plano e para cada bloco. O documentário vem primeiro: nada aqui autoriza inventar fato, exagerar ou torcer a ordem da história para render corte.

1. **Promessa do capítulo.** Antes de escrever, formule a pergunta central do capítulo em uma frase e a cena onde ela é respondida. Registre na tabela de `roteiro/PLANO.md` ou no topo do pedido de cada bloco. Sem promessa clara não há abertura nem corte bons.
2. **Laços abertos.** Abra uma pergunta e responda algumas cenas depois, não na frase seguinte. Mantenha um ou dois laços abertos por vez. Todo laço aberto fecha até o fim do capítulo (ou é passado de propósito ao capítulo seguinte, na última cena).
3. **Pontos de corte plantados.** Em cada bloco, uma ou duas cenas devem funcionar sozinhas: começam com lugar, data ou nome próprio (não com "ele", "isso", "depois da luta"), carregam uma das 12 categorias de `references/categorias.md` e terminam numa borda aberta, com a resposta na cena seguinte. É assim que o corte nasce pronto, em vez de ser garimpado depois.
4. **A cena antes da resposta.** A resposta de uma pergunta forte fica em cena separada da pergunta. Se pergunta e resposta dividem a mesma cena, não há onde cortar.
5. **Abertura por último.** A primeira cena do capítulo é escrita depois que os blocos existem, com o capítulo inteiro à vista (Modo 2). O que o bloco A entregar como primeira cena é rascunho.

Os autores de bloco indicam candidatos no campo `cortes` da entrega (ver `roteiro/BRIEFING-BLOCO.md`). São sugestões: quem decide é o Modo 3.

## Modo 2: abertura

Para a primeira cena de um capítulo ou vídeo avulso (antes do `titulo`).

1. Leia o capítulo inteiro. Liste os três momentos mais fortes e a promessa.
2. Escreva a abertura a partir do momento mais forte, não do começo cronológico: entre em cena (lugar, data, o que está em jogo), faça a pergunta e diga que a resposta está neste vídeo.
3. Dê nota pela tabela de abertura em `references/pontuacao.md`. Abaixo de 80, reescreva. Mostre a nota e o motivo de cada critério.
4. Limites da casa: a cena segue as regras de `CLAUDE.md` (60 a 110 palavras, anos no formato `[1951|...]`). A primeira frase tem até 12 palavras e já põe o espectador num lugar ou diante de um fato.

Capítulo já narrado: avalie e registre a nota, mas só reescreva se o usuário pedir, porque regravar custa narração e render.

## Modo 3: cortes

Entrada: `src/capitulos/capitulo-N.json` e, se houver, `capitulo-N.audio.json`. Saída: `roteiro/cortes/capitulo-N.json`.

1. **Leia tudo antes de escolher.** Contexto, desenvolvimento, clímax e desfecho. Anote a promessa e as cenas de desfecho (as que respondem a pergunta central).
2. **Levante candidatos** com as 12 categorias. Use também os `cortes` sugeridos pelos blocos, se existirem.
3. **Para cada candidato, escreva três coisas antes da nota:** o que o corte `revela`, o que `guarda` e em que cena o vídeo responde (`resposta_em`). Se não conseguir preencher `guarda`, o candidato é um bom trecho e um mau corte.
4. **Dê as notas** pela tabela de cortes em `references/pontuacao.md`, com as penalidades. Seja duro: nota alta para todo mundo não seleciona nada.
5. **Compare e escolha.** De três a cinco cortes com nota 80 ou mais, de categorias e momentos diferentes. Menos de três bons: entregue menos. De 70 a 79 vai para `reserva`. Registre em `descartados` os trechos fortes que ficaram de fora e o motivo.
6. **Limites.** O corte é definido por cenas (`de`, `ate`) e, se precisar começar ou terminar no meio de uma cena, por um trecho copiado da narração (`comeca`, `termina`). Nunca escreva segundos à mão: o script calcula.
7. **Contexto e chamada.** `contexto` é a linha que aparece na tela no primeiro segundo e situa quem caiu de paraquedas (até 10 palavras). `cta` puxa para o documentário pelo que foi guardado, não por "veja o vídeo completo".
8. **Valide:** `npm run cortes -- N`. Corrija todos os erros. O script grava início, fim e duração de cada corte a partir da narração gravada.
9. **Entregue** a tabela ao usuário e passe o arquivo ao gerador de vídeo vertical. `npm run cortes -- N --ffmpeg` mostra os comandos para recortar o MP4 do capítulo.

Formato do arquivo e um exemplo completo: `roteiro/cortes/capitulo-3.json`. Casos comentados da série: `references/exemplos.md`.

### Quem julga

Quem escreveu o capítulo tende a achar tudo bom. Em produção, dispare o subagente `documentary-hook-analyst` para os Modos 2 e 3: ele lê o capítulo pronto, sem ter participado da escrita, e devolve as notas.

## Quando chegam métricas

Leia `references/aprendizado.md`. Em resumo: registre o desempenho em `roteiro/cortes/desempenho.json`, compare com as notas dadas e ajuste os pesos e os exemplos, não os números de um vídeo só.

## Arquivos de apoio

- `references/categorias.md`: as 12 categorias, o que procurar e a armadilha de cada uma.
- `references/pontuacao.md`: tabela de cortes, tabela de abertura, penalidades, faixas.
- `references/exemplos.md`: cortes bons, cortes ruins e aberturas, tirados da série.
- `references/aprendizado.md`: seleção humana, métricas e recalibragem.
