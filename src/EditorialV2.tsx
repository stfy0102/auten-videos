// Prévia da opção escolhida: Editorial v2
// Abre com ela aparecendo + palavras da fala surgindo uma a uma (como a ref5),
// depois o cartão de título, takes com legenda, P&B na virada e um grifo pontual.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COR, FONTE_LEGENDA } from "./marca";
import { GuiaAreaSegura, REELS_FPS, REELS_HEIGHT, REELS_WIDTH, SAFE_AREA } from "./Reels";
import { DegradeLeitura, Take, TituloB } from "./TesteEstilo";

const s2f = (s: number) => Math.round(s * REELS_FPS);

// Estilo das palavras da abertura: Inter Tight 800, letras bem unidas
const PALAVRA_ABERTURA: React.CSSProperties = {
  fontFamily: FONTE_LEGENDA,
  fontWeight: 800,
  letterSpacing: "-0.055em",
  color: COR.creme,
  textShadow: "0 3px 12px rgba(31,23,20,.45)",
};

// ---------- Abertura: uma palavra por vez, grande, no centro ----------
const ABERTURA: { inicio: number; palavra: string }[] = [
  { inicio: 0.0, palavra: "sabe" },
  { inicio: 0.35, palavra: "quanto" },
  { inicio: 0.7, palavra: "tempo" },
  { inicio: 1.0, palavra: "leva" },
  { inicio: 1.3, palavra: "pra" },
  { inicio: 1.5, palavra: "nascer" },
  { inicio: 1.85, palavra: "uma" },
  { inicio: 2.05, palavra: "marca?" },
];
const FIM_ABERTURA = 2.5;

const Palavra: React.FC<{ texto: string }> = ({ texto }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 15, mass: 0.5 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ ...PALAVRA_ABERTURA, fontSize: 150, transform: `scale(${interpolate(e, [0, 1], [0.9, 1])})`, opacity: e }}>
        {texto}
      </div>
    </AbsoluteFill>
  );
};

const Abertura: React.FC = () => (
  <AbsoluteFill>
    <Take n={0} rotulo="você aparecendo (seu take)" />
    {/* véu leve para as palavras brancas lerem sobre qualquer vídeo */}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(31,23,20,.45), rgba(31,23,20,.2) 70%)" }} />
    {ABERTURA.map((p, i) => {
      const fim = i + 1 < ABERTURA.length ? ABERTURA[i + 1].inicio : FIM_ABERTURA;
      return (
        <Sequence key={i} from={s2f(p.inicio)} durationInFrames={s2f(fim - p.inicio)}>
          <Palavra texto={p.palavra} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

// ---------- Legenda (1 a 3 palavras, terço de baixo) ----------
type Trecho = { inicio: number; texto: string; chave?: string; grifo?: boolean };

const Legenda: React.FC<{ t: Trecho }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_AREA.left,
        right: SAFE_AREA.right,
        top: 1290,
        textAlign: "center",
        fontFamily: FONTE_LEGENDA,
        fontWeight: 500,
        fontSize: 64,
        lineHeight: 1.1,
        color: COR.creme,
        textShadow: "0 2px 18px rgba(31,23,20,.75)",
        transform: `scale(${interpolate(e, [0, 1], [0.85, 1])})`,
        opacity: e,
      }}
    >
      {t.texto}{" "}
      {t.chave && !t.grifo ? (
        <span style={{ ...PALAVRA_ABERTURA, color: COR.azul, fontSize: 92, textShadow: "0 2px 18px rgba(31,23,20,.75)" }}>
          {t.chave}
        </span>
      ) : null}
      {t.chave && t.grifo ? (
        <span
          style={{
            ...PALAVRA_ABERTURA,
            display: "inline-block",
            background: COR.azul,
            color: COR.marrom,
            fontSize: 92,
            padding: "0 22px 4px 18px",
            transform: `rotate(-2deg) scale(${interpolate(e, [0, 1], [0.7, 1])})`,
            textShadow: "none",
          }}
        >
          {t.chave}
        </span>
      ) : null}
    </div>
  );
};

const FALA: Trecho[] = [
  { inicio: 3.7, texto: "eu te", chave: "conto" },
  { inicio: 4.4, texto: "do", chave: "zero" },
  { inicio: 5.3, texto: "em", chave: "3 semanas", grifo: true },
];
const DURACAO = 6.4;

// Cenas: abertura (0 a 2,5) · título (2,5 a 3,7) · takes cortados no começo de cada frase
const CENAS: { inicio: number; render: () => React.ReactNode }[] = [
  { inicio: 0, render: () => <Abertura /> },
  { inicio: FIM_ABERTURA, render: () => <TituloB /> },
  { inicio: 3.7, render: () => (<><Take n={1} /><DegradeLeitura /></>) },
  { inicio: 4.4, render: () => (<><Take n={2} pb rotulo="seu take 3 (virada em P&B)" /><DegradeLeitura /></>) },
  { inicio: 5.3, render: () => (<><Take n={3} /><DegradeLeitura /></>) },
];

export const EditorialV2: React.FC = () => (
  <AbsoluteFill>
    {CENAS.map((c, i) => {
      const fim = i + 1 < CENAS.length ? CENAS[i + 1].inicio : DURACAO;
      return (
        <Sequence key={i} from={s2f(c.inicio)} durationInFrames={s2f(fim - c.inicio)}>
          {c.render()}
        </Sequence>
      );
    })}
    {FALA.map((t, i) => {
      const fim = i + 1 < FALA.length ? FALA[i + 1].inicio : DURACAO;
      return (
        <Sequence key={i} from={s2f(t.inicio)} durationInFrames={s2f(fim - t.inicio)} layout="none">
          <Legenda t={t} />
        </Sequence>
      );
    })}
    <GuiaAreaSegura />
  </AbsoluteFill>
);

export const EditorialV2Composicao: React.FC = () => (
  <Composition
    id="Editorial-v2"
    component={EditorialV2}
    durationInFrames={s2f(DURACAO)}
    fps={REELS_FPS}
    width={REELS_WIDTH}
    height={REELS_HEIGHT}
  />
);
