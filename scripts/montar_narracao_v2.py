# Narração v2 (ElevenLabs direto): uma gravação só, pausas encurtadas, risadas mantidas, 1,12x.
import json, subprocess
ARQ, JS = "v2-parte-b.mp3", "v2-parte-b.json"
PAUSA = 0.16          # respiração que fica no lugar de cada pausa
RISADAS = [11.10, 23.34, 43.40]  # pausas com risada ([laughs] do roteiro): mantém até 0,5 s
VELOC = 1.12
w = [p for s in json.load(open(JS)) for p in s["palavras"]]
keep, t0 = [], 0.0
for x, y in zip(w, w[1:]):
    g = y["inicio"] - x["fim"]
    if g <= 0.2: continue
    risada = any(abs(x["fim"] - r) < 0.15 for r in RISADAS)
    alvo = min(g, 0.5) if risada else PAUSA
    if g > alvo + 0.02:
        keep.append((t0, x["fim"] + alvo / 2))
        t0 = y["inicio"] - alvo / 2
keep.append((t0, w[-1]["fim"] + 0.25))
filtros = [f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[s{i}]" for i, (a, b) in enumerate(keep)]
cadeia = "".join(f"[s{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1,atempo={VELOC},loudnorm=I=-16:TP=-1.5:LRA=11[out]"
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", ARQ, "-filter_complex", ";".join(filtros) + ";" + cadeia,
                "-map", "[out]", "-ar", "48000", "-ac", "1", "narracao-final.wav"], check=True)
print("trechos:", len(keep))
