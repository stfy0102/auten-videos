// Post 04 · Clarita Atelier · selo com vídeos (estrutura da referência):
// papel creme, janela em forma de selo postal com vídeos e fotos trocando dentro (alguns em P&B),
// o símbolo da marca em creme por cima e um ilhós de metal no canto.
import React from "react";
import { AbsoluteFill, Composition, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const W = 1080;
const H = 1350;
const f = (s: number) => Math.round(s * FPS);
const a = (n: string) => staticFile(`assets/04-clarita-simbolo/${n}`);
const GRAO = staticFile("assets/02-natalie/tex/grao.png");
const CREME = "#EFE9DC";

// selo: posição e recorte serrilhado
const SELO = { x: 240, y: 235, w: 600, h: 820 };
const seloPath = (() => {
  const { w, h } = SELO;
  const r = 9; // raio de cada "mordida"
  const lado = (comp: number) => { const n = Math.round(comp / 27); return { n, passo: comp / n }; };
  const hz = lado(w), vt = lado(h);
  let d = `M 0 0`;
  // topo (esq → dir)
  for (let i = 0; i < hz.n; i++) { const c = (i + 0.5) * hz.passo; d += ` L ${c - r} 0 A ${r} ${r} 0 0 0 ${c + r} 0`; }
  d += ` L ${w} 0`;
  for (let i = 0; i < vt.n; i++) { const c = (i + 0.5) * vt.passo; d += ` L ${w} ${c - r} A ${r} ${r} 0 0 0 ${w} ${c + r}`; }
  d += ` L ${w} ${h}`;
  for (let i = 0; i < hz.n; i++) { const c = w - (i + 0.5) * hz.passo; d += ` L ${c + r} ${h} A ${r} ${r} 0 0 0 ${c - r} ${h}`; }
  d += ` L 0 ${h}`;
  for (let i = 0; i < vt.n; i++) { const c = h - (i + 0.5) * vt.passo; d += ` L 0 ${c + r} A ${r} ${r} 0 0 0 0 ${c - r}`; }
  return d + " Z";
})();

type Corte = { src: string; de?: number; pb?: boolean; foto?: boolean; pos?: string };
// um corte a cada 0,6 s, alternando cor e preto e branco como na referência
const CORTES: Corte[] = [
  { src: "v-divine.mp4", de: 0.3, pb: true },
  { src: "v-garbo.mp4", de: 5.6 },
  { src: "v-presente.mp4", de: 0.5 },
  { src: "v-cabelo.mp4", de: 0.4, pb: true },
  { src: "i-1.jpg", foto: true },
  { src: "v-garbo.mp4", de: 0.1 },
  { src: "v-divine.mp4", de: 5.0, pb: true },
  { src: "i-3.png", foto: true },
  { src: "v-garbo.mp4", de: 2.0, pb: true },
  { src: "v-divine.mp4", de: 11.5 },
  { src: "i-2.jpg", foto: true, pb: true },
  { src: "v-presente.mp4", de: 4.0 },
  { src: "v-cabelo.mp4", de: 2.6 },
  { src: "v-divine.mp4", de: 15.0 },
];
const CORTE = f(0.6);
const DUR = (CORTES.length * CORTE) / FPS;

const CorteView: React.FC<{ c: Corte }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, CORTE], [1.1, 1.02]);
  const st: React.CSSProperties = {
    position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: c.pos ?? "50% 50%",
    transform: `scale(${z})`, filter: c.pb ? "grayscale(1) contrast(1.12)" : "saturate(1.05)",
  };
  return c.foto ? <Img src={a(c.src)} style={st} /> : <OffthreadVideo src={a(c.src)} trimBefore={f(c.de ?? 0)} volume={0} style={st} />;
};

/** ilhós de metal */
const Ilhos: React.FC = () => (
  <div style={{ position: "absolute", left: 892, top: 384, width: 100, height: 100, borderRadius: "50%", background: "conic-gradient(from 210deg, #8c8a86, #f4f2ee 18%, #9a9894 38%, #e6e3de 58%, #7d7b78 80%, #8c8a86)", boxShadow: "0 5px 9px -2px rgba(60,50,40,.45)" }}>
    <div style={{ position: "absolute", inset: 24, borderRadius: "50%", background: "#DAD3C4", boxShadow: "inset 0 4px 7px rgba(50,40,30,.55)" }} />
  </div>
);

export const Clarita04: React.FC = () => {
  const frame = useCurrentFrame();
  const respira = 1 + Math.sin(frame / 22) * 0.012; // o símbolo "respira" de leve
  return (
    <AbsoluteFill style={{ background: CREME }}>
      <Img src={GRAO} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, mixBlendMode: "soft-light", opacity: 0.6 }} />
      {/* manchas suaves do papel */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 25% 20%, rgba(255,255,255,.35), rgba(255,255,255,0) 55%), radial-gradient(ellipse at 80% 85%, rgba(120,100,70,.10), rgba(120,100,70,0) 60%)" }} />
      {/* sombra interna do recorte + vídeos dentro do selo */}
      <div style={{ position: "absolute", left: SELO.x, top: SELO.y, width: SELO.w, height: SELO.h, filter: "drop-shadow(0 3px 5px rgba(60,45,30,.35))" }}>
        <div style={{ position: "absolute", inset: 0, clipPath: `path('${seloPath}')`, background: "#222" }}>
          {CORTES.map((c, i) => (
            <Sequence key={i} from={i * CORTE} durationInFrames={CORTE}>
              <CorteView c={c} />
            </Sequence>
          ))}
          <Img src={GRAO} style={{ position: "absolute", left: -200, top: -300, width: 1080, height: 1920, mixBlendMode: "soft-light", opacity: 0.45 }} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(20,10,18,.28), rgba(20,10,18,.08) 75%)", boxShadow: "inset 0 0 40px rgba(0,0,0,.25)" }} />
        </div>
      </div>
      {/* símbolo da marca em creme, por cima do selo */}
      <div
        style={{
          position: "absolute", left: SELO.x + SELO.w / 2 - 220, top: SELO.y + SELO.h / 2 - 309, width: 440, height: 617,
          transform: `scale(${respira})`, filter: "drop-shadow(0 0 2px rgba(30,15,25,.55)) drop-shadow(0 4px 12px rgba(30,15,25,.55))",
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: "#F3EEE2", WebkitMaskImage: `url(${a("simbolo.svg")})`, maskImage: `url(${a("simbolo.svg")})`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center" }} />
      </div>
      <Ilhos />
    </AbsoluteFill>
  );
};

export const Clarita04Composicao: React.FC = () => (
  <Composition id="Clarita04" component={Clarita04} durationInFrames={f(DUR)} fps={FPS} width={W} height={H} />
);
