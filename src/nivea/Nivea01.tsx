// Reels 01 · "e se a nivea fosse coreana?"
// Estilo aprovado (Editorial v4): Instrument Serif, paleta da marca, legenda no terço de baixo.
// Tudo alinhado pela fala: tempos da narração vêm de legendas.ts (segundos relativos à narração).
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COR, FONTE_TEXTO } from "../marca";
import { GuiaAreaSegura, REELS_FPS, REELS_HEIGHT, REELS_WIDTH, SAFE_AREA } from "../Reels";
import { LEGENDA, PALAVRAS } from "./legendas";

const FPS = REELS_FPS;
const PREVIEW = 3.0; // abertura com moldura (a narração já corre por baixo)
const NARR_INI = 0; // a narração começa junto com a abertura
const NARR_FIM = 70.1; // fim da fala (relativo à narração)
// Comercial: música de 13,93 s, 129 BPM, primeira batida em 0,39 s. A batida 1 cai logo depois de "fica com o resultado".
const MUSICA_DUR = 13.93;
const MUSICA_B0 = 0.39;
const OUTRO = MUSICA_DUR - MUSICA_B0; // comercial até o fim da música
export const DURACAO = NARR_INI + NARR_FIM + OUTRO;

const f = (seg: number) => Math.round(seg * FPS);
/** segundo da música -> segundo do vídeo (a batida 1 da música cai no fim da fala) */
const M = (m: number) => NARR_INI + NARR_FIM + (m - 0.39);
/** tempo da narração -> segundos do vídeo */
const N = (t: number) => NARR_INI + t;
/** primeira palavra que começa com `p`, a partir de `depois` (tempo da narração) */
const w = (p: string, depois = 0) => {
  const x = PALAVRAS.find((k) => k.inicio >= depois && k.palavra.toLowerCase().startsWith(p));
  if (!x) throw new Error(`palavra não encontrada: ${p}`);
  return x.inicio;
};

const take = (nome: string) => staticFile(`originais/proxy/${nome}.mp4`);
const sfx = (nome: string) => staticFile(`assets/efeitos/${nome}.wav`);
const SOMBRA = "0 0 2px rgba(31,23,20,.75), 0 2px 6px rgba(31,23,20,.6), 0 4px 26px rgba(31,23,20,.55)";
const sticker = (nome: string) => staticFile(`assets/stickers/${nome}.png`);

// ---------------------------------------------------------------- movimento
/** Zoom lento contínuo + punch-in opcional (segundos relativos ao início da cena). */
const Mov: React.FC<{
  dur: number;
  children: React.ReactNode;
  origem?: string;
  zoomIni?: number;
  zoomFim?: number;
  punch?: number[];
  punchForca?: number;
}> = ({ dur, children, origem = "50% 50%", zoomIni = 1, zoomFim = 1.06, punch = [], punchForca = 0.14 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let s = interpolate(frame, [0, f(dur)], [zoomIni, zoomFim], { extrapolateRight: "clamp" });
  for (const p of punch) {
    s += spring({ frame: frame - f(p), fps, config: { damping: 12, mass: 0.5 }, durationInFrames: 8 }) * punchForca;
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: origem }}>{children}</AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cenas de vídeo
type Cena = {
  ini: number; // segundos do vídeo
  fim: number;
  take: string;
  de: number; // segundo do take onde começa
  vel?: number;
  origem?: string;
  zoomIni?: number;
  zoomFim?: number;
  punch?: number[]; // segundos do vídeo
  pb?: boolean;
  somTake?: number; // volume do som do próprio take
  /** câmera: ponto do quadro (px do take 1080×1920) que fica no centro, com zoom; t em segundos do vídeo */
  foco?: { t: number; x: number; y: number; z: number }[];
  /** desenhos presos ao quadro do take (mesmas coordenadas, acompanham o zoom) */
  extra?: { em: number; el: React.ReactNode }[];
  /** tratamento de cor editorial do comercial */
  grade?: boolean;
};

const Camera: React.FC<{ c: Cena; children: React.ReactNode }> = ({ c, children }) => {
  const frame = useCurrentFrame();
  const k = c.foco!;
  const ts = k.map((p) => f(p.t - c.ini));
  const v = (campo: "x" | "y" | "z") =>
    k.length === 1
      ? k[0][campo]
      : interpolate(frame, ts, k.map((p) => p[campo]), {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: (x) => x * x * (3 - 2 * x),
        });
  const z = v("z");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: "0 0",
          transform: `translate(${540 - v("x") * z}px, ${860 - v("y") * z}px) scale(${z})`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CenaVideo: React.FC<{ c: Cena }> = ({ c }) => {
  const conteudo = (
    <>
      <OffthreadVideo
        src={take(c.take)}
        trimBefore={f(c.de)}
        playbackRate={c.vel ?? 1}
        volume={c.somTake ?? 0}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: c.pb ? "grayscale(1)" : c.grade ? "brightness(0.78) contrast(1.22) saturate(0.82)" : undefined }}
      />
      {(c.extra ?? []).map((x, i) => (
        <Sequence key={i} from={f(x.em - c.ini)} layout="none">
          {x.el}
        </Sequence>
      ))}
    </>
  );
  if (c.foco) return <Camera c={c}>{conteudo}</Camera>;
  return (
    <Mov
      dur={c.fim - c.ini}
      origem={c.origem}
      zoomIni={c.zoomIni}
      zoomFim={c.zoomFim}
      punch={(c.punch ?? []).map((p) => p - c.ini)}
    >
      {conteudo}
    </Mov>
  );
};

