// Reels 02 · Natalie Zanardo · vídeo de mockups (v2, com papel de verdade, como na referência "Melt"):
// cartaz coberto por papel vegetal + cinta + selo → o selo descola e cai → o vegetal é puxado em duas metades →
// cortes rápidos impressos em papel dobrado → mosaico de cartões 3×4 virando um a um → volta ao cartaz, vegetal e selo.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import "../marca"; // carrega a Instrument Serif
import { REELS_FPS, REELS_HEIGHT, REELS_WIDTH } from "../Reels";

const FPS = REELS_FPS;
export const f = (s: number) => Math.round(s * FPS);
export const W = REELS_WIDTH;
export const H = REELS_HEIGHT;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const suave = (x: number) => x * x * (3 - 2 * x);

export const C = { burgundy: "#401820", off: "#F0E8DB", verde: "#7E774D", caramelo: "#BC845E", mesa: "#E6DDCD" };
export const marca = (n: string) => staticFile(`assets/02-natalie/marca/${n}.png`);
export const tex = (n: string) => staticFile(`assets/02-natalie/tex/${n}.png`);

// mockup + ponto de foco horizontal (0–100) para o corte vertical
const MOCK: Record<string, number> = {
  caderno: 50, camiseta: 53, cartao: 62, envelope: 50, necessaire: 100,
  placa: 44, receituario: 50, recepcao: 100, sacola: 50, timbrado: 72,
};
const Mock: React.FC<{ nome: string }> = ({ nome }) => (
  <Img
    src={staticFile(`assets/02-natalie/m/${nome}.jpg`)}
    style={{ position: "absolute", left: 0, top: 0, width: W, height: H, objectFit: "cover", objectPosition: `${MOCK[nome]}% 50%` }}
  />
);

// ---------------------------------------------------------------- papel
/** grão de papel impresso (por cima de qualquer coisa "impressa") */
export const Grao: React.FC<{ forca?: number }> = ({ forca = 0.55 }) => (
  <Img src={tex("grao")} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, mixBlendMode: "soft-light", opacity: forca, pointerEvents: "none" }} />
);
/** vinco horizontal de papel dobrado */
const Vinco: React.FC<{ y: number; forca?: number }> = ({ y, forca = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y - 5, height: 10, opacity: forca, background: "linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,.16) 42%, rgba(255,255,255,.42) 52%, rgba(255,255,255,0))", pointerEvents: "none" }} />
);

/** O cartaz da marca, impresso em papel */
export const Cartaz: React.FC = () => (
  <AbsoluteFill style={{ background: C.burgundy }}>
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Img src={marca("logo-off")} style={{ width: 800 }} />
    </AbsoluteFill>
    <div style={{ position: "absolute", top: 96, left: 100, right: 100, display: "flex", justifyContent: "space-between", fontFamily: "Instrument Serif", fontSize: 34, color: C.off, opacity: 0.85 }}>
      <span>Natalie Zanardo</span>
      <span>2026</span>
    </div>
    <div style={{ position: "absolute", bottom: 96, left: 100, right: 100, display: "flex", justifyContent: "space-between", fontFamily: "Instrument Serif", fontSize: 34, fontStyle: "italic", color: C.off, opacity: 0.85 }}>
      <span>identidade visual</span>
      <span>auten design</span>
    </div>
    <Grao />
  </AbsoluteFill>
);

/** Metade de papel vegetal sobre o cartaz: o cartaz aparece embaçado e leitoso, com amassados */
export const Vegetal: React.FC<{ metade: "cima" | "baixo" }> = ({ metade }) => {
  const cima = metade === "cima";
  const MEIO = 930;
  return (
    <div style={{ position: "absolute", left: 0, top: cima ? 0 : MEIO, width: W, height: cima ? MEIO : H - MEIO, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: cima ? 0 : -MEIO, width: W, height: H }}>
        <div style={{ position: "absolute", inset: 0, filter: "blur(7px)" }}>
          <Cartaz />
        </div>
        <AbsoluteFill style={{ background: "rgba(244,236,226,.6)" }} />
        <Img src={tex("amassado")} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, mixBlendMode: "soft-light", opacity: 0.7 }} />
        <Grao forca={0.35} />
      </div>
    </div>
  );
};

