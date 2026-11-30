// Post 03 · Clarita Atelier · colagem de papéis (formato de post 4:5).
// Cada folha entra com um pop até formar a composição final: papéis coloridos, fotos, estampa,
// papel vegetal fosco e translúcido, fita e clipe. Logo em branco sobre o vegetal do centro.
import React from "react";
import { AbsoluteFill, Audio, Composition, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../marca";

const FPS = 30;
const W = 1080;
const H = 1350;
const f = (s: number) => Math.round(s * FPS);
const a = (n: string) => staticFile(`assets/03-flores/${n}`);
const GRAO = staticFile("assets/02-natalie/tex/grao.png");

// Paleta tirada do logo e da estampa da marca
const C = { ameixa: "#5A2D57", fundo: "#633360", oliva: "#8C8A46", rosa: "#E6B2BA", creme: "#F5F1E2" };

const Grao: React.FC<{ forca?: number; modo?: "soft-light" | "multiply" }> = ({ forca = 0.5, modo = "soft-light" }) => (
  <Img src={GRAO} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, mixBlendMode: modo, opacity: forca, pointerEvents: "none" }} />
);

type FolhaProps = {
  x: number; y: number; w: number; h: number; giro: number;
  /** segundo em que a folha entra */
  em: number;
  tipo: "papel" | "vegetal";
  cor?: string;
  children?: React.ReactNode;
};

/** Uma folha: entra com pop (escala + leve giro), com sombra de papel pousando */
const Folha: React.FC<FolhaProps> = ({ x, y, w, h, giro, em, tipo, cor, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - f(em);
  if (t < 0) return null;
  const e = spring({ frame: t, fps, config: { damping: 11, mass: 0.6, stiffness: 170 } });
  const pousa = interpolate(t, [0, 10], [1, 0], { extrapolateRight: "clamp" });
  const vegetal = tipo === "vegetal";
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: w, height: h,
        transform: `rotate(${giro + (1 - e) * 5}deg) scale(${interpolate(e, [0, 1], [0.55, 1])})`,
        opacity: Math.min(1, t / 2),
        boxShadow: `0 ${6 + pousa * 22}px ${14 + pousa * 30}px -6px rgba(35,10,32,${vegetal ? 0.28 : 0.42})`,
        overflow: "hidden",
        background: vegetal ? "rgba(247,236,236,.5)" : cor,
        backdropFilter: vegetal ? "blur(5px)" : undefined,
      }}
    >
      {children}
      <Grao forca={vegetal ? 0.45 : 0.5} modo="soft-light" />
      {vegetal ? <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.28)" }} /> : null}
    </div>
  );
};

const Foto: React.FC<{ src: string; pos?: string }> = ({ src, pos = "50% 50%" }) => (
  <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
);

const texto: React.CSSProperties = { position: "absolute", fontFamily: "Instrument Serif", color: "#FFFFFF", letterSpacing: "0.12em", fontSize: 19, lineHeight: 1.35, textTransform: "uppercase" };

/** clipe de papel desenhado (metal), entra por último */
const Clipe: React.FC<{ em: number }> = ({ em }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - f(em);
  if (t < 0) return null;
  const e = spring({ frame: t, fps, config: { damping: 10, mass: 0.5 } });
  return (
    <svg viewBox="0 0 60 150" style={{ position: "absolute", left: 262, top: 930, width: 62, transform: `rotate(${58 + (1 - e) * 20}deg) scale(${interpolate(e, [0, 1], [0.3, 1])})`, filter: "drop-shadow(2px 4px 3px rgba(30,10,30,.45))" }}>
      <defs>
        <linearGradient id="metal" x1="0" x2="1">
          <stop offset="0" stopColor="#5d5a60" /><stop offset="0.45" stopColor="#e9e7ea" /><stop offset="1" stopColor="#77747a" />
        </linearGradient>
      </defs>
      <path d="M 44 40 L 44 118 A 14 14 0 0 1 16 118 L 16 26 A 20 20 0 0 1 56 26 L 56 122 A 26 26 0 0 1 4 122 L 4 44" fill="none" stroke="url(#metal)" strokeWidth={4.2} strokeLinecap="round" />
    </svg>
  );
};

// ordem e momento de cada folha (um pop a cada ~0,5 s)
const T = { oliva: 0.35, foto1: 0.85, estampa: 1.35, foto2: 1.85, vegA: 2.4, vegB: 2.95, centro: 3.55, fita: 4.25, clipe: 4.7 };
const POPS = Object.values(T);
const DUR = 8.5;

export const Clarita03: React.FC = () => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [f(5), f(DUR)], [1, 1.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: C.fundo }}>
      <Grao forca={0.6} />
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        {/* papel oliva, em cima à direita */}
        <Folha x={514} y={56} w={482} h={330} giro={0.6} em={T.oliva} tipo="papel" cor={C.oliva} />
        {/* foto 1, alta, no centro */}
        <Folha x={560} y={132} w={300} h={690} giro={-0.8} em={T.foto1} tipo="papel" cor={C.ameixa}>
          <Foto src={a("foto-1.jpg")} pos="55% 45%" />
        </Folha>
        {/* estampa da marca, embaixo à esquerda */}
        <Folha x={88} y={600} w={486} h={692} giro={-1.2} em={T.estampa} tipo="papel" cor={C.creme}>
          <Foto src={a("svg04.svg")} />
        </Folha>
        {/* foto 2, à direita */}
        <Folha x={770} y={360} w={236} h={420} giro={1.4} em={T.foto2} tipo="papel" cor={C.creme}>
          <Foto src={a("foto-2.jpg")} pos="50% 55%" />
        </Folha>
        {/* vegetal comprido, em cima à esquerda */}
        <Folha x={180} y={156} w={410} h={900} giro={0.5} em={T.vegA} tipo="vegetal">
          <div style={{ ...texto, left: 34, top: 34, width: 220 }}>Atelier<br />de flores</div>
        </Folha>
        {/* vegetal embaixo à direita */}
        <Folha x={600} y={800} w={392} h={440} giro={-0.6} em={T.vegB} tipo="vegetal">
          <div style={{ ...texto, left: 30, bottom: 30, width: 300 }}>Flores artesanais<br />feitas à mão</div>
          <div style={{ ...texto, right: 30, top: 30 }}>2026</div>
        </Folha>
        {/* vegetal do centro, com o logo em branco na vertical */}
        <Folha x={298} y={398} w={498} h={694} giro={-0.4} em={T.centro} tipo="vegetal">
          <Img
            src={a("logo.svg")}
            style={{ position: "absolute", left: "50%", top: "50%", width: 650, transform: "translate(-50%, -50%) rotate(-90deg)", filter: "brightness(0) invert(1) drop-shadow(0 1px 2px rgba(60,20,55,.35))" }}
          />
        </Folha>
        {/* fita oliva */}
        <Folha x={150} y={640} w={150} h={372} giro={3.5} em={T.fita} tipo="papel" cor={C.oliva} />
        <Clipe em={T.clipe} />
      </AbsoluteFill>
      {POPS.map((t, i) => (
        <Sequence key={i} from={f(t)} layout="none">
          <Audio src={staticFile("assets/efeitos/pop.wav")} volume={0.4} playbackRate={0.9 + (i % 3) * 0.08} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Clarita03Composicao: React.FC = () => (
  <Composition id="Clarita03" component={Clarita03} durationInFrames={f(DUR)} fps={FPS} width={W} height={H} />
);
