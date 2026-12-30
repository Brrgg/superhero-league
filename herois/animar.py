"""Quadros de animacao dos herois, a partir dos desenhos de clones.py."""
import math
import os
import sys

from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
antes = os.getcwd()
import clones as c  # noqa: E402  (muda para a pasta do projeto)
from colmeia import colmeia  # noqa: E402
from sol import sol  # noqa: E402
from nox import nox  # noqa: E402
from lobo import lobo  # noqa: E402
from titereiro import mestre  # noqa: E402
os.chdir(antes)

IDS = ["zenite", "baluarte", "vulto", "prisma", "colosso", "abissal", "bigorna",
       "aurora", "estalo", "geada", "brasa", "cerne", "mariposa", "rebite", "zeus", "nebula", "yara", "colmeia", "sol", "nox", "gepeto", "kyrion", "murion", "moon"]
FUNCAO = dict(zip(IDS, [f for _, _, f in c.HEROIS]))
FUNCAO.update(colmeia=colmeia, sol=sol, nox=nox, kyrion=lobo, gepeto=mestre)
DE_LONGE = {"zeus", "prisma", "aurora", "geada", "brasa", "mariposa", "rebite", "colmeia", "sol", "nox", "gepeto"}
W, H, PEX, PEY = c.a.W, c.a.H, c.a.OX + 8, c.a.OY + 47


VOA = ("zenite", "mariposa", "aurora", "zeus")


def quadro(h, **pose):
    if h in VOA and pose.get("modo") != "chao":  # quem voa fica sempre em pose de voo
        pose["modo"] = "voo"
    c.POSE.clear()
    c.POSE.update(c.PARADO, **pose)
    # copia inteira, com os ajustes globais do momento (lado da lamina, sangue), para os quadros do meio (fluido.py)
    inteira = dict(c.POSE)
    img = FUNCAO[h]()
    img.pose = (h, inteira)
    return img


def mistura(p, q, t):
    t = t * t * (3 - 2 * t)
    return (round(p[0] + (q[0] - p[0]) * t), round(p[1] + (q[1] - p[1]) * t))


def parado(h, **extra):
    saida = []
    for i in range(12):
        extra["onda"] = 2 * math.pi * i / 12  # a capa balanca devagar
        r = 1 if 5 <= i <= 9 else 0
        if h == "abissal":  # borbulha parado
            saida.append(quadro(h, fluxo=2 * math.pi * i / 12, forca=0.3, **extra))
        else:  # respira: o tronco desce um pixel
            saida.append(quadro(h, sobe=-r, **extra))
    return saida


COM_ARMA = ("baluarte", "bigorna", "prisma", "aurora", "geada", "mariposa", "rebite", "yara", "nebula", "colmeia", "sol", "kyrion", "gepeto")


def passos(h, modo, **extra):
    saida = []
    for i in range(16):
        f = i / 16
        extra.update(onda=2 * math.pi * f, vento=0.45 if modo == "correr" else 0.25)
        onda = math.sin(2 * math.pi * f)
        if h == "abissal":  # rasteja: estica e encolhe
            saida.append(quadro(h, fluxo=2 * math.pi * f, forca=1.0, **extra))
            continue
        saida.append(quadro(h, modo=modo, fase=f, sobe=round((2 if modo == "correr" else 1) * abs(onda)),
                            incl=0.18 if modo == "correr" else 0.04,
                            balanco=-math.cos(2 * math.pi * f),  # bracos ao contrario das pernas
                            arma=h in COM_ARMA, **extra))
    return saida


def golpes(h):
    longe = h in DE_LONGE
    alto = (3, -6) if longe else (-6, -11)
    fim = (5, -5) if longe else (7, -3)
    preparar, atacar = [], []
    for i in range(8):
        t = i / 7
        if h == "bigorna":  # o martelo vai para tras e desce girando
            preparar.append(quadro(h, md=mistura((0, 0), (-9, -10), t), incl=-0.06 * t, giro=48 - 90 * t))
            continue
        if h == "colosso":  # arma o soco com um braco e protege com o outro
            preparar.append(quadro(h, md=mistura((0, 0), (-9, -8), t), me=mistura((0, 0), (6, -9), t), incl=-0.08 * t))
            continue
        if h == "cerne":  # ergue os dois bracos
            k = 1 - (1 - t) ** 2  # sobe rapido e segura no alto
            tremor = (i % 2) if i > 4 else 0
            preparar.append(quadro(h, md=mistura((0, 0), (-5, -18 + tremor), k), me=mistura((0, 0), (1, -18 + tremor), k),
                                   incl=-0.15 * k, sy=1 + 0.16 * k, sx=1 - 0.07 * k))
            continue
        preparar.append(quadro(h, md=mistura((0, 0), alto, t), incl=0 if longe else -0.04 * t,
                               sx=1 - 0.14 * t, sy=1 + 0.18 * t, vento=0.15 * t, onda=i * 0.8))
    for i in range(10):
        if i < 2:
            md, incl, sx, sy = mistura(alto, fim, (i + 1) / 2), 0.14, 1.3, 0.82
        elif i < 6:
            md, incl, sx, sy = fim, 0.1, 1.18, 0.9
        else:
            t = (i - 5) / 4
            md, incl, sx, sy = mistura(fim, (0, 0), t), 0.1 * (1 - t), 1.18 - 0.18 * t, 0.9 + 0.1 * t
        if h == "colosso":  # o braco estica ate o fim e o outro puxa para tras
            k = min(1, (i + 1) / 2) if i < 6 else (9 - i) / 4
            atacar.append(quadro(h, md=(round(15 * k), round(-11 * k)), me=(round(-6 * k), round(-4 * k)), incl=0.2 * k))
            continue
        if h == "bigorna":
            giro = -42 + 172 * min(1, (i + 1) / 3) if i < 6 else 130 - 82 * (i - 5) / 4
            atacar.append(quadro(h, md=md, incl=incl, giro=giro))
            continue
        if h == "cerne":  # e bate no chao
            k = 1 if i < 6 else 1 - (i - 5) / 4
            baque = (1.0, 0.55, 0.2)[i] if i < 3 else 0  # amassa na batida e volta
            atacar.append(quadro(h, md=(round(9 * k), round(12 * k)), me=(round(6 * k), round(12 * k)),
                                 incl=0.36 * k + 0.08 * baque, sy=1 - 0.14 * k - 0.1 * baque, sx=1 + 0.11 * k + 0.1 * baque))
            continue
        atacar.append(quadro(h, md=md, incl=0.02 if longe else incl, sx=sx, sy=sy,
                             vento=max(0, 0.7 - 0.08 * i), onda=i * 0.9))
    return preparar, atacar