/** Traços na letra final (take "construindo-simbolo-com-a-letra", 4–7 s): hastes retas do E e a curva do V */
const Tracos: React.FC<{ tipo: "retas" | "curvas" | "curva-close" }> = ({ tipo }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const st = { stroke: "#6F93C4", strokeWidth: 5, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p };
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>
      {tipo === "retas" ? (
        <>
          <path d="M 727 842 L 643 842 L 643 1013 L 727 1013" {...st} />
          <path d="M 643 927 L 717 927" {...st} />
        </>
      ) : tipo === "curvas" ? (
        <path d="M 598 840 C 590 925, 560 985, 492 1012" {...st} />
      ) : (
        <path d="M 712 812 C 705 1040, 600 1230, 362 1335" {...st} strokeWidth={8} />
      )}
    </svg>
  );
};

// ---------------------------------------------------------------- comercial (depois de "fica com o resultado")
// Tempos em segundos da MÚSICA (batidas de 0,466 s a partir de 0,39). Clipes "c-*" = vídeos que ela mandou para o comercial.
const B = (k: number) => MUSICA_B0 + k * (60 / 129.2);
const ZC = { zoomIni: 1.14, zoomFim: 1.0 }; // corte com "soco" (zoom rápido para trás)
const COMERCIAL: Cena[] = [
  // energia alta: um corte por batida
  { ini: B(0), fim: B(1), take: "c-ia-luxury", de: 0.8, vel: 1.2, ...ZC },
  { ini: B(1), fim: B(2), take: "c-ia-macro-b", de: 1.7, vel: 1.2, ...ZC },
  { ini: B(2), fim: B(3), take: "c-torriden", de: 1.6, vel: 1.4, ...ZC },
  { ini: B(3), fim: B(4), take: "c-ia-macro-a", de: 2.6, vel: 1.3, ...ZC },
  { ini: B(4), fim: B(5), take: "c-nuori", de: 2.4, vel: 1.2, ...ZC },
  { ini: B(5), fim: B(6), take: "c-druxiidi", de: 2.4, vel: 1.4, ...ZC },
  { ini: B(6), fim: B(7), take: "c-tomalasenko", de: 1.4, vel: 1.2, zoomIni: 1.3, zoomFim: 1.18 },
  { ini: B(7), fim: B(8), take: "c-vichy", de: 0.4, vel: 1.3, ...ZC },
  // respiro: cortes de 2 batidas com push-in
  { ini: B(8), fim: B(10), take: "resultado-1-latinha-nova", de: 0.2, vel: 1.1, zoomIni: 1.0, zoomFim: 1.18 },
  { ini: B(10), fim: B(12), take: "c-ia-hero", de: 3.8, vel: 1.2, zoomIni: 1.05, zoomFim: 1.2 },
  { ini: B(12), fim: B(14), take: "c-vichy", de: 3.3, vel: 0.9, zoomIni: 1.0, zoomFim: 1.15 },
  { ini: B(14), fim: B(16), take: "c-ia-macro-b", de: 3.4, vel: 1.1, zoomIni: 1.05, zoomFim: 1.2 },
  { ini: B(16), fim: B(18), take: "c-nuori", de: 5.2, vel: 1.0, zoomIni: 1.0, zoomFim: 1.15 },
  // pico: meia batida por corte
  { ini: B(18), fim: B(18.5), take: "c-ia-macro-a", de: 3.6, vel: 1.4, ...ZC },
  { ini: B(18.5), fim: B(19), take: "c-torriden", de: 3.6, vel: 1.4, ...ZC },
  { ini: B(19), fim: B(19.5), take: "c-druxiidi", de: 4.6, vel: 1.4, ...ZC },
  { ini: B(19.5), fim: B(20), take: "c-tomalasenko", de: 3.4, vel: 1.4, zoomIni: 1.3, zoomFim: 1.18 },
  { ini: B(20), fim: B(20.5), take: "c-ia-macro-b", de: 6.2, vel: 1.4, ...ZC },
  { ini: B(20.5), fim: B(21), take: "c-ia-macro-a", de: 5.6, vel: 1.4, ...ZC },
  // COMING SOON sobre o brilho passando na lata
  { ini: B(21), fim: B(24), take: "c-ia-luxury", de: 2.4, vel: 1.0, zoomIni: 1.12, zoomFim: 1.0 },
  // final: a lata fechando, "qual a próxima?"
  { ini: B(24), fim: MUSICA_DUR, take: "latinha-fechando", de: 1.0, vel: 1.15, zoomIni: 1.0, zoomFim: 1.1 },
];
/** batidas com flash branco */
const FLASHES = [B(0), B(8), B(18), B(21), B(24)];

/** Flash branco curto (4 quadros) */
const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#FFFFFF", opacity: interpolate(frame, [0, 4], [0.9, 0], { extrapolateRight: "clamp" }) }} />;
};

