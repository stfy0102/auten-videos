# Monta a narração final: trechos de cada gravação, pausas longas encurtadas
# (mantém as que têm som, ex.: risadas), limpeza de chiado, volume igualado e 1,12x.
import json, subprocess, sys
import numpy as np

PAUSA = 0.25      # pausa que fica no lugar de um silêncio longo
MIN_GAP = 0.32    # só mexe em pausas maiores que isso
RISADA_DB = -54   # pausa mais alta que isso tem som (risada): mantém
VELOC = 1.12

def rms_db(a, t0, t1):
    x = a[int(t0*16000):int(t1*16000)]
    return 20*np.log10(np.sqrt(np.mean(x**2))+1e-9) if len(x) else -99

def trechos(arq, js, ini, fim):
    pcm = subprocess.run(["ffmpeg","-v","error","-i",arq,"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
    a = np.frombuffer(pcm,np.int16).astype(np.float32)/32768
    w = [p for s in json.load(open(js)) for p in s["palavras"] if ini <= p["inicio"] < fim]
    keep, t0 = [], ini
    for x, y in zip(w, w[1:]):
        g = y["inicio"] - x["fim"]
        if g > MIN_GAP and rms_db(a, x["fim"]+0.05, y["inicio"]-0.05) < RISADA_DB:
            keep.append((t0, x["fim"] + PAUSA/2))
            t0 = y["inicio"] - PAUSA/2
    keep.append((t0, fim))
    return keep

partes = [("audio-1.m4a","audio-1.json",2.0,59.3), ("audio-2.m4a","audio-2.json",1.25,34.9)]
inputs, filtros, n = [], [], 0
for i,(arq,js,ini,fim) in enumerate(partes):
    inputs += ["-i", arq]
    for (a,b) in trechos(arq,js,ini,fim):
        filtros.append(f"[{i}:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=mono[s{n}]"); n+=1
cadeia = "".join(f"[s{k}]" for k in range(n)) + f"concat=n={n}:v=0:a=1,highpass=f=70,afftdn=nf=-45,atempo={VELOC},loudnorm=I=-16:TP=-1.5:LRA=11[out]"
subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y",*inputs,"-filter_complex",";".join(filtros)+";"+cadeia,"-map","[out]","-ar","48000","narracao-final.wav"],check=True)
print("trechos:", n)
