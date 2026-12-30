"""Icones dos equipamentos (48x48): colunas capacete / peitoral / calca / bota, linhas comum / raro / lendario."""
from PIL import Image, ImageDraw

LADO = 48
TINTA = (16, 10, 26, 255)
# base, luz, sombra, detalhe, brilho do detalhe
MATERIAL = [
    ((158, 104, 62), (204, 150, 98), (104, 64, 40), (198, 170, 122), (236, 214, 170)),   # couro
    ((142, 160, 188), (212, 226, 244), (86, 100, 134), (62, 132, 214), (150, 214, 255)), # aco
    ((232, 176, 52), (255, 230, 128), (164, 100, 28), (206, 48, 72), (255, 150, 160)),   # ouro
]
# borda, fundo de fora, fundo do meio
MOLDURA = [
    ((122, 108, 100), (38, 30, 34), (66, 54, 56)),
    ((128, 180, 236), (18, 30, 56), (40, 66, 108)),
    ((255, 201, 74), (52, 20, 26), (108, 56, 34)),
]


def capacete(d, r, m):
    b, l, s, x, xl = m
    if r == 0:  # gorro de couro com tiras
        d.pieslice((10, 9, 38, 43), 180, 360, fill=b)
        d.rectangle((10, 25, 38, 30), fill=s)
        d.polygon([(10, 30), (16, 30), (15, 39), (11, 37)], fill=b)
        d.polygon([(32, 30), (38, 30), (37, 37), (33, 39)], fill=b)
        d.line([(24, 9), (24, 25)], fill=s, width=2)
        for px in (14, 21, 27, 34):
            d.rectangle((px, 27, px + 1, 28), fill=xl)
    elif r == 1:  # elmo de aco com viseira e penacho
        d.polygon([(23, 10), (25, 5), (33, 4), (39, 8), (41, 16), (35, 11), (28, 11)], fill=x)
        d.polygon([(11, 40), (11, 21), (15, 13), (21, 10), (27, 10), (33, 13), (37, 21), (37, 40), (29, 42), (29, 30), (19, 30), (19, 42)], fill=b)
        d.rectangle((14, 22, 34, 25), fill=TINTA)
        d.rectangle((23, 22, 25, 33), fill=s)
        d.line([(24, 11), (24, 20)], fill=l, width=2)
        for px in (13, 34):
            d.rectangle((px, 29, px + 1, 30), fill=l)
    else:  # elmo dourado alado com rubi
        for sinal in (-1, 1):
            f = lambda px: 24 + sinal * px
            d.polygon([(f(11), 24), (f(21), 6), (f(19), 15), (f(22), 14), (f(18), 22), (f(21), 22), (f(13), 31)], fill=(244, 240, 232))
        d.polygon([(13, 40), (13, 20), (18, 12), (24, 8), (30, 12), (35, 20), (35, 40), (29, 42), (27, 29), (21, 29), (19, 42)], fill=b)
        d.rectangle((16, 23, 32, 25), fill=TINTA)
        d.rectangle((23, 24, 24, 32), fill=s)
        d.polygon([(24, 13), (28, 17), (24, 21), (20, 17)], fill=x)
        d.rectangle((23, 15, 24, 16), fill=xl)


def peitoral(d, r, m):
    b, l, s, x, xl = m
    corpo = [(8, 14), (15, 8), (19, 8), (24, 13), (29, 8), (33, 8), (40, 14), (38, 21), (34, 20), (35, 40), (24, 43), (13, 40), (14, 20), (10, 21)]
    d.polygon(corpo, fill=b)
    if r == 0:  # colete com cadarco e cinto
        d.line([(24, 13), (24, 33)], fill=s, width=2)
        for y in (17, 22, 27):
            d.line([(20, y), (28, y + 3)], fill=xl)
            d.line([(28, y), (20, y + 3)], fill=xl)
        d.rectangle((14, 34, 34, 37), fill=s)
        d.rectangle((22, 33, 26, 38), fill=x)
    else:  # couraca: ombreiras, peito marcado e cinto
        for x0 in (5, 31):
            d.pieslice((x0, 8, x0 + 12, 24), 180, 360, fill=l)
            d.rectangle((x0, 16, x0 + 12, 18), fill=s)
        d.arc((14, 15, 24, 27), 20, 160, fill=s, width=2)
        d.arc((24, 15, 34, 27), 20, 160, fill=s, width=2)
        d.line([(24, 27), (24, 36)], fill=s, width=2)
        d.rectangle((14, 35, 34, 38), fill=s)
        d.polygon([(24, 14), (28, 19), (24, 24), (20, 19)], fill=x)
        d.rectangle((23, 16, 24, 17), fill=xl)
        if r == 2:
            d.line([(16, 30), (21, 33), (24, 31), (27, 33), (32, 30)], fill=l, width=2)
            d.rectangle((22, 35, 26, 39), fill=x)