/** Tratamento editorial do comercial: grão de filme que muda a cada quadro + vinheta suave */
const Grao: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.32 }}>
        <filter id="grao">
          <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={frame % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grao)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(12,15,24,.62) 100%)" }} />
      <AbsoluteFill style={{ background: "rgba(16,22,38,.16)", mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};


// Preview: um pedacinho de cada take, bem acelerado
// [take, segundo de início, velocidade]: só trechos que não aparecem em nenhum outro momento do Reels
export const PREVIEW_TAKES: [string, number, number][] = [
  ["pinterest-skincare", 7.25, 2],
  ["rolando-nivea", 10, 4],
  ["pinterest-lata-nivea", 12, 4],
  ["pesquisando-historia-nivea", 6.0, 3.4],
  ["testando-cores-e-mudando-azul", 60, 4],
  ["testando-tipografia", 22, 4],
  ["construindo-simbolo-ii", 55, 4],
  ["creme-textura", 18.65, 3.4],
]
export const PREV_DUR = PREVIEW / PREVIEW_TAKES.length;

export const CENAS: Cena[] = [
  // "gente… rolando o pinterest… procurando inspiração de embalagem"
  { ini: N(0), fim: N(w("aí")), take: "pinterest-skincare", de: 0, vel: 2 },
  // "aí do nada aparece a"
  { ini: N(w("aí")), fim: N(w("latinha")), take: "rolando-nivea", de: 4.5, vel: 3 },
  // "latinha da nivea… e me veio uma ideia" (lata aparece: zoom rápido + ding)
  { ini: N(w("latinha")), fim: N(w("e", w("ideia"))), take: "pinterest-lata-nivea", de: 4.8, vel: 1, origem: "62% 45%", punch: [N(w("latinha")) + 0.15] },
  // "e se a nivea fosse coreana?"
  { ini: N(w("e", w("ideia"))), fim: N(w("tipo")), take: "pinterest-lata-nivea", de: 8.5, vel: 1, origem: "60% 45%", zoomIni: 1.1, zoomFim: 1.18 },
  // "tipo, olha essa latinha. todo mundo tem uma dessas em casa, né?"
  { ini: N(w("tipo")), fim: N(w("só")), take: "zoom-latinha-nivea", de: 1.4, vel: 1, origem: "40% 40%" },
  // "só que, olha só… ela existe há mais de cem anos"
  { ini: N(w("só")), fim: N(w("e", w("anos"))), take: "pesquisando-historia-nivea", de: 0, vel: 2, punch: [N(w("cem"))] },
  // "e antes ela era amarela! com florzinha!"
  { ini: N(w("e", w("anos"))), fim: N(w("eu", w("florzinha"))), take: "pesquisando-historia-nivea", de: 7.3, vel: 1, origem: "55% 45%", punch: [N(w("amarela"))] },
  // "eu fiquei em choque, sério"
  { ini: N(w("eu", w("florzinha"))), fim: N(w("e", w("sério"))), take: "pesquisando-historia-nivea", de: 9.9, vel: 0.5, origem: "55% 45%", zoomIni: 1.14, zoomFim: 1.22 },
  // "estética dos skincares coreanos… diferentes… dá vontade de comprar" (vídeo segue; fotos aparecem por cima)
  { ini: N(w("e", w("sério"))), fim: N(w("aí", w("diferentes"))), take: "pinterest-skincare", de: 8.1, vel: 0.5 },
  // "aí eu abri o illustrator e pensei:"
  { ini: N(w("aí", w("diferentes"))), fim: N(w("tá")), take: "abrindo-illustrator", de: 1.2, vel: 2 },
  // "tá… bora" (teclado baixinho do próprio take)
  { ini: N(w("tá")), fim: N(w("o", w("bora"))), take: "digitando-teclado", de: 2, vel: 1, somTake: 0.35 },
  // "o azul eu nem tive coragem de tirar, né?" (acelerado)
  { ini: N(w("o", w("bora"))), fim: N(w("nivea", w("tirar"))), take: "testando-cores-e-mudando-azul", de: 0, vel: 6 },
  // "nivea sem azul é crime"
  { ini: N(w("nivea", w("tirar"))), fim: N(w("só", w("crime"))), take: "testando-cores-e-mudando-azul", de: 15, vel: 2, origem: "55% 45%", punch: [N(w("crime"))] },
  // "só deixei ele mais clarinho, mais suave" (volta ao normal quando o azul clarinho aparece)
  { ini: N(w("só", w("crime"))), fim: N(w("a", w("suave", w("crime")))), take: "testando-cores-e-mudando-azul", de: 21.6, vel: 1, origem: "40% 45%", punch: [N(w("clarinho", w("crime")))] },
  // "a letra eu deixei bem" (acelerado nas trocas)
  { ini: N(w("a", w("suave", w("crime")))), fim: N(w("fininha")), take: "testando-tipografia", de: 3, vel: 3, foco: [{ t: N(39.1), x: 300, y: 900, z: 1.8 }, { t: N(40.38), x: 298, y: 918, z: 2.6 }] },
  // "fininha, com umas linhas retas e umas curvas no meio" (VERSÃO FINAL da letra: zoom no E reto, depois desliza para a curva do V)
  {
    ini: N(w("fininha")), fim: N(w("porque")), take: "construindo-simbolo-com-a-letra", de: 4.0, vel: 1,
    foco: [
      { t: N(w("fininha")), x: 570, y: 925, z: 1.35 },
      { t: N(w("retas")), x: 685, y: 925, z: 2.4 },
      { t: N(w("curvas")), x: 685, y: 925, z: 2.4 },
      { t: N(w("curvas")) + 0.4, x: 545, y: 925, z: 2.4 },
    ],
    extra: [
      { em: N(w("retas")), el: <Tracos tipo="retas" /> },
      { em: N(w("curvas")) + 0.3, el: <Tracos tipo="curvas" /> },
    ],
  },
  // "porque a linha reta passa uma coisa mais moderna, sabe?" (a letra final inteira)
  { ini: N(w("porque")), fim: N(w("e", w("sabe", w("porque")))), take: "construindo-simbolo-com-a-letra", de: 4.0 + (N(w("porque")) - N(w("fininha"))), vel: 1, foco: [{ t: N(w("porque")), x: 570, y: 925, z: 1.3 }, { t: N(w("e", w("sabe", w("porque")))), x: 570, y: 925, z: 1.45 }] },
  // "e essas curvinhas deixam tudo mais delicado." (close da curva do V, contorno desenhado)
  { ini: N(w("e", w("sabe", w("porque")))), fim: N(w("no", w("delicado"))), take: "construindo-simbolo-com-a-letra", de: 14.0, vel: 1, origem: "50% 55%", zoomIni: 1.05, zoomFim: 1.15, extra: [{ em: N(w("curvinhas")), el: <Tracos tipo="curva-close" /> }] },
  // "e o símbolo foi o que eu mais amei." (bem acelerado)
  { ini: N(w("no", w("delicado"))), fim: N(w("eu", w("símbolo"))), take: "inicio-da-construcao-do-simbolo-derivado-da-tipo", de: 4, vel: 8 },
  // "olha só: eu peguei as curvas da própria letra…" (velocidade normal: a prova)
  { ini: N(w("eu", w("símbolo"))), fim: N(w("e", w("letra…"))), take: "grifando-as-curvas-do-simbolo-e-da-tipografia", de: 4.2, vel: 1.4, punch: [N(w("peguei"))] },
  // "e montei uma gotinha." (bem acelerado até ficar pronto)
  { ini: N(w("e", w("letra…"))), fim: N(w("ela", w("gotinha"))), take: "construindo-simbolo-ii", de: 24, vel: 15, origem: "55% 60%", zoomIni: 2.0, zoomFim: 2.15, punch: [N(w("gotinha"))] },
  // "ela é meio abstrata… letrinha coreana, né? e é uma gota porque no skincare coreano" (símbolo sozinho, zoom-out lento)
  { ini: N(w("ela", w("gotinha"))), fim: N(w("a", w("skincare", w("gotinha")))), take: "construindo-simbolo-ii", de: 77.6, vel: 0.9, origem: "45% 47%", zoomIni: 1.35, zoomFim: 1.15 },
  // "a textura é tudo… aquele creminho que hidrata, a pele brilhando."
  { ini: N(w("a", w("skincare", w("gotinha")))), fim: N(w("mesma")), take: "creme-textura", de: 16.5, vel: 0.88 },
  // (mesma marca, outro universo: tela dividida, ver TelaDividida)
  // "é isso que a identidade faz. ela muda totalmente o jeito que a marca conversa com as pessoas."
  { ini: N(w("é", w("universo"))), fim: N(w("me", w("pessoas"))), take: "zoom-processo-simbolo", de: 0.5, vel: 1.2 },
  // "me conta aqui nos comentários se você compraria… e qual marca eu faço agora?"
  { ini: N(w("me", w("pessoas"))), fim: N(w("e", w("agora"))), take: "digitando-teclado", de: 12, vel: 1, somTake: 0.25 },
  // "e agora… fica com o resultado." (letra + símbolo prontos, sem mostrar a lata ainda)
  { ini: N(w("e", w("agora"))), fim: N(NARR_FIM), take: "construindo-simbolo-com-a-letra", de: 44, vel: 1, origem: "50% 45%", zoomIni: 1.2, zoomFim: 1.35 },
  // COMERCIAL depois de "fica com o resultado": cortes na batida da música
  ...COMERCIAL.map((c) => ({ ...c, ini: M(c.ini), fim: M(c.fim), grade: true })),
];

// ---------------------------------------------------------------- textos e inserções
const entrada = (frame: number, fps: number, atraso = 0) =>
  spring({ frame: frame - atraso, fps, config: { damping: 11, mass: 0.6 } });

/** Faixa escura suave atrás de textos grandes, para lerem sobre a tela do notebook */
const Faixa: React.FC<{ top: number; altura: number; forca?: number }> = ({ top, altura, forca = 0.55 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: top - altura * 0.35,
        height: altura * 1.7,
        opacity: o,
        background: `linear-gradient(to bottom, rgba(31,23,20,0), rgba(31,23,20,${forca}) 30%, rgba(31,23,20,${forca}) 70%, rgba(31,23,20,0))`,
      }}
    />
  );
};

