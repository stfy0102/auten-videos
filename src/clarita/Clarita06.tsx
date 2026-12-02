// Post 06 · Clarita Atelier · logotipo sendo escrito à mão:
// o "Clarita" aparece na ordem em que seria escrito (C, l, a, r, i, t, a e a cauda), depois o pingo
// do i e o corte do t; por fim entram "ATELIER" e "FLORES ARTESANAIS", letra por letra.
// Como funciona: assets/06-clarita-logo/escrita-tempo.png guarda, para cada pixel da letra, em que
// ponto da escrita a caneta passa por ele (R e G = posição de 0 a 65535, B = cobertura do pixel).
// A cada quadro pintamos só os pixels por onde a caneta já passou.
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Composition, Easing, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ATELIER, FLORES_ARTESANAIS, PINGO, TRACOS, VIEWBOX } from "./claritaLogo";

const FPS = 30;
const W = 1080;
const H = 1350;
const AMEIXA = "#5A2D57";
const RGB = [0x5a, 0x2d, 0x57];
const FUNDO = "#F5F2EE";
const MAPA = { w: 2276, h: 560 }; // tamanho do mapa de tempo (2 px por unidade do desenho)

// ---------- ritmo da escrita ----------
const INICIO = 0.5; // s de respiro antes de a caneta encostar
const VEL = 660; // unidades do desenho por segundo (mais alto = escreve mais rápido)
const PAUSA = 0.07; // s quando a caneta levanta para retomar a letra
const PAUSA_LONGA = 0.22; // s antes do pingo do i e do corte do t
const MACIO = 0.0035; // suavidade da ponta do traço (fração da escrita inteira)

// tempos de cada traço, em sequência; o último (corte do t) vem depois do pingo
const N = TRACOS.length;
const total = TRACOS.reduce((x, y) => x + y, 0);
const acum = TRACOS.reduce<number[]>((ac, l) => [...ac, ac[ac.length - 1] + l / total], [0]);
const tempos: { de: number; ate: number }[] = [];
let t = INICIO;
for (let i = 0; i < N - 1; i++) {
  const dur = TRACOS[i] / VEL;
  tempos.push({ de: t, ate: t + dur });
  t += dur + PAUSA;
}
const T_PINGO = t + PAUSA_LONGA - PAUSA;
const T_CORTE = T_PINGO + 0.3;
tempos.push({ de: T_CORTE, ate: T_CORTE + TRACOS[N - 1] / (VEL * 0.8) });
const T_ATELIER = tempos[N - 1].ate + 0.35;
const T_FLORES = T_ATELIER + 0.45;
const DUR = T_FLORES + 1.6 + 2.2;

// a mão acelera no meio do traço e desacelera nas pontas, mas só de leve
const ritmo = Easing.bezier(0.3, 0.1, 0.55, 1);

// em que ponto da escrita (0 a 1) a caneta está no segundo s
const posicao = (s: number) => {
  let u = 0;
  for (let i = 0; i < N; i++) {
    if (s < tempos[i].de) break;
    const p = interpolate(s, [tempos[i].de, tempos[i].ate], [0, 1], { extrapolateRight: "clamp", easing: ritmo });
    u = acum[i] + (acum[i + 1] - acum[i]) * p;
  }
  return s >= tempos[N - 1].ate ? 2 : u; // no fim, tudo revelado
};

let mapa: Uint8ClampedArray | null = null;

const Escrita: React.FC<{ largura: number }> = ({ largura }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [pronto, setPronto] = useState(mapa !== null);
  const [espera] = useState(() => (mapa ? null : delayRender("mapa de tempo da escrita")));

  useLayoutEffect(() => {
    if (mapa) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = MAPA.w;
      c.height = MAPA.h;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      mapa = ctx.getImageData(0, 0, MAPA.w, MAPA.h).data;
      setPronto(true);
      if (espera !== null) continueRender(espera);
    };
    img.src = staticFile("assets/06-clarita-logo/escrita-tempo.png");
  }, [espera]);

  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx || !mapa) return;
    const u = posicao(frame / FPS);
    const saida = ctx.createImageData(MAPA.w, MAPA.h);
    const o = saida.data;
    for (let i = 0; i < mapa.length; i += 4) {
      const cob = mapa[i + 2];
      if (cob === 0) continue;
      const up = (mapa[i] * 256 + mapa[i + 1]) / 65535;
      const k = (u - up) / MACIO;
      if (k <= 0) continue;
      o[i] = RGB[0];
      o[i + 1] = RGB[1];
      o[i + 2] = RGB[2];
      o[i + 3] = cob * (k >= 1 ? 1 : k);
    }
    ctx.putImageData(saida, 0, 0);
  }, [frame, pronto]);

  return <canvas ref={ref} width={MAPA.w} height={MAPA.h} style={{ position: "absolute", left: 0, top: 0, width: largura, height: (largura * MAPA.h) / MAPA.w }} />;
};

export const Clarita06: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const escala = 880 / VIEWBOX.w;
  const pingo = interpolate(s, [T_PINGO, T_PINGO + 0.16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  const letra = (i: number, t0: number, passo: number) => {
    const p = interpolate(s, [t0 + i * passo, t0 + i * passo + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    return { opacity: p, transform: `translateY(${(1 - p) * 5}px)` };
  };
  return (
    <AbsoluteFill style={{ background: FUNDO, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: VIEWBOX.w * escala, height: VIEWBOX.h * escala }}>
        <Escrita largura={(MAPA.w / 2) * escala} />
        <svg width={VIEWBOX.w * escala} height={VIEWBOX.h * escala} viewBox={`0 0 ${VIEWBOX.w} ${VIEWBOX.h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={PINGO} fill={AMEIXA} style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${pingo})` }} />
          {ATELIER.map((d, i) => (
            <path key={i} d={d} fill={AMEIXA} style={letra(i, T_ATELIER, 0.07)} />
          ))}
          {FLORES_ARTESANAIS.map((d, i) => (
            <path key={i} d={d} fill={AMEIXA} style={letra(i, T_FLORES, 0.05)} />
          ))}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const Clarita06Composicao: React.FC = () => (
  <Composition id="Clarita06" component={Clarita06} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={W} height={H} />
);
