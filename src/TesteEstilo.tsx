// "Teste antes de fixar": 3 opções de estilo, prévia de 5 s cada.
// Os blocos de cor ocupam o lugar dos takes dela até os vídeos chegarem.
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
import { COR, FONTE_LEGENDA, FONTE_TITULO } from "./marca";
import { GuiaAreaSegura, REELS_FPS, REELS_HEIGHT, REELS_WIDTH, SAFE_AREA } from "./Reels";

type Opcao = "A" | "B" | "C";

// Fala simulada (tempos em segundos), como se viessem da transcrição
type Trecho = { inicio: number; texto: string; chave?: string };
const FALA: Trecho[] = [
  { inicio: 0.0, texto: "hoje eu" },
  { inicio: 0.6, texto: "te mostro" },
  { inicio: 1.3, texto: "como nasce" },
  { inicio: 2.0, texto: "uma", chave: "marca" },
  { inicio: 3.0, texto: "do", chave: "zero" },
  { inicio: 3.9, texto: "em", chave: "3 semanas" },
];
const DURACAO = 5;

// Cenas cortadas no começo de frases (1 a 2 s cada)
const CENAS = [0, 1.3, 3.0, 3.9];

const s2f = (s: number) => Math.round(s * REELS_FPS);

// ---------- Lugar do take (placeholder) ----------
const TONS: [string, string][] = [
  [COR.salvia, COR.areia],
  [COR.areia, COR.creme],
  [COR.azul, COR.salvia],
  [COR.areia, COR.salvia],
];