/** Texto grande com pop (e balanço opcional) */
const TextoPop: React.FC<{
  texto: string;
  tam?: number;
  top?: number;
  cor?: string;
  balanco?: boolean;
  italico?: boolean;
  faixa?: boolean;
}> = ({ texto, tam = 110, top = 640, cor = COR.creme, balanco, italico, faixa = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = entrada(frame, fps);
  const giro = balanco ? Math.sin(frame / 3) * 4 * Math.max(0, 1 - frame / 40) : 0;
  const linhas = Math.ceil((texto.length * tam * 0.42) / 900);
  return (
    <>
    {faixa ? <Faixa top={top} altura={tam * 1.05 * linhas} /> : null}
    <div
      style={{
        position: "absolute",
        left: SAFE_AREA.left + 20,
        right: SAFE_AREA.right + 20,
        top,
        textAlign: "center",
        fontFamily: FONTE_TEXTO,
        fontStyle: italico ? "italic" : "normal",
        fontSize: tam,
        lineHeight: 1.02,
        color: cor,
        textShadow: SOMBRA,
        transform: `scale(${interpolate(e, [0, 1], [0.6, 1])}) rotate(${giro}deg)`,
        opacity: Math.min(1, e * 1.5),
      }}
    >
      {texto}
    </div>
    </>
  );
};

/** Texto que aparece digitando */
const TextoDigitando: React.FC<{ texto: string; dur: number; top?: number; tam?: number }> = ({
  texto,
  dur,
  top = 620,
  tam = 104,
}) => {
  const frame = useCurrentFrame();
  const n = Math.floor(interpolate(frame, [0, f(dur)], [0, texto.length], { extrapolateRight: "clamp" }));
  const cursor = Math.floor(frame / 8) % 2 === 0 ? "|" : " ";
  return (
    <>
    <div
      style={{
        position: "absolute",
        left: SAFE_AREA.left + 40,
        right: SAFE_AREA.right + 40,
        top,
        textAlign: "center",
        fontFamily: FONTE_TEXTO,
        fontSize: tam,
        lineHeight: 1.05,
        color: COR.creme,
        textShadow: SOMBRA,
      }}
    >
      {texto.slice(0, n)}
      <span style={{ opacity: 0.8 }}>{cursor}</span>
    </div>
    </>
  );
};

/** Etiqueta de papel torta com imagem */
const Etiqueta: React.FC<{ src: string; giro?: number; top?: number; left?: number; larg?: number; semBorda?: boolean }> = ({
  src,
  giro = -7,
  top = 300,
  left = 520,
  larg = 440,
  semBorda,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = entrada(frame, fps);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        width: larg,
        padding: semBorda ? 0 : 18,
        background: semBorda ? undefined : "#FBF8F1",
        boxShadow: "0 24px 50px -20px rgba(31,23,20,.7)",
        transform: `rotate(${giro}deg) scale(${interpolate(e, [0, 1], [0.4, 1])})`,
        opacity: Math.min(1, e * 2),
      }}
    >
      <Img src={src} style={{ width: "100%", display: "block" }} />
    </div>
  );
};

