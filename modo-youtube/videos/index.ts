// Vídeos do modo. Para cada um: roteiro e narração em src/capitulos/ (sem
// registrar em src/capitulos/index.ts) e a edição aqui, em N.json.
import type { AudioCapitulo, Capitulo } from "../../src/tipos";
import type { EdicaoYoutube } from "../tipos";
import type { PropsYoutube } from "../VideoYoutube";
import capitulo201 from "../../src/capitulos/capitulo-201.json";
import audio201 from "../../src/capitulos/capitulo-201.audio.json";
import edicao201 from "./201.json";

export const videos: PropsYoutube[] = [
  {
    capitulo: capitulo201 as Capitulo,
    audio: audio201 as AudioCapitulo,
    edicao: edicao201 as unknown as EdicaoYoutube,
  },
];
