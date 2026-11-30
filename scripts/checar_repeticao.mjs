// Lista o trecho de cada take usado (segundos do take) e avisa se dois trechos do mesmo take se sobrepõem.
import { CENAS, PREVIEW_TAKES, PREV_DUR } from "../.tmp-check/nivea.mjs";
const usos = [];
for (const c of CENAS) usos.push({ take: c.take, de: c.de, ate: c.de + (c.fim - c.ini) * (c.vel ?? 1), onde: `${c.ini.toFixed(1)}s` });
for (const [take, de, vel] of PREVIEW_TAKES) usos.push({ take, de, ate: de + PREV_DUR * vel, onde: "preview" });
usos.push({ take: "rolando-nivea", de: 12.6, ate: 12.6 + 0.6, onde: "tela dividida" });
usos.push({ take: "construindo-simbolo-ii", de: 43.5, ate: 43.5 + 0.7, onde: "tela dividida" });
usos.sort((a, b) => a.take.localeCompare(b.take) || a.de - b.de);
let ok = true;
for (let i = 1; i < usos.length; i++) {
  const a = usos[i - 1], b = usos[i];
  if (a.take === b.take && b.de < a.ate - 0.05) { ok = false; console.log(`SOBREPÕE ${a.take}: ${a.de.toFixed(2)}-${a.ate.toFixed(2)} (${a.onde}) x ${b.de.toFixed(2)}-${b.ate.toFixed(2)} (${b.onde})`); }
}
for (const u of usos) console.log(`${u.take.padEnd(52)} ${u.de.toFixed(2).padStart(6)} → ${u.ate.toFixed(2).padStart(6)}  ${u.onde}`);
console.log(ok ? "OK: nenhum trecho repetido" : "ATENÇÃO: há trechos repetidos");