def cair(h, base):
    """Cai de costas girando nos pes; a gosma derrete."""
    saida = []
    for i in range(16):
        t = min(1, i / 9)
        t = t * t
        if h == "abissal":
            saida.append(quadro(h, sx=1 + 0.42 * t, sy=1 - 0.82 * t))
            continue
        quique = 6 * math.sin(math.pi * (i - 9) / 3) if 9 < i < 12 else 0
        # gira numa tela com folga e traz o corpo para dentro do quadro: deitado ele nao pode sair cortado
        M = 48
        tela = Image.new("RGBA", (base.width + 2 * M, base.height + 2 * M), (0, 0, 0, 0))
        tela.paste(base, (M, M))
        g = tela.rotate(88 * t + quique, resample=Image.NEAREST, center=(PEX + M, PEY + M), translate=(round((30 if h == "cerne" else 14) * t), -round((10 if h == "cerne" else 3) * t)))
        x0, _, x1, y1 = g.getbbox()
        dx = max(0, M + 1 - x0) or min(0, M + base.width - 1 - x1)
        dy = min(0, M + base.height - 1 - y1)
        saida.append(g.crop((M - dx, M - dy, M - dx + base.width, M - dy + base.height)))
    return saida


def rolar(h):
    saida = []
    for i in range(12):
        f = math.sin(math.pi * (i + 1) / 13)
        if h == "abissal":
            saida.append(quadro(h, sx=1 + 0.35 * f, sy=1 - 0.3 * f))
        else:  # arrancada: corpo bem inclinado
            saida.append(quadro(h, modo="correr", fase=i / 12, incl=0.55 * f, md=(round(-6 * f), 0),
                                vento=min(1.2, 0.3 + f), onda=i * 1.1))
    return saida


def arremesso():
    """Puxa o martelo para tras pegando impulso e solta para a frente (a partir do quadro 14, mao vazia)."""
    saida = []
    for i in range(20):
        if i < 10:  # leva a mao para tras
            t = i / 9
            saida.append(quadro("bigorna", md=mistura((0, 0), (-17, -3), t), incl=-0.1 * t, onda=0, giro=48 - 110 * t))
        elif i < 14:  # chicoteia para a frente
            t = (i - 9) / 5
            saida.append(quadro("bigorna", md=mistura((-17, -3), (8, -6), t), incl=-0.1 + 0.3 * t, giro=-62 + 150 * t))
        else:
            t = max(0, (i - 16) / 3)
            saida.append(quadro("bigorna", md=mistura((10, -5), (3, -1), t), incl=0.22 * (1 - t), sem=True))
    return saida


def super_soco():
    carregar = [quadro("zenite", md=mistura((0, 0), (-15, -8), min(1, i / 7)), incl=-0.12 * min(1, i / 7),
                       vento=0.2, onda=i * 0.7) for i in range(10)]
    disparada = [quadro("zenite", md=(11, -9), incl=0.55, vento=1.2, onda=i * 1.5) for i in range(6)]
    impacto = []
    for i in range(10):
        t = max(0, (i - 5) / 4)
        impacto.append(quadro("zenite", md=mistura((12, -8), (0, 0), t), incl=0.3 * (1 - t),
                              vento=max(0.2, 1.1 - 0.13 * i), onda=i * 1.2))
    return {"carregar": carregar, "disparada": disparada, "impacto": impacto}


def soco_outro_braco():
    """Colosso: o segundo soco, com o outro braco cruzando pela frente enquanto o tronco gira."""
    preparar, atacar = [], []
    for i in range(8):
        t = i / 7
        preparar.append(quadro("colosso", me=mistura((0, 0), (-4, -8), t), md=mistura((0, 0), (-3, -9), t), incl=-0.08 * t))
    for i in range(10):
        k = min(1, (i + 1) / 2) if i < 6 else (9 - i) / 4
        atacar.append(quadro("colosso", me=(round(34 * k), round(-9 * k)), md=(round(2 * k), round(-9 * k)),
                             ombro=round(6 * k), incl=0.22 * k))
    return preparar, atacar


def golpe_maca():
    """Baluarte: levanta a maca por tras da cabeca e desce na frente, com o escudo recolhido."""
    preparar, atacar = [], []
    for i in range(8):
        t = i / 7
        preparar.append(quadro("baluarte", me=mistura((0, 0), (1, -15), t), md=mistura((0, 0), (-3, 1), t), incl=-0.08 * t))
    for i in range(10):
        if i < 3:
            me, incl = mistura((1, -15), (21, -3), (i + 1) / 3), 0.24
        elif i < 6:
            me, incl = (21, -1), 0.2
        else:
            me, incl = mistura((21, -1), (0, 0), (i - 5) / 4), 0.2 * (1 - (i - 5) / 4)
        atacar.append(quadro("baluarte", me=me, md=mistura((-3, 1), (0, 0), min(1, i / 8)), incl=incl))
    return preparar, atacar


def bola_de_gelo():
    """Geada: ergue os bracos para juntar a bola e depois arremessa."""
    gelar = [quadro("geada", md=mistura((0, 0), (-5, -14), min(1, i / 4)), me=mistura((0, 0), (4, -19), min(1, i / 4)),
                    incl=-0.06 * min(1, i / 4), onda=i * 0.8) for i in range(10)]
    lancar = []
    for i in range(8):
        t = max(0, (i - 4) / 3)
        lancar.append(quadro("geada", md=mistura((2, -5), (0, 0), t), me=mistura((17, -8), (0, 0), t), incl=0.2 * (1 - t)))
    return {"gelar": gelar, "lancar": lancar}


