"""Herois clonados do atirador: mesmas pernas, mesmo tronco e mesma cabeca, sem borda preta.

Cada heroi so troca as cores do modelo e soma poucos pixels de roupa e acessorio.
Gera herois.html e herois.png.
"""
import base64
import math
import contextlib
import io
import os
import sys

from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.dirname(AQUI))
sys.path.insert(0, os.getcwd())
with contextlib.redirect_stdout(io.StringIO()):
    import sprites  # noqa: E402
a, m = sprites.a, sprites.m
OX, OY = a.OX, a.OY

PELE = ((222, 168, 128), (180, 128, 96))


PARADO = dict(modo="parado", fase=0.0, sobe=0, incl=0.0, md=(0, 0), me=(0, 0), sem=False, sx=1.0, sy=1.0, vento=0.0, onda=0.0, fluxo=0.0, forca=0.0, boca=0.0, cheio=0.0, raio=0.0, esq=0, ombro=0, estoca=0.0)
POSE = dict(PARADO)


def colar(dest, cam, base):
    """Cola a camada de cima: sobe com o passo e inclina para a frente."""
    for y in range(a.H):
        desvio = max(0, round((OY + base - y) * POSE["incl"]))
        linha = cam.crop((0, y, a.W, y + 1))
        dest.alpha_composite(linha, (desvio, max(0, y - POSE["sobe"])))


def perna_voo(img, cor, bota, juntas):
    """Perna no ar, por quadril, joelho e pe, com a ponta do pe para baixo."""
    pts = [(round(x) + OX, round(y) + OY) for x, y in juntas]
    d = ImageDraw.Draw(img)
    d.line(pts[1:], fill=cor, width=2)
    d.line(pts[:2], fill=cor, width=3)
    for x, y in pts[:2]:
        d.rectangle([x - 1, y - 1, x, y], fill=cor)
    x, y = pts[2]
    d.rectangle([x - 1, y - 2, x, y], fill=bota[0])
    d.line([(x, y), (x + 1, y + 2)], fill=bota[0], width=2)
    d.point((x - 1, y - 2), fill=bota[1])


class P:
    """Pincel nas coordenadas do modelo (0,0 = canto da cabeca)."""

    def __init__(self, img, dy=0, dx=0):
        self.d, self.dy, self.dx = ImageDraw.Draw(img), dy, dx

    def _t(self, pts):
        return [(x + OX + self.dx, y + OY + self.dy) for x, y in pts]

    def px(self, cor, *pts):
        self.d.point(self._t(pts), fill=cor)

    def ret(self, cor, x0, y0, x1, y1):
        self.d.rectangle(self._t([(x0, y0), (x1, y1)]), fill=cor)

    def poli(self, cor, *pts):
        self.d.polygon(self._t(pts), fill=cor)

    def linha(self, cor, larg, *pts):
        self.d.line(self._t(pts), fill=cor, width=larg)


