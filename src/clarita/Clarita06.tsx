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

// fotos: destino na pilha (deslocamento do centro, px), giro final e de onde vêm (direção, em unidades de tela)
const FOTOS: { src: string; w: number; h: number; dx: number; dy: number; giro: number; de: [number, number]; pb?: boolean }[] = [
  { src: "i09.jpg", w: 470, h: 600, dx: -200, dy: 40, giro: -7, de: [-1.3, -0.2] },
  { src: "i11.jpg", w: 430, h: 540, dx: 150, dy: -330, giro: 9, de: [1.1, -1.0] },
  { src: "i04.jpg", w: 400, h: 520, dx: -120, dy: -380, giro: -4, de: [-0.6, -1.2], pb: true },
  { src: "i01.jpg", w: 460, h: 590, dx: 60, dy: -40, giro: 5, de: [0.2, 1.3] },
  { src: "i14.jpg", w: 400, h: 500, dx: 270, dy: 150, giro: 11, de: [1.3, 0.5] },
  { src: "i02.jpg", w: 400, h: 520, dx: -230, dy: 400, giro: -9, de: [-1.2, 1.0], pb: true },
  { src: "i12.jpg", w: 430, h: 550, dx: 170, dy: 420, giro: 6, de: [0.9, 1.3] },
  { src: "i08.jpg", w: 400, h: 530, dx: -40, dy: 150, giro: -3, de: [-0.3, 1.4] },
];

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
  const pilhaZoom = interpolate(frame, [f(T.pilha), f(T.saem)], [1, 0.94], cl);
  const textoCoberto = frame > f(T.pilha - 0.3);

  // --- fecho
  const simboloFinal = frame > f(T.pilha - 0.3);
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

      {/* fotos voando para a pilha e depois saindo */}
      <AbsoluteFill style={{ transform: `scale(${pilhaZoom})` }}>
        {FOTOS.map((p, i) => {
          const entra = spring({ frame: frame - f(T.fotos + i * 0.27), fps, config: { damping: 17, mass: 0.9, stiffness: 90 } });
          const sai = interpolate(frame, [f(T.saem + i * 0.12), f(T.saem + i * 0.12 + 1.0)], [0, 1], { ...cl, easing: (x) => x * x });
          const k = entra * (1 - sai); // 0 = fora da tela · 1 = na pilha
          if (k <= 0.001) return null;
          const fx = p.de[0] * W * 1.0, fy = p.de[1] * altura * 0.9;
          const x = W / 2 + p.dx + (1 - k) * fx - p.w / 2;
          const y = cy + p.dy * (altura / 1920 * 0.25 + 0.75) + (1 - k) * fy - p.h / 2;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: p.w, height: p.h, transform: `rotate(${p.giro + (1 - k) * (i % 2 ? 22 : -22)}deg)`, boxShadow: "0 16px 30px -12px rgba(50,25,48,.45)", overflow: "hidden", background: "#ddd" }}>
              <Img src={a(p.src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: p.pb ? "grayscale(1)" : undefined }} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Clarita06Composicao: React.FC = () => (
  <>
    <Composition id="Clarita06" component={Clarita06} durationInFrames={f(T.fim)} fps={FPS} width={W} height={1920} defaultProps={{ altura: 1920 }} />
    <Composition id="Clarita06-Post" component={Clarita06} durationInFrames={f(T.fim)} fps={FPS} width={W} height={1350} defaultProps={{ altura: 1350 }} />
  </>
);
