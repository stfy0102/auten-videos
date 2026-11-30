// Prévia Editorial v4: só Instrument Serif.
// Títulos e grandes destaques em MAIÚSCULAS; legenda em caixa normal com palavra-chave em itálico azul.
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
import { COR, FONTE_TEXTO } from "./marca";
import { GuiaAreaSegura, REELS_FPS, REELS_HEIGHT, REELS_WIDTH, SAFE_AREA } from "./Reels";
import { DegradeLeitura, Take } from "./TesteEstilo";

const s2f = (s: number) => Math.round(s * REELS_FPS);
const SOMBRA = "0 3px 16px rgba(31,23,20,.6)";

// ---------- Abertura: ela aparecendo + palavras em maiúsculas, uma por vez ----------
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

const PalavraDestaque: React.FC<{ texto: string }> = ({ texto }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 15, mass: 0.5 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontFamily: FONTE_TEXTO,
          fontSize: 170,
          lineHeight: 1,
          textTransform: "uppercase",
          letterSpacing: "0.01em",
          color: COR.creme,
          textShadow: SOMBRA,
          transform: `scale(${interpolate(e, [0, 1], [0.9, 1])})`,
          opacity: e,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

const Abertura: React.FC = () => (
  <AbsoluteFill>
    <Take n={0} rotulo="você aparecendo (seu take)" />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(31,23,20,.45), rgba(31,23,20,.2) 70%)" }} />
    {ABERTURA.map((p, i) => {
      const fim = i + 1 < ABERTURA.length ? ABERTURA[i + 1].inicio : FIM_ABERTURA;
      return (
        <Sequence key={i} from={s2f(p.inicio)} durationInFrames={s2f(fim - p.inicio)}>
          <PalavraDestaque texto={p.palavra} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

// ---------- Cartão de título editorial ----------
const Titulo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 18 } });
  const e2 = spring({ frame: frame - 6, fps, config: { damping: 16 } });
  const linha = interpolate(frame, [10, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: COR.marrom, justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: FONTE_TEXTO, fontSize: 44, letterSpacing: "0.22em", color: COR.azul, opacity: e, marginBottom: 22 }}>
        BASTIDORES DE
      </div>
      <div style={{ fontFamily: FONTE_TEXTO, fontSize: 150, lineHeight: 1, color: COR.creme, opacity: e2, transform: `translateY(${(1 - e2) * 30}px)` }}>
        UMA MARCA
      </div>
      <div style={{ width: 380 * linha, height: 3, background: COR.azul, marginTop: 40 }} />
    </AbsoluteFill>
  );
};

// ---------- Legenda (1 a 3 palavras, terço de baixo) ----------
type Trecho = { inicio: number; texto: string; chave?: string; grifo?: boolean };

const Legenda: React.FC<{ t: Trecho }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  const chave: React.CSSProperties = { fontFamily: FONTE_TEXTO, fontStyle: "italic", fontSize: 108 };
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_AREA.left,
        right: SAFE_AREA.right,
        top: 1270,
        textAlign: "center",
        fontFamily: FONTE_TEXTO,
        fontSize: 80,
        lineHeight: 1.05,
        color: COR.creme,
        textShadow: SOMBRA,
        transform: `scale(${interpolate(e, [0, 1], [0.88, 1])})`,
        opacity: e,
      }}
    >
      {t.texto}{" "}
      {t.chave && !t.grifo ? <span style={{ ...chave, color: COR.azul }}>{t.chave}</span> : null}
      {t.chave && t.grifo ? (
        <span
          style={{
            ...chave,
            fontStyle: "normal",
            textTransform: "uppercase",
            fontSize: 96,
            display: "inline-block",
            background: COR.azul,
            color: COR.marrom,
            padding: "0 26px 6px 20px",
            textShadow: "none",
            transform: `rotate(-2deg) scale(${interpolate(e, [0, 1], [0.7, 1])})`,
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

const CENAS: { inicio: number; render: () => React.ReactNode }[] = [
  { inicio: 0, render: () => <Abertura /> },
  { inicio: FIM_ABERTURA, render: () => <Titulo /> },
  { inicio: 3.7, render: () => (<><Take n={1} /><DegradeLeitura /></>) },
  { inicio: 4.4, render: () => (<><Take n={2} pb rotulo="seu take 3 (virada em P&B)" /><DegradeLeitura /></>) },
  { inicio: 5.3, render: () => (<><Take n={3} /><DegradeLeitura /></>) },
];

export const EditorialV4: React.FC = () => (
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

export const EditorialV4Composicao: React.FC = () => (
  <Composition
    id="Editorial-v4"
    component={EditorialV4}
    durationInFrames={s2f(DURACAO)}
    fps={REELS_FPS}
    width={REELS_WIDTH}
    height={REELS_HEIGHT}
  />
);
