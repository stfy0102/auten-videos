// Reels 02 · Natalie Zanardo · linha do tempo final (capa e mosaico em 3D, cortes rápidos em papel impresso)
import React from "react";
import { AbsoluteFill, Composition, Sequence, interpolate, useCurrentFrame } from "remotion";
import { REELS_FPS } from "../Reels";
import { C, CORTES, CORTE_DUR, Cartaz, CorteView, H, W, clamp, f } from "./Natalie02";
import { Capa3D, Mosaico3D, T_MOSAICO_3D } from "./Natalie3D";

const T_CAPA = 2.35;
const T_CORTES = (CORTES.length * CORTE_DUR) / REELS_FPS;
const T_CARTAZ = 0.45;
const T_VOLTA = 2.1;
const T_FIM = 0.9;
const DUR = T_CAPA + T_CORTES + T_MOSAICO_3D + T_CARTAZ + T_VOLTA + T_FIM;

const CapaAbrindo: React.FC = () => <Capa3D t={useCurrentFrame()} />;
/** a capa de trás para frente: o vegetal volta e o selo cola de novo; termina com um push-in lento */
const CapaFechando: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.max(0, f(T_CAPA) - frame * (T_CAPA / T_VOLTA));
  const z = interpolate(frame, [f(T_VOLTA) - 15, f(T_VOLTA + T_FIM)], [1, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <Capa3D t={t} />
    </AbsoluteFill>
  );
};

export const NatalieFinal: React.FC = () => {
  const t1 = T_CAPA;
  const t2 = t1 + T_CORTES;
  const t3 = t2 + T_MOSAICO_3D;
  const t4 = t3 + T_CARTAZ;
  return (
    <AbsoluteFill style={{ background: C.off }}>
      <Sequence durationInFrames={f(t1)}>
        <CapaAbrindo />
      </Sequence>
      {CORTES.map((c, i) => (
        <Sequence key={i} from={f(t1) + i * CORTE_DUR} durationInFrames={CORTE_DUR}>
          <CorteView c={c} />
        </Sequence>
      ))}
      <Sequence from={f(t2)} durationInFrames={f(T_MOSAICO_3D)}>
        <Mosaico3D />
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

export const NatalieFinalComposicao: React.FC = () => (
  <Composition id="Natalie02" component={NatalieFinal} durationInFrames={f(DUR)} fps={REELS_FPS} width={W} height={H} />
);
