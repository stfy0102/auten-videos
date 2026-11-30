import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Paleta (referencias/identidade.md)
export const COR = {
  marrom: "#1F1714",
  creme: "#F3EFE8",
  areia: "#E2D9CA",
  salvia: "#B4B9B4",
  azul: "#CBD8E2",
} as const;

// Fontes antigas (usadas só nas prévias Teste-A/B/C e Editorial-v2)
// O arquivo da Archivo já é a versão expandida (largura 125).
export const FONTE_TITULO = "Archivo Expandida";
export const FONTE_LEGENDA = "Inter Tight";

loadFont({
  family: FONTE_TITULO,
  url: staticFile("fonts/Archivo.woff2"),
  weight: "400 800",
});
loadFont({
  family: FONTE_LEGENDA,
  url: staticFile("fonts/InterTight.woff2"),
  weight: "400 800",
});

// Fontes atuais (escolhidas depois da Editorial v2)
// Texto e títulos: Instrument Serif (só peso regular, com itálico)
// Capa, abertura e grandes destaques: Nanum Pen Script (handmade, traço de caneta)
export const FONTE_TEXTO = "Instrument Serif";
export const FONTE_MAO = "Nanum Pen Script";

loadFont({ family: FONTE_TEXTO, url: staticFile("fonts/InstrumentSerif.woff2"), style: "normal" });
loadFont({ family: FONTE_TEXTO, url: staticFile("fonts/InstrumentSerif-Italic.woff2"), style: "italic" });
loadFont({ family: FONTE_MAO, url: staticFile("fonts/NanumPenScript.woff2") });