/** Sticker no canto (meme) */
const Sticker: React.FC<{ src: string; top?: number; left?: number; larg?: number; giro?: number }> = ({
  src,
  top = 220,
  left = 600,
  larg = 380,
  giro = 6,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = entrada(frame, fps);
  return (
    <Img
      src={src}
      style={{
        position: "absolute",
        top,
        left,
        width: larg,
        borderRadius: 24,
        boxShadow: "0 20px 40px -18px rgba(31,23,20,.7)",
        transform: `rotate(${giro}deg) scale(${interpolate(e, [0, 1], [0.3, 1])})`,
      }}
    />
  );
};

/** Colagem coreana: imagens tortinhas se empilhando, acelerando */
const COREANAS = [1, 2, 3, 4, 5].map((i) => staticFile(`assets/01-nivea/coreanas/coreana-${i}.png`));
const COLAGEM_TEMPOS = [0, 1.7, 3.0, 4.0, 4.7]; // começa devagar e acelera
const COLAGEM_POS = [
  { top: 330, left: 90, larg: 560, giro: -6 },
  { top: 420, left: 470, larg: 520, giro: 5 },
  { top: 760, left: 140, larg: 500, giro: 3 },
  { top: 880, left: 520, larg: 460, giro: -4 },
  { top: 560, left: 290, larg: 520, giro: -2 },
];
const Colagem: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, f(dur)], [1, 1.06]);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      {COREANAS.map((src, i) => (
        <Sequence key={i} from={f(COLAGEM_TEMPOS[i])} layout="none">
          <Etiqueta src={src} {...COLAGEM_POS[i]} semBorda />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** Bolinha da cor antiga -> setinha -> bolinha da cor nova */
const Bolinhas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = entrada(frame, fps);
  const b = entrada(frame, fps, 8);
  const c = entrada(frame, fps, 14);
  const bola = (cor: string, e: number): React.CSSProperties => ({
    width: 150,
    height: 150,
    borderRadius: "50%",
    background: cor,
    border: "8px solid #FBF8F1",
    boxShadow: "0 16px 30px -14px rgba(31,23,20,.7)",
    transform: `scale(${e})`,
  });
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 40 }}>
      <div style={bola("#0B2A8C", a)} />
      <div style={{ fontFamily: FONTE_TEXTO, fontSize: 110, color: COR.creme, textShadow: SOMBRA, opacity: b }}>→</div>
      <div style={bola("#A9C3E6", c)} />
    </div>
  );
};

