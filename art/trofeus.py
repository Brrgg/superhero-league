"""Trofeus das ligas em pixel art: uma forma por liga; o metal diz a colocacao (ouro, prata, bronze)."""
import math
from PIL import Image, ImageDraw

W, H = 64, 80
# rampas do escuro ao brilho
METAIS = [
    [(108, 66, 20), (168, 108, 30), (222, 160, 44), (252, 204, 74), (255, 244, 180)],     # ouro
    [(74, 82, 104), (120, 130, 154), (168, 178, 198), (210, 218, 232), (255, 255, 255)],  # prata
    [(84, 42, 26), (134, 70, 38), (180, 102, 54), (216, 140, 82), (248, 200, 150)],       # bronze
]
CONTORNO = (22, 12, 32, 255)
MADEIRA = [(52, 30, 22), (84, 50, 30), (118, 74, 42), (150, 100, 58), (186, 138, 88)]
PEDRA = [(46, 42, 62), (72, 68, 92), (102, 98, 124), (138, 134, 160), (186, 182, 204)]
NOITE = [(14, 8, 30), (30, 18, 58), (54, 34, 98), (86, 58, 140), (140, 110, 200)]
ESMERALDA = [(8, 66, 48), (14, 116, 74), (30, 170, 100), (90, 220, 140), (206, 255, 220)]
DIAMANTE = [(30, 80, 140), (54, 138, 200), (108, 198, 240), (176, 232, 255), (255, 255, 255)]
RUBI = [(84, 8, 34), (140, 16, 46), (204, 36, 60), (250, 92, 92), (255, 200, 190)]
AMETISTA = [(46, 16, 84), (84, 34, 140), (132, 62, 196), (184, 116, 240), (236, 206, 255)]
FOGO = [(150, 30, 20), (222, 74, 24), (252, 140, 30), (255, 206, 60), (255, 250, 190)]


class Tela:
    def __init__(self):
        self.img = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    def peca(self, rampa, desenho, contorno=True):
        """desenha uma forma e da volume: luz vindo da esquerda e de cima, contorno escuro"""
        m = Image.new("1", (W, H), 0)
        desenho(ImageDraw.Draw(m))
        px, sai = m.load(), self.img.load()
        caixa = m.getbbox()
        if not caixa:
            return
        for y in range(caixa[1], caixa[3]):
            xs = [x for x in range(caixa[0], caixa[2]) if px[x, y]]
            trechos = []
            for x in xs:  # cada trecho da linha ganha o seu proprio volume
                if trechos and x == trechos[-1][-1] + 1:
                    trechos[-1].append(x)
                else:
                    trechos.append([x])
            for t in trechos:
                for i, x in enumerate(t):
                    u = (i + 0.5) / len(t)
                    n = 3 if u < 0.22 else 4 if u < 0.32 else 3 if u < 0.45 else 2 if u < 0.74 else 1
                    if y + 1 >= H or not px[x, y + 1]:
                        n = max(0, n - 1)
                    if y == 0 or not px[x, y - 1]:
                        n = min(4, n + 1)
                    sai[x, y] = rampa[n] + (255,)
        if contorno:
            for y in range(H):
                for x in range(W):
                    if px[x, y]:
                        continue
                    if any(0 <= x + a < W and 0 <= y + b < H and px[x + a, y + b] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                        sai[x, y] = CONTORNO

    def ret(self, r, x0, y0, x1, y1, **k):
        self.peca(r, lambda d: d.rectangle((x0, y0, x1, y1), fill=1), **k)

    def poli(self, r, *p, **k):
        self.peca(r, lambda d: d.polygon(p, fill=1), **k)

    def bola(self, r, cx, cy, rx, ry=None, **k):
        ry = ry or rx
        self.peca(r, lambda d: d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=1), **k)

    def linha(self, r, larg, *p, **k):
        self.peca(r, lambda d: d.line(p, fill=1, width=larg), **k)

    def px(self, cor, *pontos):
        for p in pontos:
            if 0 <= p[0] < W and 0 <= p[1] < H:
                self.img.putpixel(p, cor + (255,))

    def brilho(self, x, y, r=2, cor=(255, 255, 255)):
        for i in range(-r, r + 1):
            self.px(cor, (x + i, y), (x, y + i))

    def gema(self, r, x, y, s=3):
        self.poli(r, (x, y - s), (x + s, y), (x, y + s), (x - s, y))
        self.px(r[4], (x - 1, y - 1))


