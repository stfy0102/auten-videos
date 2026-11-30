// Post 05 · Clarita Atelier · "fio a fio" (arquivo botânico em papel):
// folhas de papel de algodão entram uma a uma e se sobrepõem, as flores (recortadas das estampas
// da marca) pousam em cima e, no fim, "fio a fio" aparece escrito à tinta.
import React from "react";
import { AbsoluteFill, Composition, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

const FPS = 30;
const W = 1080;
const H = 1350;
const f = (s: number) => Math.round(s * FPS);
const a = (n: string) => staticFile(`assets/05-clarita-papeis/${n}`);

const SERIFA = "Cormorant Clarita";
const MAO = "Mrs Saint Delafield";
loadFont({ family: SERIFA, url: staticFile("fonts/CormorantGaramond-normal.woff2"), style: "normal", weight: "300 700" });
loadFont({ family: MAO, url: staticFile("fonts/MrsSaintDelafield.woff2") });

const AMEIXA = "#4A2447";
const FUNDO = "#EEEAE3";

// ---------- tempos (segundos) ----------
const ENTRADA = 2.4; // quanto cada folha leva para deslizar e assentar
const T_FLORES = 8.0;
const T_TITULO = 11.2;
const DUR = 14.5;

type Folha = {
  id: string; x: number; y: number; w: number; h: number; rot: number; cor: string;
  de: [number, number]; // de onde entra (deslocamento em px)
  t: number; // quando começa a entrar (s)
  tex: [number, number]; // deslocamento da textura, para cada papel ter a sua fibra
};

// ordem = empilhamento (as de baixo primeiro)
const FOLHAS: Folha[] = [
  { id: "f1", x: -50, y: -40, w: 660, h: 430, rot: -0.6, cor: "#F3EFE9", de: [-720, -120], t: 0.2, tex: [0, 0] },
  { id: "f2", x: 585, y: -45, w: 560, h: 410, rot: 0.5, cor: "#F7F4EF", de: [640, -160], t: 0.65, tex: [-300, -90] },
  { id: "f3", x: -70, y: 330, w: 540, h: 540, rot: 0.5, cor: "#F6F3EE", de: [-700, 60], t: 1.1, tex: [-120, -500] },
  { id: "f4", x: 560, y: 600, w: 580, h: 500, rot: -0.5, cor: "#F2EEE7", de: [700, 80], t: 1.55, tex: [-560, -260] },
  { id: "f5", x: -40, y: 820, w: 640, h: 580, rot: 0.3, cor: "#F4F1EB", de: [-260, 700], t: 2.0, tex: [-40, -820] },
  { id: "f6", x: 430, y: 1060, w: 700, h: 340, rot: -0.4, cor: "#F7F5F0", de: [420, 480], t: 2.45, tex: [-420, -1060] },
  { id: "tulipa", x: 138, y: 96, w: 330, h: 372, rot: -0.9, cor: "#F8F6F2", de: [-560, -330], t: 3.1, tex: [-640, -30] },
  { id: "lirio", x: 628, y: 190, w: 410, h: 545, rot: 0.8, cor: "#F6F3EE", de: [640, -200], t: 3.75, tex: [-200, -700] },
  { id: "folha", x: 34, y: 905, w: 540, h: 345, rot: 0.6, cor: "#F7F4EF", de: [-700, 300], t: 4.4, tex: [-500, -940] },
  { id: "amarela", x: 566, y: 985, w: 350, h: 345, rot: -0.7, cor: "#F5F2EE", de: [300, 520], t: 5.05, tex: [-760, -420] },
  { id: "data", x: 860, y: 520, w: 270, h: 530, rot: -0.5, cor: "#F9F7F3", de: [420, 120], t: 5.7, tex: [-90, -200] },
  { id: "texto", x: 146, y: 388, w: 536, h: 540, rot: 0.35, cor: "#F8F6F1", de: [-260, 1050], t: 6.4, tex: [-330, -380] },
];

// progresso da entrada: desliza rápido no começo e demora para assentar
const assenta = (frame: number, t: number, dur = ENTRADA) =>
  interpolate(frame, [f(t), f(t + dur)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.75, 0.2, 1) });

const FolhaView: React.FC<{ fo: Folha; children?: React.ReactNode }> = ({ fo, children }) => {
  const frame = useCurrentFrame();
  const p = assenta(frame, fo.t);
  const ar = 1 - p; // quanto ainda está "no ar"
  const dx = fo.de[0] * ar;
  const dy = fo.de[1] * ar;
  const rot = fo.rot + ar * (fo.de[0] > 0 ? 3.2 : -3.2);
  if (frame < f(fo.t)) return null;
  return (
    <div
      style={{
        position: "absolute", left: fo.x, top: fo.y, width: fo.w, height: fo.h,
        transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
        background: fo.cor,
        // luz vem do alto à esquerda: sombra de contato para baixo e para a direita
        boxShadow: `${1 + ar * 6}px ${1.5 + ar * 8}px ${2 + ar * 10}px rgba(70,52,40,${0.17 - ar * 0.06}), ${3 + ar * 14}px ${5 + ar * 18}px ${14 + ar * 30}px rgba(70,52,40,${0.13 - ar * 0.04})`,
      }}
    >
      {/* fibra do papel */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${a("papel.png")})`, backgroundPosition: `${fo.tex[0]}px ${fo.tex[1]}px`, mixBlendMode: "soft-light", opacity: 1 }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${a("papel.png")})`, backgroundPosition: `${fo.tex[1]}px ${fo.tex[0]}px`, mixBlendMode: "multiply", opacity: 0.16 }} />
      {/* borda: fio de luz em cima e à esquerda, fio de sombra embaixo e à direita */}
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 1px 1px 0 rgba(255,255,255,.75), inset -1px -1px 0 rgba(120,100,84,.10)" }} />
      {children}
    </div>
  );
};