/** Cinta de papel no meio (a aba do vegetal dobrada por cima) */
export const Cinta: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 898, height: 64, background: "#EFE8DC", boxShadow: "0 5px 9px -3px rgba(40,20,20,.28), 0 -2px 5px -2px rgba(40,20,20,.14)", overflow: "hidden" }}>
    <Img src={tex("grao")} style={{ position: "absolute", left: 0, top: -900, width: W, height: H, mixBlendMode: "multiply", opacity: 0.35 }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(255,255,255,.5), rgba(255,255,255,0) 35%, rgba(60,30,30,.10))" }} />
  </div>
);

// ---------------------------------------------------------------- selo (adesivo) que descola
const SELO = { x: 280, y: 808, w: 520, h: 244, giro: -8 };
// borda esquerda rasgada
const RASGO = "polygon(2.2% 0%, 100% 0%, 100% 100%, 1.4% 100%, 2.6% 92%, 0.6% 84%, 2.2% 76%, 0.4% 66%, 2% 57%, 0.8% 47%, 2.4% 38%, 0.5% 28%, 1.9% 19%, 0.7% 10%)";

/** progresso 0 = colado · 1 = totalmente descolado e caído */
const Selo: React.FC<{ p: number }> = ({ p }) => {
  if (p >= 1) return null;
  const descola = suave(interpolate(p, [0, 0.62], [0, 0.72], clamp)); // fração da largura já descolada (da esquerda)
  const cai = interpolate(p, [0.6, 1], [0, 1], clamp);
  const dx = descola * SELO.w;
  return (
    <div
      style={{
        position: "absolute", left: SELO.x, top: SELO.y, width: SELO.w, height: SELO.h,
        transform: `translate(${cai * 60}px, ${cai * cai * 1500}px) rotate(${SELO.giro + cai * 38}deg)`,
        transformOrigin: "70% 50%", opacity: interpolate(cai, [0.75, 1], [1, 0], clamp),
      }}
    >
      {/* sombra do selo no papel */}
      <div style={{ position: "absolute", left: dx, top: 8, width: SELO.w - dx, height: SELO.h, background: "rgba(40,15,20,.32)", filter: "blur(9px)" }} />
      {/* frente ainda colada */}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${dx}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: C.burgundy, clipPath: RASGO, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={marca("logo-off")} style={{ width: 232 }} />
          <Img src={tex("grao")} style={{ position: "absolute", left: -200, top: -800, width: W, height: H, mixBlendMode: "soft-light", opacity: 0.6 }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(255,255,255,.07), rgba(0,0,0,.10))" }} />
        </div>
      </div>
      {/* a parte descolada enrola por cima: verso branco, com volume */}
      {dx > 2 ? (
        <>
          <div style={{ position: "absolute", left: dx + dx * 0.78, top: 12, width: 60, height: SELO.h - 8, background: "linear-gradient(to right, rgba(40,15,20,.38), rgba(40,15,20,0))", filter: "blur(6px)" }} />
          <div
            style={{
              position: "absolute", left: dx, top: -6 - descola * 10, width: dx * 0.8, height: SELO.h + 12 + descola * 20,
              borderRadius: `${8 + descola * 40}px / 50%`,
              background: "linear-gradient(to right, #CFC8BD 0%, #F6F2EA 22%, #FFFFFF 55%, #E9E3D8 88%, #C9C1B5 100%)",
              boxShadow: "6px 10px 16px -6px rgba(40,15,20,.4)",
              transform: `skewY(${-descola * 5}deg)`,
            }}
          />
        </>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- vegetal sendo puxado (mostra o verso branco em diagonal)
/** p: 0 = a metade está no lugar · 1 = saiu. A folha sai pelo canto (cima-esquerda ou baixo-direita). */
const Puxando: React.FC<{ metade: "cima" | "baixo"; p: number }> = ({ metade, p }) => {
  if (p <= 0) return <Vegetal metade={metade} />;
  if (p >= 1) return null;
  const cima = metade === "cima";
  const MEIO = 930;
  const e = suave(p);
  // linha diagonal que varre a metade; o que fica "antes" dela é o verso branco da folha indo embora
  const corte = cima
    ? // canto superior esquerdo
      `polygon(0 0, ${interpolate(e, [0, 1], [130, 0])}% 0, 0 ${interpolate(e, [0, 1], [150, 0])}%)`
    : `polygon(100% 100%, ${interpolate(e, [0, 1], [-30, 100])}% 100%, 100% ${interpolate(e, [0, 1], [-50, 100])}%)`;
  return (
    <div style={{ position: "absolute", left: 0, top: cima ? 0 : MEIO, width: W, height: cima ? MEIO : H - MEIO, overflow: "hidden" }}>
      {/* sombra da folha sobre o cartaz */}
      <div style={{ position: "absolute", inset: 0, clipPath: corte, transform: `translate(${cima ? 26 : -26}px, ${cima ? 30 : -30}px)`, background: "rgba(30,10,15,.45)", filter: "blur(22px)" }} />
      <div style={{ position: "absolute", inset: 0, clipPath: corte, background: cima ? "linear-gradient(135deg, #FBF8F2 0%, #EFEAE0 55%, #D9D2C6 100%)" : "linear-gradient(315deg, #FBF8F2 0%, #EFEAE0 55%, #D9D2C6 100%)" }}>
        <Img src={tex("grao")} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, mixBlendMode: "multiply", opacity: 0.3 }} />
      </div>
    </div>
  );
};

/** Capa: cartaz + vegetal + cinta + selo. t em quadros desde o início da abertura (ou invertido no fechamento). */
const Capa: React.FC<{ t: number }> = ({ t }) => {
  const pSelo = interpolate(t, [f(0.42), f(0.95)], [0, 1], clamp);
  const pCima = interpolate(t, [f(0.98), f(1.42)], [0, 1], clamp);
  const pBaixo = interpolate(t, [f(1.5), f(1.95)], [0, 1], clamp);
  const lift = interpolate(t, [f(0.9), f(0.98)], [0, 1], clamp); // a folha clareia um instante antes de sair
  return (
    <AbsoluteFill>
      <Cartaz />
      <Puxando metade="baixo" p={pBaixo} />
      <Puxando metade="cima" p={pCima} />
      {pCima <= 0 ? <Cinta /> : null}
      {pCima > 0 && pBaixo <= 0 ? <Vinco y={930} forca={0.9} /> : null}
      {lift > 0 && pCima <= 0 ? <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 930, background: `rgba(255,255,255,${lift * 0.25})` }} /> : null}
      <Selo p={pSelo} />
    </AbsoluteFill>
  );
};
const T_CAPA = 2.3;