def estrela(cx, cy, fora, dentro, pontas=5, giro=-math.pi / 2):
    return [(round(cx + math.cos(giro + i * math.pi / pontas) * (fora if i % 2 == 0 else dentro)),
             round(cy + math.sin(giro + i * math.pi / pontas) * (fora if i % 2 == 0 else dentro))) for i in range(pontas * 2)]


def espelho(pts):
    return [(63 - x, y) for x, y in pts]


def base(t, rampa, larg=28, y=68, alt=10, metal=None):
    x0 = 32 - larg // 2
    t.ret(rampa, x0 + 3, y, x0 + larg - 4, y + 3)
    t.ret(rampa, x0, y + 3, x0 + larg - 1, y + alt)
    if metal:  # plaquinha
        t.ret(metal, 26, y + 5, 37, y + alt - 2, contorno=False)


def entrada(t, m):  # caneca simples num toco de madeira
    base(t, MADEIRA, 24, 66, 11, m)
    t.ret(m, 29, 60, 34, 66)
    t.poli(m, (21, 40), (42, 40), (39, 56), (35, 61), (28, 61), (24, 56))
    t.ret(m, 20, 37, 43, 41)


def amadora(t, m):  # medalhao redondo num suporte
    base(t, MADEIRA, 30, 68, 9, m)
    t.poli(m, (27, 56), (36, 56), (40, 68), (23, 68))
    t.bola(m, 31, 40, 18)
    t.bola(m[:1] * 2 + m[1:4], 31, 40, 13)
    t.poli(m, *estrela(32, 41, 9, 4))


def bronze(t, m):  # taca classica de duas alcas
    base(t, MADEIRA, 30, 66, 11, m)
    for p in (lambda q: q, espelho):
        t.linha(m, 3, *p([(20, 28), (11, 28), (10, 36), (14, 44), (23, 48)]))
    t.poli(m, (27, 56), (36, 56), (40, 66), (23, 66))
    t.ret(m, 29, 50, 34, 57)
    t.poli(m, (17, 25), (46, 25), (43, 40), (37, 49), (26, 49), (20, 40))
    t.ret(m, 16, 21, 47, 26)
    t.poli(m, *estrela(32, 36, 6, 3))


def prata(t, m):  # escudo com duas espadas cruzadas
    for p in (lambda q: q, espelho):
        t.linha(m, 3, *p([(8, 14), (50, 60)]))
        t.linha(m, 2, *p([(42, 62), (54, 50)]))
        t.bola(m, *p([(54, 63)])[0], 2)
    base(t, PEDRA, 32, 67, 10, m)
    t.ret(m, 28, 58, 35, 67)
    t.poli(m, (17, 22), (32, 17), (46, 22), (45, 42), (39, 53), (32, 60), (24, 53), (18, 42))
    t.poli(NOITE, (22, 26), (32, 22), (41, 26), (40, 41), (32, 53), (23, 41))
    t.poli(m, *estrela(32, 36, 9, 4))


def ouro(t, m):  # taca alta com tampa e louros
    base(t, PEDRA, 34, 66, 11, m)
    for p in (lambda q: q, espelho):
        for i, (x, y) in enumerate(((19, 62), (13, 55), (9, 47), (8, 38), (10, 29), (14, 22))):
            t.bola(ESMERALDA, *p([(x, y)])[0], 4, 2)
            t.bola(m, *p([(x + 4, y - 3)])[0], 2, 3)
    t.poli(m, (26, 57), (37, 57), (41, 66), (22, 66))
    t.ret(m, 29, 48, 34, 58)
    t.bola(m, 31, 54, 5, 3)
    t.poli(m, (22, 22), (41, 22), (40, 36), (36, 48), (27, 48), (23, 36))
    t.ret(m, 20, 19, 43, 23)
    t.poli(m, (23, 18), (27, 12), (36, 12), (40, 18))
    t.bola(m, 31, 8, 3)
    t.gema(RUBI, 32, 32, 5)


