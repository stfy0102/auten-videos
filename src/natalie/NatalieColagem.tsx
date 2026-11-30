// Reels 05 · Natalie Zanardo · colagem em stop-motion, v2: segue a referência House Janolo peça por peça.
// A pilha só acumula (nada limpa a tela). Um ciclo = 10 peças, cada uma com lugar e papel próprios:
// 1 cartão de logo · 2 tira de estampa · 3 foto larga em cima · 4 foto em papel com furos · 5 papel com fita ·
// 6 foto quadrada com moldura · 7 cartão escuro com frase no rodapé · 8 foto larga em cima ·
// 9 folha de amostras com furos · 10 gravura com fita.
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Composition, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const W = 1080;
const H = 1920;
const PASSO = 7.5; // quadros por peça (0,25 s)

loadFont({ family: "Cormorant", url: staticFile("fonts/CormorantGaramond-normal.woff2"), style: "normal" });
loadFont({ family: "Cormorant", url: staticFile("fonts/CormorantGaramond-italic.woff2"), style: "italic" });
loadFont({ family: "Raleway", url: staticFile("fonts/Raleway-normal.woff2"), weight: "400 500" });

const C = { burgundy: "#401820", terracota: "#9B4C31", oliva: "#7E774D", caramelo: "#BC845E", off: "#F0E8DB", papel: "#F4F1EA" };
const site = (n: string) => staticFile(`assets/05-natalie-manual/site/${n}`);
const mock = (n: string) => staticFile(`assets/02-natalie/f/${n}.jpg`);
const marca = (n: string) => staticFile(`assets/02-natalie/marca/${n}.png`);
const GRAO = staticFile("assets/02-natalie/tex/grao.png");

const Grao: React.FC<{ forca?: number }> = ({ forca = 0.5 }) => (
  <Img src={GRAO} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, mixBlendMode: "soft-light", opacity: forca, pointerEvents: "none" }} />
);
const Cheia: React.FC<{ src: string; pos?: string }> = ({ src, pos = "50% 50%" }) => (
  <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
);

/** fita crepe com as pontas rasgadas */
const Fita: React.FC<{ left: number; top: number; w?: number; giro?: number }> = ({ left, top, w = 370, giro = -1.5 }) => (
  <div style={{ position: "absolute", left, top, width: w, height: 118, transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 3px 4px rgba(50,35,25,.3))" }}>
    <div
      style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to bottom, #E9DFC9, #DCD0B6 45%, #E6DBC3 60%, #D6C9AE)",
        opacity: 0.93,
        clipPath: "polygon(0% 6%, 3% 0%, 97% 2%, 100% 12%, 98% 30%, 100% 48%, 97.5% 66%, 100% 84%, 98% 100%, 2% 98%, 0% 86%, 2.5% 70%, 0.5% 52%, 2.5% 34%, 0.8% 20%)",
      }}
    />
  </div>
);

/** coluna de furos de fichário na margem esquerda do papel */
const Furos: React.FC<{ altura: number }> = ({ altura }) => (
  <>
    {Array.from({ length: Math.floor((altura - 50) / 40) }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 12, top: 30 + i * 40, width: 21, height: 21, borderRadius: "50%", background: "#1c0f12", boxShadow: "inset 0 2px 3px rgba(0,0,0,.6)" }} />
    ))}
  </>
);

// ---------------------------------------------------------------- papel
type Caixa = { left: number; top: number; w: number; h: number; giro?: number };
type CartaoProps = Caixa & { cor?: string; children?: React.ReactNode; fita?: { left: number; w?: number; giro?: number }; furos?: boolean };

/** folha de papel pousada na pilha. ky ajusta a altura para outros formatos (post). */
const Cartao: React.FC<CartaoProps & { ky: number }> = ({ left, top, w, h, giro = 0, cor = C.papel, children, fita, furos, ky }) => {
  const t = top * ky, hh = h * ky;
  return (
    <div style={{ position: "absolute", left, top: t, width: w, height: hh, transform: `rotate(${giro}deg)` }}>
      <div style={{ position: "absolute", inset: 0, background: cor, boxShadow: "0 12px 24px -8px rgba(30,14,16,.55), 0 2px 5px rgba(30,14,16,.3)", overflow: "hidden" }}>
        {children}
        <Grao />
        {furos ? <Furos altura={hh} /> : null}
      </div>
      {fita ? <Fita left={fita.left} top={-70} w={fita.w} giro={fita.giro} /> : null}
    </div>
  );
};

