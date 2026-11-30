# Lista as pausas entre palavras (pela transcrição) e mede o volume de cada uma,
# para separar silêncio (cortar) de risada/respiração com som (manter).
import json, subprocess, sys
import numpy as np
arq, js, ini, fim = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
pcm = subprocess.run(["ffmpeg","-v","error","-i",arq,"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
a = np.frombuffer(pcm,np.int16).astype(np.float32)/32768
def db(t0,t1):
    x=a[int(t0*16000):int(t1*16000)]
    return 20*np.log10(np.sqrt(np.mean(x**2))+1e-9) if len(x) else -99
w=[p for s in json.load(open(js)) for p in s["palavras"] if ini<=p["inicio"]<fim]
print("fala media dB:", round(np.mean([db(p["inicio"],p["fim"]) for p in w]),1))
for x,y in zip(w,w[1:]):
    g=y["inicio"]-x["fim"]
    if g>0.3: print(f'{x["fim"]:6.2f}-{y["inicio"]:6.2f} gap={g:4.2f} dB={db(x["fim"]+0.05,y["inicio"]-0.05):6.1f}  ...{x["palavra"]} | {y["palavra"]}')