def platina(t, m):  # estrela alada
    base(t, PEDRA, 30, 67, 10, m)
    t.poli(m, (28, 46), (35, 46), (39, 67), (24, 67))
    for p in (lambda q: q, espelho):
        for i, (ponta, y) in enumerate((((2, 6), 26), ((3, 19), 33), ((7, 31), 40), ((13, 40), 45))):
            t.poli(m if i % 2 == 0 else DIAMANTE, *p([(25, y - 6), ponta, (ponta[0] + 3, ponta[1] + 9), (26, y + 5)]))
    t.poli(m, *estrela(32, 33, 19, 8))
    t.bola(NOITE, 31, 33, 6)
    t.gema(DIAMANTE, 32, 33, 5)


def esmeralda(t, m):  # esmeralda gigante presa em garras
    base(t, PEDRA, 34, 66, 11, m)
    t.poli(m, (24, 58), (39, 58), (43, 66), (20, 66))
    t.poli(ESMERALDA, (24, 8), (39, 8), (50, 20), (50, 40), (39, 54), (24, 54), (13, 40), (13, 20))
    t.poli(ESMERALDA[1:] + ESMERALDA[4:], (27, 17), (36, 17), (42, 24), (42, 37), (36, 45), (27, 45), (21, 37), (21, 24), contorno=False)
    for a, b in (((24, 8), (27, 17)), ((39, 8), (36, 17)), ((50, 20), (42, 24)), ((50, 40), (42, 37)), ((39, 54), (36, 45)), ((24, 54), (27, 45)), ((13, 40), (21, 37)), ((13, 20), (21, 24))):
        t.linha(ESMERALDA[3:] + ESMERALDA[2:], 1, a, b, contorno=False)
    for p in (lambda q: q, espelho):
        t.linha(m, 3, *p([(27, 61), (15, 52), (9, 40), (13, 33)]))
        t.linha(m, 3, *p([(29, 60), (22, 50), (22, 44)]))
        t.linha(m, 3, *p([(12, 45), (4, 34), (6, 24)]))
    t.brilho(27, 22, 3)


def diamante(t, m):  # diamante flutuando sobre um anel de cristais
    base(t, NOITE, 36, 67, 10, m)
    for x, topo, l in ((15, 48, 5), (48, 48, 5), (23, 55, 4), (40, 55, 4)):
        t.poli(DIAMANTE, (x, topo), (x + l, topo + 9), (x + 2, 68), (x - 2, 68), (x - l, topo + 9))
    t.ret(m, 14, 65, 49, 68)
    t.bola(m, 31, 30, 29, 9)
    t.img.paste((0, 0, 0, 0), (11, 24, 53, 36))
    t.poli(DIAMANTE, (19, 8), (44, 8), (55, 22), (32, 52), (8, 22))
    t.poli(DIAMANTE[2:] + DIAMANTE[3:], (23, 12), (40, 12), (45, 21), (18, 21), contorno=False)
    for a, b in (((8, 22), (55, 22)), ((18, 21), (32, 52)), ((45, 21), (32, 52)), ((19, 8), (18, 21)), ((44, 8), (45, 21)), ((32, 12), (32, 21))):
        t.linha(DIAMANTE[3:] + DIAMANTE[2:], 1, a, b, contorno=False)
    t.linha(m, 3, (2, 31), (9, 36), (20, 39), (31, 40), (43, 39), (54, 36), (61, 31))
    for x, y in ((5, 8), (57, 10), (32, 2), (4, 47), (59, 46)):
        t.gema(DIAMANTE, x, y, 2)
    t.brilho(22, 16, 3)


def mestre(t, m):  # coroa sobre almofada, numa coluna
    base(t, PEDRA, 40, 68, 9, m)
    t.ret(PEDRA, 21, 52, 42, 68)
    for x in (25, 31, 37):
        t.ret(PEDRA[:4] + PEDRA[3:4], x, 55, x + 1, 66, contorno=False)
    t.ret(m, 17, 49, 46, 53)
    t.bola(RUBI, 31, 45, 21, 7)
    t.poli(m, (13, 40), (10, 14), (20, 27), (23, 8), (28, 25), (32, 3), (36, 25), (40, 8), (43, 27), (53, 14), (50, 40))
    t.ret(m, 13, 34, 50, 43)
    for x, y in ((10, 13), (23, 7), (32, 3), (40, 7), (53, 13)):
        t.bola(m, x, y, 2)
    t.gema(RUBI, 32, 38, 4)
    t.gema(DIAMANTE, 21, 38, 3)
    t.gema(DIAMANTE, 43, 38, 3)
    t.gema(AMETISTA, 32, 18, 3)


