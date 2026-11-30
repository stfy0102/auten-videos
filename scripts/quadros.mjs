// Renderiza vários quadros parados de uma composição com um só bundle.
// uso: node scripts/quadros.mjs <composicao> <pasta-saida> seg1 seg2 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [comp, saida, ...segs] = process.argv.slice(2);
fs.mkdirSync(saida, { recursive: true });
const headless = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = fs.existsSync(headless) ? headless : null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const chromiumOptions = { gl: "swangle" };
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, chromiumOptions });
for (const s of segs) {
  const frame = Math.round(Number(s) * composition.fps);
  const out = path.join(saida, `q-${String(s).replace(".", "_")}.png`);
  await renderStill({ composition, serveUrl, output: out, frame, scale: Number(process.env.ESCALA ?? 0.5), browserExecutable, chromiumOptions });
  console.log(out);
}
