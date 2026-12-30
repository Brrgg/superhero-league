"""Andar, correr e rolar com a base. Reaproveita o corpo e a espingarda de animar_base.py."""
import math
from PIL import Image, ImageDraw
import animar_base as a

CHAO = 46
CALCA_F, CALCA_T, BRILHO = (52, 52, 52), (13, 32, 48), (124, 124, 124)
BOTA = (132, 60, 64)


def tela():
    img = Image.new("RGB", (a.W, a.H), a.FUNDO)
    d = ImageDraw.Draw(img)
    d.line([(a.OX - 1, a.OY + 47), (a.OX + 15, a.OY + 47)], fill=a.SOMBRA)
    d.line([(a.OX + 2, a.OY + 48), (a.OX + 12, a.OY + 48)], fill=a.SOMBRA)
    return img


OSSO = 10.8  # coxa e canela


def bacia(img, hy, cor):
    """Une as duas pernas por baixo do casaco."""
    d = ImageDraw.Draw(img)
    d.rectangle([a.OX + 5, a.OY + hy - 2, a.OX + 10, a.OY + hy + 1], fill=cor)


def perna(img, quadril, fase, passo, altura, cor, apoio, hy=24):
    """Pe no chao indo para tras durante `apoio` do ciclo; o resto no ar indo para frente."""
    if fase < apoio:
        t = fase / apoio
        pe = (quadril + passo - 2 * passo * t, CHAO)
    else:
        t = (fase - apoio) / (1 - apoio)
        vai = t * t * (3 - 2 * t)  # sai e chega no chao sem tranco
        pe = (quadril - passo + 2 * passo * vai, CHAO - altura * math.sin(math.pi * t))
    # joelho: coxa e canela de tamanho fixo, dobrando para a frente
    dx, dy = pe[0] - quadril, pe[1] - 1 - hy
    d_ = math.hypot(dx, dy) or 1
    dobra = math.sqrt(max(0, OSSO * OSSO - d_ * d_ / 4))
    joelho = (quadril + dx / 2 + dy / d_ * dobra, hy + dy / 2 - dx / d_ * dobra)
    pts = [(round(x) + a.OX, round(y) + a.OY) for x, y in ((quadril, hy), joelho, (pe[0], pe[1] - 1))]
    d = ImageDraw.Draw(img)
    d.line(pts[1:], fill=cor, width=2)
    d.line(pts[:2], fill=cor, width=3)
    for x, y in pts[:2]:  # tampa as falhas nas juntas
        d.rectangle([x - 1, y - 1, x, y], fill=cor)
    a.px(img, (joelho[0] + 1, joelho[1] + 1), BRILHO)
    x, y = pe
    for dx, dy, c in [(-1, -1, BRILHO), (0, -1, BRILHO), (-1, 0, BOTA), (0, 0, BOTA), (1, 0, BOTA), (2, 0, BOTA)]:
        a.px(img, (x + dx, y + dy), c)


def tronco(eixo, ang):
    """Cabeca, casaco, bracos e arma numa camada transparente."""
    chave = (255, 0, 255)
    cam = Image.new("RGB", (a.W, a.H), chave)
    corpo = a.CORPO.crop((0, 0, a.CORPO.width, 24))
    cam.paste(corpo, (a.OX, a.OY), corpo)
    gat, apoio = a.ponto(eixo, ang, -4, 1), a.ponto(eixo, ang, 8, 1)
    a.braco(cam, (11, 10), apoio, (2, 3), a.CASACO, a.CASACO_S)
    a.braco(cam, (4, 10), gat, (-4, 3), a.CASACO, a.CASACO_S)
    a.espingarda(cam, eixo, ang, 0)
    a.mao(cam, gat)
    a.mao(cam, apoio)
    cam = cam.convert("RGBA")
    cam.putdata([(0, 0, 0, 0) if p[:3] == chave else p for p in cam.get_flattened_data()])
    return cam


def colar(img, cam, sobe, inclina):
    """Cola o tronco fileira a fileira: quanto mais alta, mais para a frente."""
    for y in range(a.H):
        desvio = max(0, round((a.OY + 24 - y) * inclina))
        linha = cam.crop((0, y, a.W, y + 1))
        img.paste(linha, (desvio, y - sobe), linha)


def passo(i, n, correndo):
    fase = i / n
    onda = math.sin(2 * math.pi * fase)
    if correndo:
        cfg = dict(passo=9, altura=9, apoio=0.4)
        sobe = round(2 * abs(onda))
        eixo, ang, inclina = (12 + onda, 18 - onda), 18 + 4 * onda, 0.2
    else:
        cfg = dict(passo=5, altura=4, apoio=0.55)
        sobe = round(abs(onda))
        eixo, ang, inclina = (11 + 0.6 * onda, 18), 2 * onda, 0
    img = tela()
    perna(img, 10, (fase + 0.5) % 1, cor=CALCA_T, **cfg)
    perna(img, 5, fase, cor=CALCA_F, **cfg)
    colar(img, tronco(eixo, ang), sobe, inclina)
    if correndo:  # poeira atras do pe
        for dx, dy in [(-9 - 2 * (i % 3), 46), (-13 - (i % 4), 44)]:
            a.px(img, (dx, dy), a.SOMBRA)
            a.px(img, (dx + 1, dy), a.SOMBRA)
    return img