def campeoes(t, m):  # taca de orelhas gigantes com globo e estrelas
    base(t, NOITE, 34, 67, 10, m)
    for p in (lambda q: q, espelho):
        t.linha(m, 4, *p([(22, 22), (8, 17), (3, 25), (5, 39), (14, 50), (26, 53)]))
    t.poli(m, (26, 59), (37, 59), (43, 67), (20, 67))
    t.ret(m, 28, 52, 35, 60)
    t.poli(m, (18, 21), (45, 21), (44, 38), (38, 49), (34, 53), (29, 53), (25, 49), (19, 38))
    t.ret(m, 16, 17, 47, 22)
    t.bola(DIAMANTE, 31, 10, 8)
    for pts in (((26, 7), (30, 5), (32, 9), (29, 12), (26, 10)), ((34, 11), (38, 9), (37, 15), (34, 14))):
        t.poli(ESMERALDA, *pts, contorno=False)
    t.linha(m, 2, (21, 13), (31, 16), (42, 7))
    t.gema(RUBI, 32, 33, 6)
    for x, y in ((23, 29), (41, 29), (32, 45)):
        t.poli(NOITE[2:] + NOITE[3:], *estrela(x, y, 4, 2), contorno=False)
    for x, y in ((6, 8), (57, 8), (13, 4), (50, 4)):
        t.poli(m, *estrela(x, y, 4, 2))


def lendas(t, m):  # fenix de asas abertas segurando o orbe, coroa flutuando e chamas
    for i in range(16):  # raios atras de tudo
        a = i * math.pi / 8
        t.linha(AMETISTA, 1, (32, 34), (round(32 + math.cos(a) * 37), round(34 + math.sin(a) * 37)), contorno=False)
    for x, topo, l in ((12, 50, 7), (51, 50, 7), (18, 57, 5), (45, 57, 5)):
        t.poli(FOGO, (x, topo - 6), (x + l, topo + 8), (x + 3, topo + 18), (x - 3, topo + 18), (x - l, topo + 8), (x - 2, topo + 3))
    base(t, NOITE, 44, 68, 9, m)
    for x in (14, 49):
        t.gema(RUBI, x, 74, 2)
    t.poli(m, (24, 56), (39, 56), (45, 68), (18, 68))
    for p in (lambda q: q, espelho):
        for i, ponta in enumerate(((1, 2), (0, 15), (1, 28), (5, 40), (12, 49))):
            y = 32 + i * 5
            t.poli(m if i % 2 == 0 else FOGO, *p([(26, y - 5), (ponta[0] + 9, ponta[1] + 3), ponta, (ponta[0] + 3, ponta[1] + 10), (27, y + 6)]))
        t.linha(m, 3, *p([(27, 58), (20, 50), (21, 40), (25, 36)]))
        t.gema(DIAMANTE, *p([(10, 20)])[0], 2)
    t.poli(m, (27, 40), (36, 40), (39, 52), (32, 62), (24, 52))
    t.bola(AMETISTA, 31, 33, 12)
    t.bola(DIAMANTE, 31, 33, 7, contorno=False)
    t.poli(FOGO[2:] + FOGO[3:], *estrela(32, 33, 8, 3, 4), contorno=False)
    t.poli(m, (22, 15), (21, 4), (26, 10), (32, 0), (37, 10), (42, 4), (41, 15))
    t.ret(m, 22, 13, 41, 17)
    t.gema(RUBI, 32, 13, 3)
    t.gema(RUBI, 32, 50, 4)
    for x, y in ((14, 10), (50, 12), (32, 22), (6, 60), (58, 58)):
        t.brilho(x, y, 2)


FORMAS = [entrada, amadora, bronze, prata, ouro, platina, esmeralda, diamante, mestre, campeoes, lendas]


def folha():
    """colunas = ligas, linhas = 1o, 2o e 3o lugar"""
    out = Image.new("RGBA", (W * len(FORMAS), H * 3), (0, 0, 0, 0))
    for lugar, metal in enumerate(METAIS):
        for n, forma in enumerate(FORMAS):
            t = Tela()
            forma(t, metal)
            # simetria exata: a metade direita e o espelho da esquerda
            t.img.paste(t.img.crop((0, 0, W // 2, H)).transpose(Image.FLIP_LEFT_RIGHT), (W // 2, 0))
            out.paste(t.img, (n * W, lugar * H))
    return out


if __name__ == "__main__":
    folha().save("folha_trofeus.png")
