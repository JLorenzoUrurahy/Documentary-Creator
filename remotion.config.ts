/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// three.js (cena "cidade") precisa de WebGL; "swangle" desenha por software e
// funciona também sem placa de vídeo (nuvem). Com placa, "angle" é mais rápido.
Config.setChromiumOpenGlRenderer("swangle");
Config.setDefaultPremountInSeconds(2);