def raio_de_fogo():
    """Brasa puxa os dois bracos para tras e depois empurra para a frente."""
    concentrar = []
    for i in range(10):
        t = min(1, i / 6)
        concentrar.append(quadro("brasa", md=mistura((0, 0), (-15, 1), t), me=mistura((0, 0), (-9, 2), t), incl=-0.16 * t))
    soltar = []  # empurra em 4 quadros e fica tremendo
    for t in (0.3, 0.6, 0.85, 1.0):
        soltar.append(quadro("brasa", md=mistura((-15, 1), (8, -1), t), me=mistura((-9, 2), (13, -1), t), incl=-0.16 + 0.3 * t))
    soltar += [quadro("brasa", md=(8, -1), me=(13, -1), incl=0.14 + 0.02 * (i % 2)) for i in range(6)]
    return {"concentrar": concentrar, "soltar": soltar}


def gosma():
    """Abissal: bote, corpo com alguem dentro e cuspida."""
    engolir = []  # encolhe, ergue com a boca enorme e fecha em cima
    for i in range(14):
        boca = -0.35 * i / 3 if i < 4 else min(1.0, (i - 3) / 4) if i < 10 else max(0.0, 1 - (i - 9) / 3)
        engolir.append(quadro("abissal", boca=boca, cheio=max(0, i - 9) / 4))
    parado_cheio = [quadro("abissal", cheio=1 + 0.18 * math.sin(2 * math.pi * i / 6), fluxo=2 * math.pi * i / 12, forca=0.25) for i in range(12)]
    andar_cheio = [quadro("abissal", cheio=1.0, fluxo=2 * math.pi * i / 16, forca=0.75) for i in range(16)]
    cuspir = [quadro("abissal", boca=b, cheio=ch) for b, ch in ((0.1, 1.2), (0.3, 1.35), (1.0, 0.5), (0.9, 0.1), (0.5, 0.0), (0.2, -0.3), (0.05, -0.1), (0.0, 0.0))]
    return {"engolir": engolir, "parado_cheio": parado_cheio, "andar_cheio": andar_cheio, "cuspir": cuspir}


def raio_zeus(esq):
    """Leva o braco para cima e para tras, curvando o corpo, e chicoteia para a frente soltando o raio.
    `esq` troca o braco, para o Zeus usar sempre a mao direita dele, olhando para um lado ou para o outro."""
    tras, alto, fim = ((-13, -17), (6, -25), (28, -8)) if esq else ((-15, -22), (-1, -25), (13, -6))
    fora = (-11, -5) if esq else (-19, -8)  # caminho do braco por fora, ate armar atras da cabeca
    braco, outro = ("me", "md") if esq else ("md", "me")
    frente = (7, -9) if esq else (8, -8)  # a outra mao aponta o alvo enquanto arma

    def q(mao, apoio, **pose):
        return quadro("zeus", esq=esq, **{braco: mao, outro: apoio}, **pose)

    preparar, atacar = [], []
    for i in range(8):
        t = min(1, i / 5)
        mao = mistura((0, 0), fora, t * 2) if t <= 0.5 else mistura(fora, tras, t * 2 - 1)
        preparar.append(q(mao, mistura((0, 0), frente, t), incl=-0.26 * t, raio=max(0.0, (i / 7 - 0.3) / 0.7), onda=i * 0.8))
    passos_ = ((alto, 0.0, 0.4), (fim, 0.34, 1), (fim, 0.38, 1), (fim, 0.34, 1), (fim, 0.3, 1), (fim, 0.24, 1))
    for i in range(10):
        if i < 6:
            mao, incl, gira = passos_[i]
        else:
            t = (i - 5) / 4
            mao, incl, gira = mistura(fim, (0, 0), t), 0.24 * (1 - t), 1 - t
        apoio = mistura(frente, (-7, -3) if esq else (-5, -3), gira)  # a outra mao vai para tras
        apoio = apoio if i < 6 else mistura((-7, -3) if esq else (-5, -3), (0, 0), (i - 5) / 4)
        atacar.append(q(mao, apoio, ombro=round(8 * gira) if esq else 0, incl=incl, onda=i * 0.9))
    return preparar, atacar


def investida(h):
    """Golpe com o corpo: puxa a arma ou o punho para tras, gira o tronco, avanca ate o fim e volta."""
    if h == "yara":  # estocada: a lanca deita e vai reta
        tras, fim, apoio_arma, apoio_fim, deita = (-12, -5), (15, -5), (8, -6), (-5, -3), 1.0
    elif h == "nebula":  # corte em arco, de cima e de tras ate embaixo na frente
        tras, fim, apoio_arma, apoio_fim, deita = (-4, -15), (13, -1), (7, -6), (-6, -3), 0.0
    else:  # soco direto
        tras, fim, apoio_arma, apoio_fim, deita = (-11, -8), (14, -8), (8, -8), (-6, -4), 0.0

    def q(arma, apoio, incl, estoca, ombro, i):
        return quadro(h, md=arma, me=apoio, incl=incl, estoca=estoca, ombro=ombro, onda=i * 0.8)

    preparar, atacar = [], []
    for i in range(8):
        t = min(1, (i + 1) / 6)
        preparar.append(q(mistura((0, 0), tras, t), mistura((0, 0), apoio_arma, t), -0.2 * t, deita * min(1, t * 2), 0, i))
    for i in range(10):
        if i == 0:
            arma, apoio, incl, gira = mistura(tras, fim, 0.6), mistura(apoio_arma, apoio_fim, 0.6), 0.14, 0.6
        elif i < 6:
            arma, apoio, incl, gira = fim, apoio_fim, 0.3 if i < 4 else 0.24, 1
        else:
            t = (i - 5) / 4
            arma, apoio, incl, gira = mistura(fim, (0, 0), t), mistura(apoio_fim, (0, 0), t), 0.24 * (1 - t), 1 - t
        atacar.append(q(arma, apoio, incl, deita if i < 7 else deita * (9 - i) / 3, round(5 * gira), i))
    return preparar, atacar


