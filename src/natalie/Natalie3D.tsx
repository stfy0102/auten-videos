// Cena 3D do Reels da Natalie: papel de verdade (malha que curva), luz e sombra reais.
// Unidades = pixels do vídeo (câmera ortográfica 1080×1920, origem no centro, y para cima).
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { C, Grao, H, MOSAICO, W, clamp, f, suave } from "./Natalie02";

const arq = (p: string) => staticFile(`assets/02-natalie/${p}`);

/** carrega texturas e segura o render até ficarem prontas */
const useTexturas = (urls: string[]) => {
  const [tex, setTex] = useState<THREE.Texture[] | null>(null);
  const [h] = useState(() => delayRender("texturas 3D"));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(urls.map((u) => loader.loadAsync(u))).then((ts) => {
      ts.forEach((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
      });
      setTex(ts);
      continueRender(h);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return tex;
};

const Luz: React.FC = () => (
  <>
    <ambientLight intensity={1.78} />
    <directionalLight
      position={[-900, 1260, 2520]}
      intensity={1.6}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-1400}
      shadow-camera-right={1400}
      shadow-camera-top={1400}
      shadow-camera-bottom={-1400}
      shadow-camera-near={100}
      shadow-camera-far={7000}
      shadow-bias={-0.0008}
      shadow-normalBias={1.5}
      shadow-radius={7}
    />
  </>
);

const Cena: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <ThreeCanvas width={W} height={H} orthographic flat shadows="soft" camera={{ position: [0, 0, 3000], zoom: 1, near: 1, far: 9000 }}>
      <Luz />
      {children}
    </ThreeCanvas>
    <Grao forca={0.3} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- folha de papel que enrola
type Vec2 = [number, number];
/**
 * Folha plana (x0..x1, y0..y1). Tudo que passa da linha de dobra (u > c, com u = p·d) enrola num
 * cilindro de raio r e volta por cima do resto, subindo de leve (como papel sendo puxado).
 */
const geometriaFolha = (x0: number, x1: number, y0: number, y1: number, d: Vec2, c: number, r: number, uvTela: boolean, uvFinal = false) => {
  const SX = 70, SY = 70;
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, SX, SY);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + mx, y = pos.getY(i) + my;
    if (uvTela) uv.setXY(i, (x + W / 2) / W, (y + H / 2) / H);
    const u = x * d[0] + y * d[1];
    let nu = u, z = 0;
    if (u > c) {
      const t = u - c;
      if (t < Math.PI * r) {
        nu = c + r * Math.sin(t / r);
        z = r * (1 - Math.cos(t / r));
      } else {
        const s = t - Math.PI * r;
        nu = c - s;
        z = 2 * r + s * 0.14;
      }
    }
    const fx = x + (nu - u) * d[0], fy = y + (nu - u) * d[1];
    pos.setXYZ(i, fx, fy, z);
    // papel translúcido: mostra o cartaz embaçado que está embaixo de onde a folha está AGORA
    if (uvFinal) uv.setXY(i, (fx + W / 2) / W, (fy + H / 2) / H);
  }
  g.computeVertexNormals();
  return g;
};