/** ㅇ (letra coreana) em cinza clarinho + setinha + "achei parecido 👀" */
const LetraCoreana: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = entrada(frame, fps);
  const e2 = entrada(frame, fps, 8);
  return (
    <>
      <svg viewBox="0 0 200 200" style={{ position: "absolute", top: 640, left: 660, width: 220, transform: `scale(${e})` }}>
        <circle cx={100} cy={100} r={72} stroke="#E8E6E1" strokeWidth={26} fill="none" />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 880,
          left: 560,
          fontFamily: FONTE_TEXTO,
          fontSize: 64,
          color: COR.creme,
          textShadow: SOMBRA,
          opacity: e2,
          transform: `rotate(-4deg) scale(${interpolate(e2, [0, 1], [0.6, 1])})`,
        }}
      >
        ↑ achei parecido
      </div>
    </>
  );
};

/** Tela dividida: lata original x lata nova */
const TelaDividida: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, f(dur)], [1, 1.05]);
  const metade: React.CSSProperties = { position: "absolute", left: 0, width: 1080, height: 960, overflow: "hidden" };
  return (
    <AbsoluteFill style={{ background: COR.marrom }}>
      <div style={{ ...metade, top: 0 }}>
        <OffthreadVideo
          src={take("rolando-nivea")}
          trimBefore={f(12.6)}
          playbackRate={0.5}
          volume={0}
          style={{ width: 1080, height: 1920, objectFit: "cover", transform: `translateY(-560px) scale(${z * 1.6})`, transformOrigin: "40% 45%" }}
        />
      </div>
      <div style={{ ...metade, top: 960 }}>
        <OffthreadVideo
          src={take("construindo-simbolo-ii")}
          trimBefore={f(43.5)}
          playbackRate={0.6}
          volume={0}
          style={{ width: 1080, height: 1920, objectFit: "cover", transform: `translateY(-480px) scale(${z})` }}
        />
      </div>
      <div style={{ position: "absolute", top: 957, left: 0, right: 0, height: 6, background: COR.creme }} />
    </AbsoluteFill>
  );
};



