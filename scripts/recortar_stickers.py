# Recorta stickers de imagens com fundo liso: remove só o fundo ligado às bordas do recorte
# (brilhos claros dentro do objeto ficam), suaviza a borda e salva PNG transparente.
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
SRC = sys.argv[1]; OUT = sys.argv[2]
def recorta(arq, box, nome, tol=14, maior=False, furos=False, cor_fundo=None, area_min=0):
    im = Image.open(f"{SRC}/{arq}").convert("RGB")
    if box: im = im.crop(box)
    a = np.asarray(im).astype(int)
    fundo = np.array(cor_fundo) if cor_fundo is not None else a[0, 0]
    perto = np.abs(a - fundo).max(axis=2) <= tol
    lab, n = ndimage.label(perto)
    borda = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(borda))
    fg = ~bg
    fg = ndimage.binary_opening(fg, iterations=1)
    if maior:
        l2, n2 = ndimage.label(fg)
        if n2 > 1:
            tam = ndimage.sum(fg, l2, range(1, n2 + 1))
            fg = l2 == (np.argmax(tam) + 1)
    if area_min:
        l4, n4 = ndimage.label(fg)
        for k in range(1, n4 + 1):
            if (l4 == k).sum() < area_min: fg[l4 == k] = False
    if furos:  # fundo preso dentro do objeto (miolo do clipe, do alfinete): remove áreas grandes bem próximas da cor do fundo
        justo = np.abs(a - fundo).max(axis=2) <= 6
        l3, n3 = ndimage.label(justo & fg)
        for k in range(1, n3 + 1):
            if (l3 == k).sum() > 150: fg[l3 == k] = False
    alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    rgba = im.copy(); rgba.putalpha(alpha)
    bb = rgba.getbbox(); rgba = rgba.crop(bb)
    rgba.save(f"{OUT}/{nome}.png"); print(nome, rgba.size)
recorta("14.webp", (30, 10, 545, 315), "alfinete", maior=True, furos=True)
recorta("14.webp", (140, 285, 415, 620), "tachinha-creme", maior=True, cor_fundo=(255, 255, 255))
recorta("14.webp", (225, 300, 920, 845), "prendedor", maior=True, furos=True)
recorta("14.webp", (690, 50, 1090, 380), "clipe", tol=20, maior=True, furos=True)
recorta("14.webp", (35, 1380, 260, 1685), "cursor-seta", maior=True, cor_fundo=(255, 255, 255))
recorta("14.webp", (225, 1635, 450, 1930), "cursor-mao", maior=True, cor_fundo=(255, 255, 255))
recorta("14.webp", (465, 1565, 930, 1998), "estrela-grande", maior=True)
recorta("15.png", None, "alfinete-coracao", maior=True, furos=True)
recorta("16.webp", (410, 540, 960, 1075), "estrela-cromada", tol=6, maior=True)
recorta("16.webp", (250, 875, 500, 1210), "brilho-cromado", tol=6, area_min=2500)
recorta("16.webp", (470, 1090, 650, 1240), "florzinha-mini", tol=6, maior=True)
recorta("17.webp", None, "flor-cromada", maior=True)
recorta("18.webp", (280, 550, 920, 1345), "tachinha-prata", tol=6, maior=True)
