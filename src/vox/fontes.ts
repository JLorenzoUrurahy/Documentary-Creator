// Fontes do kit (todas OFL ou Apache-2.0), dentro do projeto: o render não
// depende de internet. No kit original vinham de @remotion/google-fonts.
import { loadFont } from "@remotion/fonts";
import caslon400 from "@fontsource/libre-caslon-text/files/libre-caslon-text-latin-400-normal.woff2";
import caslon700 from "@fontsource/libre-caslon-text/files/libre-caslon-text-latin-700-normal.woff2";
import caslon400i from "@fontsource/libre-caslon-text/files/libre-caslon-text-latin-400-italic.woff2";
import courier400 from "@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2";
import courier700 from "@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff2";
import marker from "@fontsource/permanent-marker/files/permanent-marker-latin-400-normal.woff2";
import archivo from "@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2";
import abril from "@fontsource/abril-fatface/files/abril-fatface-latin-400-normal.woff2";
import anton from "@fontsource/anton/files/anton-latin-400-normal.woff2";
import bodoni500 from "@fontsource/bodoni-moda/files/bodoni-moda-latin-500-normal.woff2";
import bodoni800 from "@fontsource/bodoni-moda/files/bodoni-moda-latin-800-normal.woff2";
import bodoni500i from "@fontsource/bodoni-moda/files/bodoni-moda-latin-500-italic.woff2";

const lista: [string, string, string, string][] = [
  ["Libre Caslon Text", "400", "normal", caslon400],
  ["Libre Caslon Text", "700", "normal", caslon700],
  ["Libre Caslon Text", "400", "italic", caslon400i],
  ["Courier Prime", "400", "normal", courier400],
  ["Courier Prime", "700", "normal", courier700],
  ["Permanent Marker", "400", "normal", marker],
  ["Archivo Black", "400", "normal", archivo],
  ["Abril Fatface", "400", "normal", abril],
  ["Anton", "400", "normal", anton],
  ["Bodoni Moda", "500", "normal", bodoni500],
  ["Bodoni Moda", "800", "normal", bodoni800],
  ["Bodoni Moda", "500", "italic", bodoni500i],
];
lista.forEach(([family, weight, style, url]) => {
  loadFont({ family, weight, style, url, format: "woff2" });
});

export const CASLON = "Libre Caslon Text";
export const COURIER = "Courier Prime";
export const MARKER = "Permanent Marker";
export const ARCHIVO = "Archivo Black";
export const ABRIL = "Abril Fatface";
export const ANTON = "Anton";
export const BODONI = "Bodoni Moda";