def clone(roupa, peito=None, calca=None, bota=None, cabelo=None, pele=PELE, olho=(48, 32, 28),
          luva=None, manga=None, maos=((3, 21), (13, 20)), dobras=((-1, 0), (1, 0)),
          sem_pernas=False, atras=None, cabeca=None, detalhe=None, frente=None, outra=None, perna_hy=24, larg=0, grosso=0, corpo_proprio=None, braco_grosso=False, sombra_ombro=False):
    """roupa/peito/calca/cabelo sao pares (cor, sombra). Devolve o sprite RGBA."""
    peito = peito or roupa
    calca = calca or (m.CALCA_F, m.CALCA_T)
    cabelo = cabelo or ((84, 52, 34), (60, 36, 24))
    bota = bota or (m.BOTA, m.BRILHO)
    manga = manga or roupa
    luva = luva or pele
    img = Image.new("RGBA", (a.W, a.H), (0, 0, 0, 0))
    baixa = perna_hy - 24  # quanto o tronco desce (anao)
    fundo = Image.new("RGBA", img.size, (0, 0, 0, 0))
    pernas_img = Image.new("RGBA", img.size, (0, 0, 0, 0))
    if atras:
        atras(P(fundo, baixa))
    # pernas: a mesma funcao do modelo, so com outras cores
    antes = m.BOTA, m.BRILHO, m.OSSO
    m.BOTA, m.BRILHO = bota
    m.OSSO = antes[2] * (46 - perna_hy) / 22
    escala = (46 - perna_hy) / 22
    hy = perna_hy - POSE["sobe"]
    if POSE["modo"] == "parado":
        lados = ((9.5 + grosso / 2, 0.25, 2, 0, 0.55, calca[1]), (5.5 - grosso / 2, 0.3, 3, 0, 0.55, calca[0]))
    else:
        passo, altura, apoio = (9, 8, 0.42) if POSE["modo"] == "correr" else (6, 4, 0.56)
        lados = ((8.5 + grosso / 2, (POSE["fase"] + 0.5) % 1, passo * escala, altura * escala, apoio, calca[1]),
                 (7 - grosso / 2, POSE["fase"], passo * escala, altura * escala, apoio, calca[0]))
    voando = POSE["modo"] == "voo"
    if voando:
        vai = math.sin(POSE["onda"])  # as pernas balancam de leve
        perna_voo(pernas_img, calca[1], bota, ((7, hy), (6.5 + vai * 0.4, hy + 10), (4 + vai, hy + 19)))
        m.bacia(pernas_img, hy, calca[1])
        perna_voo(pernas_img, calca[0], bota, ((9, hy), (13.5 + vai * 0.5, hy + 6), (8 + vai, hy + 11)))
        lados = ()
    for n, (quadril, fase, passo, altura, apoio, cor) in enumerate(lados):
        uma = Image.new("RGBA", img.size, (0, 0, 0, 0))
        m.perna(uma, quadril, fase, passo, altura, cor, apoio, hy)
        if n == 1:
            m.bacia(pernas_img, hy, lados[0][5])
        for k in range(grosso + 1):  # repetida lado a lado engrossa coxa, canela e bota
            pernas_img.alpha_composite(uma, (k - (grosso + 1) // 2, 0))
    m.BOTA, m.BRILHO, m.OSSO = antes
    # tronco e cabeca: os pixels do atirador com as cores trocadas
    troca = {a.CASACO: roupa[0], a.CASACO_S: roupa[1], a.CAMISA: peito[0], a.CAMISA_S: peito[1],
             (222, 168, 128): pele[0], (180, 128, 96): pele[1], (48, 32, 28): olho,
             (44, 110, 112): cabelo[0], (30, 78, 84): cabelo[1], (84, 52, 34): cabelo[1]}
    corpo = a.CORPO.crop((0, 0, a.CORPO.width, 24))
    corpo.putdata([(troca.get(q[:3], q[:3]) + (255,)) if q[3] else q for q in corpo.get_flattened_data()])
    esq, dir_ = larg // 2, larg - larg // 2  # quanto cada lado cresce
    if corpo_proprio:
        img.paste(corpo.crop((0, 0, corpo.width, 8)), (OX, OY + baixa), corpo.crop((0, 0, corpo.width, 8)))
        corpo_proprio(P(img, baixa))
    else:
        cabeca_px = corpo.crop((0, 0, corpo.width, 8))
        peito_px = corpo.crop((4, 8, 12, 24)).resize((8 + larg, 16), Image.NEAREST)
        img.paste(peito_px, (OX + 4 - esq, OY + 8 + baixa), peito_px)
        img.paste(cabeca_px, (OX, OY + baixa), cabeca_px)
    maos = ((maos[0][0] - esq, maos[0][1]), (maos[1][0] + dir_, maos[1][1]))
    solta = (0, 0)  # quanto a mao da frente saiu do lugar (o enfeite dela vai junto)
    if voando:  # bracos abaixados, um pouco afastados, cotovelos dobrados
        nova = ((2 - esq, 20), (13 + dir_, 20))
        solta = (nova[1][0] - maos[1][0], nova[1][1] - maos[1][1])
        maos, dobras = nova, ((-2, 0), (2, 0))
    maos = ((maos[0][0] + POSE["me"][0], maos[0][1] + POSE["me"][1]), (maos[1][0] + POSE["md"][0], maos[1][1] + POSE["md"][1]))
    ombros = ((4 - esq + POSE['ombro'], 10), (11 + dir_, 10))  # (braco de tras, braco da frente)
    solta_tras = (0, 0)
    longe = Image.new("RGBA", img.size, (0, 0, 0, 0))  # o braco do outro lado passa por tras do corpo
    s = 0 if voando else POSE.get("balanco") or 0
    andando = not voando and POSE.get("balanco") is not None
    if andando:  # visto de lado: os dois bracos pendulam, um para a frente enquanto o outro vai para tras
        vai = min(10, 7 + max(0, larg) // 2 + (1 if braco_grosso else 0) + (POSE["modo"] == "correr")) * POSE.get("folga", 1)
        abre = max(0, larg) // 2
        ombros = ((10 + abre, 10), (7 - abre, 10))
        def mao(x, v):  # a mao sobe mais quando vai para a frente (+1) do que quando vai para tras (-1)
            return (round(x + vai * v * (1 if v > 0 else 0.85)), 20 - round(4 * v if v > 0 else -1.5 * v))
        frente_ = mao(7 - abre, s)
        if POSE.get("arma"):  # a mao que leva a arma fica quase parada; a outra balanca
            frente_ = (maos[1][0] + round(2 * s), maos[1][1])
        nova = (mao(10 + abre, -s), frente_)
        solta_tras = (nova[0][0] - maos[0][0], nova[0][1] - maos[0][1])
        solta = (nova[1][0] - maos[1][0], nova[1][1] - maos[1][1])
        maos, dobras = nova, ((-2, 1), (-2, 1))  # cotovelo sempre para tras
    p = P(img, baixa)
    if detalhe:
        detalhe(p)
    if cabeca:
        cabeca(p)
    # bracos como os do modelo: 3 px, sombra por fora e cor no meio
    cam = img.copy()
    dy = baixa
    for n, om, mao, dobra in ((1, ombros[1], maos[1], dobras[1]), (0, ombros[0], maos[0], dobras[0])):
        tras = andando and n == 0
        tela = longe if tras else cam
        cor, escuro = (manga[1], manga[1]) if tras else manga
        if braco_grosso:  # braco de quem levanta carro: biceps de 6 px
            cot = ((om[0] + mao[0]) / 2 + dobra[0], (om[1] + mao[1]) / 2 + dobra[1])
            b = P(tela, dy)
            b.linha(escuro, 6, om, cot)
            b.linha(escuro, 4, cot, mao)
            b.linha(cor, 4, om, cot)
            b.linha(cor, 2, cot, mao)
            b.ret(cor, om[0] - 2, om[1] - 1, om[0] + 2, om[1] + 2)
            if sombra_ombro:  # contorno mais escuro por cima do ombro
                b.linha(escuro, 1, (om[0] - 2, om[1] - 1), (om[0] - 1, om[1] - 2), (om[0] + 1, om[1] - 2), (om[0] + 2, om[1] - 1))
                b.px(escuro, (om[0] - 3, om[1]), (om[0] + 3, om[1]), (om[0] - 3, om[1] + 1), (om[0] + 3, om[1] + 1))
        else:
            a.braco(tela, (om[0], om[1] + dy), (mao[0], mao[1] + dy), dobra, cor, escuro)
    img = cam
    p = P(img, baixa)
    for n, (x, y) in enumerate(maos):
        q = P(longe, baixa) if andando and n == 0 else p
        q.px(luva[0], (x, y))
        q.px(luva[1], (x + 1, y), (x, y + 1))
    if frente:
        frente(P(img, baixa + POSE["md"][1] + solta[1], dir_ + POSE["md"][0] + solta[0]))
    if outra:  # o que vai na mao de tras acompanha essa mao
        outra(P(longe if andando else img, baixa + POSE["me"][1] + solta_tras[1], POSE["me"][0] - esq + solta_tras[0]))
    pronto = Image.new("RGBA", img.size, (0, 0, 0, 0))
    colar(pronto, fundo, perna_hy)
    r, g_, b_, alfa = longe.split()  # o braco de la fica na sombra
    longe = Image.merge("RGBA", (*[c.point(lambda v: v * 7 // 10) for c in (r, g_, b_)], alfa))
    colar(pronto, longe, perna_hy)
    if not sem_pernas:  # quem usa manto ate o chao nao mostra perna
        pronto.alpha_composite(pernas_img)
    colar(pronto, img, perna_hy)
    return pronto


def pano(x, y, preso=8):
    """Ponto de um pano preso em cima: ondula e, com vento, sobe e vai para tras."""
    q = max(0, y - preso)
    ondula = math.sin(POSE["onda"] - y * 0.22) * min(1, q / 22) * (1.8 + POSE["vento"])
    if y > preso:  # o vento gira o pano em volta do ombro, sem afinar
        a_ = POSE["vento"] * 0.9
        dx, dy = x - 8, y - preso
        x = 8 + dx * math.cos(a_) - dy * math.sin(a_)
        y = preso + dx * math.sin(a_) + dy * math.cos(a_)
    return (max(-22, round(x + ondula)), round(y))


def capa(cor, sombra, barra=None, comprimento=38):
    def f(p):
        forma = lambda cor_, *pts: p.poli(cor_, *[pano(*q) for q in pts])
        forma(cor, (5, 8), (11, 8), (10, 16), (9, 24), (6, comprimento - 3), (1, comprimento), (-3, comprimento - 2),
              (-1, 30), (1, 20), (3, 10))
        forma(sombra, (4, 10), (3, 17), (3, 24), (2, 31), (0, comprimento), (-3, comprimento - 2), (-1, 30), (1, 20))
        if barra:
            p.linha(barra, 1, pano(-3, comprimento - 2), pano(1, comprimento), pano(6, comprimento - 3))
    return f


# ---------------------------------------------------------------- herois
def zenite():
    ouro, ouro_s = (240, 190, 62), (182, 132, 38)
    def peito(p):
        p.px(ouro, (7, 11), (8, 11), (6, 12), (7, 12), (8, 12), (9, 12), (7, 13), (8, 13))
        p.px((255, 246, 200), (7, 12))
        p.ret(ouro, 5, 22, 11, 22)
    def cabelo(p):
        p.ret((44, 30, 28), 6, 0, 11, 2)
        p.px((44, 30, 28), (7, -1), (8, -1), (9, -1), (10, -1), (6, 3), (6, 4), (11, -1))
    return clone(((34, 144, 156), (22, 96, 112)), calca=((34, 144, 156), (18, 82, 98)), bota=(ouro, ouro),
                 luva=(ouro, ouro_s), atras=capa((236, 232, 222), (184, 178, 170)), detalhe=peito, cabeca=cabelo, larg=2, grosso=1)


def baluarte():
    verde, verde_s = (58, 122, 74), (36, 80, 52)
    creme = (236, 224, 190)
    def elmo(p):
        p.ret(verde, 6, 0, 11, 2)
        p.px(verde, (7, -1), (8, -1), (9, -1), (10, -1))
        p.ret(verde_s, 6, 2, 6, 5)
        p.px(creme, (8, -1), (9, -1), (9, 0))
    def escudo(p):  # escudo torre de frente, espelhado: espessura para o lado dele
        borda, borda_s, brilho = (214, 160, 48), (150, 108, 34), (255, 240, 190)
        p.poli(borda_s, (21, 11), (19, 9), (13, 9), (11, 11), (11, 40), (16, 44), (21, 40))
        p.poli(borda, (22, 11), (20, 9), (14, 9), (12, 11), (12, 39), (17, 43), (22, 39))
        p.poli(verde, (20, 11), (14, 11), (14, 38), (17, 40), (20, 38))
        p.ret(verde_s, 14, 11, 16, 37)
        p.ret(creme, 17, 13, 18, 36)  # cruz do brasao
        p.ret(creme, 15, 19, 20, 20)
        p.ret(borda_s, 15, 22, 19, 27)  # bossa de metal no meio
        p.ret(borda, 16, 22, 19, 26)
        p.px(brilho, (18, 23), (19, 23), (21, 12), (13, 12), (21, 25), (13, 25), (21, 37), (13, 37))
    def maca(p):  # maca na mao de tras, cabeca com pontas para cima
        ferro, ferro_s, luz = (138, 150, 162), (86, 96, 108), (214, 224, 232)
        p.ret((122, 80, 42), 2, 14, 3, 24)  # cabo
        p.ret(ferro_s, 0, 9, 5, 14)
        p.ret(ferro, 0, 9, 4, 13)
        p.px(luz, (1, 10), (2, 10))
        p.px(ferro, (2, 7), (2, 8), (-2, 11), (-1, 11), (6, 11), (7, 11), (-1, 8), (6, 8), (-1, 15), (6, 15))
        p.px((236, 204, 164), (2, 20), (3, 20), (2, 21))  # dedos em volta do cabo
    return clone((verde, verde_s), peito=(creme, (180, 164, 130)), calca=(verde, verde_s), bota=((122, 74, 40), (150, 98, 56)),
                 luva=(creme, (180, 164, 130)), maos=((3, 21), (14, 18)), cabeca=elmo, frente=escudo, outra=maca, larg=4, grosso=1)


def vulto():
    roxo, roxo_s = (122, 66, 152), (80, 40, 108)
    cinza, cinza_s = (64, 66, 82), (42, 42, 56)
    def capuz(p):
        p.ret(roxo, 6, 0, 11, 1)
        p.px(roxo, (7, -1), (8, -1), (9, -1), (5, 1), (5, 2), (5, 3), (6, 2))
        p.ret(roxo_s, 5, 4, 6, 8)
        p.ret(cinza_s, 7, 3, 10, 3)
        p.px((245, 245, 235), (7, 3), (9, 3))
    def cinto(p):
        p.linha((214, 170, 60), 1, (5, 9), (10, 21))
        p.ret((214, 170, 60), 5, 22, 11, 22)
    def adaga(x, y):  # punhal apontado para a frente, preso no punho em (x, y)
        def f(p):
            p.px((214, 170, 60), (x - 1, y))
            p.linha((214, 170, 60), 1, (x + 2, y - 2), (x + 2, y + 2))
            p.linha((196, 208, 218), 1, (x + 3, y), (x + 8, y))
            p.linha((120, 132, 148), 1, (x + 3, y + 1), (x + 7, y + 1))
            p.linha((245, 248, 255), 1, (x + 3, y - 1), (x + 6, y - 1))
            p.px((245, 248, 255), (x + 9, y))
        return f
    return clone((cinza, cinza_s), calca=(cinza, cinza_s), bota=(roxo, roxo), luva=(roxo, roxo_s),
                 maos=((-1, 18), (18, 15)), dobras=((-2, 1), (0, 2)),
                 atras=capa(roxo, roxo_s), detalhe=cinto, cabeca=capuz, frente=adaga(18, 15), outra=adaga(-1, 18), larg=-1)


def prisma():
    rosa, rosa_s, ciano = (212, 62, 130), (146, 40, 96), (96, 214, 222)
    cab = (58, 36, 46)
    def rabo(p):
        p.poli(cab, (6, 1), (4, 3), (2, 10), (0, 15), (3, 13), (5, 8), (6, 5))
    def cabelo(p):
        p.ret(cab, 6, 0, 11, 2)
        p.px(cab, (7, -1), (8, -1), (9, -1), (10, -1), (6, 3), (6, 4), (6, 5))
        p.ret(ciano, 7, 3, 10, 3)
        p.px((255, 255, 255), (8, 3))
    def peito(p):
        p.px(ciano, (7, 11), (8, 12), (7, 12))
        p.px((250, 210, 90), (8, 11))
        p.ret(ciano, 5, 18, 10, 18)
    def cristal(p):  # cajado na mao da frente, com um prisma em losango na ponta
        haste, haste_s, azul = (226, 222, 240), (132, 122, 160), (70, 170, 240)
        p.linha(haste_s, 2, (19, 3), (19, 31))
        p.linha(haste, 1, (19, 3), (19, 31))
        p.ret(rosa_s, 18, 13, 20, 14)
        p.ret(rosa_s, 18, 18, 20, 19)
        p.ret(azul, 18, 3, 20, 4)  # engaste
        p.poli(rosa, (19, -7), (19, -2), (16, -2))
        p.poli((250, 250, 255), (19, -7), (22, -2), (19, -2))
        p.poli(azul, (22, -2), (19, 3), (19, -2))
        p.poli((255, 170, 214), (16, -2), (19, -2), (19, 3))
        p.linha((255, 255, 255), 1, (19, -6), (19, 2))
        p.ret(ciano, 18, 14, 20, 16)  # a mao fecha em volta da haste
    return clone((rosa, rosa_s), calca=(rosa, rosa_s), bota=(ciano, ciano), luva=(ciano, (50, 148, 166)),
                 maos=((3, 21), (18, 15)), dobras=((-1, 0), (0, 2)), atras=rabo, detalhe=peito, cabeca=cabelo, frente=cristal, larg=-2)


def colosso():
    """Fisiculturista careca de barba: ombros largos, peitoral e barriga marcados, punhos grandes."""
    pele, sombra, luz = (222, 162, 122), (172, 108, 82), (240, 190, 148)
    calca, calca_s = (64, 82, 122), (44, 56, 90)
    bota, bota_s = (96, 66, 50), (64, 44, 36)
    ouro, ouro_s = (224, 178, 72), (160, 118, 44)
    barba, barba_s = (86, 54, 36), (60, 38, 28)

    def torso(p):  # pescoco grosso, trapezio, peito largo e cintura fina
        p.ret(pele, 6, 7, 11, 9)
        p.poli(pele, (3, 8), (13, 8), (17, 10), (18, 13), (15, 16), (12, 19), (12, 23), (4, 23), (4, 19), (1, 16), (-2, 13), (-1, 10))
        p.linha(luz, 1, (3, 9), (6, 9))
        p.linha(luz, 1, (10, 9), (13, 9))
        p.linha(sombra, 1, (1, 13), (4, 15), (7, 14), (8, 13), (9, 14), (12, 15), (15, 13))  # peitoral
        p.linha(sombra, 1, (8, 9), (8, 13))
        p.linha(sombra, 1, (8, 15), (8, 21))  # barriga em gomos
        for y in (17, 19, 21):
            p.px(sombra, (6, y), (7, y), (9, y), (10, y))
        p.px(sombra, (4, 17), (4, 18), (12, 17), (12, 18))

    def cinto(p):
        p.ret(ouro, 4, 22, 12, 23)
        p.ret(ouro_s, 7, 22, 9, 24)
        p.px((255, 232, 150), (8, 23))

    def cabeca(p):
        p.px((0, 0, 0, 0), (7, 0), (8, 0), (9, 0))
        p.ret(barba, 7, 6, 11, 8)
        p.px(barba, (6, 5), (6, 6), (11, 5), (8, 9), (9, 9), (10, 9))
        p.px(barba_s, (8, 7), (10, 8))

    def punho(p, x):  # munhequeira e punho fechado, maior que a mao comum
        p.ret(ouro, x - 2, 17, x + 2, 18)
        p.ret(pele, x - 2, 19, x + 3, 23)
        p.ret(sombra, x - 2, 23, x + 3, 23)
        p.px(sombra, (x, 21), (x + 2, 21))
        p.px(luz, (x - 1, 19), (x + 1, 19))

    return clone((pele, sombra), calca=(calca, calca_s), bota=(bota, bota_s), cabelo=(pele, sombra),
                 manga=(pele, sombra), dobras=((-2, 0), (3, 0)), corpo_proprio=torso, detalhe=cinto, cabeca=cabeca,
                 frente=lambda p: punho(p, 13), outra=lambda p: punho(p, 2), braco_grosso=True, sombra_ombro=True,
                 larg=6, grosso=3)


def abissal():
    """Gosma que escorre: o contorno inteiro ondula; boca e barriga abrem conforme o momento."""
    c, cs, cl = (112, 76, 148), (76, 50, 106), (150, 112, 188)
    osso, verde = (232, 222, 196), (150, 226, 110)
    img = Image.new("RGBA", (a.W, a.H), (0, 0, 0, 0))
    p = P(img)
    fase, k = POSE["fluxo"], POSE["forca"]
    boca, cheio = POSE["boca"], POSE["cheio"]

    def mole(x, y):  # leva cada ponto do desenho parado para a forma do momento
        alto = max(0.0, (46 - y) / 21)
        x = x + (x - 11) * (0.22 * cheio * (1 - 0.6 * alto) + 0.12 * boca * alto)
        if x > 11:  # a frente se estica e puxa o resto
            x += k * 6 * max(0.0, math.sin(fase)) * max(0.0, 1 - 0.6 * alto)
        if x < 6:  # a cauda vem arrastada, atrasada
            x += k * 5 * math.sin(fase - 1.9) * max(0.0, 1 - alto)
        x += k * 3.5 * math.sin(fase - 1.1) * alto  # a cabeca balanca depois da base
        y = 46 - (46 - y) * (1 - k * 0.15 * math.sin(fase) + 0.34 * boca + 0.16 * cheio)
        y += k * 1.6 * math.sin(x * 0.42 - 2 * fase) * min(1.0, alto * 2)  # ondinhas na pele
        return x, min(46.0, y)

    def liso(*pts, n=6):  # curva fechada passando pelos pontos
        saida = []
        for i in range(len(pts)):
            q0, q1, q2, q3 = (pts[(i + j - 1) % len(pts)] for j in range(4))
            for s in range(n):
                t = s / n
                saida.append(mole(*(0.5 * (2 * q1[e] + (q2[e] - q0[e]) * t + (2 * q0[e] - 5 * q1[e] + 4 * q2[e] - q3[e]) * t * t
                                           + (3 * q1[e] - q0[e] - 3 * q2[e] + q3[e]) * t ** 3) for e in (0, 1))))
        return [(round(x), round(y)) for x, y in saida]

    def em(x, y):
        x, y = mole(x, y)
        return round(x), round(y)

    p.poli(cs, *liso((-9, 46), (-5, 43), (0, 39), (1, 31), (5, 26), (11, 24.5), (16, 27), (19.5, 34), (20, 40), (25, 44.5), (24, 46), (8, 46)))
    p.poli(c, *liso((-3, 45), (2, 40), (3, 32), (6.5, 27), (11, 26), (15, 28.5), (18, 35), (18, 41), (22, 45), (8, 45)))
    p.poli(cl, *liso((5, 31), (7, 28), (10, 27), (8.5, 30), (6, 33), n=4))
    ox, oy = em(13, 31)  # olho
    p.ret((238, 236, 220), ox - 3, oy - 2, ox + 3, oy + 3)
    p.px(c, (ox - 3, oy - 2), (ox + 3, oy - 2), (ox - 3, oy + 3), (ox + 3, oy + 3))
    olha = round(k * math.sin(fase - 1.6))
    p.ret((228, 192, 40), ox + olha, oy - 1, ox + 2 + olha, oy + 2)
    p.ret((26, 16, 22), ox + 1 + olha, oy, ox + 2 + olha, oy + 1)
    p.px((255, 255, 255), (ox + olha, oy - 1))
    abre = 1.0 + 9 * boca
    p.poli((30, 18, 28), em(9 - 2 * boca, 38 - 2 * boca), em(18 + 2 * boca, 37 - 2 * boca), em(16 + boca, 40 + abre * 0.6), em(11 - boca, 40 + abre * 0.6))
    for x in (10, 12, 14, 16):
        p.px(osso, em(x, 38 - 2 * boca), em(x, 38 - 2 * boca + 1))
    p.px(osso, em(12, 40 + abre * 0.5), em(15, 40 + abre * 0.5))
    p.linha(verde, 1, em(13, 41 + abre * 0.4), em(13, 43 + abre * 0.4))
    p.linha(cs, 2, em(16, 35), em(21, 33 - 3 * boca), em(23, 36 - 6 * boca))  # bracinho de gosma
    p.linha(c, 2, em(3, 34), em(-1, 37 - 4 * boca), em(-1, 40 - 5 * boca))
    pinga = (fase / (2 * math.pi) * 2) % 1
    p.px(cl, em(2, 30 + pinga * 12), em(19, 36 + pinga * 8))
    p.px(cs, (-1, 45), (-12, 46), (-11, 46), (-15, 46))  # pingos e rastro
    for bx, by, fora in ((4, 39, 0.0), (7, 43, 0.4), (16, 43, 0.7)):  # bolhas subindo por dentro
        q = (fase / (2 * math.pi) + fora) % 1
        x, y = em(bx, by - q * 6)
        p.ret(cl, x, y, x + (q < 0.6), y + (q < 0.6))
    sx, sy = POSE["sx"], POSE["sy"]
    if sx == 1 and sy == 1:
        return img
    ax, ay = OX + 8, OY + 47
    w, h = max(1, round(a.W * sx)), max(1, round(a.H * sy))
    grande = img.resize((w, h), Image.NEAREST)
    pronto = Image.new("RGBA", img.size, (0, 0, 0, 0))
    pronto.paste(grande, (ax - round(ax * sx), ay - round(ay * sy)), grande)
    return pronto


def bigorna():
    pele_mao = PELE[0]
    couro, couro_s = (132, 90, 54), (90, 62, 40)
    barba, barba_s = (214, 110, 40), (164, 76, 28)
    ferro, ferro_s = (138, 150, 162), (86, 96, 108)
    def elmo(p):
        p.ret(ferro, 6, 0, 11, 2)
        p.px(ferro, (7, -1), (8, -1), (9, -1), (10, -1))
        p.ret(ferro_s, 6, 2, 11, 2)
        p.px((236, 226, 196), (5, 0), (4, -1), (4, -2), (12, 0), (13, -1), (13, -2))
        p.ret(barba, 6, 6, 11, 9)
        p.ret(barba_s, 6, 6, 6, 9)
        p.poli(barba, (7, 10), (11, 10), (10, 15), (8, 13))
        p.px(PELE[1], (11, 5))
    def martelo(p):
        if POSE["sem"]:
            return
        madeira, madeira_s = (168, 118, 62), (118, 80, 42)
        luz, escuro = (196, 208, 218), (62, 70, 82)
        ang = math.radians(POSE.get("giro", 48))  # 0 = em pe; positivo inclina para a frente
        sen, cos = math.sin(ang), math.cos(ang)
        gx, gy = 15, 19  # onde a mao segura
        for y in range(gy - 24, gy + 25):
            for x in range(gx - 24, gx + 25):
                dx, dy = x - gx, y - gy
                u, v = dx * sen - dy * cos, dx * cos + dy * sen  # ao longo do cabo e atravessado
                cor = None
                if -4.5 <= u < 11.5 and -1.0 <= v < 1.0:
                    cor = madeira if v < 0 else madeira_s
                if 11.5 <= u < 20.5 and -5.0 <= v < 5.0:
                    cor = escuro if abs(v) > 3.4 else luz if u > 19 else ferro_s if u < 14 else ferro
                    if 14.5 <= u < 17.5 and -1.5 <= v < 1.5:
                        cor = (110, 200, 240)
                if cor:
                    p.px(cor, (x, y))
        p.ret(pele_mao, 13, 18, 16, 20)  # mao fechada por cima do cabo
    return clone((couro, couro_s), calca=((84, 70, 58), (58, 48, 40)), bota=((58, 40, 34), (96, 72, 60)),
                 maos=((3, 20), (13, 19)), cabeca=elmo, frente=martelo, perna_hy=35, larg=4, grosso=1)


def aurora():
    branco, sombra = (238, 234, 224), (186, 182, 190)
    ouro, loiro, loiro_s = (240, 190, 70), (246, 216, 120), (204, 164, 76)
    vermelho, verm_s = (188, 46, 70), (130, 28, 52)
    def atras(p):
        capa(vermelho, verm_s, ouro, 40)(p)
        p.poli(loiro_s, (6, 1), (4, 4), (3, 12), (5, 11), (6, 6))
    def cabelo(p):
        p.ret(loiro, 6, 0, 11, 2)
        p.px(loiro, (7, -1), (8, -1), (9, -1), (10, -1), (6, 3), (6, 4), (6, 5), (6, 6))
        p.ret(ouro, 7, 1, 11, 1)
        p.px((255, 248, 200), (10, 0))
    def peito(p):
        p.ret(ouro, 5, 17, 10, 17)
        p.px(ouro, (7, 10), (8, 10), (7, 11), (8, 11))
        p.ret(vermelho, 7, 18, 8, 26)
    def sol(p):
        p.ret((255, 222, 110), 17, 9, 19, 11)
        p.px((255, 248, 210), (18, 10))
        p.px((255, 222, 110), (18, 7), (18, 13), (15, 10), (21, 10))
    return clone((branco, sombra), calca=(branco, sombra), bota=(ouro, ouro), cabelo=(loiro, loiro_s),
                 maos=((3, 21), (17, 13)), dobras=((-1, 0), (0, 2)), atras=atras, detalhe=peito, cabeca=cabelo, frente=sol)


def estalo():
    am, am_s = (246, 208, 52), (192, 148, 30)
    azul, azul_s = (48, 68, 112), (30, 42, 74)
    def cachecol(p):
        p.poli(am, *[(x, y + round(math.sin(POSE["onda"] + x * 0.5) * max(0, 4 - x) / 7)) for x, y in ((6, 8), (-2, 8), (-8, 6), (-6, 9), (-10, 11), (-2, 10), (6, 10))])
    def cabelo(p):
        p.ret(am, 6, 0, 11, 2)
        p.px(am, (6, -1), (6, -2), (8, -1), (8, -2), (10, -1), (10, -2), (11, -2), (6, 3))
        p.ret(azul_s, 7, 3, 10, 3)
        p.px((150, 226, 255), (8, 3), (10, 3))
    def raio(p):
        p.px(am, (8, 10), (7, 11), (7, 12), (6, 13), (7, 13), (8, 13), (7, 14), (7, 15), (6, 16))
        p.ret(am, 5, 8, 10, 8)
    def faiscas(p):
        for pts in ((19, 17), (20, 16), (21, 18), (22, 16), (0, 23), (-1, 24), (1, 25)):
            p.px((160, 230, 255), pts)
    return clone((azul, azul_s), calca=(azul, azul_s), bota=(am, am), cabelo=(am, am_s), luva=(am, am_s),
                 maos=((2, 20), (16, 18)), dobras=((-2, 0), (-1, 2)), atras=cachecol, detalhe=raio, cabeca=cabelo, frente=faiscas, larg=-2)


def geada():
    azul, azul_s = (92, 166, 200), (56, 110, 150)
    gelo, gelo_s = (184, 234, 250), (116, 188, 226)
    escuro = (32, 48, 78)
    def capuz(p):
        p.ret(azul, 6, 0, 11, 7)
        p.px(azul, (7, -1), (8, -1), (9, -1), (5, 2), (5, 3), (5, 4), (5, 5))
        p.ret(escuro, 8, 2, 11, 6)
        p.px((244, 252, 255), (9, 3), (11, 3))
        p.ret(azul_s, 5, 6, 6, 8)
        p.px((0, 0, 0, 0), (6, 0), (11, 0), (11, 7))
    def veste(p):  # manto ate o chao: a barra ondula ao andar e a gola cobre meio rosto
        andando = POSE["modo"] != "parado"
        giro = 2 * math.pi * POSE["fase"] if andando else POSE["onda"]
        vai = math.sin(giro) * (2 if andando else 0.6)
        chao = 47 + POSE["sobe"]  # a barra nao sai do chao quando o tronco sobe
        xs = (-1, 2, 5, 8, 11, 14, 17)
        barra = [(x + round(vai * (0.5 if 2 < x < 14 else 1)), chao - (round(1.6 * max(0, math.sin(giro + x * 0.8))) if andando else 0)) for x in xs]
        p.poli(azul, (4, 9), (12, 9), (13, 22), *barra[::-1], (3, 22))
        p.poli(azul_s, (4, 9), (6, 9), (5, 24), barra[1], barra[0], (3, 22))
        for k in (2, 4):  # dobras que acompanham a barra
            p.linha(azul_s, 1, (5 + k, 25), (barra[k][0] + 1, barra[k][1] - 1))
        p.linha(gelo, 1, (8, 10), (8, 22))
        p.linha(gelo, 1, (8, 23), (8 + round(vai), chao - 1))  # abertura da frente balanca
        p.ret(escuro, 4, 21, 12, 22)  # faixa
        for a_, b_ in zip(barra, barra[1:]):
            p.linha(gelo, 1, a_, b_)
        p.poli(azul, (4, 5), (12, 5), (13, 10), (8, 12), (3, 10))  # gola alta
        p.linha(gelo, 1, (4, 5), (12, 5))
    return clone((azul, azul_s), calca=(escuro, (20, 30, 52)), bota=(gelo_s, gelo), luva=(gelo, gelo_s),
                 sem_pernas=True, maos=((3, 21), (16, 17)), dobras=((-1, 0), (0, 2)), detalhe=veste, cabeca=capuz)


def brasa():
    """Mago de magma: obsidiana rachada por lava, coroa de labaredas, manto queimado e fogo vivo nas maos."""
    carvao, carvao_s, pedra = (66, 46, 50), (40, 28, 34), (104, 82, 84)
    fogo, luz, escuro = (246, 128, 32), (255, 226, 96), (196, 48, 28)
    branco = (255, 250, 214)

    def tremer(k, amp=1.0):  # cada lingua de fogo tremula no seu tempo
        return round(math.sin(POSE["onda"] * 2 + k * 1.9) * amp)

    def manto(p):  # capa queimada, com a barra em brasa
        v = round(POSE["vento"] * 4)
        o = tremer(1)
        barra = [(4 - v, 34 + o), (1 - v, 30), (-1 - v, 36 - o), (-3 - v, 31), (-6 - v, 34 + o)]
        p.poli((98, 24, 30), (6, 9), (10, 10), (8, 24), *barra, (-4 - v, 22), (2, 10))
        p.poli((60, 16, 26), (3, 12), (1 - v, 26), (-4 - v, 31), (-3 - v, 20))
        for x, y in barra:
            p.px(fogo, (x, y), (x + 1, y - 1))
            p.px(luz, (x, y - 1))

    def cabelo(p):  # coroa de labaredas que sobe e ondula
        v = round(POSE["vento"] * 3)
        for k, (x0, x1, ponta, alto) in enumerate(((4, 7, 3, -6), (6, 9, 7, -11), (8, 11, 10, -8), (10, 13, 13, -5))):
            px_, py_ = ponta - v + tremer(k), alto + tremer(k + 2)
            p.poli(escuro, (x0 - 1, 2), (px_ - 1, py_), (x1 + 1, 2))
            p.poli(fogo, (x0, 2), (px_, py_ + 3), (x1, 2))
        p.poli(luz, (6, 1), (8 - v, -4 + tremer(5)), (11, 1))
        p.px(branco, (8, 0), (9, 0), (9, 1))
        p.ret(carvao_s, 5, 2, 12, 2)
        p.px(branco, (9, 4), (11, 4))
        p.px(fogo, (8, 4), (10, 4), (9, 6), (10, 6))

    def peito(p):  # armadura de obsidiana, nucleo de lava, rachas, ombreiras e tabardo
        p.poli(pedra, (5, 9), (8, 12), (11, 9), (12, 13), (8, 15), (4, 13))
        p.poli(escuro, (8, 11), (11, 14), (8, 18), (5, 14))
        p.poli(fogo, (8, 12), (10, 14), (8, 17), (6, 14))
        p.px(branco, (8, 14))
        p.px(luz, (7, 14), (9, 14), (8, 13), (8, 15))
        p.linha(fogo, 1, (5, 11), (4, 13), (5, 16), (4, 19))
        p.linha(fogo, 1, (11, 11), (12, 15), (10, 18), (11, 20))
        for x0, x1, pico in ((1, 6, 2), (10, 15, 14)):  # ombreiras com espinho
            p.poli(carvao_s, (x0, 9), (pico, 4), (x1, 9), (x1, 12), (x0, 12))
            p.linha(pedra, 1, (x0, 9), (pico, 4), (x1, 9))
            p.linha(fogo, 1, (x0 + 1, 12), (x1 - 1, 12))
            p.px(luz, (pico, 5))
        p.ret((214, 164, 62), 4, 21, 12, 22)
        p.px(escuro, (8, 21), (8, 22))
        o = tremer(3)
        p.poli((150, 32, 30), (6, 23), (10, 23), (11, 31 + o), (8, 28), (5, 31 - o))
        p.linha(fogo, 1, (5, 31 - o), (8, 28), (11, 31 + o))

    def chama(p, x, y, k):  # bola de fogo viva em cima da mao
        o = tremer(k, 1.4)
        p.poli(escuro, (x - 3, y + 1), (x - 2, y - 3), (x - 1, y - 1), (x + o, y - 8), (x + 2, y - 2), (x + 4, y - 4), (x + 3, y + 2), (x, y + 4))
        p.poli(fogo, (x - 2, y + 1), (x + o, y - 5), (x + 2, y - 1), (x + 3, y - 2), (x + 2, y + 2), (x, y + 3))
        p.poli(luz, (x - 1, y + 1), (x + o // 2, y - 2), (x + 2, y + 1), (x, y + 2))
        p.px(branco, (x, y), (x + 1, y + 1))
        p.px(fogo, (x - 4 + tremer(k + 1), y - 6), (x + 5, y - 8 + tremer(k + 4)))

    return clone((carvao, carvao_s), calca=(carvao, carvao_s), bota=((40, 28, 30), fogo), pele=(carvao, carvao_s),
                 olho=luz, detalhe=peito, cabeca=cabelo, atras=manto, frente=lambda p: chama(p, 13, 19, 0),
                 outra=lambda p: chama(p, 3, 20, 3), larg=2)


def cerne():
    """Guardiao de arvore: copa larga com galhos, tronco fendido com o cerne aceso, musgo e punhos de raiz."""
    casca, casca_s = (138, 98, 58), (88, 58, 40)
    casca_l, fundo = (180, 136, 82), (52, 34, 28)
    folha, folha_s, folha_l = (94, 158, 66), (52, 100, 52), (156, 210, 92)
    musgo, musgo_l = (112, 140, 56), (160, 182, 76)
    brasa, brasa_l, brasa_s = (255, 190, 60), (255, 244, 176), (196, 118, 36)
    flor, flor_l = (232, 98, 116), (255, 178, 184)

    def tronco(p):
        p.poli(casca, (3, 8), (13, 8), (18, 10), (17, 14), (14, 18), (13, 24), (3, 24), (2, 18), (-1, 14), (-2, 10))
        p.poli(casca_s, (-2, 10), (-1, 14), (2, 18), (3, 24), (6, 24), (5, 17), (2, 13), (2, 9))
        # veios da casca: um sulco escuro com o brilho do lado
        for cor, pts in ((casca_s, ((14, 10), (12, 14), (13, 17), (11, 23))), (casca_l, ((15, 10), (13, 14), (14, 17))),
                         (casca_s, ((4, 10), (5, 15), (4, 19), (6, 23))), (casca_l, ((5, 11), (6, 15), (5, 18))),
                         (casca_s, ((9, 19), (8, 23))), (casca_l, ((10, 19), (10, 22)))):
            p.linha(cor, 1, *pts)
        p.linha(casca_l, 1, (12, 9), (17, 10))
        # fenda no peito com o cerne aceso
        p.poli(fundo, (8, 9), (11, 12), (11, 16), (9, 19), (6, 16), (6, 12))
        p.poli(brasa_s, (8, 11), (10, 13), (10, 15), (8, 18), (7, 15), (7, 13))
        p.ret(brasa, 8, 12, 9, 15)
        p.px(brasa_l, (8, 13), (8, 14))
        p.px(brasa_s, (5, 11), (11, 18), (5, 18))
        # cinto de cipo com folhas penduradas
        p.linha(folha_s, 2, (3, 21), (8, 23), (13, 21))
        p.px(folha, (4, 23), (4, 24), (11, 23), (12, 24), (8, 25))
        p.px(folha_l, (4, 22), (11, 22), (8, 24))

    def copa(p):
        p.px((0, 0, 0, 0), *[(x, y) for x in range(4, 14) for y in range(-2, 2)])
        # cabeca de lenho com sobrancelha pesada e barba de musgo
        p.poli(casca, (5, 0), (12, 0), (13, 3), (12, 8), (5, 8), (4, 3))
        p.ret(casca_s, 4, 2, 5, 7)
        p.ret(casca_l, 7, 3, 12, 3)
        p.ret(fundo, 7, 4, 12, 5)
        p.px(brasa, (8, 4), (8, 5), (11, 4), (11, 5))
        p.px(brasa_l, (8, 4), (11, 4))
        p.poli(musgo, (6, 7), (12, 7), (11, 10), (10, 9), (9, 12), (8, 9), (7, 10))
        p.px(musgo_l, (7, 7), (9, 7), (11, 7), (9, 9))
        # galhos que furam a copa
        for pts in (((4, -1), (0, -5), (-1, -9)), ((0, -5), (-4, -6)), ((12, -1), (17, -4), (18, -9)), ((17, -4), (20, -5))):
            p.linha(casca_s, 2, *pts)
            p.linha(casca_l, 1, *pts[:2])
        # copa em tufos: sombra embaixo, luz em cima
        for x, y, r in ((2, -1, 3), (15, -1, 3), (5, -4, 4), (12, -4, 4), (8, -7, 4)):
            p.d.ellipse(p._t([(x - r, y - r + 1), (x + r, y + r - 1)]), fill=folha_s)
            p.d.ellipse(p._t([(x - r + 1, y - r), (x + r, y + r - 3)]), fill=folha)
            p.px(folha_l, (x - 1, y - r + 1), (x, y - r + 1), (x - 2, y - r + 2), (x + 1, y - 1))
        p.px(folha_s, (2, 3), (2, 4), (15, 3), (4, 3), (13, 3))
        p.px(folha_l, (-1, -9), (-2, -10), (-4, -7), (18, -10), (19, -9), (21, -5))
        for x, y in ((3, -3), (12, -6), (15, 0)):
            p.px(flor, (x, y), (x + 1, y), (x, y + 1), (x - 1, y), (x, y - 1))
            p.px(flor_l, (x, y))
        # ombreiras de musgo e folhas
        for x, lado in ((0, -1), (16, 1)):
            p.d.ellipse(p._t([(x - 4, 6), (x + 4, 12)]), fill=musgo)
            p.d.ellipse(p._t([(x - 3, 6), (x + 3, 9)]), fill=musgo_l)
            p.px(folha_s, (x - 3, 12), (x, 13), (x + 3, 12))
            p.px(folha_l, (x + lado * 2, 4), (x + lado * 2, 5), (x + lado * 3, 4))
            p.px(folha, (x + lado, 5), (x + lado * 3, 5))

    def punho(x, escuro):
        def f(p):
            p.poli(casca_s if escuro else casca, (x - 2, 19), (x + 3, 19), (x + 4, 22), (x + 3, 26), (x - 2, 26), (x - 3, 22))
            p.linha(casca if escuro else casca_l, 1, (x - 1, 20), (x + 2, 20))
            p.ret(musgo, x - 2, 18, x + 3, 19)
            p.px(musgo_l, (x - 1, 18), (x + 1, 18))
            p.linha(fundo, 1, (x - 1, 23), (x - 1, 26))
            p.linha(fundo, 1, (x + 1, 23), (x + 1, 26))
            p.px(casca_s, (x - 2, 27), (x, 27), (x + 3, 27), (x + 3, 28))  # dedos de raiz
        return f

    img = clone((casca, casca_s), calca=(casca, casca_s), bota=(fundo, casca_s), pele=(casca, casca_s),
                 manga=(casca, casca_s), maos=((-3, 21), (18, 21)), dobras=((-3, 0), (3, 0)), grosso=3, braco_grosso=True,
                 corpo_proprio=tronco, cabeca=copa, frente=punho(18, False), outra=punho(-3, True))
    # pernas de tronco: luz na beirada, nos de madeira, musgo no joelho e raizes nos pes
    px, (larg, alt) = img.load(), img.size
    pernas = [(x, y) for y in range(OY + 26, alt) for x in range(1, larg - 1) if px[x, y][:3] in (casca, casca_s, fundo)]
    for x, y in pernas:
        if not px[x - 1, y][3] and y % 4:
            px[x, y] = casca_l + (255,)
        elif (y - OY) in (33, 34) and (x + y) % 2:
            px[x, y] = (musgo if y - OY == 34 else musgo_l) + (255,)
        elif (y - OY) in (29, 39, 40) and px[x, y][:3] == casca and x % 3 == 0:
            px[x, y] = casca_s + (255,)
    if pernas:
        chao = max(y for _, y in pernas)
        for x in [x for x, y in pernas if y == chao]:
            for lado in (-1, 1):
                if not px[x + lado, chao][3]:  # raiz que se abre para o lado
                    for dx, dy in ((1, 0), (2, 0), (3, 1)):
                        if 0 <= x + lado * dx < larg and chao + dy < alt:
                            px[x + lado * dx, chao + dy] = casca_s + (255,)
    return img


def mariposa():
    asa, asa_s, asa_l = (198, 178, 216), (142, 120, 168), (234, 222, 242)
    escuro, escuro_s, lilas = (66, 50, 86), (44, 32, 60), (158, 102, 198)
    pele = ((214, 190, 196), (170, 144, 162))
    def asas(p):
        p.poli(asa, (6, 11), (-3, 0), (-9, 1), (-10, 8), (-5, 14), (4, 16))
        p.poli(asa_s, (5, 16), (-4, 18), (-7, 25), (-3, 30), (1, 27), (5, 20))
        p.linha(asa_s, 1, (5, 13), (-6, 4))
        p.ret(escuro, -7, 4, -5, 6)
        p.px((244, 190, 80), (-6, 5))
        p.px(asa_l, (-3, 23), (-2, 23), (-3, 24))
    def cabelo(p):
        p.ret(escuro, 6, 0, 11, 2)
        p.px(escuro, (7, -1), (8, -1), (9, -1), (10, -1), (6, 3), (6, 4), (6, 5), (6, 6))
        p.ret(lilas, 7, 3, 10, 3)
        p.px((255, 240, 180), (8, 3), (10, 3))
        p.px(asa_l, (8, -2), (7, -3), (6, -4), (5, -4), (10, -2), (11, -3), (12, -4), (13, -4))
    def gola(p):
        p.ret(asa_l, 5, 8, 10, 9)
        p.ret(lilas, 5, 18, 10, 18)
    def po(p):
        p.px((244, 224, 170), (18, 16), (20, 19), (17, 21), (22, 15), (21, 12))
    return clone((escuro, escuro_s), calca=(escuro, escuro_s), bota=(lilas, lilas), pele=pele,
                 maos=((3, 21), (15, 18)), dobras=((-1, 0), (0, 2)), atras=asas, detalhe=gola, cabeca=cabelo, frente=po, larg=-2)


def rebite():
    lata, lata_s = (76, 158, 142), (48, 108, 102)
    ferro, ferro_s = (140, 148, 156), (88, 96, 106)
    ambar = (250, 190, 60)
    def mochila(p):
        p.ret(ferro_s, 1, 10, 3, 19)
        p.linha(ferro, 1, (2, 10), (2, 5))
        p.px((232, 80, 70), (2, 4), (2, 3))
    def painel(p):
        p.ret(ferro_s, 6, 13, 9, 16)
        p.px(ambar, (7, 14), (9, 14))
        p.ret(ferro, 5, 8, 11, 8)
        p.ret(ferro_s, 5, 22, 11, 22)
    def oculos(p):
        p.ret(ferro_s, 6, 1, 11, 1)
        p.ret((170, 220, 232), 7, 1, 8, 1)
        p.ret((170, 220, 232), 10, 1, 11, 1)
    def canhao(p):
        p.ret(lata_s, 14, 17, 19, 20)
        p.ret(lata, 14, 17, 19, 17)
        p.ret(ferro_s, 20, 18, 21, 19)
        p.px(ambar, (22, 18), (22, 19))
    return clone((lata, lata_s), peito=(lata, lata_s), calca=(ferro, ferro_s), bota=(lata, lata), cabelo=((150, 72, 50), (108, 50, 38)),
                 luva=(ferro, ferro_s), maos=((3, 21), (15, 19)), atras=mochila, detalhe=painel, cabeca=oculos, frente=canhao, larg=4, grosso=1)


def zeus():
    """Deus do trovao: peito e bracos fortes, barba branca, saiote e manto; o raio surge na mao."""
    pele, sombra = (224, 168, 126), (182, 124, 92)
    branco, branco_s = (240, 238, 230), (188, 188, 196)
    ouro, ouro_s = (240, 192, 62), (176, 128, 40)
    azul_l, amarelo = (150, 220, 255), (255, 226, 90)

    def torso(p):  # trapezio largo, peitoral e barriga marcados
        p.poli(pele, (3, 8), (13, 8), (16, 10), (16, 13), (13, 16), (12, 20), (12, 23), (4, 23), (4, 20), (3, 16), (0, 13), (0, 10))
        p.linha(sombra, 1, (2, 13), (6, 15), (8, 13), (10, 15), (14, 13))
        p.linha(sombra, 1, (8, 10), (8, 13))
        p.px(sombra, (8, 16), (8, 18), (8, 20), (6, 17), (10, 17), (6, 19), (10, 19))

    def enfeite(p):
        p.poli(branco, (1, 9), (5, 8), (13, 21), (10, 23))  # manto atravessado
        p.linha(branco_s, 1, (3, 9), (11, 22))
        p.ret(ouro, 3, 9, 4, 10)
        balanco = round(math.sin(POSE["onda"]) * 1.2)
        p.poli(branco, (3, 23), (13, 23), (15 + balanco, 32), (1 + balanco, 32))  # saiote
        for x in (5, 8, 11):
            p.linha(branco_s, 1, (x, 25), (x + balanco, 31))
        p.ret(ouro, 3, 22, 13, 23)
        p.ret(ouro_s, 7, 22, 9, 24)
        p.linha(ouro, 1, (1 + balanco, 32), (15 + balanco, 32))

    def cabeca(p):
        p.ret(branco, 5, -1, 11, 2)
        p.px(branco, (6, -2), (7, -2), (8, -2), (9, -2), (4, 0), (4, 1), (4, 2), (4, 3), (4, 4), (4, 5), (5, 3), (5, 4), (5, 5), (5, 6), (3, 4), (3, 5), (3, 6))
        p.px(ouro, (6, 0), (8, 0), (10, 0), (11, 1), (5, 1), (7, -1), (9, -1))  # coroa de louros
        p.ret(branco, 7, 6, 12, 8)  # barba cheia
        p.ret(branco, 8, 9, 12, 10)
        p.px(branco, (9, 11), (10, 11), (6, 5), (6, 6), (12, 5))
        p.px(branco_s, (8, 9), (10, 10), (7, 7), (11, 8))

    def raio_na_mao(p, hx, hy):  # o raio que aparece na mao erguida
        r = POSE["raio"] * 1.35
        if r <= 0:
            return
        pts = [(hx + round(dx * r), hy + round(dy * r)) for dx, dy in ((-13, -2), (-5, -5), (-3, 0), (4, -3), (3, 1), (14, -1))]
        p.linha(azul_l, 5, *pts)
        p.linha(amarelo, 3, *pts)
        p.linha((255, 255, 255), 1, *pts)
        p.px(azul_l, (hx - round(9 * r), hy + round(4 * r)), (hx + round(8 * r), hy - round(7 * r)), (hx + round(2 * r), hy + round(6 * r)),
             (hx - round(5 * r), hy - round(8 * r)), (hx + round(11 * r), hy + round(4 * r)))

    def na_frente(p):  # o enfeite ja acompanha a mao (ver clone)
        if not POSE["esq"]:
            raio_na_mao(p, 13, 20)

    def na_outra(p):
        if POSE["esq"]:
            raio_na_mao(p, 2, 20)

    return clone((pele, sombra), calca=(pele, sombra), bota=(ouro, ouro), cabelo=(branco, branco_s), olho=(70, 150, 220),
                 manga=(pele, sombra), dobras=((-1, 0), (2, 0)), corpo_proprio=torso, detalhe=enfeite, cabeca=cabeca,
                 frente=na_frente, outra=na_outra, braco_grosso=True, sombra_ombro=True, larg=4, grosso=1)


def nebula():
    """Lutadora: rabo de cavalo roxo, maio escuro, botas acima do joelho e o antebraco direito em lamina de plasma."""
    pele, sombra = (236, 182, 146), (196, 136, 110)
    maio, maio_s, maio_l = (66, 42, 86), (44, 28, 60), (96, 66, 122)
    prata = (204, 208, 220)
    roxo, roxo_s, roxo_l = (150, 70, 200), (102, 42, 150), (196, 126, 236)
    bota, bota_s = (58, 46, 76), (40, 30, 56)

    def rabo(p):  # rabo de cavalo alto, balancando
        v = math.sin(POSE["onda"]) * 1.6 + POSE["vento"] * 3
        p.poli(roxo_s, (6, 0), (3, -1), (1 - v, 3), (0 - v * 1.6, 10), (-2 - v * 2, 17), (2 - v, 12), (4, 6), (6, 3))
        p.linha(roxo, 1, (4, 0), (2 - v, 5), (0 - v * 1.7, 13))

    def torso(p):  # ombros, busto, cintura fina e quadril largo
        p.ret(pele, 7, 7, 9, 9)
        p.poli(maio, (5, 9), (11, 9), (13, 11), (12, 14), (10, 17), (11, 19), (13, 22), (11, 24), (9, 27), (7, 27), (5, 24), (3, 22), (5, 19), (6, 17), (4, 14), (3, 11))
        p.ret(pele, 2, 9, 4, 11)  # ombros de fora
        p.ret(pele, 12, 9, 14, 11)
        p.linha(maio_l, 1, (5, 12), (7, 13))
        p.linha(maio_l, 1, (9, 13), (11, 12))
        p.linha(maio_s, 1, (5, 14), (7, 15), (8, 14), (9, 15), (11, 14))
        p.linha(maio_s, 1, (8, 16), (8, 20))
        p.linha(prata, 1, (5, 21), (8, 24), (11, 21))  # cinto em V
        p.px((255, 90, 160), (8, 23), (8, 11))
        p.ret(maio, 7, 8, 9, 9)  # gola

    def cabelo(p):
        p.ret(roxo, 6, -1, 11, 2)
        p.px(roxo, (7, -2), (8, -2), (9, -2), (10, -2), (5, 0), (5, 1), (5, 2), (5, 3), (5, 4), (6, 3), (6, 4), (6, 5), (6, 6), (12, 1), (12, 2), (12, 3))
        p.px(roxo_l, (8, -1), (9, -1), (10, 0), (11, 0))
        p.px(prata, (5, -1), (6, -1))  # presilha

    esq = POSE["esq"]  # 1: virada para a direita, o braco direito dela e o que aparece a esquerda
    guardado = POSE["md"], POSE["me"], POSE["ombro"]
    alcance = 0.0 if POSE.get("baixo", 0) else max(0.0, min(1.0, POSE["md"][0] / 10))  # quanto o golpe vai para a frente
    if esq:
        POSE["md"], POSE["me"] = guardado[1], (guardado[0][0] + round(11 * alcance), guardado[0][1])
        POSE["ombro"] = round(7 * alcance)

    def lamina(p):  # gota de plasma no lugar do antebraco: base redonda no cotovelo, ponta fina
        mx, my = POSE["me"] if esq else POSE["md"]
        mao = ((3 if esq else 14) + mx, (20 if esq else 19) + my)
        cot = (((4 if esq else 11) + mao[0]) / 2 + (-2 if esq else 2), (10 + mao[1]) / 2)
        dx, dy = mao[0] - cot[0], mao[1] - cot[1]
        n = math.hypot(dx, dy) or 1
        dx, dy = dx / n + (0.9 * alcance - 0.45 if esq else 0.45), dy / n
        if POSE.get("baixo", 0):  # cravando: ponta para o chao
            dx, dy = (-0.22 if esq else 0.22), 1.0
        n = math.hypot(dx, dy) or 1
        dx, dy = dx / n, dy / n
        ox, oy = cot[0] - mx, cot[1] - my  # o pintor ja acompanha a mao

        def gota(cor, largura, ini, fim):
            perfil = ((0, 0), (0.03, 0.55), (0.1, 0.85), (0.2, 1), (0.34, 0.95), (0.5, 0.72), (0.68, 0.4), (0.84, 0.16), (1, 0))
            lados = [[(round(ox + dx * (ini + a * (fim - ini)) - dy * w * s * largura), round(oy + dy * (ini + a * (fim - ini)) + dx * w * s * largura))
                      for a, w in perfil] for s in (1, -1)]
            p.poli(cor, *(lados[0] + lados[1][::-1]))

        gota((160, 62, 186), 5.3, -1, 24)
        gota((150, 14, 52), 4.1, 0, 21)
        gota((236, 62, 112), 2.9, 1, 18)
        gota((255, 214, 230), 1.3, 3, 13)
        brilho = POSE["onda"] * 2
        p.px((255, 190, 215), (round(ox + dx * 25 + math.sin(brilho)), round(oy + dy * 25)), (round(ox + dx * 8 - dy * 7), round(oy + dy * 8 + dx * 7 + math.cos(brilho))))

    def luva(p):  # luva comprida no braco esquerdo
        p.ret(maio, 2, 18, 4, 21)
        p.px(prata, (2, 17), (3, 17), (4, 17))

    def luva_frente(p):  # luva no outro braco quando a lamina troca de lado
        p.ret(maio, 13, 17, 15, 20)
        p.px(prata, (13, 16), (14, 16), (15, 16))

    img = clone((pele, sombra), calca=(pele, sombra), bota=(bota, bota_s), cabelo=(roxo, roxo_s), olho=(150, 60, 190),
                manga=(pele, sombra), luva=(maio, maio_s), maos=((3, 20), (14, 19)), dobras=((-1, 0), (2, 0)),
                corpo_proprio=torso, atras=rabo, cabeca=cabelo, frente=luva_frente if esq else lamina, outra=lamina if esq else luva, grosso=1, perna_hy=24 + POSE.get("baixo", 0))
    POSE["md"], POSE["me"], POSE["ombro"] = guardado
    px = img.load()
    baixo = POSE.get("baixo", 0)
    if baixo:  # o que passou do chao fica enterrado; rachaduras em volta do ponto
        chao = OY + 46
        lamina_x = [x for x in range(img.width) if px[x, chao][3] and px[x, chao][0] > 160 and px[x, chao][2] > 60 and px[x, chao][1] < 140]
        for y in range(chao + 1, img.height):
            for x in range(img.width):
                px[x, y] = (0, 0, 0, 0)
        if lamina_x:
            cx = sum(lamina_x) // len(lamina_x)
            for k, dy in ((-9, 1), (-7, 0), (-5, 1), (-3, 0), (3, 0), (5, 1), (7, 0), (9, 1)):
                if 0 <= cx + k < img.width:
                    px[cx + k, min(img.height - 1, chao + dy)] = (110, 60, 150, 255)
            for k in (-2, -1, 0, 1, 2):
                px[cx + k, chao] = (255, 190, 225, 255)
    for y in range(OY + 32 + baixo - min(0, POSE["sobe"]), img.height):  # botas acima do joelho
        for x in range(img.width):
            cor = px[x, y][:3]
            if px[x, y][3] and cor in (pele, sombra):
                px[x, y] = (bota if cor == pele else bota_s) + (255,)
    for x in range(img.width):  # friso no alto da bota
        y = OY + 32 + baixo - min(0, POSE["sobe"])
        if px[x, y][3] and px[x, y][:3] in (bota, bota_s):
            px[x, y] = prata + (255,)
    return img


def yara():
    """Guerreira: cabelo preto longo, faixa com penas, pintura no rosto, couro e folhas, descalca, com lanca."""
    pele, sombra = (182, 118, 78), (138, 84, 56)
    cab, cab_s = (34, 26, 30), (20, 14, 20)
    couro, couro_s = (150, 96, 52), (104, 64, 36)
    verde, verde_s, verde_l = (62, 160, 78), (34, 104, 54), (128, 214, 112)
    vermelho, verm_s, ouro, creme = (214, 46, 54), (142, 24, 40), (240, 186, 60), (232, 220, 190)
    roxo, roxo_s, roxo_l = (170, 70, 230), (100, 34, 160), (228, 164, 255)

    def atras(p):  # penas vermelhas em leque atras da cabeca e cabelo comprido
        v = math.sin(POSE["onda"]) * 1.2 + POSE["vento"] * 3
        for base, ponta in (((7, -1), (6, -9)), ((6, 0), (1, -8)), ((5, 1), (-3, -4)), ((5, 3), (-4, 1)), ((5, 5), (-3, 6)), ((10, -2), (11, -9))):
            x1, y1 = ponta[0] - v * 0.5, ponta[1]
            mx, my = (base[0] + x1) / 2, (base[1] + y1) / 2
            p.poli(verm_s, base, (mx - 1.5, my + 1), (x1, y1), (mx + 1.5, my - 1))
            p.linha(vermelho, 1, base, (x1, y1))
        p.poli(cab_s, (6, 2), (4, 3), (3 - v, 9), (1 - v * 1.6, 16), (0 - v * 2, 21), (4 - v, 19), (6, 12), (7, 6))
        p.linha(cab, 1, (5, 4), (3 - v, 10), (2 - v * 1.6, 18))

    def torso(p):  # top e tanga verdes colados, pano comprido na frente
        p.ret(pele, 7, 7, 9, 9)
        p.poli(pele, (4, 9), (12, 9), (13, 12), (11, 17), (12, 22), (4, 22), (5, 17), (3, 12))
        p.poli(verde_s, (4, 11), (12, 11), (12, 14), (9, 15), (8, 13), (7, 15), (4, 14))
        p.ret(verde, 5, 11, 7, 13)
        p.ret(verde, 9, 11, 11, 13)
        p.px(verde_l, (5, 11), (6, 11), (9, 11), (10, 11))
        p.linha(ouro, 1, (6, 9), (8, 10), (10, 9))  # colar
        p.px(roxo_l, (8, 11))
        p.linha(sombra, 1, (8, 16), (8, 18))
        p.poli(verde, (4, 20), (12, 20), (12, 22), (9, 25), (7, 25), (4, 22))
        p.linha(ouro, 1, (4, 20), (12, 20))
        p.px(roxo, (8, 20), (8, 21))
        p.poli(verde_s, (7, 23), (9, 23), (10, 31), (8, 33), (6, 31))
        p.linha(verde_l, 1, (8, 24), (8, 30))
        p.px(ouro, (7, 31), (8, 32), (9, 31))

    def cabeca(p):  # cabelo e o diadema verde com pedra na testa
        p.px(cab, (5, 1), (5, 2), (5, 3), (5, 4), (6, 3), (6, 4), (6, 5), (12, 2), (12, 3), (12, 4))
        p.ret(cab, 6, -1, 11, 0)
        p.ret(verde, 6, -1, 12, 2)
        p.ret(verde_l, 7, -3, 11, -2)
        p.px(verde_l, (9, -5), (8, -4), (9, -4), (10, -4), (6, -2), (12, -2))
        p.px(verde_s, (6, 2), (7, 2), (11, 2), (12, 2), (6, 1))
        p.linha(ouro, 1, (6, 2), (12, 2))
        p.ret(roxo, 9, -1, 10, 1)
        p.px(roxo_l, (9, -1))
        p.px(ouro, (8, 0), (11, 0), (9, -3), (6, 3))
        p.px(vermelho, (10, 5), (11, 5))  # pintura no rosto

    def lanca(p):
        if POSE["sem"]:
            return
        mx, my = POSE["md"]
        w = POSE["estoca"]  # 0: em pe no descanso; 1: deitada, apontada para o inimigo
        ang = math.radians(-76 + 76 * w)
        dx, dy = math.cos(ang), math.sin(ang)
        x, y = 15, 20
        em = lambda d, l=0.0: (round(x + dx * d - dy * l), round(y + dy * d + dx * l))
        p.linha((132, 88, 48), 1, em(-13), em(18))  # cabo
        p.linha((88, 56, 32), 1, em(-13, 1), em(18, 1))
        p.linha(ouro, 1, em(-13, -1), em(-13, 2))  # ponteira
        for d in (-6, 8, 17):  # aneis dourados
            p.linha(ouro, 1, em(d, -1), em(d, 2))
        p.linha(ouro, 1, em(18, -3), em(21, -1))  # garras que seguram o cristal
        p.linha(ouro, 1, em(18, 4), em(21, 2))
        p.poli(roxo_s, em(18, -1), em(23, -4), em(32, 0), em(23, 4), em(18, 1))
        p.poli(roxo, em(20), em(23, -2), em(30, 0), em(23, 2))
        p.linha(roxo_l, 1, em(21), em(28))
        p.px((255, 240, 255), em(23, -1))
        pulso = POSE["onda"] * 2  # faiscas magicas em volta da ponta
        p.px(roxo_l, em(26 + math.sin(pulso) * 2, -6), em(21 + math.cos(pulso), 6))
        p.px((255, 240, 255), em(33 + math.sin(pulso), math.cos(pulso) * 3))
        p.linha(vermelho, 1, em(17, 2), em(13, 5))  # penas amarradas
        p.linha(verm_s, 1, em(16, 2), em(10, 4))
        p.ret(pele, 13, 19, 16, 21)  # mao fechada por cima do cabo

    def bracadeira(p):
        p.ret(ouro, 2, 16, 4, 16)

    img = clone((pele, sombra), calca=(pele, sombra), bota=(pele, sombra), cabelo=(cab, cab_s), olho=(52, 30, 20),
                manga=(pele, sombra), maos=((3, 20), (14, 19)), dobras=((-1, 0), (2, 0)),
                corpo_proprio=torso, atras=atras, cabeca=cabeca, frente=lanca, outra=bracadeira, grosso=1)
    px = img.load()
    for y in range(OY + 41 - min(0, POSE["sobe"]), OY + 43 - min(0, POSE["sobe"])):  # tornozeleiras
        for x in range(img.width):
            if px[x, y][3] and px[x, y][:3] in (pele, sombra):
                px[x, y] = (vermelho if y % 2 else ouro) + (255,)
    return img


HEROIS = [
    ("Zênite", "Voo e força", zenite), ("Baluarte", "Escudo", baluarte), ("Vulto", "Vigilante", vulto),
    ("Prisma", "Energia", prisma), ("Colosso", "Super força", colosso), ("Abissal", "Monstro", abissal),
    ("Bigorna", "Anão ferreiro", bigorna), ("Aurora", "Capa e luz", aurora), ("Estalo", "Velocista", estalo),
    ("Geada", "Gelo", geada), ("Brasa", "Fogo", brasa), ("Cerne", "Natureza", cerne),
    ("Mariposa", "Voo e ilusão", mariposa), ("Rebite", "Tecnologia", rebite),
    ("Zeus", "Trovão", zeus),
    ("Nebula", "Lutadora", nebula),
    ("Yara", "Lutadora", yara)
]


def uri(img):
    s = io.BytesIO()
    img.save(s, "PNG")
    return "data:image/png;base64," + base64.b64encode(s.getvalue()).decode()


def main():
    sys.path.insert(0, AQUI)
    from fichas import FICHAS
    modelo = sprites.desenhar("espingarda", sprites.DESCANSO["espingarda"])
    lista = [("Atirador", "Modelo", modelo)] + [(n, t, f()) for n, t, f in HEROIS]
    caixa = (8, 8, 60, 72)  # o mesmo corte para todos
    cartas = "".join(
        f'<figure><img src="{uri(i.crop(caixa))}" alt="{n}"><figcaption><b>{n}</b><i>{FICHAS[n][0]} · {t}</i><span>{FICHAS[n][1]}</span><em>Fraqueza: {FICHAS[n][2]}</em></figcaption></figure>'
        for n, t, i in lista)
    fila = Image.new("RGBA", (34 * len(lista) + 16, 64), (0, 0, 0, 0))
    for k, (_, _, i) in enumerate(lista):
        fila.alpha_composite(i.crop((13, 8, 55, 72)), (34 * k, 0))
    html = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Heróis: conceitos</title>
<style>
body {{ margin: 0; padding: 20px; background: #2b2723; color: #efe8d6; font: 14px/1.4 "Courier New", monospace; text-align: center; }}
.grade {{ display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }}
figure {{ margin: 0; width: 212px; background: #d6ceb6; color: #2b2723; border: 3px solid #6b6258; padding: 6px; }}
img {{ image-rendering: pixelated; }}
figure img {{ width: 208px; height: 256px; }}
figcaption b {{ display: block; font-size: 17px; }}
figcaption span, figcaption em {{ display: block; margin-top: 4px; font-size: 13px; }}
figcaption em {{ color: #8c2f28; }}
figcaption i {{ display: block; color: #8a5a1e; font-weight: bold; font-style: normal; }}
.fila {{ background: #d6ceb6; border: 3px solid #6b6258; margin-bottom: 16px; }}
.fila img {{ width: 100%; }}
</style></head><body>
<h1>Heróis: conceitos</h1>
<p>Proposta de classe, poder e fraqueza. Ainda não está no jogo.</p>
<div class="fila"><img src="{uri(fila)}" alt="todos lado a lado"></div>
<div class="grade">{cartas}</div>
</body></html>"""
    open(os.path.join(AQUI, "herois.html"), "w", encoding="utf-8").write(html)
    folha = Image.new("RGB", (52 * 5 * 5, 64 * 3 * 5), (214, 206, 182))
    for k, (_, _, i) in enumerate(lista):
        g = i.crop(caixa).resize((260, 320), Image.NEAREST)
        folha.paste(g, ((k % 5) * 260, (k // 5) * 320), g)
    folha.save(os.path.join(AQUI, "herois.png"))
    for n, _, i in lista:
        c = i.getbbox()
        if c[0] < 8 or c[1] < 8 or c[2] > 60 or c[3] > 72:
            print("corta:", n, c)


if __name__ == "__main__":
    main()