IDS = ["zenite", "baluarte", "vulto", "prisma", "colosso", "abissal", "bigorna",
       "aurora", "estalo", "geada", "brasa", "cerne", "mariposa", "rebite", "zeus", "nebula", "yara", "colmeia", "sol", "nox", "gepeto", "kyrion", "murion", "moon",
       "carrasco", "flecha", "cartomante", "relojoeiro", "maestro", "jardineira"]
FUNCAO = dict(zip(IDS, [f for _, _, f in c.HEROIS]))
FUNCAO.update(colmeia=colmeia, sol=sol, nox=nox, kyrion=lobo, gepeto=mestre)
DE_LONGE = {"zeus", "prisma", "aurora", "geada", "brasa", "mariposa", "rebite", "colmeia", "sol", "nox", "gepeto"}
W, H, PEX, PEY = c.a.W, c.a.H, c.a.OX + 8, c.a.OY + 47


VOA = ("zenite", "mariposa", "aurora", "zeus")


def quadro(h, **pose):
    if h in VOA and pose.get("modo") != "chao":  # quem voa fica sempre em pose de voo
        pose["modo"] = "voo"
    c.POSE.clear()
    c.POSE.update(c.PARADO, **pose)
    # copia inteira, com os ajustes globais do momento (lado da lamina, sangue), para os quadros do meio (fluido.py)
    inteira = dict(c.POSE)
    img = FUNCAO[h]()
    img.pose = (h, inteira)
    return img


def mistura(p, q, t):
    t = t * t * (3 - 2 * t)
    return (round(p[0] + (q[0] - p[0]) * t), round(p[1] + (q[1] - p[1]) * t))


def parado(h, **extra):
    saida = []
    for i in range(12):
        extra["onda"] = 2 * math.pi * i / 12  # a capa balanca devagar
        r = 1 if 5 <= i <= 9 else 0
        if h == "abissal":  # borbulha parado
            saida.append(quadro(h, fluxo=2 * math.pi * i / 12, forca=0.3, **extra))
        else:  # respira: o tronco desce um pixel
            saida.append(quadro(h, sobe=-r, **extra))
    return saida


COM_ARMA = ("baluarte", "bigorna", "prisma", "aurora", "geada", "mariposa", "rebite", "yara", "nebula", "colmeia", "sol", "kyrion", "gepeto")


def passos(h, modo, **extra):
    saida = []
    for i in range(16):
        f = i / 16
        extra.update(onda=2 * math.pi * f, vento=0.45 if modo == "correr" else 0.25)
        onda = math.sin(2 * math.pi * f)
        if h == "abissal":  # rasteja: estica e encolhe
            saida.append(quadro(h, fluxo=2 * math.pi * f, forca=1.0, **extra))
            continue
        saida.append(quadro(h, modo=modo, fase=f, sobe=round((2 if modo == "correr" else 1) * abs(onda)),
                            incl=0.18 if modo == "correr" else 0.04,
                            balanco=-math.cos(2 * math.pi * f),  # bracos ao contrario das pernas
                            arma=h in COM_ARMA, **extra))
    return saida


def golpes(h):
    if h in ("yara", "nebula", "zenite", "vulto", "estalo"):
        return investida(h)
    longe = h in DE_LONGE
    alto = (3, -6) if longe else (-6, -11)
    fim = (5, -5) if longe else (7, -3)
    preparar, atacar = [], []
    for i in range(8):
        t = i / 7
        if h == "bigorna":  # o martelo vai para tras e desce girando
            preparar.append(quadro(h, md=mistura((0, 0), (-9, -10), t), incl=-0.06 * t, giro=48 - 90 * t))
            continue
        if h == "colosso":  # arma o soco com um braco e protege com o outro
            preparar.append(quadro(h, md=mistura((0, 0), (-9, -8), t), me=mistura((0, 0), (6, -9), t), incl=-0.08 * t))
            continue
        if h == "cerne":  # ergue os dois bracos
            k = 1 - (1 - t) ** 2  # sobe rapido e segura no alto
            tremor = (i % 2) if i > 4 else 0
            preparar.append(quadro(h, md=mistura((0, 0), (-5, -18 + tremor), k), me=mistura((0, 0), (1, -18 + tremor), k),
                                   incl=-0.15 * k, sy=1 + 0.16 * k, sx=1 - 0.07 * k))
            continue
        preparar.append(quadro(h, md=mistura((0, 0), alto, t), incl=0 if longe else -0.04 * t,
                               sx=1 - 0.14 * t, sy=1 + 0.18 * t, vento=0.15 * t, onda=i * 0.8))
    for i in range(10):
        if i < 2:
            md, incl, sx, sy = mistura(alto, fim, (i + 1) / 2), 0.14, 1.3, 0.82
        elif i < 6:
            md, incl, sx, sy = fim, 0.1, 1.18, 0.9
        else:
            t = (i - 5) / 4
            md, incl, sx, sy = mistura(fim, (0, 0), t), 0.1 * (1 - t), 1.18 - 0.18 * t, 0.9 + 0.1 * t
        if h == "colosso":  # o braco estica ate o fim e o outro puxa para tras
            k = min(1, (i + 1) / 2) if i < 6 else (9 - i) / 4
            atacar.append(quadro(h, md=(round(15 * k), round(-11 * k)), me=(round(-6 * k), round(-4 * k)), incl=0.2 * k))
            continue
        if h == "bigorna":
            giro = -42 + 172 * min(1, (i + 1) / 3) if i < 6 else 130 - 82 * (i - 5) / 4
            atacar.append(quadro(h, md=md, incl=incl, giro=giro))
            continue
        if h == "cerne":  # e bate no chao
            k = 1 if i < 6 else 1 - (i - 5) / 4
            baque = (1.0, 0.55, 0.2)[i] if i < 3 else 0  # amassa na batida e volta
            atacar.append(quadro(h, md=(round(9 * k), round(12 * k)), me=(round(6 * k), round(12 * k)),
                                 incl=0.36 * k + 0.08 * baque, sy=1 - 0.14 * k - 0.1 * baque, sx=1 + 0.11 * k + 0.1 * baque))
            continue
        atacar.append(quadro(h, md=md, incl=0.02 if longe else incl, sx=sx, sy=sy,
                             vento=max(0, 0.7 - 0.08 * i), onda=i * 0.9))
    return preparar, atacar


