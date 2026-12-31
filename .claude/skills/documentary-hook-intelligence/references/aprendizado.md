# Como esta inteligência melhora

Não há treino de modelo aqui. O que muda com o tempo são três coisas escritas: os exemplos (`exemplos.md`), os pesos (`pontuacao.md`) e o histórico (`roteiro/cortes/desempenho.json`).

## 1. Seleção humana

Quando o usuário trocar, cortar ou reprovar um corte proposto:

1. Registre em `desempenho.json`, na lista `correcoes`: capítulo, corte, o que ele decidiu e o motivo nas palavras dele.
2. Se o motivo ensina uma regra (e não só um gosto daquele dia), acrescente o caso em `exemplos.md`.
3. Depois de cinco correções ou mais, releia todas juntas. Se apontam para o mesmo critério, mude o peso ou a âncora em `pontuacao.md`.

Para calibrar de saída, o caminho mais barato é o usuário marcar, em dois ou três capítulos prontos, os cortes que ele mesmo faria, sem ver a seleção do agente. A diferença entre as duas listas vira exemplo.

## 2. Métricas dos Shorts publicados

Registre cada Short em `publicados`, com o que o YouTube Studio der:

```json
{
  "capitulo": 3,
  "corte": "c3-kimura-braco",
  "nota": 93,
  "categoria": "cliffhanger",
  "publicado_em": "2027-01-15",
  "plataforma": "shorts",
  "visualizacoes": 0,
  "ficaram_ate_o_fim_pct": 0,
  "assistiram_vs_deslizaram_pct": 0,
  "compartilhamentos": 0,
  "inscritos": 0,
  "cliques_no_video_completo": null
}
```

O que cada número diz sobre os critérios:

| Métrica | Critério que ela testa |
| --- | --- |
| Assistiram em vez de deslizar | `inicio` e a linha de `contexto` |
| Ficaram até o fim | `clareza` e `curiosidade` |
| Compartilhamentos | `surpresa` |
| Inscritos e cliques no vídeo completo | `conversao` e `cta` |

No YouTube, vincule o capítulo como vídeo relacionado do Short: é o único caminho clicável do Short para o documentário, e é o que torna a conversão mensurável.

## 3. Recalibragem

Só com dez Shorts publicados ou mais, e nunca por causa de um vídeo só:

1. Ordene os publicados pela nota dada e pela métrica de conversão. Se as duas ordens discordam muito, a tabela está medindo a coisa errada.
2. Procure o padrão: uma categoria que sempre rende acima da nota, um critério com nota alta em cortes que ninguém vê até o fim.
3. Mude um peso por vez em `pontuacao.md` e em `scripts/cortes.mjs`, e anote em `desempenho.json`, na lista `ajustes`, o que mudou e por quê.
4. Guarde dois ou três capítulos fora da calibragem para conferir se a mudança melhora a seleção neles também.

Visualização sozinha não é o alvo. Um corte com muita visualização e nenhum inscrito está fazendo o trabalho de um Short comum, não o de um gancho para o documentário.
