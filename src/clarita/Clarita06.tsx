// Vídeo 06 · Clarita Atelier · manifesto (estrutura da referência Hotel Humano):
// "bem-vinda ao" digitando + símbolo que abre no logo → frases aparecendo uma a uma →
// fotos voam das bordas e formam uma pilha → as fotos saem e revelam o símbolo → fecho com o @.
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Composition, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const FPS = 30;
const W = 1080;
const f = (s: number) => Math.round(s * FPS);
const a = (n: string) => staticFile(`assets/06-clarita-manifesto/${n}`);
const AMEIXA = "#5A2D57";
const CREME = "#F2EDE1";
/** @ do Instagram no fecho. Vazio = o fecho mostra só o símbolo. */
const INSTAGRAM = "";

loadFont({ family: "Raleway", url: staticFile("fonts/Raleway-normal.woff2"), weight: "400 500" });

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const caixa: React.CSSProperties = { fontFamily: "Raleway", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.2em", color: AMEIXA, whiteSpace: "nowrap" };

// ---------------------------------------------------------------- tempos (segundos)
const T = {
  digita: 0.2, simbolo: 0.75, logo: 1.6, somem: 2.75,
  frases: [3.0, 3.5, 4.0, 4.45, 4.9, 5.4],
  fotos: 6.0, pilha: 8.5, saem: 10.3, linhasVoltam: 12.5, arroba: 13.2, fim: 15,
};

// frases do manual da marca; pos em % da largura/altura
const FRASES: { texto: string; x: number; y: number }[] = [
  { texto: "flores feitas à mão", x: 50, y: 36.5 },
  { texto: "fio por fio", x: 50, y: 41.5 },
  { texto: "para celebrar,", x: 25, y: 46.5 },
  { texto: "presentear", x: 75, y: 46.5 },
  { texto: "e decorar.", x: 50, y: 51.5 },
  { texto: "encantam e permanecem.", x: 50, y: 57 },
];

// fotos: todas se movem JUNTAS, em degraus (como na referência): cada uma tem uma direção (graus) e
// um raio final na pilha; a cada degrau todas chegam mais perto do centro ao mesmo tempo.
const FOTOS: { src: string; w: number; h: number; ang: number; r: number; giro: number; pb?: boolean }[] = [
  { src: "i09.jpg", w: 520, h: 660, ang: 188, r: 190, giro: -7 },
  { src: "i04.jpg", w: 440, h: 570, ang: 250, r: 330, giro: -5, pb: true },
  { src: "i11.jpg", w: 470, h: 590, ang: 300, r: 330, giro: 9 },
  { src: "i14.jpg", w: 440, h: 550, ang: 8, r: 250, giro: 11 },
  { src: "i12.jpg", w: 470, h: 600, ang: 58, r: 400, giro: 6 },
  { src: "i02.jpg", w: 440, h: 570, ang: 122, r: 400, giro: -9, pb: true },
  { src: "i01.jpg", w: 500, h: 640, ang: 330, r: 60, giro: 4 },
  { src: "i08.jpg", w: 440, h: 580, ang: 95, r: 130, giro: -3 },
];
// degraus: [segundo, distância extra do centro em px]. Entre um degrau e outro a troca leva 3 quadros.
const DEGRAUS: [number, number][] = [
  [6.0, 1700], [6.2, 800], [6.8, 520], [7.32, 270], [7.84, 90], [8.4, 0],
  [10.8, 90], [11.36, 270], [11.88, 520], [12.4, 800], [12.9, 1700],
];
const TROCA = 3;
const extraEm = (frame: number) => {
  let v = DEGRAUS[0][1];
  for (let i = 1; i < DEGRAUS.length; i++) {
    const ini = f(DEGRAUS[i][0]);
    if (frame < ini) break;
    const k = Math.min(1, (frame - ini) / TROCA);
    const e = k * k * (3 - 2 * k);
    v = DEGRAUS[i - 1][1] + (DEGRAUS[i][1] - DEGRAUS[i - 1][1]) * e;
  }
  return v;
};

const Linhas: React.FC<{ altura: number }> = ({ altura }) => {
  const frame = useCurrentFrame();
  const desce = interpolate(frame, [0, f(0.6)], [0, 1], cl);
  const some = interpolate(frame, [f(T.somem - 0.2), f(T.somem + 0.1)], [1, 0], cl);
  const volta = interpolate(frame, [f(T.linhasVoltam), f(T.linhasVoltam + 0.6)], [0, 1], cl);
  const h = frame < f(T.linhasVoltam) ? desce * altura : volta * altura;
  const op = frame < f(T.linhasVoltam) ? some : 1;
  return (
    <>
      {[118, W - 118].map((x) => (
        <div key={x} style={{ position: "absolute", left: x, top: 0, width: 2, height: h, background: AMEIXA, opacity: op * 0.75 }} />
      ))}
    </>
  );
};

export const Clarita06: React.FC<{ altura: number }> = ({ altura }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cy = altura / 2;

  // --- abertura
  const boasVindas = "bem-vinda ao";
  const letras = Math.floor(interpolate(frame, [f(T.digita), f(T.digita + 0.5)], [0, boasVindas.length], cl));
  const sAbre = spring({ frame: frame - f(T.simbolo), fps, config: { damping: 14, mass: 0.6 } });
  const viraLogo = interpolate(frame, [f(T.logo), f(T.logo + 0.35)], [0, 1], cl);
  const aberturaOp = interpolate(frame, [f(T.somem), f(T.somem + 0.2)], [1, 0], cl);

  // --- fotos
  const extra = extraEm(frame);
  const ky = altura / 1920;
  const textoCoberto = frame >= f(8.4);

  // --- fecho
  const simboloFinal = frame >= f(8.4);
  const arrobaOp = interpolate(frame, [f(T.arroba), f(T.arroba + 0.4)], [0, 1], cl);

  return (
    <AbsoluteFill style={{ background: CREME }}>
      <Img src={staticFile("assets/04-clarita-simbolo/linho.png")} style={{ position: "absolute", left: 0, top: 0, width: W, height: altura, objectFit: "cover", mixBlendMode: "soft-light", opacity: 0.3 }} />
      <Linhas altura={altura} />

      {/* abertura: "bem-vinda ao" + símbolo que abre no logo */}
      {aberturaOp > 0 ? (
        <AbsoluteFill style={{ opacity: aberturaOp }}>
          <div style={{ ...caixa, position: "absolute", left: 0, right: 0, top: cy - 150, textAlign: "center", fontSize: 29 }}>{boasVindas.slice(0, letras)}</div>
          <Img src={staticFile("assets/04-clarita-simbolo/simbolo.svg")} style={{ position: "absolute", left: W / 2 - 60, top: cy - 90, width: 120, opacity: sAbre * (1 - viraLogo), transform: `scale(${interpolate(sAbre, [0, 1], [0.6, 1])})` }} />
          <Img src={staticFile("assets/03-flores/logo.svg")} style={{ position: "absolute", left: W / 2 - 310, top: cy - 96, width: 620, opacity: viraLogo, transform: `scale(${interpolate(viraLogo, [0, 1], [0.86, 1])})` }} />
        </AbsoluteFill>
      ) : null}

      {/* frases, uma a uma */}
      {!textoCoberto
        ? FRASES.map((fr, i) => {
            const t = frame - f(T.frases[i]);
            if (t < 0) return null;
            const op = interpolate(t, [0, 6], [0, 1], cl);
            return (
              <div key={i} style={{ ...caixa, position: "absolute", left: `${fr.x}%`, top: `${fr.y}%`, transform: `translate(-50%, -50%) translateY(${(1 - op) * 10}px)`, fontSize: 28, opacity: op }}>
                {fr.texto}
              </div>
            );
          })
        : null}

      {/* símbolo no centro, por baixo da pilha: aparece quando as fotos saem */}
      {simboloFinal ? (
        <>
          <Img src={staticFile("assets/04-clarita-simbolo/simbolo.svg")} style={{ position: "absolute", left: W / 2 - 100, top: cy - 150 - (INSTAGRAM ? arrobaOp * 20 : 0), width: 200 }} />
          {INSTAGRAM ? (
            <div style={{ ...caixa, position: "absolute", left: 0, right: 0, top: cy + 150, textAlign: "center", fontSize: 22, opacity: arrobaOp }}>{INSTAGRAM}</div>
          ) : null}
        </>
      ) : null}

      {/* fotos: chegam e saem em degraus, todas ao mesmo tempo */}
      {extra < 1690 ? (
        <AbsoluteFill>
          {FOTOS.map((p, i) => {
            const rad = (p.ang * Math.PI) / 180;
            const longe = Math.min(1.6, extra / 800); // 0 na pilha · 1 espiando na borda
            const ex = extra * (0.92 + (i % 3) * 0.08);
            const esc = 1 + longe * 0.3; // maiores quando estão longe, como na referência
            const x = W / 2 + Math.cos(rad) * (p.r * 0.62 + ex * 0.95) - p.w / 2;
            const y = cy + Math.sin(rad) * (p.r * (0.62 + 0.38 * ky) + ex * 1.3 * ky) - p.h / 2;
            return (
              <div key={i} style={{ position: "absolute", left: x, top: y, width: p.w, height: p.h, transform: `rotate(${p.giro + longe * (i % 2 ? 14 : -14)}deg) scale(${esc * (0.8 + 0.2 * ky)})`, overflow: "hidden", background: "#ddd" }}>
                <Img src={a(p.src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: p.pb ? "grayscale(1)" : undefined }} />
              </div>
            );
          })}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const Clarita06Composicao: React.FC = () => (
  <>
    <Composition id="Clarita06" component={Clarita06} durationInFrames={f(T.fim)} fps={FPS} width={W} height={1920} defaultProps={{ altura: 1920 }} />
    <Composition id="Clarita06-Post" component={Clarita06} durationInFrames={f(T.fim)} fps={FPS} width={W} height={1350} defaultProps={{ altura: 1350 }} />
  </>
);