// lugares fixos de cada tipo de peça (medidos na referência, 720×1280 → ×1,5)
const P: Record<string, Caixa> = {
  logo: { left: 345, top: 105, w: 780, h: 855, giro: 0.3 },
  tira: { left: -8, top: 855, w: 652, h: 1100, giro: -0.3 },
  faixa: { left: -10, top: -10, w: 1100, h: 890, giro: 0.25 },
  furada: { left: 172, top: 795, w: 940, h: 1160, giro: -0.2 },
  papel: { left: -12, top: 452, w: 770, h: 1010, giro: 0.4 },
  quadrada: { left: 330, top: 112, w: 770, h: 852, giro: -0.4 },
  escuro: { left: -8, top: 878, w: 630, h: 1080, giro: 0.2 },
  amostras: { left: 150, top: 788, w: 960, h: 1170, giro: 0.3 },
  gravura: { left: -6, top: 462, w: 756, h: 1012, giro: -0.5 },
};

type Item = { tipo: string; a?: string; pos?: string; cor?: string; nota?: string };

const Peca: React.FC<{ it: Item; ky: number }> = ({ it, ky }) => {
  const { tipo, a = "", pos, cor, nota } = it;
  switch (tipo) {
    case "logo":
      return (
        <Cartao {...P.logo} cor={cor ?? C.burgundy} ky={ky}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingRight: 40 }}>
            <Img src={marca(cor === C.off ? "logo-burgundy" : "logo-off")} style={{ width: 470 }} />
          </AbsoluteFill>
        </Cartao>
      );
    case "tira": // estampa da marca, sem moldura
      return <Cartao {...P.tira} ky={ky}><Cheia src={a} /></Cartao>;
    case "faixa": // foto larga de flor na metade de cima: o respiro
      return <Cartao {...P.faixa} ky={ky}><Cheia src={a} pos={pos} /></Cartao>;
    case "furada": // foto em papel branco, com furos na margem
      return (
        <Cartao {...P.furada} furos ky={ky}>
          <div style={{ position: "absolute", left: 48, top: 20, right: 40, bottom: 30, overflow: "hidden" }}><Cheia src={a} pos={pos} /></div>
        </Cartao>
      );
    case "papel": // papel creme só com o símbolo, preso com fita
      return (
        <Cartao {...P.papel} cor={C.off} fita={{ left: 170 }} ky={ky}>
          <Img src={marca("simbolo-burgundy")} style={{ position: "absolute", left: "50%", top: "47%", width: 250, transform: "translate(-50%,-50%)" }} />
        </Cartao>
      );
    case "quadrada": // foto com moldura branca
      return (
        <Cartao {...P.quadrada} ky={ky}>
          <div style={{ position: "absolute", inset: 22, overflow: "hidden" }}><Cheia src={a} pos={pos} /></div>
        </Cartao>
      );
    case "escuro": // cartão burgundy, frase pequena no rodapé
      return (
        <Cartao {...P.escuro} cor="#2B1016" ky={ky}>
          <div style={{ position: "absolute", left: 62, right: 90, bottom: "13%", fontFamily: "Cormorant", fontSize: 30, lineHeight: 1.3, color: "#D9CBB8" }}>
            “Cuidado que escuta.”
            <br />— Natalie Zanardo,
            <br />Ginecologia.
          </div>
        </Cartao>
      );
    case "amostras": // folha com furos e a grade de amostras numeradas: cores, estampas e símbolo
      return (
        <Cartao {...P.amostras} furos ky={ky}>
          <div style={{ position: "absolute", left: 150, right: 60, top: "13%", bottom: "9%", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(3, 1fr)", gap: "0 0" }}>
            {[
              { cor: C.burgundy }, { cor: C.terracota }, { cor: C.oliva },
              { cor: C.caramelo }, { cor: C.off, linha: true }, { img: site("e-flores.jpg") },
              { img: site("e-folhas.jpg") }, { img: site("e-ramos.jpg") }, { simbolo: true },
            ].map((s, i) => (
              <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ position: "absolute", left: "8%", top: "12%", fontFamily: "Cormorant", fontStyle: "italic", fontSize: 26, color: "#5b4a44" }}>{i + 1}</div>
                <div style={{ position: "relative", width: 124, height: 140, background: s.cor ?? C.off, overflow: "hidden", boxShadow: s.linha ? "inset 0 0 0 1.5px rgba(64,24,32,.3)" : undefined }}>
                  {s.img ? <Cheia src={s.img} /> : null}
                  {s.simbolo ? <Img src={marca("simbolo-burgundy")} style={{ position: "absolute", left: "50%", top: "50%", width: 84, transform: "translate(-50%,-50%)" }} /> : null}
                </div>
              </div>
            ))}
          </div>
        </Cartao>
      );
    case "gravura": // estampa como gravura, com margem, legenda na vertical e fita
      return (
        <Cartao {...P.gravura} fita={{ left: 210, w: 330, giro: 1.5 }} ky={ky}>
          <div style={{ position: "absolute", left: 26, top: 26, bottom: 30, right: 74, overflow: "hidden" }}><Cheia src={a} /></div>
          <div style={{ position: "absolute", right: 22, top: "50%", transform: "translateY(-50%) rotate(180deg)", writingMode: "vertical-rl", fontFamily: "Cormorant", fontStyle: "italic", fontSize: 24, color: "#4a3a36", whiteSpace: "nowrap" }}>
            {nota}
          </div>
        </Cartao>
      );
    default:
      return null;
  }
};

