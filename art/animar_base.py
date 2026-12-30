"""Anima a base (base_variante.png): mira, 2 tiros, recarga e arma no ombro."""
import math
import os
from PIL import Image, ImageDraw

W, H, ESCALA = 96, 76, 8
OX, OY = 24, 22  # posicao do sprite na tela
FUNDO, SOMBRA = (214, 206, 182), (168, 158, 134)
CASACO, CASACO_S = (150, 46, 40), (96, 28, 32)
CAMISA, CAMISA_S = (206, 196, 170), (170, 160, 136)
PELE, PELE_S = (232, 172, 132), (214, 100, 96)
ACO, PRETO = (128, 160, 182), (48, 62, 80)
MADEIRA, CORONHA, ARO = (222, 164, 76), (184, 120, 50), (244, 204, 110)
CONTORNO = (20, 16, 18)
VERMELHO, LATAO = (196, 52, 40), (226, 180, 60)
FOGO, FOGO_L, FUMACA = (240, 140, 40), (255, 232, 140), (148, 144, 136)

base = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "base_variante.png")).convert("RGBA")


def montar_corpo():
    """Cabeca e pernas identicas a base; tronco sem os bracos e sem a arma."""
    c = Image.new("RGBA", base.size, (0, 0, 0, 0))
    for y in range(base.height):
        for x in range(base.width):
            p = base.getpixel((x, y))
            sombra = y >= 44 and 140 < p[0] < 185 and 130 < p[1] < 175 and 105 < p[2] < 155
            if p[3] and not sombra and x <= 13 and (y < 8 or y >= 23):
                c.putpixel((x, y), p)
    d = ImageDraw.Draw(c)
    d.polygon([(5, 8), (10, 8), (12, 10), (11, 17), (12, 22), (4, 22), (4, 10)], fill=CASACO)
    d.line([(4, 10), (4, 22)], fill=CASACO_S)
    d.line([(11, 10), (11, 22)], fill=CASACO_S)
    d.rectangle([7, 8, 8, 16], fill=CAMISA)
    d.line([(9, 8), (9, 16)], fill=CAMISA_S)
    d.line([(6, 8), (6, 21)], fill=CASACO_S)
    d.line([(10, 8), (10, 21)], fill=CASACO_S)
    d.line([(5, 22), (11, 22)], fill=CASACO)
    return c


CORPO = montar_corpo()


def ponto(o, ang, dist, lado=0):
    a = math.radians(ang)
    return (o[0] + math.cos(a) * dist - math.sin(a) * lado,
            o[1] + math.sin(a) * dist + math.cos(a) * lado)


def px(img, p, cor):
    x, y = round(p[0]) + OX, round(p[1]) + OY
    if 0 <= x < W and 0 <= y < H:
        img.putpixel((x, y), cor)


def faixa(img, eixo, ang, de, ate, lado, cor):
    for i in range(int((ate - de) * 3) + 1):
        px(img, ponto(eixo, ang, de + i / 3, lado), cor)


def espingarda(img, eixo, ang, abre):
    """Desenha a arma numa camada e contorna de escuro, para destacar do casaco."""
    camada = Image.new("RGB", (W, H), (255, 0, 255))
    pecas(camada, eixo, ang, abre)
    cheios = {(x, y) for x in range(W) for y in range(H) if camada.getpixel((x, y)) != (255, 0, 255)}
    for x, y in cheios:
        for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if (p not in cheios and 0 <= p[0] < W and 0 <= p[1] < H
                    and img.getpixel(p) in (CASACO, CASACO_S, CAMISA, CAMISA_S)):
                img.putpixel(p, CONTORNO)
    for p in cheios:
        img.putpixel(p, camada.getpixel(p))


def pecas(img, eixo, ang, abre):
    # coronha (desce um pouco para tras)
    faixa(img, eixo, ang, -10, -6, 2, CORONHA)
    faixa(img, eixo, ang, -10, -6, 1, CORONHA)
    faixa(img, eixo, ang, -10, -7, 3, CORONHA)
    px(img, ponto(eixo, ang, -11, 2), ARO)
    px(img, ponto(eixo, ang, -11, 3), ARO)
    faixa(img, eixo, ang, -6, 0, 0, CORONHA)
    faixa(img, eixo, ang, -5, 0, 1, CORONHA)
    px(img, ponto(eixo, ang, -2, 2), PRETO)
    # caixa e canos (giram quando abre)
    b = ang + abre
    faixa(img, eixo, b, 0, 5, 0, ACO)
    faixa(img, eixo, b, 0, 9, 1, CORONHA)
    faixa(img, eixo, b, 5, 12, 0, MADEIRA)
    px(img, ponto(eixo, b, 12, 0), ARO)
    px(img, ponto(eixo, b, 12, 1), ARO)
    faixa(img, eixo, b, 13, 22, 0, ACO)
    faixa(img, eixo, b, 13, 22, 1, PRETO)


