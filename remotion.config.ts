/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
// 3D (Three.js): renderização por software funciona em qualquer máquina
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Ambiente na nuvem sem acesso ao download do navegador do Remotion:
// usa o Chrome Headless Shell já instalado, se existir. No seu computador isso é ignorado.
import fs from "node:fs";
const HEADLESS_LOCAL =
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(HEADLESS_LOCAL)) {
  Config.setBrowserExecutable(HEADLESS_LOCAL);
}
