// Converte os momentos da edição (cena + trecho falado) em quadros.
import {
  montarLinhaDoTempo,
  palavrasDaCena,
  segundoDoTrecho,
} from "../src/motor/tempo";
import type { AudioCapitulo, Capitulo } from "../src/tipos";
import type { EdicaoYoutube, Momento, Plano } from "./tipos";

// Os últimos 20 segundos são da tela final do YouTube.
export const TELA_FINAL = 20;
const PLANO_PADRAO = 5;

export type PlanoNoTempo = { plano: Plano; cena: string; inicio: number; duracao: number };

export const montarEdicao = (
  capitulo: Capitulo,
  audio: AudioCapitulo,
  edicao: EdicaoYoutube,
  fps: number,
) => {
  const { trechos, total: totalDoCapitulo } = montarLinhaDoTempo(capitulo, audio, fps);
  const porId = new Map(trechos.map((t) => [t.cena.id, t]));
  const palavras = new Map(
    trechos.map((t) => [t.cena.id, palavrasDaCena(t.cena, audio)]),
  );

  const quadroDe = ({ cena, quando }: Momento) => {
    const trecho = porId.get(cena);
    if (!trecho) {
      throw new Error(`A edição cita a cena "${cena}", que não existe no capítulo.`);
    }
    if (!quando) {
      return trecho.inicio;
    }
    const segundo = segundoDoTrecho(palavras.get(cena) ?? [], quando);
    if (segundo === null) {
      throw new Error(`Cena ${cena}: "${quando}" não está na narração.`);
    }
    return trecho.inicio + Math.round(segundo * fps);
  };

  // A última cena roda por baixo da tela final. Se for curta, o vídeo se
  // estende até completar os 20 segundos.
  const ultima = trechos[trechos.length - 1];
  const tela = TELA_FINAL * fps;
  const total = totalDoCapitulo + Math.max(0, tela - ultima.duracao);
  const inicioTelaFinal = total - tela;

  const planos: PlanoNoTempo[] = [];
  for (const [cena, lista] of Object.entries(edicao.planos)) {
    const trecho = porId.get(cena);
    if (!trecho) {
      throw new Error(`"planos" cita a cena "${cena}", que não existe no capítulo.`);
    }
    const inicios = lista.map((p) => quadroDe({ cena, quando: p.quando }));
    lista.forEach((plano, n) => {
      const fim = Math.min(
        inicios[n + 1] ?? Infinity,
        inicios[n] + Math.round((plano.segundos ?? PLANO_PADRAO) * fps),
        trecho.inicio + trecho.duracao,
        inicioTelaFinal,
      );
      if (fim <= inicios[n]) {
        throw new Error(`Cena ${cena}: o plano ${n + 1} está fora de ordem.`);
      }
      planos.push({ plano, cena, inicio: inicios[n], duracao: fim - inicios[n] });
    });
  }
  planos.sort((a, b) => a.inicio - b.inicio);

  // Trechos com fala, em quadros, para baixar a trilha sob a voz.
  const falas: [number, number][] = [];
  for (const t of trechos) {
    for (const w of palavras.get(t.cena.id) ?? []) {
      const i = t.inicio + w.i * fps;
      const f = t.inicio + w.f * fps;
      const ultimaFala = falas[falas.length - 1];
      if (ultimaFala && i - ultimaFala[1] < fps * 0.6) {
        ultimaFala[1] = f;
      } else {
        falas.push([i, f]);
      }
    }
  }
  return { trechos, porId, palavras, quadroDe, planos, falas, total, inicioTelaFinal };
};

export type Montagem = ReturnType<typeof montarEdicao>;