def braco(img, ombro, mao, dobra, cor, sombra):
    """Braco de 3 px com cotovelo; dobra = deslocamento do cotovelo."""
    cot = ((ombro[0] + mao[0]) / 2 + dobra[0], (ombro[1] + mao[1]) / 2 + dobra[1])
    d = ImageDraw.Draw(img)
    pts = [(round(x) + OX, round(y) + OY) for x, y in (ombro, cot, mao)]
    d.line(pts, fill=sombra, width=3)
    d.line(pts, fill=cor, width=1)


def mao(img, p):
    px(img, p, PELE)
    px(img, (p[0] + 1, p[1]), PELE_S)
    px(img, (p[0], p[1] + 1), PELE_S)


def cartucho(img, c):
    x, y, deitado = c
    pts = [(x, y), (x + 1, y), (x + 2, y)] if deitado else [(x, y), (x, y + 1), (x, y + 2)]
    px(img, pts[0], LATAO)
    for p in pts[1:]:
        px(img, p, VERMELHO)


def quadro(q):
    img = Image.new("RGB", (W, H), FUNDO)
    d = ImageDraw.Draw(img)
    d.line([(OX - 1, OY + 47), (OX + 15, OY + 47)], fill=SOMBRA)
    d.line([(OX + 2, OY + 48), (OX + 12, OY + 48)], fill=SOMBRA)
    img.paste(CORPO, (OX, OY), CORPO)

    eixo, ang, abre = (q["ex"], q["ey"]), q["ang"], q["abre"]
    gatilho = ponto(eixo, ang, -4, 1)
    apoio = ponto(eixo, ang + abre, 8, 1)
    dir_ = (q["lx"], q["ly"]) if q["lx"] is not None else apoio
    esq = gatilho
    ombro_e, ombro_d = (4, 10), (11, 10)

    braco(img, ombro_d, dir_, (q["cd"], 3), CASACO, CASACO_S)
    if q["atras"]:  # arma no ombro: o braco passa por cima dela
        espingarda(img, eixo, ang, abre)
        braco(img, ombro_e, esq, (-3, 4), CASACO, CASACO_S)
    else:
        braco(img, ombro_e, esq, (-4, 3), CASACO, CASACO_S)
        espingarda(img, eixo, ang, abre)
    mao(img, esq)
    mao(img, dir_)

    fx = q["fx"]
    boca = ponto(eixo, ang + abre, 24)
    x, y = round(boca[0]) + OX, round(boca[1]) + OY
    if fx == "tiro":
        d.polygon([(x, y), (x + 4, y - 5), (x + 6, y - 1), (x + 15, y), (x + 6, y + 2),
                   (x + 4, y + 5)], fill=FOGO)
        d.polygon([(x, y), (x + 4, y - 2), (x + 9, y), (x + 4, y + 2)], fill=FOGO_L)
    if fx and fx.startswith("fumaca"):
        k = int(fx[-1])
        for dx, dy, r in [(1, -1, 2), (5, -3, 1), (3, 2, 1)]:
            cx, cy, r = x + dx + k * 2, y + dy - k * 2, max(r - k // 2, 0)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=FUMACA)
    if fx == "tapa":
        for a, b in [((3, -2), (6, -3)), ((1, -4), (2, -7)), ((-2, -4), (-4, -6))]:
            d.line([(round(dir_[0]) + OX + a[0], round(dir_[1]) + OY + a[1]),
                    (round(dir_[0]) + OX + b[0], round(dir_[1]) + OY + b[1])], fill=ACO)
    if fx == "fecha":
        cx, cy = round(eixo[0]) + OX, round(eixo[1]) + OY
        d.arc([cx - 8, cy - 22, cx + 28, cy + 14], 300, 40, fill=ACO)
    for c in q["cart"]:
        cartucho(img, c)
    return img


def K(ex, ey, ang, abre=0, lx=None, ly=None, cd=2, fx=None, cart=(), atras=False):
    return dict(ex=ex, ey=ey, ang=ang, abre=abre, lx=lx, ly=ly, cd=cd, fx=fx,
                cart=list(cart), atras=atras)


BAIXO = K(11, 18, 0)
MIRA = K(12, 9, 0)
COICE = K(9, 8, -14)
CINTURA = K(11, 18, -4)
ABERTA = K(14, 17, -10, abre=58)
OMBRO = K(9, 11, -148, lx=15, ly=26, atras=True)
CHAO = (-14, 45, True)  # cartucho usado no chao

anim = []


def poe(q, ms):
    anim.append((q, ms))


def entre(a, b, n, ms):
    for i in range(1, n + 1):
        t = i / n
        t = t * t * (3 - 2 * t)
        q = dict(b)
        for k in ("ex", "ey", "ang", "abre"):
            q[k] = a[k] + (b[k] - a[k]) * t
        if i < n:
            q["fx"], q["cart"] = None, []
        poe(q, ms)


poe(BAIXO, 700)
entre(BAIXO, MIRA, 5, 70)
poe(MIRA, 500)
for tiro in (1, 2):
    poe(dict(MIRA, ex=11, fx="tiro"), 60)
    poe(dict(COICE, ang=-9, fx="tiro"), 50)
    poe(dict(COICE, fx="fumaca0"), 100)
    poe(dict(COICE, ang=-8, fx="fumaca1"), 100)
    entre(COICE, MIRA, 3, 70)
    poe(dict(MIRA, fx="fumaca2"), 260 if tiro == 1 else 350)
entre(MIRA, CINTURA, 4, 70)
# bate na frente e abre
poe(dict(CINTURA, lx=25, ly=11, cd=4), 90)
poe(dict(CINTURA, lx=26, ly=6, cd=4), 170)
poe(dict(CINTURA, lx=25, ly=16, fx="tapa"), 80)
poe(dict(ABERTA, abre=35, lx=23, ly=26, cart=[(9, 8, True), (12, 6, False)]), 60)
poe(dict(ABERTA, lx=20, ly=28, cart=[(0, 5, False), (4, 1, True)]), 80)
poe(dict(ABERTA, lx=18, ly=24, cart=[(-9, 14, True), (-5, 8, False)]), 90)
poe(dict(ABERTA, lx=14, ly=23, cart=[(-13, 34, False), (-9, 25, True)]), 110)
# pega dois cartuchos no bolso e coloca
resto = [CHAO, (-9, 45, True)]
poe(dict(ABERTA, lx=12, ly=25, cd=5, cart=resto), 220)
poe(dict(ABERTA, lx=19, ly=17, cd=5, cart=resto + [(19, 13, False), (21, 13, False)]), 110)
poe(dict(ABERTA, lx=17, ly=14, cd=5, cart=resto + [(16, 13, False), (18, 14, False)]), 200)
poe(dict(ABERTA, lx=18, ly=18, cd=5, cart=resto + [(16, 16, False)]), 120)
poe(dict(ABERTA, lx=22, ly=24, cart=resto), 150)
# tranco para cima fecha
poe(dict(ABERTA, ang=6, cart=resto), 130)
poe(K(13, 15, -20, abre=26, cart=resto), 60)
poe(K(13, 13, -32, fx="fecha", cart=resto), 90)
poe(K(13, 14, -30, cart=resto), 180)
# gira e apoia no ombro, de cabeca para baixo
meio = K(12, 9, -90, lx=19, ly=20, atras=True, cart=resto)
entre(K(13, 14, -30, lx=21, ly=16), meio, 3, 70)
entre(meio, dict(OMBRO, cart=resto), 3, 70)
poe(dict(OMBRO, ey=12, cart=resto), 120)
poe(dict(OMBRO, cart=resto), 1400)
# volta para o inicio
entre(OMBRO, meio, 2, 70)
entre(meio, BAIXO, 4, 70)

imgs = [quadro(q) for q, _ in anim]
grandes = [i.resize((W * ESCALA, H * ESCALA), Image.NEAREST) for i in imgs]
grandes[0].save("base_animada.gif", save_all=True, append_images=grandes[1:],
                duration=[ms for _, ms in anim], loop=0)
cols = 8
folha = Image.new("RGB", (W * 3 * cols, H * 3 * math.ceil(len(imgs) / cols)), FUNDO)
for n, i in enumerate(imgs):
    folha.paste(i.resize((W * 3, H * 3), Image.NEAREST), ((n % cols) * W * 3, (n // cols) * H * 3))
folha.save("base_folha.png")
print(len(imgs))