// ---------------------------------------------------------------- cortes rápidos (impressos em papel dobrado ao meio)
type Corte =
  | { tipo: "cheio"; a: string }
  | { tipo: "meio"; a: string; b: string }
  | { tipo: "estampa"; a: string; b: string }
  | { tipo: "cor"; cor: string; logo: string };

export const CORTES: Corte[] = [
  { tipo: "cheio", a: "caderno" },
  { tipo: "meio", a: "envelope", b: "cartao" },
  { tipo: "estampa", a: "estampa-off-burgundy", b: "camiseta" },
  { tipo: "cheio", a: "necessaire" },
  { tipo: "meio", a: "sacola", b: "timbrado" },
  { tipo: "cor", cor: C.caramelo, logo: "logo-burgundy" },
  { tipo: "meio", a: "placa", b: "receituario" },
  { tipo: "estampa", a: "estampa-terracota-caramelo", b: "recepcao" },
  { tipo: "cheio", a: "cartao" },
  { tipo: "meio", a: "caderno", b: "necessaire" },
  { tipo: "cor", cor: C.verde, logo: "logo-off" },
  { tipo: "estampa", a: "estampa-verde-off", b: "envelope" },
  { tipo: "cheio", a: "sacola" },
];
export const CORTE_DUR = 6; // quadros (0,2 s)
const MEIO_Y = 930;