/** Sticker recortado (PNG transparente), entra com pop e balança de leve */
const Adesivo: React.FC<{ nome: string; top: number; left: number; larg: number; giro?: number; balanca?: boolean }> = ({
  nome,
  top,
  left,
  larg,
  giro = 0,
  balanca,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = entrada(frame, fps);
  const b = balanca ? Math.sin(frame / 5) * 6 : 0;
  return (
    <Img
      src={sticker(nome)}
      style={{
        position: "absolute",
        top,
        left,
        width: larg,
        filter: "drop-shadow(0 14px 18px rgba(31,23,20,.45))",
        transform: `rotate(${giro + b}deg) scale(${interpolate(e, [0, 1], [0.2, 1])})`,
      }}
    />
  );
};

/** Moldura da abertura: estampa de fundo e o vídeo reduzido; nos últimos 0,35 s cresce para a tela cheia */
const MolduraAbertura: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [f(PREVIEW - 0.35), f(PREVIEW)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (x) => x * x * (3 - 2 * x),
  });
  const escala = interpolate(k, [0, 1], [0.8, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("assets/01-nivea/estampa.png")})`, backgroundSize: "620px auto" }} />
      <AbsoluteFill
        style={{
          transform: `scale(${escala})`,
          borderRadius: interpolate(k, [0, 1], [10, 0]),
          overflow: "hidden",
          boxShadow: "0 30px 60px -20px rgba(31,23,20,.55)",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Abertura: "e se a nivea fosse / coreana?" (coreana maior) */
const TituloAbertura: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = entrada(frame, fps);
  const b = entrada(frame, fps, 8);
  const base: React.CSSProperties = { fontFamily: FONTE_TEXTO, color: COR.creme, textShadow: SOMBRA, textAlign: "center", lineHeight: 1 };
  return (
    <div style={{ position: "absolute", left: SAFE_AREA.left, right: SAFE_AREA.right, top: 600 }}>
      <div style={{ ...base, fontSize: 96, opacity: a, transform: `scale(${interpolate(a, [0, 1], [0.7, 1])})` }}>e se a nivea fosse</div>
      <div style={{ ...base, fontSize: 190, marginTop: 6, opacity: b, transform: `scale(${interpolate(b, [0, 1], [0.6, 1])})` }}>coreana?</div>
    </div>
  );
};

/** Final por cima do vídeo: "qual a / próxima?" (próxima maior) */
const FinalTexto: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = entrada(frame, fps);
  const b = entrada(frame, fps, 6);
  const base: React.CSSProperties = { fontFamily: FONTE_TEXTO, color: COR.creme, textShadow: SOMBRA, textAlign: "center", lineHeight: 1 };
  return (
    <>
      <div style={{ position: "absolute", left: SAFE_AREA.left, right: SAFE_AREA.right, top: 430 }}>
        <div style={{ ...base, fontSize: 96, opacity: a }}>qual a</div>
        <div style={{ ...base, fontSize: 200, opacity: b, transform: `scale(${interpolate(b, [0, 1], [0.6, 1])})` }}>próxima?</div>
      </div>
      <div style={{ position: "absolute", bottom: SAFE_AREA.bottom + 40, left: 0, right: 0, textAlign: "center", fontFamily: FONTE_TEXTO, fontSize: 30, color: COR.creme, textShadow: SOMBRA, opacity: 0.85 }}>
        conceito não oficial, sem ligação com a marca
      </div>
    </>
  );
};

// ---------------------------------------------------------------- legenda
/** blocos que não aparecem porque o mesmo texto já está grande na tela */
const LEGENDA_OCULTA = new Set(["e se a", "nivea fosse coreana?", "mesma marca"]);

const BlocoLegenda: React.FC<{ texto: string; chave: string | null }> = ({ texto, chave }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 14, mass: 0.5 }, durationInFrames: 8 });
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_AREA.left,
        right: SAFE_AREA.right,
        top: 1290,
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
      {texto}
      {chave ? (
        <span style={{ fontStyle: "italic", fontSize: 118, color: COR.azul }}>
          {texto ? " " : ""}
          {chave}
        </span>
      ) : null}
    </div>
  );
};


// ---------------------------------------------------------------- composição
type Item = { em: number; dur: number; el: React.ReactNode };

export const Nivea01: React.FC = () => {
  const colagemIni = N(w("e", w("sério")));
  const colagemFim = N(w("aí", w("diferentes")));
  const divIni = N(w("mesma"));
  const divFim = N(w("outro"));
  const finalIni = M(B(24)) + 0.15;

  const insercoes: Item[] = [
    // preview
    { em: 0.15, dur: PREVIEW - 0.5, el: <TituloAbertura /> },
    // e se a nivea fosse coreana?
    { em: N(w("e", w("ideia"))), dur: N(w("tipo")) - N(w("e", w("ideia"))), el: <TextoDigitando texto="e se a nivea fosse coreana?" dur={1.2} /> },
    // 100 ANOS??
    { em: N(w("cem")), dur: N(w("e", w("anos"))) - N(w("cem")) + 0.4, el: <TextoPop texto="100 ANOS??" tam={170} top={560} balanco /> },
    // lata amarela antiga
    { em: N(w("florzinha")), dur: N(w("e", w("sério"))) - N(w("florzinha")), el: <Adesivo nome="flor-cromada" top={260} left={700} larg={300} giro={12} balanca /> },
    // meme de choque
    { em: N(w("choque")) - 0.3, dur: N(w("e", w("sério"))) - N(w("choque")) + 0.3, el: <Sticker src={staticFile("assets/01-nivea/memes/choque.png")} top={260} left={80} larg={360} giro={-7} /> },
    // cursor clicando quando a latinha aparece
    { em: N(w("latinha")) - 0.45, dur: 1.2, el: <Adesivo nome="cursor-seta" top={760} left={640} larg={110} giro={-8} /> },
    // colagem coreana
    { em: colagemIni, dur: colagemFim - colagemIni, el: <Colagem dur={colagemFim - colagemIni} /> },
    { em: colagemIni + 0.1, dur: colagemFim - colagemIni - 0.1, el: <Sequence from={f(COLAGEM_TEMPOS[0] + 0.25)} layout="none"><Adesivo nome="tachinha-prata" top={290} left={300} larg={120} giro={-20} /></Sequence> },
    { em: colagemIni + COLAGEM_TEMPOS[2] + 0.2, dur: colagemFim - colagemIni - COLAGEM_TEMPOS[2] - 0.2, el: <Adesivo nome="clipe" top={720} left={150} larg={130} giro={-14} /> },
    { em: colagemIni + 0.3, dur: colagemFim - colagemIni - 0.3, el: <TextoPop texto="a vibe coreana" tam={110} top={200} /> },
    // tá... bora 💻
    { em: N(w("bora")), dur: N(w("o", w("bora"))) - N(w("bora")) + 0.3, el: <TextoPop texto="tá... bora" tam={130} top={620} /> },
    // é um CRIME 🚨
    { em: N(w("crime")), dur: N(w("só", w("crime"))) - N(w("crime")) + 0.6, el: <TextoPop texto="é um CRIME" tam={150} top={600} balanco /> },
    // bolinhas cor antiga -> nova
    { em: N(w("clarinho", w("crime"))), dur: N(w("a", w("suave", w("crime")))) - N(w("clarinho", w("crime"))), el: <Bolinhas /> },
    // moderna / delicada
    { em: N(w("moderna")), dur: N(w("no", w("delicado"))) - N(w("moderna")), el: <TextoPop texto="moderna" tam={70} top={420} italico /> },
    { em: N(w("delicado")), dur: N(w("no", w("delicado"))) - N(w("delicado")) + 0.01, el: <TextoPop texto="delicada" tam={70} top={1060} italico /> },
    // "o símbolo foi o que eu mais amei": alfinete com coração
    { em: N(w("símbolo")), dur: N(w("peguei")) - N(w("símbolo")) + 0.6, el: <Adesivo nome="alfinete-coracao" top={250} left={720} larg={230} giro={-10} balanca /> },
    // gotinha pronta: estrela e brilho cromados
    { em: N(w("gotinha")), dur: N(w("ela", w("gotinha"))) - N(w("gotinha")) + 0.8, el: <><Adesivo nome="estrela-cromada" top={300} left={90} larg={230} giro={-12} balanca /><Adesivo nome="brilho-cromado" top={980} left={800} larg={150} giro={8} /></> },
    // letra coreana
    { em: N(w("letrinha")), dur: N(w("a", w("skincare", w("gotinha")))) - N(w("letrinha")), el: <LetraCoreana /> },
    // a textura é tudo 💧
    { em: N(w("textura")), dur: N(w("mesma")) - N(w("textura")), el: <TextoPop texto="a textura é tudo" tam={120} top={520} /> },
    // mesma marca -> outro universo
    { em: divIni, dur: divFim - divIni, el: <TelaDividida dur={divFim - divIni} /> },
    { em: divIni + 0.1, dur: N(w("é", w("universo"))) - divIni, el: <TextoPop texto="mesma marca → outro universo" tam={66} top={918} /> },
    // comentários: mãozinha pixelada
    { em: N(w("comentários")), dur: N(w("e", w("faço"))) - N(w("comentários")) + 0.2, el: <Adesivo nome="cursor-mao" top={1060} left={800} larg={150} giro={10} balanca /> },
    // final
    { em: finalIni, dur: DURACAO - finalIni, el: <FinalTexto /> },
    // comercial: COMING SOON, grão e flashes
    { em: M(B(0)), dur: DURACAO - M(B(0)), el: <Grao /> },
    ...FLASHES.map((t) => ({ em: M(t), dur: 0.2, el: <Flash /> })),
  ];

  const sons: { em: number; nome: string; vol?: number }[] = [
    { em: N(w("latinha")) - 0.25, nome: "clique", vol: 0.7 },
    { em: N(w("latinha")) + 0.15, nome: "ding", vol: 0.5 },
    { em: N(w("e", w("ideia"))), nome: "pop", vol: 0.5 },
    { em: N(w("cem")), nome: "whoosh", vol: 0.5 },
    { em: N(w("amarela")), nome: "boom", vol: 0.8 },
    { em: N(w("choque")) - 0.3, nome: "pop", vol: 0.5 },
    ...COLAGEM_TEMPOS.map((t) => ({ em: colagemIni + t, nome: "pop", vol: 0.28 })),
    { em: N(w("florzinha")), nome: "pop", vol: 0.35 },
    { em: N(w("símbolo")), nome: "pop", vol: 0.35 },
    { em: N(w("bora")), nome: "pop", vol: 0.5 },
    { em: N(w("crime")), nome: "sirene", vol: 0.45 },
    { em: N(w("clarinho", w("crime"))), nome: "ding", vol: 0.5 },
    { em: N(w("fininha")), nome: "whoosh", vol: 0.4 },
    { em: N(w("porque")), nome: "whoosh", vol: 0.4 },
    { em: N(w("peguei")), nome: "whoosh", vol: 0.4 },
    { em: N(w("gotinha")), nome: "brilho", vol: 0.55 },
    { em: N(w("letrinha")), nome: "pop", vol: 0.45 },
    { em: N(w("textura")), nome: "pop", vol: 0.4 },
    { em: divIni, nome: "whoosh", vol: 0.45 },
    { em: N(w("comentários")), nome: "pop", vol: 0.45 },

  ];

  return (
    <AbsoluteFill style={{ background: COR.marrom }}>
      {/* cenas */}
      {CENAS.map((c, i) => (
        <Sequence key={`c${i}`} from={f(c.ini)} durationInFrames={Math.max(1, f(c.fim) - f(c.ini))}>
          <CenaVideo c={c} />
        </Sequence>
      ))}
      {/* preview: vídeo reduzido numa moldura com a estampa; cresce quando a narração começa */}
      <Sequence durationInFrames={f(PREVIEW)}>
        <MolduraAbertura>
          {PREVIEW_TAKES.map(([nome, de, vel], i) => (
            <Sequence key={`p${i}`} from={f(i * PREV_DUR)} durationInFrames={f(PREV_DUR)}>
              <CenaVideo c={{ ini: 0, fim: PREV_DUR, take: nome, de, vel, zoomIni: 1.05, zoomFim: 1.12 }} />
            </Sequence>
          ))}
        </MolduraAbertura>
      </Sequence>
      {/* inserções */}
      {insercoes.map((it, i) => (
        <Sequence key={`i${i}`} from={f(it.em)} durationInFrames={Math.max(1, f(it.dur))}>
          {it.el}
        </Sequence>
      ))}
      {/* legenda */}
      {LEGENDA.filter((b) => !LEGENDA_OCULTA.has(b.texto) && N(b.inicio) >= PREVIEW - 0.2).map((b, i) => (
        <Sequence key={`l${i}`} from={f(N(b.inicio))} durationInFrames={Math.max(1, f(N(b.fim)) - f(N(b.inicio)))} layout="none">
          <BlocoLegenda texto={b.texto} chave={b.chave} />
        </Sequence>
      ))}
      {/* narração */}
      <Sequence from={f(NARR_INI)}>
        <Audio src={staticFile("originais/narracao/narracao-final.wav")} />
      </Sequence>
      {/* música do comercial: a batida 1 cai logo depois de "fica com o resultado" */}
      <Sequence from={f(M(0))}>
        <Audio src={staticFile("assets/01-nivea/musica-comercial.wav")} volume={(fr) => interpolate(fr, [f(MUSICA_DUR) - 12, f(MUSICA_DUR)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      </Sequence>
      {/* efeitos */}
      {sons.map((s, i) => (
        <Sequence key={`s${i}`} from={f(s.em)} layout="none">
          <Audio src={sfx(s.nome)} volume={s.vol ?? 0.5} />
        </Sequence>
      ))}
      <GuiaAreaSegura />
    </AbsoluteFill>
  );
};

export const Nivea01Composicao: React.FC = () => (
  <Composition
    id="Nivea01"
    component={Nivea01}
    durationInFrames={f(DURACAO)}
    fps={FPS}
    width={REELS_WIDTH}
    height={REELS_HEIGHT}
  />
);