const Folha: React.FC<{
  area: [number, number, number, number]; // x0, x1, y0, y1
  d: Vec2;
  c: number;
  r: number;
  z: number;
  mapa: THREE.Texture;
  uvTela?: boolean;
  verso?: string;
  transparente?: boolean;
  /** papel vegetal: frente e verso translúcidos (sem verso branco) */
  translucida?: boolean;
}> = ({ area, d, c, r, z, mapa, uvTela = true, verso = "#F6F2EA", transparente, translucida }) => {
  const geo = useMemo(() => geometriaFolha(area[0], area[1], area[2], area[3], d, c, r, uvTela, translucida), [area, d, c, r, uvTela, translucida]);
  useEffect(() => () => geo.dispose(), [geo]);
  if (translucida)
    return (
      <mesh geometry={geo} position={[0, 0, z]} castShadow receiveShadow>
        <meshStandardMaterial map={mapa} roughness={0.9} side={THREE.DoubleSide} shadowSide={THREE.DoubleSide} />
      </mesh>
    );
  return (
    <group position={[0, 0, z]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial map={mapa} roughness={0.9} side={THREE.FrontSide} shadowSide={THREE.DoubleSide} alphaTest={transparente ? 0.5 : 0} />
      </mesh>
      <mesh geometry={geo}>
        <meshStandardMaterial color={verso} roughness={0.85} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

/**
 * Folha translúcida sendo puxada para baixo (como na referência): continua leitosa, a borda de cima
 * arqueia (o lado esquerdo desce antes) e levanta um pouco do cartaz. O UV vem da posição FINAL na tela,
 * então a folha sempre mostra o cartaz embaçado que está exatamente embaixo dela.
 */
const geometriaDeslizando = (area: [number, number, number, number], p: number) => {
  const [x0, x1, y0, y1] = area;
  const SX = 60, SY = 60;
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, SX, SY);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const pega = Math.min(1, p * 3.2); // o arco se forma logo no começo
  const desce = p * p * (3 - 2 * p) * (y1 - y0 + 520);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + mx, y = pos.getY(i) + my;
    const fx = (x - x0) / (x1 - x0); // 0 esquerda → 1 direita
    const fy = (y1 - y) / (y1 - y0); // 0 na borda de cima → 1 embaixo
    const perto = Math.max(0, 1 - fy / 0.55); // influência da borda de cima
    const k = Math.max(0, 1 - fx / 0.62);
    const arco = pega * 430 * k * k * perto * perto; // canto esquerdo arredondado
    const ny = y - desce - arco;
    const nx = x + p * 90 * (1 - fy);
    const z = pega * (70 * perto * perto + 55 * k * perto);
    pos.setXYZ(i, nx, ny, z);
    uv.setXY(i, (nx + W / 2) / W, (ny + H / 2) / H);
  }
  g.computeVertexNormals();
  return g;
};

const FolhaDeslizando: React.FC<{ area: [number, number, number, number]; p: number; z: number; mapa: THREE.Texture }> = ({ area, p, z, mapa }) => {
  const geo = useMemo(() => geometriaDeslizando(area, p), [area, p]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} position={[0, 0, z]} castShadow>
      <meshStandardMaterial map={mapa} roughness={0.9} side={THREE.DoubleSide} shadowSide={THREE.DoubleSide} />
    </mesh>
  );
};

const extremos = (area: [number, number, number, number], d: Vec2) => {
  const us = [
    [area[0], area[2]], [area[1], area[2]], [area[0], area[3]], [area[1], area[3]],
  ].map(([x, y]) => x * d[0] + y * d[1]);
  return [Math.min(...us), Math.max(...us)] as const;
};
const norm = (x: number, y: number): Vec2 => { const l = Math.hypot(x, y); return [x / l, y / l]; };

// ---------------------------------------------------------------- capa: cartaz + vegetal + selo
const AREA_CIMA: [number, number, number, number] = [-540, 540, H / 2 - 962, 960];
const AREA_BAIXO: [number, number, number, number] = [-540, 540, -960, H / 2 - 930];
const D_CIMA = norm(0.41, -0.91); // a borda de baixo levanta e a folha sai pelo canto de cima-esquerda
const R_FOLHA = 85;

const SELO_W = 520, SELO_H = 244;
const AREA_SELO: [number, number, number, number] = [-SELO_W / 2, SELO_W / 2, -SELO_H / 2, SELO_H / 2];
const D_SELO = norm(-1, 0.22); // descola pela esquerda
const R_SELO = 44;

const CAPA_TEX = ["tex/cartaz.png", "tex/vegetal-cinta.png", "tex/vegetal.png", "tex/selo.png"].map(arq);

/** t em quadros desde o início (a volta usa t invertido) */
export const Capa3D: React.FC<{ t: number }> = ({ t }) => {
  const tex = useTexturas(CAPA_TEX);
  const pSelo = interpolate(t, [f(0.4), f(1.0)], [0, 1], clamp);
  const pCima = suave(interpolate(t, [f(0.98), f(1.5)], [0, 1], clamp));
  const pBaixoLin = interpolate(t, [f(1.5), f(2.2)], [0, 1], clamp);
  const pBaixo = pBaixoLin;
  if (!tex) return null;
  const [cartaz, vegetalCinta, vegetal, selo] = tex;

  const [minC, maxC] = extremos(AREA_CIMA, D_CIMA);
  const cCima = interpolate(pCima, [0, 1], [maxC + 2, minC - 4]);

  // selo: descola (enrola da esquerda) e depois cai
  const descola = suave(interpolate(pSelo, [0, 0.6], [0, 0.74], clamp));
  const cai = interpolate(pSelo, [0.58, 1], [0, 1], clamp);
  const [minS, maxS] = extremos(AREA_SELO, D_SELO);
  const cSelo = interpolate(descola, [0, 1], [maxS + 1, minS]);
  const GIRO = (8 * Math.PI) / 180;

  return (
    <Cena>
      {/* cartaz */}
      <mesh receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={cartaz} roughness={0.95} />
      </mesh>
      {pBaixo < 1 ? <FolhaDeslizando area={AREA_BAIXO} p={pBaixoLin} z={1.5} mapa={vegetal} /> : null}
      {pCima < 1 ? <Folha area={AREA_CIMA} d={D_CIMA} c={cCima} r={R_FOLHA} z={3} mapa={pCima > 0 ? vegetal : vegetalCinta} translucida /> : null}
      {pSelo < 1 ? (
        <group
          position={[cai * 70, 30 - cai * cai * 1700, 8 + cai * 120]}
          rotation={[cai * 0.9, 0, GIRO - cai * 0.9]}
        >
          <Folha area={AREA_SELO} d={D_SELO} c={cSelo} r={R_SELO} z={0} mapa={selo} uvTela={false} verso="#FBF8F2" transparente />
        </group>
      ) : null}
    </Cena>
  );
};

