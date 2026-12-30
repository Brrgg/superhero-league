"""Curandeira e tanque: corpos extraidos da referencia, com cabeca, cores e armas novas."""
import math
from PIL import Image, ImageDraw
import os

import animar_base as a
import mover_base as m

W, H = a.W, a.H
CHAVE = (255, 0, 255)
ACO, ACO_S, ACO_L = (128, 160, 182), (48, 62, 80), (190, 208, 220)
OURO, VERDE, VERDE_L = (244, 204, 110), (96, 190, 110), (200, 246, 190)


def mapa(cor, tabela):
    """Cor mais proxima da tabela."""
    return min(tabela, key=lambda item: sum((p - q) ** 2 for p, q in zip(cor, item[0])))[1]


def corpo_curandeira():
    s = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "base_mulher.png")).convert("RGBA")
    c = Image.new("RGBA", (16, 24), (0, 0, 0, 0))
    roupa = [((84, 24, 6), a.CASACO_S), ((132, 60, 64), a.CASACO), ((126, 126, 126), a.CAMISA),
             ((168, 168, 168), a.CAMISA), ((174, 108, 56), (214, 156, 118)), ((198, 150, 132), (232, 188, 150)),
             ((52, 52, 52), a.CAMISA_S), ((114, 168, 162), a.CAMISA), ((66, 96, 104), a.CAMISA_S),
             ((34, 22, 18), a.CASACO_S)]
    for y in range(9, 24):
        for x in range(min(s.width, 11)):
            p = s.getpixel((x, y))
            if p[3]:
                c.putpixel((x + 2, y), mapa(p[:3], roupa) + (255,))
    d = ImageDraw.Draw(c)
    # capuz claro e rosto novos
    d.polygon([(6, 0), (10, 0), (12, 3), (12, 8), (10, 10), (6, 10), (5, 3)], fill=(236, 232, 214))
    d.line([(5, 3), (6, 10)], fill=(188, 182, 166))
    d.rectangle([8, 3, 11, 7], fill=(214, 156, 118))
    d.line([(8, 2), (11, 2)], fill=(96, 56, 40))
    d.point([(9, 4), (11, 4)], fill=(48, 32, 28))
    d.line([(7, 3), (7, 8)], fill=(96, 56, 40))
    return c


def corpo_tanque():
    s = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "base_soldado.png")).convert("RGBA")
    c = Image.new("RGBA", (16, 28), (0, 0, 0, 0))
    armadura = [((22, 22, 22), ACO_S), ((52, 52, 52), (92, 112, 134)), ((126, 126, 126), ACO),
                ((168, 168, 168), ACO_L), ((214, 100, 96), ACO_S), ((248, 186, 136), ACO)]
    for y in range(8, 28):
        for x in range(s.width):
            p = s.getpixel((x, y))
            if p[3] and not (x >= 13 and y >= 18):
                c.putpixel((x, y), mapa(p[:3], armadura) + (255,))
    d = ImageDraw.Draw(c)
    # tabardo na cor do time
    d.polygon([(6, 11), (11, 11), (11, 27), (6, 27)], fill=a.CASACO)
    d.line([(6, 11), (6, 27)], fill=a.CASACO_S)
    d.line([(8, 13), (8, 18)], fill=OURO)
    d.line([(7, 15), (10, 15)], fill=OURO)
    d.line([(4, 21), (13, 21)], fill=(92, 58, 30))
    # elmo fechado com pluma
    d.polygon([(6, 1), (11, 1), (12, 3), (12, 8), (5, 8), (5, 3)], fill=ACO)
    d.line([(6, 2), (10, 2)], fill=ACO_L)
    d.line([(5, 3), (5, 8)], fill=ACO_S)
    d.line([(8, 4), (12, 4)], fill=(20, 16, 18))
    d.line([(10, 5), (10, 7)], fill=ACO_S)
    d.line([(4, 0), (8, 0)], fill=a.CASACO)
    d.line([(3, 1), (4, 1)], fill=a.CASACO_S)
    return c


CORPOS = {"curandeira": (corpo_curandeira(), 0), "tanque": (corpo_tanque(), -4)}
PERNAS = {"curandeira": (m.CALCA_F, m.CALCA_T), "tanque": ((122, 82, 46), (78, 50, 30))}
DESCANSO = {"curandeira": dict(mao=(15, 17), brilho=1), "tanque": dict(mao=(14, 18), arma=(19, 8), escudo=11)}