const Metade: React.FC<{ cima: boolean; children: React.ReactNode }> = ({ cima, children }) => (
  <div style={{ position: "absolute", left: 0, top: cima ? 0 : MEIO_Y, width: W, height: cima ? MEIO_Y : H - MEIO_Y, overflow: "hidden" }}>{children}</div>
);

export const CorteView: React.FC<{ c: Corte }> = ({ c }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, CORTE_DUR], [1.07, 1.0]);
  const zoom: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${z})` };
  let conteudo: React.ReactNode;
  if (c.tipo === "cheio") conteudo = <div style={zoom}><Mock nome={c.a} /></div>;
  else if (c.tipo === "cor")
    conteudo = (
      <AbsoluteFill style={{ background: c.cor, justifyContent: "center", alignItems: "center" }}>
        <Img src={marca(c.logo)} style={{ width: 1500, transform: `scale(${z})` }} />
      </AbsoluteFill>
    );
  else
    conteudo = (
      <>
        <Metade cima>
          {c.tipo === "meio" ? (
            <div style={{ ...zoom, top: -H * 0.2 }}><Mock nome={c.a} /></div>
          ) : (
            <Img src={marca(c.a)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z * 1.2})` }} />
          )}
        </Metade>
        <Metade cima={false}>
          <div style={{ ...zoom, top: -H * 0.3 }}><Mock nome={c.b} /></div>
        </Metade>
      </>
    );
  return (
    <AbsoluteFill style={{ background: C.off }}>
      {conteudo}
      <Grao />
      <Vinco y={MEIO_Y} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- mosaico de cartões 3×4
export const MOSAICO = ["envelope", "caderno", "recepcao", "cartao", "necessaire", "placa", "timbrado"];
const PASSO = f(0.84);
const COLS = 3, LINS = 4, MARGEM = 12, VAO = 7;
const CW = (W - MARGEM * 2 - VAO * (COLS - 1)) / COLS;
const CH = (H - MARGEM * 2 - VAO * (LINS - 1)) / LINS;
const N = COLS * LINS;
// pequenas imperfeições fixas de cada cartão (posição e giro), como papel recortado à mão
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const JEITO = Array.from({ length: N }, (_, i) => ({ dx: (rnd(i, 1) - 0.5) * 5, dy: (rnd(i, 2) - 0.5) * 5, giro: (rnd(i, 3) - 0.5) * 0.9 }));
// ordem em que os cartões viram a cada troca
const ordem = (etapa: number) => Array.from({ length: N }, (_, i) => i).sort((a, b) => rnd(a, 10 + etapa) - rnd(b, 10 + etapa));

/** conteúdo impresso: mockup da vez; antes do primeiro = sacola (último corte rápido); depois do último = cartaz */
const Impresso: React.FC<{ idx: number }> = ({ idx }) =>
  idx < 0 ? <Mock nome="sacola" /> : idx >= MOSAICO.length ? <Cartaz /> : <Mock nome={MOSAICO[idx]} />;

const Mosaico: React.FC = () => {
  const frame = useCurrentFrame();
  const etapa = Math.floor(frame / PASSO);
  const local = frame - etapa * PASSO;
  const ord = ordem(etapa);
  const entrada = interpolate(frame, [0, 5], [0, 1], clamp); // os cartões "se separam" do último corte
  return (
    <AbsoluteFill style={{ background: C.mesa }}>
      <Img src={tex("grao")} style={{ position: "absolute", inset: 0, width: W, height: H, mixBlendMode: "multiply", opacity: 0.35 }} />
      {Array.from({ length: N }).map((_, i) => {
        const col = i % COLS, lin = Math.floor(i / COLS);
        const x = MARGEM + col * (CW + VAO), y = MARGEM + lin * (CH + VAO);
        const ini = 2 + ord.indexOf(i) * 1.25; // um cartão troca a cada ~1,25 quadro
        const trocou = local >= ini;
        const idx = trocou ? etapa : etapa - 1;
        const assenta = interpolate(local - ini, [0, 5], [1, 0], clamp); // 1 logo depois de trocar → 0
        const j = JEITO[i];
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: x + j.dx * entrada, top: y + j.dy * entrada - assenta * 5, width: CW, height: CH, overflow: "hidden", borderRadius: 2,
              zIndex: assenta > 0 ? 5 : 1,
              transform: `rotate(${(j.giro + assenta * (rnd(i, 7 + etapa) - 0.5) * 2.4) * entrada}deg) scale(${1 + assenta * 0.035})`,
              boxShadow: `0 ${2 + assenta * 12}px ${5 + assenta * 16}px -2px rgba(50,25,25,${0.38 + assenta * 0.2})`,
            }}
          >
            <div style={{ position: "absolute", left: -x, top: -y, width: W, height: H }}>
              <Impresso idx={idx} />
              <Grao />
            </div>
            <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 1px rgba(255,250,240,.3), inset 0 0 14px rgba(0,0,0,.07)" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const T_MOSAICO = ((MOSAICO.length + 1) * PASSO) / FPS; // a última troca vira o cartaz

// ---------------------------------------------------------------- linha do tempo
const T_CORTES = (CORTES.length * CORTE_DUR) / FPS;
const T_CARTAZ = 0.5;
const T_VOLTA = 2.3; // a capa de trás para frente
const T_FIM = 0.9; // fica no selo, com um leve zoom
export const NATALIE_DUR = T_CAPA + T_CORTES + T_MOSAICO + T_CARTAZ + T_VOLTA + T_FIM;

const CapaAbrindo: React.FC = () => <Capa t={useCurrentFrame()} />;
/** a mesma capa, de trás para frente: o vegetal volta e o selo "cola" de novo; termina com um push-in lento */
const CapaFechando: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.max(0, f(T_VOLTA) - frame * 1.15);
  const z = interpolate(frame, [f(T_VOLTA) - 20, f(T_VOLTA + T_FIM)], [1, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <Capa t={t} />
    </AbsoluteFill>
  );
};

export const Natalie02: React.FC = () => {
  const t1 = T_CAPA; // cortes rápidos
  const t2 = t1 + T_CORTES; // mosaico
  const t3 = t2 + T_MOSAICO; // cartaz inteiro
  const t4 = t3 + T_CARTAZ; // capa voltando
  return (
    <AbsoluteFill style={{ background: C.off }}>
      <Sequence durationInFrames={f(t1)}>
        <CapaAbrindo />
      </Sequence>
      {CORTES.map((c, i) => (
        <Sequence key={`c${i}`} from={f(t1) + i * CORTE_DUR} durationInFrames={CORTE_DUR}>
          <CorteView c={c} />
        </Sequence>
      ))}
      <Sequence from={f(t2)} durationInFrames={f(T_MOSAICO)}>
        <Mosaico />
      </Sequence>
      <Sequence from={f(t3)} durationInFrames={f(T_CARTAZ)}>
        <Cartaz />
      </Sequence>
      <Sequence from={f(t4)} durationInFrames={f(T_VOLTA + T_FIM)}>
        <CapaFechando />
      </Sequence>
    </AbsoluteFill>
  );
};

/** Texturas para a cena 3D (renderizadas como imagem parada) */
const TexVegetal: React.FC<{ cinta?: boolean }> = ({ cinta }) => (
  <AbsoluteFill>
    <Vegetal metade="cima" />
    <Vegetal metade="baixo" />
    {cinta ? <Cinta /> : null}
  </AbsoluteFill>
);
export const NatalieTexturas: React.FC = () => (
  <>
    <Composition id="NzTexCartaz" component={Cartaz} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="NzTexVegetal" component={TexVegetal} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{ cinta: false }} />
    <Composition id="NzTexVegetalCinta" component={TexVegetal} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{ cinta: true }} />
  </>
);

export const Natalie02Composicao: React.FC = () => (
  <Composition id="Natalie02-2D" component={Natalie02} durationInFrames={f(NATALIE_DUR)} fps={FPS} width={W} height={H} />
);