// ---------------------------------------------------------------- a sequência
const ciclo = (c: { cor: string; tira: string; faixaA: string; posA?: string; furada: string; posF?: string; nota?: string; quadrada: string; faixaB: string; posB?: string; gravura: string; legenda: string }): Item[] => [
  { tipo: "logo", cor: c.cor },
  { tipo: "tira", a: c.tira },
  { tipo: "faixa", a: c.faixaA, pos: c.posA },
  { tipo: "furada", a: c.furada, pos: c.posF },
  { tipo: "papel", nota: c.nota },
  { tipo: "quadrada", a: c.quadrada },
  { tipo: "escuro" },
  { tipo: "faixa", a: c.faixaB, pos: c.posB },
  { tipo: "amostras" },
  { tipo: "gravura", a: c.gravura, nota: c.legenda },
];
// o vídeo já abre com uma pilha montada (um ciclo "anterior"), como na referência
const PRE = 10;
const SEQ: Item[] = [
  ...ciclo({ cor: C.burgundy, tira: site("e-folhas.jpg"), faixaA: site("capa-frame.jpg"), furada: site("f-petalas2.jpg"), quadrada: mock("cartao"), faixaB: site("f-petalas2.jpg"), posB: "50% 30%", gravura: site("e-ramos.jpg"), legenda: "Estampa de ramos, em caramelo" }),
  ...ciclo({ cor: C.burgundy, tira: site("e-flores.jpg"), faixaA: site("f-petalas1.jpg"), furada: site("f-flor.jpg"), quadrada: mock("necessaire"), faixaB: site("f-magnolia.jpg"), posB: "50% 35%", gravura: site("e-folhas.jpg"), legenda: "Estampa de folhas, em verde oliva" }),
  ...ciclo({ cor: C.terracota, tira: site("e-ramos.jpg"), faixaA: site("f-petalas2.jpg"), furada: site("f-magnolia.jpg"), posF: "35% 50%", quadrada: mock("caderno"), faixaB: site("capa-frame.jpg"), gravura: site("e-flores.jpg"), legenda: "Estampa floral, em terracota" }),
  ...ciclo({ cor: C.off, tira: site("e-folhas.jpg"), faixaA: site("f-magnolia.jpg"), posA: "50% 60%", furada: site("f-petalas1.jpg"), posF: "70% 50%", quadrada: mock("envelope"), faixaB: site("f-petalas1.jpg"), posB: "50% 70%", gravura: site("e-ramos.jpg"), legenda: "Estampa de ramos, em caramelo" }),
  ...ciclo({ cor: C.burgundy, tira: site("e-flores.jpg"), faixaA: site("capa-frame.jpg"), posA: "50% 40%", furada: site("f-flor.jpg"), quadrada: mock("sacola"), faixaB: site("f-petalas2.jpg"), posB: "50% 30%", gravura: site("e-folhas.jpg"), legenda: "Estampa de folhas, em verde oliva" }),
  { tipo: "logo", cor: C.burgundy }, // fecha no cartão de logo
];
const FIM = 40;
const DUR = Math.round((SEQ.length - 1 - PRE) * PASSO) + FIM;
const VISIVEIS = 14; // peças mais antigas que isso já estão totalmente cobertas

export const NatalieColagem: React.FC<{ altura: number }> = ({ altura }) => {
  const frame = useCurrentFrame() + PRE * PASSO - 1;
  const ky = altura / H;
  const n = Math.min(SEQ.length - 1, Math.floor(frame / PASSO));
  const ini = Math.max(0, n - VISIVEIS);
  return (
    <AbsoluteFill style={{ background: "#2B1016" }}>
      {SEQ.slice(ini, n + 1).map((it, j) => {
        const idx = ini + j;
        const t = frame - idx * PASSO;
        // pousa: no primeiro quadro a peça ainda está um nada maior e deslocada, como papel sendo colocado
        const p = interpolate(t, [0, 2.5], [1, 0], { extrapolateRight: "clamp" });
        return (
          <AbsoluteFill key={idx} style={{ transform: `translate(${p * 5}px, ${-p * 7}px) scale(${1 + p * 0.012})` }}>
            <Peca it={it} ky={ky} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

export const NatalieColagemComposicao: React.FC = () => (
  <>
    <Composition id="Natalie05" component={NatalieColagem} durationInFrames={DUR} fps={FPS} width={W} height={H} defaultProps={{ altura: H }} />
    <Composition id="Natalie05-Post" component={NatalieColagem} durationInFrames={DUR} fps={FPS} width={W} height={1350} defaultProps={{ altura: 1350 }} />
  </>
);