def calca(d, r, m):
    b, l, s, x, xl = m
    d.polygon([(13, 8), (35, 8), (39, 42), (28, 42), (24, 22), (20, 42), (9, 42)], fill=b)
    d.rectangle((13, 8, 35, 13), fill=s)
    d.rectangle((21, 8, 27, 14), fill=x)
    d.rectangle((23, 10, 25, 11), fill=xl)
    if r == 0:  # remendos e costura
        d.rectangle((12, 25, 18, 31), fill=x)
        for px, py in ((13, 26), (16, 26), (13, 29), (16, 29)):
            d.point((px, py), fill=s)
        d.line([(33, 16), (35, 40)], fill=s)
        d.line([(10, 38), (20, 38)], fill=s)
        d.line([(28, 38), (38, 38)], fill=s)
    else:  # placas e joelheiras
        for x0 in (11, 29):
            d.polygon([(x0 + 1, 15), (x0 + 7, 15), (x0 + 6, 23), (x0 + 2, 23)], fill=l)
            d.ellipse((x0 - 1, 25, x0 + 9, 33), fill=l)
            d.rectangle((x0 + 3, 28, x0 + 5, 30), fill=x)
            d.line([(x0 - 1, 37), (x0 + 8, 37)], fill=s, width=2)


def bota(d, r, m):
    b, l, s, x, xl = m
    d.polygon([(13, 7), (27, 7), (27, 25), (33, 28), (40, 31), (42, 36), (42, 40), (13, 40)], fill=b)
    d.rectangle((13, 38, 42, 42), fill=s)
    d.rectangle((12, 7, 28, 12), fill=l if r else s)
    if r == 0:  # cadarco
        for y in (15, 20, 25):
            d.line([(20, y), (27, y + 3)], fill=xl)
            d.line([(20, y + 3), (27, y)], fill=xl)
    else:  # placas, fivela e biqueira
        for y in (18, 28):
            d.rectangle((13, y, 27, y + 3), fill=s)
            d.rectangle((18, y, 22, y + 3), fill=x)
            d.point((20, y + 1), fill=xl)
        d.polygon([(34, 29), (40, 31), (42, 36), (42, 38), (34, 38)], fill=l)
        if r == 2:  # asa no calcanhar
            d.polygon([(14, 30), (3, 14), (10, 19), (8, 12), (15, 20), (15, 15), (19, 28)], fill=(244, 240, 232))


PECAS = [capacete, peitoral, calca, bota]


def volume(peca, m):
    """luz na borda de cima/esquerda, sombra na de baixo/direita e contorno escuro em volta"""
    a = peca.load()
    solido = lambda x, y: 0 <= x < LADO and 0 <= y < LADO and a[x, y][3] > 0
    saida = peca.copy()
    o = saida.load()
    for y in range(LADO):
        for x in range(LADO):
            if solido(x, y):
                cor = a[x, y][:3]
                if not solido(x - 2, y) or not solido(x, y - 2):
                    o[x, y] = tuple(min(255, int(c + (255 - c) * 0.45)) for c in cor) + (255,)
                elif not solido(x + 3, y) or not solido(x, y + 3):
                    o[x, y] = tuple(int(c * 0.66) for c in cor) + (255,)
            elif any(solido(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                o[x, y] = TINTA
    return saida


def icone(n, raridade):
    borda, fora, meio = MOLDURA[raridade]
    im = Image.new("RGBA", (LADO, LADO), TINTA)
    d = ImageDraw.Draw(im)
    d.rectangle((1, 1, 46, 46), fill=borda)
    d.rectangle((3, 3, 44, 44), fill=fora)
    for folga, t in ((7, 0.35), (11, 0.7), (16, 1.0)):  # clarao atras da peca
        d.ellipse((folga, folga, 47 - folga, 47 - folga), fill=tuple(int(a + (b - a) * t) for a, b in zip(fora, meio)))
    peca = Image.new("RGBA", (LADO, LADO))
    PECAS[n](ImageDraw.Draw(peca), raridade, MATERIAL[raridade])
    im.alpha_composite(volume(peca, MATERIAL[raridade]))
    if raridade == 2:  # faiscas do lendario
        for x, y in ((8, 9), (39, 24), (9, 37)):
            d.line([(x - 2, y), (x + 2, y)], fill=(255, 240, 170))
            d.line([(x, y - 2), (x, y + 2)], fill=(255, 240, 170))
            d.point((x, y), fill=(255, 255, 255))
    return im


def gerar():
    folha = Image.new("RGBA", (LADO * len(PECAS), LADO * len(MATERIAL)))
    for r in range(len(MATERIAL)):
        for p in range(len(PECAS)):
            folha.paste(icone(p, r), (p * LADO, r * LADO))
    folha.save("icones_itens.png")


if __name__ == "__main__":
    gerar()
