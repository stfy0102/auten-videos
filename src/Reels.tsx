import { AbsoluteFill, Composition, getRemotionEnvironment } from "remotion";

// Formato do Instagram Reels
export const REELS_WIDTH = 1080;
export const REELS_HEIGHT = 1920;
export const REELS_FPS = 30;

// Área segura do Instagram (1080x1920): perfil, legenda e botões ficam aqui
export const SAFE_AREA = {
  top: 154,
  bottom: 126,
  left: 34,
  right: 34,
} as const;

type Props = {
  mostrarAreaSegura: boolean;
};

// Guia visual da área segura: aparece só no Studio, nunca no vídeo exportado
export const GuiaAreaSegura: React.FC = () => {
  if (getRemotionEnvironment().isRendering) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.top,
          bottom: SAFE_AREA.bottom,
          left: SAFE_AREA.left,
          right: SAFE_AREA.right,
          border: "4px dashed rgba(255, 0, 80, 0.8)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Reels: React.FC<Props> = ({ mostrarAreaSegura }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      {/* As cenas, legendas e elementos entram aqui, alinhados pela fala */}
      {mostrarAreaSegura ? <GuiaAreaSegura /> : null}
    </AbsoluteFill>
  );
};

export const ReelsComposition: React.FC = () => {
  return (
    <Composition
      id="Reels"
      component={Reels}
      durationInFrames={REELS_FPS * 5}
      fps={REELS_FPS}
      width={REELS_WIDTH}
      height={REELS_HEIGHT}
      defaultProps={{ mostrarAreaSegura: true }}
    />
  );
};
