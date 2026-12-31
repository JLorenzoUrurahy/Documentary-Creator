// Gerado por scripts/registrar.mjs. Não edite à mão.
import type { PropsCapitulo } from "../motor/Capitulo";
import { encaixar } from "../motor/tempo";
import type { AudioCapitulo, Capitulo } from "../tipos";
import capitulo201 from "./capitulo-201.json";
import audio201 from "./capitulo-201.audio.json";
import capitulo201_en from "./capitulo-201-en.json";
import audio201_en from "./capitulo-201-en.audio.json";
import capitulo201_es from "./capitulo-201-es.json";
import audio201_es from "./capitulo-201-es.audio.json";
import capitulo202 from "./capitulo-202.json";
import audio202 from "./capitulo-202.audio.json";

// Os idiomas de um episódio dividem a linha do tempo do original (ver
// encaixar em src/motor/tempo.ts). "original": o arquivo sem sufixo.
export const canal: (PropsCapitulo & { original: boolean })[] = [
  { capitulo: capitulo201 as Capitulo, audio: encaixar(audio201 as AudioCapitulo, null, [audio201_en as AudioCapitulo, audio201_es as AudioCapitulo]), original: true },
  { capitulo: capitulo201_en as Capitulo, audio: encaixar(audio201_en as AudioCapitulo, audio201 as AudioCapitulo, [audio201_es as AudioCapitulo]), original: false },
  { capitulo: capitulo201_es as Capitulo, audio: encaixar(audio201_es as AudioCapitulo, audio201 as AudioCapitulo, [audio201_en as AudioCapitulo]), original: false },
  { capitulo: capitulo202 as Capitulo, audio: encaixar(audio202 as AudioCapitulo, null, []), original: true },
];
