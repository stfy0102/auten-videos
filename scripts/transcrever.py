# Transcreve um áudio com tempo por palavra (faster-whisper), salva JSON e imprime as frases.
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
arq, saida = sys.argv[1], sys.argv[2]
modelo = sys.argv[3] if len(sys.argv) > 3 else "small"
m = WhisperModel(modelo, device="cpu", compute_type="int8")
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language="pt", word_timestamps=True, vad_filter=False)
out = []
for s in segs:
    out.append({"inicio": s.start, "fim": s.end, "texto": s.text.strip(),
                "palavras": [{"inicio": w.start, "fim": w.end, "palavra": w.word.strip(), "prob": round(w.probability, 2)} for w in s.words]})
    print(f"[{s.start:6.2f} - {s.end:6.2f}] {s.text.strip()}")
json.dump(out, open(saida, "w"), ensure_ascii=False, indent=1)