export const Take: React.FC<{ n: number; pb?: boolean; rotulo?: string }> = ({ n, pb, rotulo }) => {
  const [a, b] = TONS[n % TONS.length];
    return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${a}, ${b})`,
        filter: pb ? "grayscale(1) contrast(1.1)" : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.top + 20,
          left: SAFE_AREA.left + 30,
          fontFamily: FONTE_LEGENDA,
          fontSize: 28,
          color: COR.marrom,
          opacity: 0.45,
        }}
      >
        {rotulo ?? `seu take ${n + 1}`}
      </div>
    </AbsoluteFill>
  );
};

// Degradê suave no terço de baixo para a legenda clara ficar legível sobre qualquer vídeo
export const DegradeLeitura: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(to bottom, rgba(31,23,20,0) 55%, rgba(31,23,20,.55) 80%, rgba(31,23,20,.3) 100%)",
      pointerEvents: "none",
    }}
  />
);

// ---------- Legenda ----------
const LinhaLegenda: React.FC<{
  t: Trecho;
  cor: string;
  corChave: string;
  sombra: boolean;
  estiloChave: "texto" | "etiqueta";
}> = ({ t, cor, corChave, sombra, estiloChave }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  const escala = interpolate(entra, [0, 1], [0.85, 1]);
  const shadow = sombra ? "0 2px 18px rgba(31,23,20,.75)" : "none";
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
        color: cor,
        textShadow: shadow,
        transform: `scale(${escala})`,
        opacity: entra,
      }}
    >
      {t.texto}
      {t.chave ? (
        estiloChave === "texto" ? (
          <span style={{ color: corChave, fontWeight: 800, fontSize: 88 }}>
            {" "}
            {t.chave}
          </span>
        ) : (
          <>
            {" "}
            <span
              style={{
                display: "inline-block",
                background: COR.azul,
                color: COR.marrom,
                fontWeight: 800,
                fontSize: 88,
                padding: "0 18px",
                transform: "rotate(-2deg)",
                textShadow: "none",
              }}
            >
              {t.chave}
            </span>
          </>
        )
      ) : null}
    </div>
  );
};

const Legendas: React.FC<{
  cor: string;
  corChave: string;
  sombra: boolean;
  estiloChave: "texto" | "etiqueta";
  pular?: number[];
}> = (p) => (
  <>
    {FALA.map((t, i) => {
      if (p.pular?.includes(i)) return null;
      const fim = i + 1 < FALA.length ? FALA[i + 1].inicio : DURACAO;
      return (
        <Sequence key={i} from={s2f(t.inicio)} durationInFrames={s2f(fim - t.inicio)} layout="none">
          <LinhaLegenda t={t} cor={p.cor} corChave={p.corChave} sombra={p.sombra} estiloChave={p.estiloChave} />
        </Sequence>
      );
    })}
  </>
);

const Cenas: React.FC<{ render: (i: number) => React.ReactNode }> = ({ render }) => (
  <>
    {CENAS.map((ini, i) => {
      const fim = i + 1 < CENAS.length ? CENAS[i + 1] : DURACAO;
      return (
        <Sequence key={i} from={s2f(ini)} durationInFrames={s2f(fim - ini)}>
          {render(i)}
        </Sequence>
      );
    })}
  </>
);

// ---------- Opção A: Limpa ----------
// takes + legenda creme com sombra; respiro creme com a palavra-chave em título
const RespiroA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ background: COR.creme, justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.14em", color: COR.marrom, marginBottom: 24, opacity: e }}>
        DO
      </div>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 700, fontSize: 150, color: COR.marrom, opacity: e, transform: `translateY(${(1 - e) * 40}px)` }}>
        ZERO.
      </div>
    </AbsoluteFill>
  );
};

const OpcaoA: React.FC = () => (
  <AbsoluteFill>
    <Cenas render={(i) => (i === 2 ? <RespiroA /> : (<><Take n={i} /><DegradeLeitura /></>))} />
    <Legendas cor={COR.creme} corChave={COR.azul} sombra estiloChave="texto" pular={[4]} />
  </AbsoluteFill>
);

// ---------- Opção B: Editorial ----------
// abre com título grande em fundo marrom; preto e branco na virada
export const TituloB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 18 } });
  const linha = interpolate(frame, [6, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: COR.marrom, justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.14em", color: COR.areia, opacity: e }}>
        BASTIDORES DE
      </div>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 700, fontSize: 112, color: COR.creme, marginTop: 20, opacity: e, letterSpacing: interpolate(e, [0, 1], [0.08, 0]) + "em" }}>
        UMA MARCA
      </div>
      <div style={{ width: 360 * linha, height: 3, background: COR.azul, marginTop: 36 }} />
    </AbsoluteFill>
  );
};

const OpcaoB: React.FC = () => (
  <AbsoluteFill>
    <Cenas render={(i) => (i === 0 ? <TituloB /> : (<><Take n={i} pb={i === 2} /><DegradeLeitura /></>))} />
    <Legendas cor={COR.creme} corChave={COR.azul} sombra estiloChave="texto" pular={[0, 1]} />
  </AbsoluteFill>
);

// ---------- Opção C: Colagem ----------
// fundo areia, takes como fotos coladas, palavra-chave em etiqueta azul, asterisco do site
const Asterisco: React.FC<{ x: number; y: number; tam: number; cor: string }> = ({ x, y, tam, cor }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="-10 -10 20 20" width={tam} height={tam} style={{ position: "absolute", left: x, top: y, transform: `rotate(${frame * 1.5}deg)` }}>
      <path d="M0 -9V9M-9 0H9M-6.4 -6.4L6.4 6.4M6.4 -6.4L-6.4 6.4" stroke={cor} strokeWidth={2.6} strokeLinecap="round" />
    </svg>
  );
};

const FotoColada: React.FC<{ n: number }> = ({ n }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 13, mass: 0.7 } });
  const giro = [-3, 2.5, -1.5, 3][n % 4];
  return (
    <AbsoluteFill style={{ background: COR.areia }}>
      {/* papel rasgado de fundo */}
      <div
        style={{
          position: "absolute",
          left: -40,
          top: 980,
          width: 1160,
          height: 520,
          background: COR.salvia,
          opacity: 0.55,
          clipPath:
            "polygon(0 8%, 9% 2%, 18% 9%, 30% 3%, 41% 10%, 55% 1%, 66% 8%, 79% 2%, 90% 9%, 100% 4%, 100% 100%, 0 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 300,
          width: 780,
          height: 900,
          background: COR.creme,
          padding: 22,
          boxShadow: "0 30px 60px -30px rgba(31,23,20,.6)",
          transform: `rotate(${giro}deg) scale(${interpolate(e, [0, 1], [0.92, 1])})`,
          opacity: e,
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
          <Take n={n} />
        </div>
      </div>
      <Asterisco x={820} y={250} tam={90} cor={COR.marrom} />
    </AbsoluteFill>
  );
};

const OpcaoC: React.FC = () => (
  <AbsoluteFill>
    <Cenas render={(i) => <FotoColada n={i} />} />
    <Legendas cor={COR.marrom} corChave={COR.marrom} sombra={false} estiloChave="etiqueta" />
  </AbsoluteFill>
);

// ---------- Composição ----------
const OPCOES: Record<Opcao, React.FC> = { A: OpcaoA, B: OpcaoB, C: OpcaoC };

export const TesteEstilo: React.FC<{ opcao: Opcao }> = ({ opcao }) => {
  const O = OPCOES[opcao];
  return (
    <AbsoluteFill>
      <O />
      <GuiaAreaSegura />
    </AbsoluteFill>
  );
};

export const TesteEstiloComposicoes: React.FC = () => (
  <>
    {(["A", "B", "C"] as Opcao[]).map((o) => (
      <Composition
        key={o}
        id={`Teste-${o}`}
        component={TesteEstilo}
        durationInFrames={s2f(DURACAO)}
        fps={REELS_FPS}
        width={REELS_WIDTH}
        height={REELS_HEIGHT}
        defaultProps={{ opcao: o }}
      />
    ))}
  </>
);