BOLA = [
    "......RRRR......",
    "....RRrrrrRR....",
    "...RrrrrrrrrR...",
    "..RrrrrrrrrGGg..",
    ".RrrrrRRrrGggGG.",
    ".RrrrRrrrrhppsG.",
    "RrrrrRrrrrhpepp.",
    "RrrrRccrrrrpppR.",
    "RrrrRccrrrrrrrR.",
    ".RrrrRRRRRRrrR..",
    ".nnRrrrrrrrrRa..",
    "..nnnRRRRRRknn..",
    "..knnnnnnnnnnk..",
    "...kkknnnnnbbb..",
    ".....kkkkkbbb...",
    "......bbb.......",
]
CORES = {"r": a.CASACO, "R": a.CASACO_S, "c": a.CAMISA, "G": (30, 78, 84), "g": (44, 110, 112),
         "h": (84, 52, 34), "p": (222, 168, 128), "s": (180, 128, 96), "e": (48, 32, 28),
         "n": CALCA_T, "k": CALCA_F, "a": BRILHO, "b": BOTA}


def bola():
    b = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    for y, linha in enumerate(BOLA):
        for x, c in enumerate(linha):
            if c != ".":
                b.putpixel((x, y), CORES[c] + (255,))
    d = ImageDraw.Draw(b)  # espingarda presa ao corpo, gira junto
    d.line([(1, 13), (5, 10)], fill=a.CORONHA, width=2)
    d.line([(5, 10), (14, 3)], fill=a.ACO)
    d.line([(6, 10), (14, 4)], fill=a.CONTORNO)
    return b


def rolamento():
    """(imagem, ms): agacha, rola uma volta inteira com rastro, levanta."""
    W = 150
    quadros = []

    def fundo():
        img = Image.new("RGB", (W, a.H), a.FUNDO)
        return img

    def sombra(img, x, larg=14):
        ImageDraw.Draw(img).line([(x, a.OY + 47), (x + larg, a.OY + 47)], fill=a.SOMBRA)

    def em_pe(x, inclina, desce, ms):
        base = Image.new("RGB", (a.W, a.H), a.FUNDO)
        cam = tronco((11, 18), 8)
        perna(base, 10, 0.3, 4 + desce // 2, 0, CALCA_T, 0.6)
        perna(base, 5, 0.05, 4 + desce // 2, 0, CALCA_F, 0.6)
        colar(base, cam, -desce, inclina)
        rec = Image.new("RGBA", base.size)
        rec.putdata([(0, 0, 0, 0) if p == a.FUNDO else p + (255,) for p in base.get_flattened_data()])
        img = fundo()
        sombra(img, x + a.OX - 1)
        img.paste(rec, (x, 0), rec)
        quadros.append((img, ms))

    em_pe(0, 0, 0, 350)
    em_pe(1, 0.2, 4, 70)
    em_pe(3, 0.45, 9, 70)
    b = bola()
    giros = [None, Image.Transpose.ROTATE_270, Image.Transpose.ROTATE_180, Image.Transpose.ROTATE_90]
    xs = [34, 43, 52, 61, 70, 78, 85, 91]
    for i, x in enumerate(xs):
        img = fundo()
        y = a.OY + 47 - 16 - (3 if i in (1, 2) else 0)
        sombra(img, x + 1)
        for atraso, forca in ((2, 0.2), (1, 0.4)):  # rastro
            if i >= atraso:
                g = b if giros[(i - atraso) % 4] is None else b.transpose(giros[(i - atraso) % 4])
                fraco = g.copy()
                fraco.putalpha(g.getchannel("A").point(lambda v: int(v * forca)))
                img.paste(fraco, (xs[i - atraso], a.OY + 47 - 16), fraco)
        g = b if giros[i % 4] is None else b.transpose(giros[i % 4])
        img.paste(g, (x, y), g)
        d = ImageDraw.Draw(img)
        for k in range(3):
            d.line([(x - 8 - 3 * k, a.OY + 46 - k), (x - 6 - 3 * k, a.OY + 46 - k)], fill=a.SOMBRA)
        quadros.append((img, 60))
    em_pe(75, 0.45, 9, 80)
    em_pe(77, 0.2, 4, 80)
    em_pe(78, 0, 0, 500)
    return quadros


def salvar(nome, quadros, escala=8):
    g = [q.resize((q.width * escala, q.height * escala), Image.NEAREST) for q, _ in quadros]
    g[0].save(nome, save_all=True, append_images=g[1:], duration=[ms for _, ms in quadros], loop=0)


andar = [(passo(i, 8, False), 110) for i in range(8)]
correr = [(passo(i, 8, True), 70) for i in range(8)]
rolar = rolamento()
salvar("andar.gif", andar)
salvar("correr.gif", correr)
salvar("rolar.gif", rolar, 6)

folha = Image.new("RGB", (150 * 3 * 5, a.H * 3 * 7), a.FUNDO)
for linha, seq in enumerate((andar, correr)):
    for n, (q, _) in enumerate(seq):
        folha.paste(q.resize((q.width * 3, q.height * 3), Image.NEAREST), (n * 270, linha * a.H * 3))
for n, (q, _) in enumerate(rolar):
    folha.paste(q.resize((q.width * 3, q.height * 3), Image.NEAREST), ((n % 5) * 450, (2 + n // 5) * a.H * 3))
folha.crop((0, 0, 2250, a.H * 3 * 5)).save("mover_folha.png")