def cair(h, base):
    """Cai de costas girando nos pes; a gosma derrete."""
    saida = []
    for i in range(16):
        t = min(1, i / 9)
        t = t * t
        if h == "abissal":
            saida.append(quadro(h, sx=1 + 0.42 * t, sy=1 - 0.82 * t))
            continue
        quique = 6 * math.sin(math.pi * (i - 9) / 3) if 9 < i < 12 else 0
        # gira numa tela com folga e traz o corpo para dentro do quadro: deitado ele nao pode sair cortado
        M = 48
        tela = Image.new("RGBA", (base.width + 2 * M, base.height + 2 * M), (0, 0, 0, 0))
        tela.paste(base, (M, M))
        g = tela.rotate(88 * t + quique, resample=Image.NEAREST, center=(PEX + M, PEY + M), translate=(round((30 if h == "cerne" else 14) * t), -round((10 if h == "cerne" else 3) * t)))
        x0, _, x1, y1 = g.getbbox()
        dx = max(0, M + 1 - x0) or min(0, M + base.width - 1 - x1)
        dy = min(0, M + base.height - 1 - y1)
        saida.append(g.crop((M - dx, M - dy, M - dx + base.width, M - dy + base.height)))
    return saida


def rolar(h):
    saida = []
    for i in range(12):
        f = math.sin(math.pi * (i + 1) / 13)
        if h == "abissal":
            saida.append(quadro(h, sx=1 + 0.35 * f, sy=1 - 0.3 * f))
        else:  # arrancada: corpo bem inclinado
            saida.append(quadro(h, modo="correr", fase=i / 12, incl=0.55 * f, md=(round(-6 * f), 0),
                                vento=min(1.2, 0.3 + f), onda=i * 1.1))
    return saida


def arremesso():
    """Puxa o martelo para tras pegando impulso e solta para a frente (a partir do quadro 14, mao vazia)."""
    saida = []
    for i in range(20):
        if i < 10:  # leva a mao para tras
            t = i / 9
            saida.append(quadro("bigorna", md=mistura((0, 0), (-17, -3), t), incl=-0.1 * t, onda=0, giro=48 - 110 * t))
        elif i < 14:  # chicoteia para a frente
            t = (i - 9) / 5
            saida.append(quadro("bigorna", md=mistura((-17, -3), (8, -6), t), incl=-0.1 + 0.3 * t, giro=-62 + 150 * t))
        else:
            t = max(0, (i - 16) / 3)
            saida.append(quadro("bigorna", md=mistura((10, -5), (3, -1), t), incl=0.22 * (1 - t), sem=True))
    return saida


def super_soco():
    carregar = [quadro("zenite", md=mistura((0, 0), (-15, -8), min(1, i / 7)), incl=-0.12 * min(1, i / 7),
                       vento=0.2, onda=i * 0.7) for i in range(10)]
    disparada = [quadro("zenite", md=(11, -9), incl=0.55, vento=1.2, onda=i * 1.5) for i in range(6)]
    impacto = []
    for i in range(10):
        t = max(0, (i - 5) / 4)
        impacto.append(quadro("zenite", md=mistura((12, -8), (0, 0), t), incl=0.3 * (1 - t),
                              vento=max(0.2, 1.1 - 0.13 * i), onda=i * 1.2))
    return {"carregar": carregar, "disparada": disparada, "impacto": impacto}


def soco_outro_braco():
    """Colosso: o segundo soco, com o outro braco cruzando pela frente enquanto o tronco gira."""
    preparar, atacar = [], []
    for i in range(8):
        t = i / 7
        preparar.append(quadro("colosso", me=mistura((0, 0), (-4, -8), t), md=mistura((0, 0), (-3, -9), t), incl=-0.08 * t))
    for i in range(10):
        k = min(1, (i + 1) / 2) if i < 6 else (9 - i) / 4
        atacar.append(quadro("colosso", me=(round(34 * k), round(-9 * k)), md=(round(2 * k), round(-9 * k)),
                             ombro=round(6 * k), incl=0.22 * k))
    return preparar, atacar


def golpe_maca():
    """Baluarte: levanta a maca por tras da cabeca e desce na frente, com o escudo recolhido."""
    preparar, atacar = [], []
    for i in range(8):
        t = i / 7
        preparar.append(quadro("baluarte", me=mistura((0, 0), (1, -15), t), md=mistura((0, 0), (-3, 1), t), incl=-0.08 * t))
    for i in range(10):
        if i < 3:
            me, incl = mistura((1, -15), (21, -3), (i + 1) / 3), 0.24
        elif i < 6:
            me, incl = (21, -1), 0.2
        else:
            me, incl = mistura((21, -1), (0, 0), (i - 5) / 4), 0.2 * (1 - (i - 5) / 4)
        atacar.append(quadro("baluarte", me=me, md=mistura((-3, 1), (0, 0), min(1, i / 8)), incl=incl))
    return preparar, atacar


def bola_de_gelo():
    """Geada: ergue os bracos para juntar a bola e depois arremessa."""
    gelar = [quadro("geada", md=mistura((0, 0), (-5, -14), min(1, i / 4)), me=mistura((0, 0), (4, -19), min(1, i / 4)),
                    incl=-0.06 * min(1, i / 4), onda=i * 0.8) for i in range(10)]
    lancar = []
    for i in range(8):
        t = max(0, (i - 4) / 3)
        lancar.append(quadro("geada", md=mistura((2, -5), (0, 0), t), me=mistura((17, -8), (0, 0), t), incl=0.2 * (1 - t)))
    return {"gelar": gelar, "lancar": lancar}


def raio_de_fogo():
    """Brasa puxa os dois bracos para tras e depois empurra para a frente."""
    concentrar = []
    for i in range(10):
        t = min(1, i / 6)
        concentrar.append(quadro("brasa", md=mistura((0, 0), (-15, 1), t), me=mistura((0, 0), (-9, 2), t), incl=-0.16 * t))
    soltar = []  # empurra em 4 quadros e fica tremendo
    for t in (0.3, 0.6, 0.85, 1.0):
        soltar.append(quadro("brasa", md=mistura((-15, 1), (8, -1), t), me=mistura((-9, 2), (13, -1), t), incl=-0.16 + 0.3 * t))
    soltar += [quadro("brasa", md=(8, -1), me=(13, -1), incl=0.14 + 0.02 * (i % 2)) for i in range(6)]
    return {"concentrar": concentrar, "soltar": soltar}


