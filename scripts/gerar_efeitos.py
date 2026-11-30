# Gera os efeitos sonoros do projeto (sintetizados, sem direitos de terceiros).
import wave, numpy as np, os
SR = 48000
out = os.path.join(os.path.dirname(__file__), "..", "assets", "efeitos")
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)
t = lambda d: np.arange(int(SR*d))/SR
def env(n, a=0.005, r=None):
    e = np.ones(n); k = int(SR*a); e[:k] = np.linspace(0,1,k)
    if r: e *= np.exp(-np.arange(n)/(SR*r))
    return e
def lp(x, a):  # passa-baixa simples
    y = np.zeros_like(x); acc = 0.0
    for i,v in enumerate(x): acc += a*(v-acc); y[i]=acc
    return y
def salvar(nome, x, vol=0.8):
    x = x/ (np.max(np.abs(x))+1e-9) * vol
    with wave.open(os.path.join(out, nome+".wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x*32767).astype(np.int16).tobytes())
# pop: bolha curta, tom que sobe rápido
tt=t(0.12); f=np.linspace(300,900,len(tt)); salvar("pop", np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(tt),0.002,0.03), 0.7)
# clique de mouse
tt=t(0.05); c=rng.normal(0,1,len(tt))*env(len(tt),0.0005,0.004); salvar("clique", c+0.3*np.sin(2*np.pi*2500*tt)*env(len(tt),0.0005,0.003), 0.6)
# whoosh: ruído filtrado com volume em arco
d=0.45; tt=t(d); n=rng.normal(0,1,len(tt)); arco=np.sin(np.pi*tt/d)**2
salvar("whoosh", lp(n, 0.08)*arco, 0.6)
# whoosh acelerando (preview): ruído que sobe de brilho e volume
d=3.0; tt=t(d); n=rng.normal(0,1,len(tt)); a=np.linspace(0.01,0.35,len(tt)); y=np.zeros_like(n); acc=0
for i,v in enumerate(n): acc+=a[i]*(v-acc); y[i]=acc
salvar("whoosh-acelerando", y*np.linspace(0.1,1,len(tt))**2, 0.7)
# ding: sino suave
tt=t(1.2); s=sum(np.sin(2*np.pi*f*tt)*g for f,g in [(1318,1),(2637,0.35),(3951,0.12)])
salvar("ding", s*env(len(tt),0.002,0.35), 0.5)
# boom: grave com queda de afinação
tt=t(0.9); f=np.linspace(90,38,len(tt)); b=np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(tt),0.003,0.3)
salvar("boom", b+0.15*lp(rng.normal(0,1,len(tt)),0.05)*env(len(tt),0.001,0.05), 0.9)
# sirene curta: duas oscilações
tt=t(0.9); f=800+300*np.sin(2*np.pi*2.2*tt); sr=np.sin(2*np.pi*np.cumsum(f)/SR)
salvar("sirene", sr*env(len(tt),0.01)*np.linspace(1,0.6,len(tt)), 0.45)
# brilho (sparkle): notas agudas espalhadas
tt=t(1.0); x=np.zeros(len(tt))
for k,(st,f) in enumerate([(0,2093),(0.06,2637),(0.12,3136),(0.18,4186),(0.26,3520)]):
    i=int(st*SR); seg=np.arange(len(tt)-i)/SR
    x[i:]+=np.sin(2*np.pi*f*seg)*np.exp(-seg/0.18)*(0.8-0.1*k)
salvar("brilho", x, 0.45)
print(sorted(os.listdir(out)))
