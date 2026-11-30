# Alinha o texto do roteiro (legenda) aos tempos por palavra da narração e gera
# src/nivea/legendas.ts com blocos de 1 a 3 palavras + marcos de tempo.
import difflib, json, re, sys, unicodedata

ROTEIRO = """gente… ontem eu tava rolando o pinterest procurando inspiração de embalagem,
aí do nada aparece a latinha da nivea.
e me vem uma ideia: e se a nivea fosse coreana?
tipo, olha essa latinha.
todo mundo tem uma dessas em casa, né?
só que, olha só… ela existe há mais de cem anos.
e antes ela era amarela! com florzinha!
eu fiquei em choque, sério.
e eu sou meio apaixonada pela estética dos skincares coreanos, sabe?
é tudo mais clarinho, mais suave, umas embalagens diferentes.
aí eu abri o illustrator e pensei: tá… bora.
o azul eu nem tive coragem de tirar, né?
nivea sem azul é crime.
só deixei ele mais clarinho, mais suave.
a letra eu deixei bem fininha, com umas linhas retas e umas curvas no meio.
porque a linha reta passa uma coisa mais moderna, sabe?
e essas curvinhas deixam tudo mais delicado.
no símbolo, eu peguei as curvas da própria letra… e montei uma gotinha.
ela é meio abstrata de propósito, parece até uma letrinha coreana, né?
e é uma gota porque no skincare coreano a textura é tudo… faz total sentido.
mesma marca, outro universo, né?
é isso que a identidade faz.
ela muda totalmente o jeito que a marca conversa com as pessoas.
me conta aqui nos comentários se você compraria… e qual marca eu faço agora?
e agora… fica com o resultado."""

DESTAQUES = {("cem", "anos"), ("amarela",), ("crime",), ("gotinha",), ("resultado",)}
NUM = {"100": "cem"}

def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = re.sub(r"[^a-z0-9]", "", t)
    return NUM.get(t, t)

tempos = json.load(open(sys.argv[1]))
fala = [p for s in tempos for p in s["palavras"]]
toks = ROTEIRO.split()
a = [norm(t) for t in toks]
b = [norm(p["palavra"]) for p in fala]
ini = [None] * len(toks); fim = [None] * len(toks)
for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    tag, i1, i2, j1, j2 = blk
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            ini[i1 + k] = fala[j1 + k]["inicio"]; fim[i1 + k] = fala[j1 + k]["fim"]
    elif tag == "replace":  # tamanhos diferentes: espalha pelo intervalo
        t0, t1 = fala[j1]["inicio"], fala[j2 - 1]["fim"]
        n = i2 - i1
        for k in range(n):
            ini[i1 + k] = t0 + (t1 - t0) * k / n; fim[i1 + k] = t0 + (t1 - t0) * (k + 1) / n
# palavras sem par: interpola entre vizinhas
for i in range(len(toks)):
    if ini[i] is None:
        p = max([j for j in range(i) if fim[j] is not None], default=None)
        n = min([j for j in range(i + 1, len(toks)) if ini[j] is not None], default=None)
        t0 = fim[p] if p is not None else 0
        t1 = ini[n] if n is not None else t0 + 0.4
        ini[i], fim[i] = t0, max(t1, t0 + 0.05)
faltaram = [toks[i] for i in range(len(toks)) if a[i] not in b]

# blocos de 1 a 3 palavras, quebrando na pontuação; destaques ficam juntos
blocos, atual = [], []
i = 0
while i < len(toks):
    par = (a[i], a[i + 1]) if i + 1 < len(toks) else None
    if par in DESTAQUES:
        if atual: blocos.append(atual); atual = []
        blocos.append([i, i + 1]); i += 2; continue
    atual.append(i)
    quebra = re.search(r"[,.?!…:]$", toks[i]) or len(atual) == 3
    if (a[i],) in DESTAQUES: quebra = True
    if quebra: blocos.append(atual); atual = []
    i += 1
if atual: blocos.append(atual)

saida = []
for k, bl in enumerate(blocos):
    texto = " ".join(toks[j] for j in bl).rstrip(",.:…")
    if texto.endswith("…"): texto = texto[:-1]
    chave = None
    for d in DESTAQUES:
        if tuple(a[j] for j in bl[-len(d):]) == d and len(bl) >= len(d):
            chave = " ".join(toks[j].rstrip(",.:!?…") for j in bl[-len(d):])
            antes = " ".join(toks[j] for j in bl[:-len(d)])
            texto = antes
    inicio = ini[bl[0]]
    prox = ini[blocos[k + 1][0]] if k + 1 < len(blocos) else fim[bl[-1]] + 0.6
    final = min(prox, fim[bl[-1]] + 0.6)
    saida.append({"inicio": round(inicio, 3), "fim": round(final, 3), "texto": texto, "chave": chave})

with open(sys.argv[2], "w") as f:
    f.write("// Gerado por scripts/alinhar_legenda.py: legenda do roteiro nos tempos da narração (segundos, relativos à narração)\n")
    f.write("export type Bloco = { inicio: number; fim: number; texto: string; chave: string | null };\n")
    f.write("export const LEGENDA: Bloco[] = " + json.dumps(saida, ensure_ascii=False, indent=1) + ";\n")
    f.write("export const PALAVRAS: { inicio: number; fim: number; palavra: string }[] = " + json.dumps(
        [{"inicio": round(ini[i], 3), "fim": round(fim[i], 3), "palavra": toks[i]} for i in range(len(toks))], ensure_ascii=False) + ";\n")
print("blocos:", len(saida), "| sem par na transcrição:", faltaram)
for s in saida[:12]: print(s)