def gosma():
    """Abissal: bote, corpo com alguem dentro e cuspida."""
    engolir = []  # encolhe, ergue com a boca enorme e fecha em cima
    for i in range(14):
        boca = -0.35 * i / 3 if i < 4 else min(1.0, (i - 3) / 4) if i < 10 else max(0.0, 1 - (i - 9) / 3)
        engolir.append(quadro("abissal", boca=boca, cheio=max(0, i - 9) / 4))
    parado_cheio = [quadro("abissal", cheio=1 + 0.18 * math.sin(2 * math.pi * i / 6), fluxo=2 * math.pi * i / 12, forca=0.25) for i in range(12)]
    andar_cheio = [quadro("abissal", cheio=1.0, fluxo=2 * math.pi * i / 16, forca=0.75) for i in range(16)]
    cuspir = [quadro("abissal", boca=b, cheio=ch) for b, ch in ((0.1, 1.2), (0.3, 1.35), (1.0, 0.5), (0.9, 0.1), (0.5, 0.0), (0.2, -0.3), (0.05, -0.1), (0.0, 0.0))]
    return {"engolir": engolir, "parado_cheio": parado_cheio, "andar_cheio": andar_cheio, "cuspir": cuspir}


def raio_zeus(esq):
    """Ergue o braco acima da cabeca, forma o raio e arremessa. `esq` troca o braco,
    para o Zeus usar sempre a mao direita dele, olhando para um lado ou para o outro."""
    alto, fim = ((-3, -24), (27, -12)) if esq else ((5, -24), (11, -9))
    braco = "me" if esq else "md"

    def q(mao, **pose):
        return quadro("zeus", esq=esq, **{braco: mao}, **pose)

    preparar = [q(mistura((0, 0), alto, min(1, i / 7 * 1.8)), incl=-0.1 * i / 7,
                  raio=max(0.0, (i / 7 - 0.3) / 0.7), onda=i * 0.8) for i in range(8)]
    atacar = []
    for i in range(10):
        mao = mistura(alto, fim, (i + 1) / 2) if i < 2 else fim if i < 6 else mistura(fim, (0, 0), (i - 5) / 4)
        gira = (i + 1) / 2 if i < 2 else 1 if i < 6 else (9 - i) / 4  # o tronco gira junto
        atacar.append(q(mao, ombro=round(8 * gira) if esq else 0, incl=0.18 if i < 6 else 0.18 * (9 - i) / 4, onda=i * 0.9))
    return preparar, atacar


def bracos_ao_ceu():
    """Zeus na tempestade: abre os bracos para o alto, palmas para cima, e segura chamando os trovoes."""
    meio, alto = ((13, -7), (-12, -7)), ((12, -19), (-11, -19))
    quadros = []
    for i in range(10):
        t = min(1, i / 4)
        md = mistura((0, 0), meio[0], t * 2) if t <= 0.5 else mistura(meio[0], alto[0], t * 2 - 1)
        me = mistura((0, 0), meio[1], t * 2) if t <= 0.5 else mistura(meio[1], alto[1], t * 2 - 1)
        k = round(math.sin((i - 5) / 5 * 2 * math.pi)) if i >= 5 else 0
        quadros.append(quadro("zeus", md=(md[0], md[1] + k), me=(me[0], me[1] + k), incl=-0.1 * t, sy=1 + 0.05 * t, onda=i * 1.1))
    return quadros


def cravada():
    """Nebula: ergue a lamina acima da cabeca e desce de joelho, cravando no chao."""
    alto, chao = (-1, -17), (6, 11)
    quadros = []
    for i in range(14):
        if i < 6:  # ergue
            t = (i + 1) / 6
            meio = (7, -6)
            md = mistura((0, 0), meio, t * 2) if t <= 0.5 else mistura(meio, alto, t * 2 - 1)
            pose = dict(md=md, sy=1 + 0.06 * t, incl=-0.12 * t, me=mistura((0, 0), (-3, -4), t))
        elif i < 9:  # desce com tudo
            t = (i - 5) / 3
            pose = dict(md=mistura(alto, chao, t), baixo=round(9 * t), incl=-0.12 + 0.36 * t, me=mistura((-3, -4), (-6, -2), t))
        else:  # segura cravada
            pose = dict(md=chao, baixo=9, incl=0.24, me=(-6, -2))
        quadros.append(quadro("nebula", onda=i * 0.9, **pose))
    return quadros


def lancar():
    """Yara: puxa a lanca la atras e arremessa; depois fica com o braco estendido segurando o cipo."""
    quadros = []
    for i in range(6):
        t = (i + 1) / 6
        quadros.append(quadro("yara", md=mistura((0, 0), (-12, -9), t), me=mistura((0, 0), (9, -8), t), incl=-0.14 * t, estoca=min(1, t * 2)))
    for i in range(6):
        t = min(1, (i + 1) / 2)
        quadros.append(quadro("yara", md=mistura((-12, -9), (13, -8), t), me=mistura((9, -8), (-4, -3), t), incl=0.22, sem=True, estoca=1.0, onda=i * 0.9))
    return quadros


def alvorada():
    """Aurora: abaixa um pouco, sobe abrindo os bracos para o alto e fica na pose de heroina."""
    quadros = []
    for i in range(16):
        if i < 4:  # toma impulso
            t = (i + 1) / 4
            pose = dict(md=mistura((0, 0), (3, 3), t), me=mistura((0, 0), (-3, 3), t), sy=1 - 0.12 * t, incl=0.14 * t)
        elif i < 10:  # os bracos sobem por fora enquanto ela decola
            t = (i - 3) / 6
            meio, alto = ((13, -7), (-12, -7)), ((12, -19), (-11, -19))  # abertos, na pose de heroi
            md = mistura((3, 3), meio[0], t * 2) if t <= 0.5 else mistura(meio[0], alto[0], t * 2 - 1)
            me = mistura((-3, 3), meio[1], t * 2) if t <= 0.5 else mistura(meio[1], alto[1], t * 2 - 1)
            pose = dict(md=md, me=me, sy=0.88 + 0.18 * t, incl=0.14 - 0.24 * t)
        else:  # parada no alto, respirando, com a capa ondulando
            k = math.sin((i - 10) / 6 * 2 * math.pi)
            pose = dict(md=(12, -19 + round(k)), me=(-11, -19 + round(k)), sy=1.05, incl=-0.1)
        quadros.append(quadro("aurora", vento=min(1, i / 8), onda=i * 2 * math.pi / 6, **pose))
    return quadros