def torso(classe, pose):
    cam = Image.new("RGB", (W, H), CHAVE)
    corpo, dy = CORPOS[classe]
    cam.paste(corpo, (a.OX, a.OY + dy), corpo)
    d = ImageDraw.Draw(cam)
    p = lambda x, y: (x + a.OX, y + a.OY)
    mx, my = pose["mao"]
    if classe == "curandeira":
        topo = (mx + 2, my - 17)
        a.braco(cam, (10, 12), (mx, my), (1, 2), a.CASACO, a.CASACO_S)
        d.line([p(mx - 1, my + 11), p(*topo)], fill=(20, 16, 18), width=3)
        d.line([p(mx - 1, my + 11), p(*topo)], fill=a.MADEIRA)
        r = pose.get("brilho", 1) + 1
        d.ellipse([*p(topo[0] - r, topo[1] - r), *p(topo[0] + r, topo[1] + r)], fill=VERDE)
        d.ellipse([*p(topo[0] - 1, topo[1] - 1), *p(topo[0] + 1, topo[1] + 1)], fill=VERDE_L)
        if r > 2:
            for ex, ey in [(-r - 3, 0), (r + 3, 0), (0, -r - 3), (r + 1, -r - 1)]:
                d.point(p(topo[0] + ex, topo[1] + ey), fill=VERDE)
        a.mao(cam, (mx, my))
    else:
        ax, ay = pose["arma"]
        if pose.get("rastro"):
            d.arc([*p(-3, -6), *p(34, 30)], 275, 45, fill=(250, 250, 244), width=2)
        d.line([p(mx, my), p(ax, ay)], fill=(20, 16, 18), width=3)
        d.line([p(mx, my), p(ax, ay)], fill=a.MADEIRA)
        d.ellipse([*p(ax - 3, ay - 3), *p(ax + 3, ay + 3)], fill=ACO_S)
        d.ellipse([*p(ax - 2, ay - 2), *p(ax + 1, ay + 1)], fill=ACO)
        a.braco(cam, (12, 9), (mx, my), (1, 3), (92, 112, 134), ACO_S)
        a.mao(cam, (mx, my))
        ex = pose["escudo"]  # escudo na frente
        forma = [p(ex, 8), p(ex + 8, 8), p(ex + 8, 22), p(ex + 4, 27), p(ex, 22)]
        d.polygon(forma, fill=a.CASACO, outline=ACO_L)
        d.line([p(ex + 4, 11), p(ex + 4, 22)], fill=OURO)
        d.line([p(ex + 2, 15), p(ex + 6, 15)], fill=OURO)
    cam = cam.convert("RGBA")
    cam.putdata([(0, 0, 0, 0) if c[:3] == CHAVE else c for c in cam.get_flattened_data()])
    return cam


def quadro(classe, pose, fase=0.0, modo="parado"):
    img = Image.new("RGB", (W, H), CHAVE)
    frente, tras = PERNAS[classe]
    if modo == "parado":
        m.perna(img, 10, 0.25, 2, 0, tras, 0.55)
        m.perna(img, 5, 0.3, 3, 0, frente, 0.55)
        sobe = 0
    else:
        m.perna(img, 10, (fase + 0.5) % 1, 5, 4, tras, 0.55)
        m.perna(img, 5, fase, 5, 4, frente, 0.55)
        sobe = round(abs(math.sin(2 * math.pi * fase)))
    m.colar(img, torso(classe, pose), sobe, 0)
    img = img.convert("RGBA")
    img.putdata([(0, 0, 0, 0) if c[:3] == CHAVE else c for c in img.get_flattened_data()])
    return img


def animacoes(classe):
    d = DESCANSO[classe]
    an = {
        "parado": [quadro(classe, d)],
        "andar": [quadro(classe, d, i / 8, "andar") for i in range(8)],
        "correr": [quadro(classe, d, i / 8, "andar") for i in range(8)],
    }
    if classe == "curandeira":
        an["mirar"] = [quadro(classe, dict(mao=(14, 14), brilho=1)), quadro(classe, dict(mao=(13, 9), brilho=2))]
        an["atacar"] = [quadro(classe, dict(mao=(13, 7), brilho=3)), quadro(classe, dict(mao=(14, 12), brilho=2))]
    else:
        an["mirar"] = [quadro(classe, dict(mao=(9, 5), arma=(-2, -4), escudo=12))]
        an["atacar"] = [quadro(classe, dict(mao=(20, 13), arma=(30, 17), escudo=8, rastro=True)),
                        quadro(classe, dict(mao=(19, 18), arma=(27, 27), escudo=9))]
    return an