// ---------------------------------------------------------------- mosaico de cartões que viram
const COLS = 3, LINS = 4, MARGEM = 12, VAO = 7;
const CW = (W - MARGEM * 2 - VAO * (COLS - 1)) / COLS;
const CH = (H - MARGEM * 2 - VAO * (LINS - 1)) / LINS;
const N = COLS * LINS;
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const JEITO = Array.from({ length: N }, (_, i) => ({ dx: (rnd(i, 1) - 0.5) * 5, dy: (rnd(i, 2) - 0.5) * 5, giro: ((rnd(i, 3) - 0.5) * 0.9 * Math.PI) / 180 }));
const ordem = (etapa: number) => Array.from({ length: N }, (_, i) => i).sort((a, b) => rnd(a, 10 + etapa) - rnd(b, 10 + etapa));

export const PASSO = f(0.9);
const VIRA = 9; // quadros que um cartão leva para virar
const ATRASO = 1.55; // quadros entre um cartão e o próximo
// sequência impressa: sacola (último corte rápido) → mockups → cartaz
const SEQ = ["f/sacola.jpg", ...MOSAICO.map((m) => `f/${m}.jpg`), "tex/cartaz.png"].map(arq);
export const T_MOSAICO_3D = ((SEQ.length - 1) * PASSO) / 30;

export const Mosaico3D: React.FC = () => {
  const frame = useCurrentFrame();
  const tex = useTexturas(SEQ);
  // uma geometria por cartão, com o UV do pedaço da imagem que cabe a ele
  const geos = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const col = i % COLS, lin = Math.floor(i / COLS);
        const x = MARGEM + col * (CW + VAO), y = MARGEM + lin * (CH + VAO);
        const g = new THREE.PlaneGeometry(CW, CH);
        const uv = g.attributes.uv as THREE.BufferAttribute;
        const u0 = x / W, u1 = (x + CW) / W, v1 = 1 - y / H, v0 = 1 - (y + CH) / H;
        uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0);
        return { g, cx: x + CW / 2 - W / 2, cy: H / 2 - (y + CH / 2) };
      }),
    [],
  );
  if (!tex) return null;
  const etapa = Math.min(SEQ.length - 2, Math.floor(frame / PASSO)); // troca de SEQ[etapa] para SEQ[etapa+1]
  const local = frame - etapa * PASSO;
  const ord = ordem(etapa);
  const entrada = interpolate(frame, [0, 6], [0, 1], clamp);
  return (
    <Cena>
      <mesh position={[0, 0, -3]} receiveShadow>
        <planeGeometry args={[W + 200, H + 200]} />
        <meshStandardMaterial color={C.mesa} roughness={1} />
      </mesh>
      {geos.map(({ g, cx, cy }, i) => {
        const ini = 3 + ord.indexOf(i) * ATRASO;
        const p = suave(interpolate(local, [ini, ini + VIRA], [0, 1], clamp));
        const a = p * Math.PI;
        const j = JEITO[i];
        const alto = Math.sin(a) * (CH / 2 + 6);
        return (
          <group key={i} position={[cx + j.dx * entrada, cy + j.dy * entrada, 1 + alto]} rotation={[-a, 0, j.giro * entrada]}>
            <mesh geometry={g} position={[0, 0, 0.6]} castShadow receiveShadow>
              <meshStandardMaterial map={tex[etapa]} roughness={0.95} shadowSide={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={g} position={[0, 0, -0.6]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
              <meshStandardMaterial map={tex[etapa + 1]} roughness={0.95} shadowSide={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </Cena>
  );
};