def agarrao():
    """Colosso com as duas maos juntas, levando o refem pelo pe da frente (quadro 0) ate as costas (quadro 11)."""
    quadros = []
    for i in range(12):
        th = math.pi * i / 11
        x, y = 9 + 12 * math.cos(th), 34 - 30 * math.sin(th)  # onde as maos estao no arco
        baixo = 1 - math.sin(th)  # agacha quando as maos chegam ao chao
        quadros.append(quadro("colosso", md=(round(x - 13), round(y - 21)), me=(round(x - 3), round(y - 21)),
                              incl=0.22 * math.cos(th) * baixo, sy=1 - 0.12 * baixo, sx=1 + 0.06 * baixo))
    return quadros


def curvar(img, k):
    """Dobra o boneco em "C": o quadril vai para tras e o peito e a cabeca vem para a frente e para baixo."""
    if not k:
        return img
    saida = Image.new("RGBA", img.size, (0, 0, 0, 0))
    for y in range(img.height - 1, -1, -1):  # de baixo para cima: o peito passa na frente do quadril
        t = min(1, max(0, (c.OY + 46 - y) / 46))  # 0 nos pes, 1 no alto da cabeca
        if t < 0.42:
            dx, dy = -4 * math.sin(t / 0.42 * math.pi / 2), 0
        else:
            s = (t - 0.42) / 0.58
            dx, dy = -4 + 12 * s * s, 6 * s * s
        dy = max(0, k * dy) / k  # arqueando para tras nada sobe (senao abre fresta)
        saida.alpha_composite(img.crop((0, y, img.width, y + 1)), (max(0, round(k * dx)), y + round(k * dy)) if k * dx >= 0 else (0, y + round(k * dy)),
                              (0 if k * dx >= 0 else -round(k * dx), 0))
    return saida


def ritual():
    """Kyrion ergue a katana com as duas maos, vira, crava em si, se curva e puxa ja vermelha."""
    def q(mx, my, modo_k, curva=0.0, **extra):
        # a mao de tras acompanha o cabo
        me = {"alto": (mx + 12, my + 2), "gira": (mx + 17, my - 2), "dentro": (mx + 17, my - 2)}[modo_k]
        return curvar(quadro("kyrion", md=(mx, my), me=me, arma_k=modo_k, **extra), curva)

    return [
        q(-2, -3, "alto"),
        q(-2, -12, "alto", -0.15),
        q(0, -20, "alto", -0.3),             # no alto, o corpo arqueia um pouco para tras
        q(0, -21, "alto", -0.35),
        q(0, -21, "alto", -0.35),
        q(2, -20, "gira", -0.2),             # vira a lamina por cima da cabeca
        q(12, -5, "dentro", -0.15),          # bracos esticados, ponta na barriga
        q(12, -4, "dentro", -0.25),
        q(7, -1, "dentro", 0.35, crava=0.6),  # finca
        q(5, -1, "dentro", 0.8, crava=1),
        q(5, -1, "dentro", 1.0, crava=1),
        q(5, -1, "dentro", 1.0, crava=1),
        quadro("kyrion", md=(5, -1), sangue=1),  # puxa: o sangue espirra (efeitos.js)
        curvar(quadro("kyrion", md=(7, -3), sangue=1), 0.3),
        quadro("kyrion", md=(1, -6), sangue=1, incl=0.06),
        quadro("kyrion", md=(0, -2), sangue=1),
    ]


def animacoes(h):
    if h in ("carrasco", "flecha", "cartomante", "relojoeiro", "maestro", "jardineira"):
        import seis
        return seis.folha_jogo(h)
    if h == "moon":
        import moon
        an = moon.folha_jogo()
        an["cair"] = cair(h, an["parado"][0])
        return an
    if h == "murion":  # o desenho do dono, separado em partes
        import murion
        an = murion.folha_jogo()
        an["cair"] = cair(h, an["parado"][0])
        return an
    if h == "kyrion":  # segundo jogo de sprites com a katana suja de sangue
        saida = _animacoes(h)
        c.PARADO["sangue"] = 1
        saida.update({nome + "_s": quadros for nome, quadros in _animacoes(h).items()})
        c.PARADO["sangue"] = 0
        saida["sangrar"] = ritual()
        return saida
    if h == "nox":  # segundo jogo de sprites voando, para quando guarda um especial de voo
        global VOA
        saida, antes = _animacoes(h), VOA
        VOA = antes + ("nox",)
        saida.update({nome + "_v": quadros for nome, quadros in _animacoes(h).items()})
        VOA = antes
        # corrente: a mao vai para tras, chicoteia para a frente e fica esticada segurando
        maos_ = [(-6, -1), (-13, -3), (-19, -6), (-21, -8), (-6, -10), (6, -8), (8, -6), (7, -6), (8, -5), (7, -6)]
        saida["lancar"] = [quadro("nox", md=m_, me=(2, -2) if i >= 4 else (6, -4), incl=-0.02 if i < 4 else 0.1)
                           for i, m_ in enumerate(maos_)]
        # agarrao: as duas maos acompanham o inimigo da frente, por cima da cabeca, ate atras
        saida["agarrao"] = []
        for i in range(13):
            th = math.pi * i / 12
            x, y = round(math.cos(th) * 11), round(math.sin(th) * 14)
            saida["agarrao"].append(quadro("nox", md=(x - 5, -7 - y), me=(x + 7, -10 - y), incl=0.08 * math.cos(th)))
        # campo de gravidade: ergue as duas maos, desce de uma vez para o chao e segura
        cima = [(0, -4), (-1, -9), (-2, -15), (-3, -19), (-3, -21), (-3, -22)]
        baixo = [(0, -10), (2, 4), (3, 11)]
        segura = [(3, 11), (3, 12), (3, 12), (3, 11)]
        saida["cravar"] = [quadro("nox", md=(x, y), me=(x + 12, y - 3), incl=-0.05 if k < 6 else 0.16)
                           for k, (x, y) in enumerate(cima + baixo + segura)]
        return saida
    if h != "nebula":
        return _animacoes(h)
    # dois jogos de sprites: a lamina fica sempre no braco direito dela, olhando para qualquer lado
    saida = {}
    for esq, sufixo in ((1, ""), (0, "_e")):
        c.PARADO["esq"] = esq
        saida.update({nome + sufixo: quadros for nome, quadros in _animacoes(h).items()})
    c.PARADO["esq"] = 0
    return saida


