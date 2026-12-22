// Deixa os scripts do Node lerem os .ts do projeto, que importam sem extensão.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

registerHooks({
  resolve(pedido, contexto, seguir) {
    if (pedido.startsWith(".") && !/\.\w+$/.test(pedido)) {
      const alvo = new URL(`${pedido}.ts`, contexto.parentURL);
      if (existsSync(fileURLToPath(alvo))) return seguir(alvo.href, contexto);
    }
    return seguir(pedido, contexto);
  },
});
