# Pontuação

Os pesos são um ponto de partida, não uma fórmula validada. Eles mudam com o desempenho real do canal (ver `aprendizado.md`). Se mudar um peso aqui, mude também em `scripts/cortes.mjs` (constantes `CRITERIOS` e `CRITERIOS_ABERTURA`).

## Cortes (0 a 100)

| Campo em `notas` | Máximo | Pergunta que a nota responde |
| --- | --- | --- |
| `curiosidade` | 25 | Quem assiste termina querendo saber uma coisa específica? Qual? |
| `conversao` | 20 | Essa coisa está no documentário, e o corte deixa isso claro? |
| `inicio` | 15 | Os três primeiros segundos seguram quem não conhece o assunto? |
| `surpresa` | 10 | O espectador médio já sabia disso? |
| `relevancia` | 10 | O trecho é da espinha do capítulo ou é uma nota de rodapé? |
| `clareza` | 10 | Com a linha de `contexto`, dá para entender sem ter visto o resto? |
| `visual` | 5 | A cena tem o que mostrar (mapa, comparação, foto), ou é texto parado? |
| `cta` | 5 | A chamada sai naturalmente do que ficou guardado? |

Âncoras para os dois critérios que mais pesam:

- `curiosidade`: 22 a 25 quando o trecho para um passo antes de uma resposta que o espectador já quer; 15 a 20 quando abre uma pergunta clara, mas sem urgência; até 12 quando é interessante e fechado em si.
- `conversao`: 17 a 20 quando a resposta está na cena seguinte do vídeo; 12 a 16 quando está no capítulo, mais longe; até 8 quando o trecho se resolve sozinho.

### Penalidades

Cada uma entra em `penalidades` com `motivo` e `pontos`. A nota final é a soma das notas menos as penalidades.

| Motivo | Pontos |
| --- | --- |
| Entrega parte do desfecho do capítulo | 10 a 25 |
| Repete o momento ou o assunto de outro corte escolhido | 10 a 20 |
| Precisa de contexto que a linha de `contexto` não resolve | 5 a 15 |
| Fica mais forte do que a fonte sustenta quando isolado | 10 a 30 |
| Começa com conector ou pronome e não há `comeca` que resolva | 5 |
| Passa de 60 segundos | 5 |

Dois casos não são penalidade, são eliminação: o trecho contém a cena de desfecho inteira, ou o que ele promete não é respondido no vídeo. O script recusa os dois.

### Faixas

- 90 a 100: prioritário.
- 80 a 89: selecionado.
- 70 a 79: `reserva`.
- Abaixo de 70: `descartados`, com o motivo.

Duração: de 25 a 60 segundos é o alvo. Abaixo de 15 o script recusa; acima de 90 avisa.

## Abertura (0 a 100)

| Campo em `notas` | Máximo | Pergunta que a nota responde |
| --- | --- | --- |
| `promessa` | 25 | Dá para dizer, em uma frase, o que este vídeo vai responder? |
| `primeira_frase` | 20 | Até 12 palavras, concreta, já num lugar ou diante de um fato? |
| `lacuna` | 20 | Abre uma pergunta que só o vídeo fecha? |
| `aposta` | 15 | Fica claro por que isso importa, o que alguém pode ganhar ou perder? |
| `honestidade` | 10 | O capítulo cumpre exatamente o que a abertura promete? |
| `ponte` | 10 | A última frase entrega o espectador ao começo da história? |

Abaixo de 80, reescreva. `honestidade` abaixo de 8 reprova a abertura, seja qual for a soma.

Diferença para o corte: a abertura pode citar o clímax (o estádio cheio, a luta marcada), porque a função dela é prometer. Ela só não pode contar como termina.