def golpe_adagas(esquerda):
    """Vulto: uma estocada com cada mao; a outra recua para dar o tronco."""
    preparar, atacar = [], []

    def q(golpe, apoio, incl, ombro, i):
        maos = dict(me=golpe, md=apoio) if esquerda else dict(md=golpe, me=apoio)
        return quadro("vulto", incl=incl, ombro=ombro, onda=i * 0.8, **maos)

    tras, fim, apoio = ((-4, -3), (25, -5), (-9, 2)) if esquerda else ((-9, -1), (10, -2), (-2, -2))
    for i in range(8):
        t = min(1, (i + 1) / 6)
        preparar.append(q(mistura((0, 0), tras, t), mistura((0, 0), apoio, t), -0.14 * t, 0, i))
    for i in range(10):
        if i == 0:
            mao, outra, incl, gira = mistura(tras, fim, 0.6), mistura((0, 0), apoio, 1), 0.14, 0.6
        elif i < 6:
            mao, outra, incl, gira = fim, apoio, 0.28 if i < 4 else 0.22, 1
        else:
            t = (i - 5) / 4
            mao, outra, incl, gira = mistura(fim, (0, 0), t), mistura(apoio, (0, 0), t), 0.22 * (1 - t), 1 - t
        atacar.append(q(mao, outra, incl, round(6 * gira) if esquerda else 0, i))
    return preparar, atacar


def mira_revolver():
    """Gepeto: saca apontando para o alvo (em cada angulo), o coice joga o cano para cima e ele baixa a arma."""
    def q(theta, forca, coice=0.0):
        t, k = math.radians(theta), math.radians(coice)
        # a mao gira em volta do ombro; parada ela fica em (14, 20)
        mx = (11 + 10 * math.cos(t - k) - coice / 8 * math.cos(t) - 14) * forca
        my = (10 + 10 * math.sin(t - k) - coice / 8 * math.sin(t) - 20) * forca
        return quadro("gepeto", md=(round(mx), round(my)), me=(-1, 0), theta=theta * forca - coice, incl=0.02 * forca)

    saida = {}
    for i, ang in enumerate((-75, -50, -25, 0, 25, 50, 75)):  # os mesmos angulos do atirador
        saida[f"mirar{i}"] = [q(ang, min(1, (j + 1) / 5)) for j in range(8)]
        saida[f"atacar{i}"] = [q(ang, 1, k) for k in (18, 28, 24, 16, 9, 4, 0)] + [q(ang, f) for f in (0.7, 0.4, 0.15)]
    saida["mirar"], saida["atacar"] = saida["mirar3"], saida["atacar3"]
    return saida


def _animacoes(h):
    prep, atq = golpes(h)
    an = {"parado": parado(h), "andar": passos(h, "andar"), "correr": passos(h, "correr"),
          "mirar": prep, "atacar": atq, "rolar": rolar(h)}
    an["cair"] = cair(h, quadro(h, modo="chao"))
    if h in VOA:  # voa baixo: corpo inclinado, pernas soltas
        an["flutuar"] = [quadro(h, incl=0.16, sobe=-(i % 6 in (3, 4)), md=(-2, 0), me=(-2, 0),
                                vento=0.5, onda=2 * math.pi * i / 12) for i in range(12)]
    if h == "zenite":
        an.update(super_soco())
    if h == "baluarte":  # segundo golpe, com a outra mao
        an["mirar_maca"], an["atacar_maca"] = golpe_maca()
    if h == "colosso":  # alterna os punhos
        an["mirar_maca"], an["atacar_maca"] = soco_outro_braco()
    if h == "vulto":  # duas adagas: primeiro a direita, depois a esquerda, alternando
        an["mirar"], an["atacar"] = golpe_adagas(False)
        an["mirar_maca"], an["atacar_maca"] = golpe_adagas(True)
    if h == "geada":
        an.update(bola_de_gelo())
    if h == "brasa":
        an.update(raio_de_fogo())
    if h == "abissal":
        an.update(gosma())
    if h == "colosso":
        an["agarrao"] = agarrao()
    if h == "nebula":
        an["cravar"] = cravada()
    if h == "yara":
        an["lancar"] = lancar()
    if h == "zeus":
        an["erguer"] = bracos_ao_ceu()
    if h == "aurora":
        an["alvorada"] = alvorada()
    if h == "zeus":  # olhando para a direita o braco e um; para a esquerda (espelhado), o outro
        an["mirar"], an["atacar"] = raio_zeus(1)
        an["mirar_e"], an["atacar_e"] = raio_zeus(0)
    if h == "gepeto":
        an.update(mira_revolver())
        # canalizando: flutua (o jogo ergue), bracos para cima, palmas para o ceu
        an["canalizar"] = [quadro("gepeto", canal=1, md=(5, -12 - (i % 6 in (3, 4))), me=(-4, -13 - (i % 6 in (3, 4))),
                                  vento=0.6, onda=2 * math.pi * i / 12) for i in range(12)]
    if h == "bigorna":  # enquanto o martelo esta voando
        an["arremessar"] = arremesso()
        an["parado_sem"] = parado(h, sem=True)
        an["andar_sem"] = passos(h, "andar", sem=True)
    return an