// flor pousando: desce de leve, a sombra fecha e ela fica um pouco translúcida, como flor prensada
const Flor: React.FC<{ src: string; t: number; x: number; y: number; w: number; rot: number; children?: React.ReactNode }> = ({ src, t, x, y, w, rot, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [f(t), f(t + 1.5)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.7, 0.2, 1) });
  const ar = 1 - p;
  const op = interpolate(frame, [f(t), f(t + 0.5)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: w, opacity: op * 0.94, mixBlendMode: "multiply",
        transform: `translate(${-10 * ar}px, ${-16 * ar}px) rotate(${rot + ar * 4}deg) scale(${1 + ar * 0.07})`,
        filter: `drop-shadow(${1 + ar * 7}px ${1.5 + ar * 10}px ${1.2 + ar * 8}px rgba(70,45,50,${0.26 - ar * 0.12}))`,
      }}
    >
      {children}
      <Img src={a(src)} style={{ display: "block", width: "100%" }} />
    </div>
  );
};

// texto escrito à tinta: revela da esquerda para a direita, no ritmo de quem escreve
const Escrito: React.FC<{ t: number; dur: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, dur, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [f(t), f(t + dur)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const corte = 104 - p * 112; // % escondida à direita
  return (
    <div style={{ position: "absolute", fontFamily: MAO, color: AMEIXA, whiteSpace: "nowrap", lineHeight: 1, ...style }}>
      <div style={{ padding: "30px 40px", margin: "-30px -40px", WebkitMaskImage: `linear-gradient(90deg, #000 ${100 - corte - 4}%, transparent ${100 - corte}%)`, maskImage: `linear-gradient(90deg, #000 ${100 - corte - 4}%, transparent ${100 - corte}%)` }}>{children}</div>
    </div>
  );
};

const serifa: React.CSSProperties = { fontFamily: SERIFA, color: AMEIXA, fontWeight: 500, fontVariantNumeric: "lining-nums" };

export const Clarita05: React.FC = () => {
  const conteudo: Record<string, React.ReactNode> = {
    f2: (
      <div style={{ ...serifa, position: "absolute", left: 150, top: 118, fontSize: 25, lineHeight: 1 }}>
        <div>Fig. 001 CLARITA</div>
        <div style={{ marginTop: 22 }}>Flores Artesanais</div>
      </div>
    ),
    tulipa: (
      <Flor src="tulipa.png" t={T_FLORES} x={78} y={26} w={186} rot={52}>
        {/* continuação da haste */}
        <div style={{ position: "absolute", left: 160, top: 128, width: 118, height: 19, transformOrigin: "0 50%", transform: "rotate(35deg)", background: "linear-gradient(180deg,#8f9456 0 30%,#7d7f4d 30% 62%,#a39f66 62% 100%)", clipPath: "polygon(0 0, 100% 34%, 100% 66%, 0 100%)" }} />
      </Flor>
    ),
    lirio: <Flor src="flor-rosa.png" t={T_FLORES + 0.75} x={52} y={112} w={312} rot={-14} />,
    folha: (
      <Flor src="folha.png" t={T_FLORES + 1.5} x={118} y={28} w={150} rot={24}>
        <svg width={150} height={330} viewBox="0 0 150 330" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d="M 34 196 C 26 232, 22 262, 26 300" stroke="#7d8a60" strokeWidth={3.2} fill="none" strokeLinecap="round" />
        </svg>
      </Flor>
    ),
    amarela: <Flor src="flor-amarela.png" t={T_FLORES + 2.25} x={72} y={76} w={206} rot={118} />,
    texto: (
      <>
        <Escrito t={T_TITULO} dur={1.5} style={{ left: 50, top: 34, fontSize: 92, transform: "rotate(-4deg)" }}>fio a fio</Escrito>
        <div style={{ ...serifa, position: "absolute", left: 52, top: 164, width: 432, fontSize: 24.5, lineHeight: 1.26, textAlign: "justify", hyphens: "none" }}>
          <p style={{ margin: 0 }}>
            As flores da Clarita são feitas à mão, com haste de chenille, e não murcham. Servem para celebrar, presentear e decorar, e continuam ali muito depois do dia em que foram entregues.
          </p>
          <p style={{ margin: "26px 0 0" }}>
            Cada buquê é montado fio por fio, com o mesmo cuidado de quem escolhe um presente. Flores artesanais que encantam e permanecem.
          </p>
        </div>
      </>
    ),
  };
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <AbsoluteFill style={{ backgroundImage: `url(${a("papel.png")})`, mixBlendMode: "soft-light", opacity: 1 }} />
      {FOLHAS.map((fo) => (
        <FolhaView key={fo.id} fo={fo}>{conteudo[fo.id]}</FolhaView>
      ))}
      {/* grão por cima de tudo, para flores e tinta parecerem impressas no papel */}
      <AbsoluteFill style={{ backgroundImage: `url(${a("papel.png")})`, backgroundPosition: "-170px -210px", mixBlendMode: "soft-light", opacity: 0.35, pointerEvents: "none" }} />
      {/* luz natural suave vinda do alto à esquerda */}
      <AbsoluteFill style={{ background: "linear-gradient(135deg, rgba(255,252,244,.20) 0%, rgba(255,252,244,0) 45%, rgba(92,70,58,.07) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const Clarita05Composicao: React.FC = () => (
  <Composition id="Clarita05" component={Clarita05} durationInFrames={f(DUR)} fps={FPS} width={W} height={H} />
);
