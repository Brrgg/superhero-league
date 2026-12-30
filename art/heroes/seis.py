"""Seis herois novos, ainda fora do jogo, para aprovacao: desenho, animacoes e efeitos.

Carrasco, Flecha-Sete, Cartomante, Relojoeiro, Maestro e Jardineira.
Usam o mesmo boneco dos outros herois (clones.clone); a previa e montada por previa_novos.py.
"""
import math
import os
import random

from PIL import Image, ImageDraw

import animar as A
import clones as c
from clones import P, POSE, clone

# parametros de pose que so estes herois usam (o valor de descanso entra na mistura dos quadros do meio)
c.PARADO.update(gume=-68.0, apontado=0.0, puxa=0.0, flecha=1, carta=0, brilho=0.0, tiro_f=0.0, tiro_t=0.0, bomba=0, toca=0.0, nota=0, planta=0.0, haste=-84.0)

OURO, OURO_S, OURO_L = (232, 186, 70), (164, 118, 36), (255, 228, 140)
ACO, ACO_S, ACO_L = (164, 176, 190), (96, 106, 124), (232, 240, 250)
MADEIRA, MADEIRA_S = (138, 92, 52), (90, 56, 32)
BRANCO = (248, 246, 238)


def em(x, y, ang):
    """Coordenadas ao longo de uma peca: d = para a frente, l = para o lado."""
    a = math.radians(ang)
    dx, dy = math.cos(a), math.sin(a)
    return lambda d, l=0.0: (round(x + dx * d - dy * l), round(y + dy * d + dx * l))


# ---------------------------------------------------------------- Carrasco
def carrasco():
    """Executor: capuz negro de olhos vermelhos, peito nu, avental de couro, correntes e um machadao."""
    pele, sombra = (196, 136, 100), (142, 90, 68)
    capuz, capuz_s, capuz_l = (48, 40, 52), (28, 22, 34), (80, 68, 86)
    couro, couro_s, couro_l = (108, 58, 40), (72, 36, 28), (146, 86, 56)
    sangue, sangue_s = (190, 34, 40), (122, 16, 32)

    def peito(p):  # peito largo, tiras cruzadas, cinto com corrente e avental
        p.poli(pele, (2, 9), (14, 9), (15, 13), (12, 19), (4, 19), (1, 13))
        p.linha(sombra, 1, (8, 11), (8, 18))
        p.linha(sombra, 1, (3, 14), (6, 15), (8, 14), (10, 15), (13, 14))
        p.linha(couro_s, 2, (2, 9), (12, 20))
        p.linha(couro_s, 2, (14, 9), (4, 20))
        p.ret(OURO, 7, 13, 9, 15)
        p.px(OURO_L, (7, 13))
        p.ret(couro_s, 3, 20, 13, 22)
        p.ret(OURO, 7, 20, 9, 22)
        p.px(capuz_s, (8, 21))
        for k in range(5):  # corrente pendurada no cinto
            p.px(ACO if k % 2 else ACO_S, (3 - k // 3, 23 + k), (4 - k // 3, 23 + k))
        p.poli(couro, (5, 23), (12, 23), (13, 34), (9, 36), (5, 33))
        p.linha(couro_l, 1, (6, 24), (6, 31))
        p.linha(couro_s, 1, (10, 24), (11, 33))
        p.px(sangue, (8, 27), (9, 28), (8, 29), (11, 31))
        p.px(sangue_s, (9, 29), (7, 32))
        p.ret(ACO_S, 0, 9, 4, 12)  # ombreira de ferro do lado de tras
        p.ret(ACO, 0, 9, 4, 9)
        p.px(ACO_L, (1, 8), (1, 7), (3, 8))

    def cabeca(p):  # capuz pontudo que cai sobre os ombros
        p.poli(capuz, (4, 9), (5, 1), (7, -3), (9, -5), (12, -1), (13, 4), (13, 8), (14, 10), (10, 9), (8, 11), (6, 9))
        p.poli(capuz_s, (4, 9), (5, 2), (7, 1), (7, 8), (6, 9))
        p.linha(capuz_l, 1, (8, -3), (11, -1), (12, 2))
        p.ret(capuz_s, 8, 2, 13, 4)
        p.px((255, 70, 60), (9, 3), (12, 3))
        p.px((255, 190, 170), (10, 3))
        p.linha(capuz_s, 1, (10, 6), (10, 9))
        p.linha(capuz_s, 1, (12, 6), (12, 8))

    def machado(p):
        if POSE["sem"]:
            return
        a = em(17, 20, POSE["gume"])
        p.linha(MADEIRA, 2, a(-11), a(24))
        p.linha(MADEIRA_S, 1, a(-11, 1), a(24, 1))
        p.linha(OURO, 1, a(-11, -1), a(-11, 2))
        for d in (-4, 6, 16):
            p.linha(couro_s, 1, a(d, -1), a(d, 2))
        # lamina grande virada para o lado do golpe, e a menor nas costas
        p.poli(ACO_S, a(16, 1), a(12, 6), a(15, 11), a(22, 13), a(30, 11), a(32, 6), a(27, 1))
        p.poli(ACO, a(17, 2), a(15, 6), a(17, 9), a(22, 11), a(28, 9), a(29, 5), a(26, 2))
        p.linha(ACO_L, 1, a(12, 7), a(15, 11), a(22, 13), a(30, 11), a(32, 7))
        p.poli(ACO_S, a(19, -1), a(17, -5), a(21, -7), a(26, -5), a(25, -1))
        p.linha(ACO_L, 1, a(17, -5), a(21, -7), a(26, -5))
        p.px(sangue, a(20, 11), a(23, 12), a(26, 11), a(24, 10))
        p.px(sangue_s, a(18, 10), a(21, 8))
        p.poli(OURO_S, a(21, -2), a(23, 3), a(25, -2))
        p.linha(ACO, 2, a(27), a(31))  # ponta de cima
        p.px(ACO_L, a(32))
        p.ret(pele, 15, 18, 19, 21)  # punho por cima do cabo
        p.linha(sombra, 1, (15, 21), (19, 21))
        p.ret(ACO_S, 14, 17, 15, 21)

    def bracadeira(p):
        p.ret(ACO_S, 0, 17, 4, 18)
        p.px(ACO_L, (1, 17))

    return clone((pele, sombra), calca=(capuz, capuz_s), bota=((70, 48, 40), ACO), pele=(pele, sombra), manga=(pele, sombra),
                 maos=((1, 21), (17, 20)), dobras=((-2, 0), (2, 1)), detalhe=peito, cabeca=cabeca, frente=machado,
                 outra=bracadeira, larg=8, grosso=3, braco_grosso=True, perna_hy=21)


# ---------------------------------------------------------------- Flecha-Sete
def flecha_sete():
    """Arqueira: capuz esmeralda com pena dourada, capa curta, aljava com sete flechas e arco grande."""
    pele, sombra = (214, 158, 118), (166, 110, 84)
    verde, verde_s, verde_l = (34, 138, 112), (20, 92, 86), (90, 196, 150)
    couro, couro_s = (126, 80, 50), (84, 50, 36)
    cab, cab_s = (206, 96, 46), (146, 56, 34)

    def atras(p):  # aljava com sete penas e a capa curta
        v = math.sin(POSE["onda"]) + POSE["vento"] * 5
        p.poli(verde_s, (7, 8), (10, 9), (7, 26), (3 - v, 30), (-1 - v, 24), (-2 - v * 0.6, 27), (0 - v * 0.4, 16), (4, 9))
        p.linha(verde, 1, (4, 10), (0 - v * 0.5, 22))
        p.poli(couro_s, (-1, 6), (3, 5), (8, 20), (4, 22))
        p.linha(couro, 1, (0, 7), (5, 21))
        p.linha(OURO, 1, (-1, 7), (3, 6))
        for k, (x, y) in enumerate(((-6, -1), (-4, -3), (-2, -4), (0, -4), (2, -3), (-5, 2), (3, -1))):
            p.linha(MADEIRA, 1, (x + 1, y + 2), (1 + k % 3, 8))
            p.px(OURO, (x, y), (x, y + 1), (x + 1, y))
            p.px(OURO_L, (x + 1, y + 1))

    def peito(p):
        p.poli(verde, (4, 9), (12, 9), (13, 13), (11, 17), (12, 24), (8, 27), (3, 24), (5, 17), (3, 13))
        p.linha(verde_s, 1, (8, 10), (8, 26))
        p.linha(verde_l, 1, (5, 10), (7, 11))
        p.linha(couro_s, 2, (4, 10), (11, 19))
        p.ret(couro, 4, 19, 12, 21)
        p.ret(OURO, 7, 19, 9, 21)
        p.px(couro_s, (8, 20))
        p.linha(OURO_S, 1, (3, 24), (8, 27), (12, 24))

    def cabeca(p):  # capuz com pena e a franja ruiva saindo
        p.poli(verde, (4, 8), (4, 2), (6, -2), (10, -3), (13, -1), (14, 2), (11, 1), (8, 2), (7, 5), (7, 9))
        p.linha(verde_l, 1, (6, -1), (10, -2), (12, -1))
        p.linha(verde_s, 1, (5, 3), (5, 8))
        p.px(cab, (9, 2), (10, 2), (11, 2), (12, 2), (8, 3), (8, 4), (13, 3))
        p.px(cab_s, (8, 5), (7, 8), (7, 9), (8, 9))
        p.linha(cab, 1, (7, 7), (8, 11), (7, 13))
        p.linha(OURO, 1, (6, -2), (2, -7))
        p.px(OURO_L, (1, -8), (3, -7), (2, -8))

    def arco(p):
        x, y = 18, 17  # punho da frente
        ang = math.radians(POSE["apontado"])
        co, se = math.cos(ang), math.sin(ang)
        gira = lambda dx, dy: (round(x + dx * co - dy * se), round(y + dx * se + dy * co))  # tudo gira no punho
        pontas = (gira(-4, -19), gira(-4, 18))
        curva = [gira(dx, dy) for dx, dy in ((-4, -19), (-1, -16), (2, -9), (1, -3), (0, 0), (1, 3), (2, 9), (-1, 15), (-4, 18))]
        p.linha(MADEIRA_S, 3, *curva)
        p.linha(MADEIRA, 1, *curva)
        for q_ in pontas:
            p.ret(OURO, q_[0] - 1, q_[1], q_[0], q_[1] + 1)
        p.linha(verde, 2, gira(1, -8), gira(1, -7))
        p.linha(verde, 2, gira(1, 7), gira(1, 8))
        t = POSE["puxa"]
        # a corda vai ate a mao de tras quando puxada (as duas maos medidas no mesmo lugar)
        mao = (2 + POSE["me"][0] - POSE["md"][0], 19 + POSE["me"][1] - POSE["md"][1])
        repouso = gira(-4, -1)
        meio = (round(repouso[0] + (mao[0] - repouso[0]) * t), round(repouso[1] + (mao[1] - repouso[1]) * t))
        p.linha((226, 230, 220), 1, pontas[0], meio, pontas[1])
        if t > 0.15 and POSE["flecha"]:  # flecha encaixada, apontada para o alvo
            a = em(meio[0], meio[1], POSE["apontado"])
            p.linha(MADEIRA, 1, a(0), a(25))
            p.px(OURO, a(-1, -1), a(-1, 1), a(0, -1), a(0, 1))
            p.poli(ACO_L, a(25, -2), a(28, 0), a(25, 2))
            if POSE["brilho"] > 0:
                p.linha(OURO_L, 1, a(4, -2), a(23, -2))
                p.linha(OURO_L, 1, a(8, 2), a(24, 2))
        p.ret(couro, x - 1, y - 1, x + 1, y + 2)  # luva por cima do arco
        p.px(pele, (x, y))

    return clone((verde_s, verde_s), calca=(couro, couro_s), bota=(couro_s, OURO), pele=(pele, sombra), manga=(verde, verde_s),
                 luva=(couro, couro_s), olho=(40, 90, 60), maos=((2, 19), (18, 17)), dobras=((-2, 1), (1, 2)),
                 atras=atras, detalhe=peito, cabeca=cabeca, frente=arco)


# ---------------------------------------------------------------- Cartomante
CORES_CARTA = [((250, 246, 236), (190, 44, 80)), ((60, 208, 110), (16, 110, 62)), ((252, 204, 50), (170, 118, 14)),
               ((236, 62, 66), (138, 20, 38)), ((174, 84, 236), (96, 36, 158))]  # 0 comum, verde, amarela, vermelha, roxa


def desenha_carta(p, x, y, cor, grande=False):
    """Carta deitada (mais larga que alta), com o losango no meio."""
    claro, escuro = CORES_CARTA[cor]
    l, h = (11, 7) if grande else (8, 5)
    p.ret(escuro, x - 1, y - 1, x + l, y + h)
    p.ret(claro, x, y, x + l - 1, y + h - 1)
    cx, cy = x + l // 2, y + h // 2
    simbolo = escuro if cor == 0 else BRANCO
    p.px(simbolo, (cx, cy - 1), (cx - 1, cy), (cx, cy), (cx + 1, cy), (cx, cy + 1), (x + 1, y + 1), (x + l - 2, y + h - 2))


def cartomante():
    """Ilusionista das cartas: cartola roxa, fraque vinho com dourado, luvas brancas e um leque na mao."""
    pele, sombra = (224, 176, 140), (176, 126, 102)
    vinho, vinho_s, vinho_l = (132, 36, 96), (86, 18, 72), (184, 62, 130)
    noite, noite_s = (52, 36, 74), (32, 20, 50)
    cab, cab_s = (60, 40, 74), (36, 22, 48)

    def atras(p):  # as duas abas do fraque e o cabelo comprido
        v = math.sin(POSE["onda"]) + POSE["vento"] * 5
        p.poli(vinho_s, (5, 20), (10, 20), (7, 36), (3 - v, 41), (2 - v * 0.6, 32))
        p.linha(OURO_S, 1, (7, 36), (3 - v, 41))
        p.poli(vinho_s, (4, 19), (6, 20), (2 - v * 1.4, 37), (-2 - v * 1.6, 36), (1, 24))
        p.linha(OURO_S, 1, (-2 - v * 1.6, 36), (2 - v * 1.4, 37))
        p.poli(cab_s, (6, 2), (4, 4), (3 - v * 0.6, 11), (1 - v, 15), (5, 13), (7, 7))

    def peito(p):
        p.poli(vinho, (4, 9), (12, 9), (13, 13), (11, 20), (12, 24), (4, 24), (5, 20), (3, 13))
        p.poli(BRANCO, (8, 9), (11, 9), (10, 17), (9, 18))
        p.px(OURO, (9, 12), (9, 15))
        p.px((210, 40, 90), (8, 9), (10, 9))
        p.px((250, 90, 140), (9, 9))
        p.linha(vinho_l, 1, (6, 10), (8, 17))
        p.linha(OURO, 1, (7, 9), (9, 19), (8, 24))
        p.ret(noite_s, 4, 21, 12, 22)
        p.ret(OURO, 7, 21, 8, 22)

    def cabeca(p):  # cartola com fita e uma carta presa
        p.ret(noite, 6, -6, 10, -1)
        p.ret(noite_s, 6, -6, 6, -1)
        p.linha((106, 82, 140), 1, (7, -6), (10, -6))
        p.ret(vinho_l, 6, -2, 10, -2)
        p.ret(noite, 4, 0, 12, 0)
        p.ret(noite_s, 4, 1, 12, 1)
        p.ret(BRANCO, 9, -5, 10, -3)
        p.px((200, 40, 80), (9, -4))
        p.px(cab, (5, 2), (5, 3), (6, 2), (6, 3), (6, 4), (5, 4), (6, 5), (7, 2))
        p.px(cab_s, (5, 5), (5, 6), (6, 6))
        p.px((96, 40, 120), (9, 4))

    def frente(p):
        if POSE["sem"]:
            return
        cor = POSE["carta"]
        if POSE["brilho"] > 0:  # aura da carta escolhida
            claro = CORES_CARTA[cor][0]
            for k in range(10):
                a = POSE["onda"] * 2 + k * math.pi / 5
                r = 9 + (k % 2) * 3 * POSE["brilho"]
                p.px(claro, (round(19 + math.cos(a) * r), round(14 + math.sin(a) * r)))
            desenha_carta(p, 14, 9, cor, grande=True)
        else:
            desenha_carta(p, 16, 15, cor)
        p.ret(BRANCO, 15, 19, 17, 21)

    def leque(p):  # tres cartas abertas na outra mao
        for dx, dy, cor in ((-3, -5, 3), (-2, -1, 0), (-1, 3, 4)):
            desenha_carta(p, dx - 2, 15 + dy, cor)
        p.ret(BRANCO, 1, 20, 3, 22)

    return clone((vinho, vinho_s), calca=(noite, noite_s), bota=(noite_s, OURO), pele=(pele, sombra), manga=(vinho, vinho_s),
                 cabelo=(cab, cab_s), luva=(BRANCO, (188, 184, 200)), maos=((1, 20), (16, 20)), dobras=((-2, 0), (1, 2)),
                 atras=atras, detalhe=peito, cabeca=cabeca, frente=frente, outra=leque)


# ---------------------------------------------------------------- Relojoeiro
def relogio(p, x, y, r, ponteiro):
    """Mostrador redondo de latao com ponteiro."""
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            d = math.hypot(dx, dy)
            if d <= r + 0.4:
                p.px(OURO_S if d > r - 0.7 else OURO if d > r - 1.7 else (244, 238, 214), (x + dx, y + dy))
    a = math.radians(ponteiro)
    p.linha((50, 36, 36), 1, (x, y), (round(x + math.cos(a) * (r - 2)), round(y + math.sin(a) * (r - 2))))
    p.px((50, 36, 36), (x, y), (x, y - 1))


def pistola(p, x, y, fogo):
    """Pistola de latao com o punho em (x, y), apontada para a frente."""
    p.ret(MADEIRA_S, x - 1, y, x + 1, y + 3)
    p.ret(OURO_S, x - 1, y - 3, x + 8, y - 1)
    p.ret(OURO, x, y - 3, x + 8, y - 3)
    p.ret(ACO_S, x + 9, y - 3, x + 12, y - 2)
    p.px(ACO_L, (x + 10, y - 3), (x + 1, y - 4), (x + 3, y - 4))
    p.px((244, 238, 214), (x + 3, y - 2), (x + 4, y - 2))
    p.px(OURO_S, (x + 3, y), (x + 3, y + 1))
    if fogo > 0:
        k = 3 + round(5 * fogo)
        bx, by = x + 13, y - 2
        p.poli((246, 140, 40), (bx, by - 2), (bx + k, by - 3), (bx + k // 2 + 1, by), (bx + k + 2, by + 1), (bx + k // 2, by + 2), (bx + k - 1, by + 4), (bx, by + 2))
        p.poli((255, 230, 110), (bx, by - 1), (bx + k - 2, by), (bx, by + 1))
        p.px(BRANCO, (bx, by), (bx + 1, by))


def pistola_mirada(p, x, y, ang, fogo):
    """A mesma pistola, girada em volta do punho."""
    if abs(ang) < 0.5:
        pistola(p, x, y, fogo)
        return
    a = em(x, y, ang)
    p.linha(MADEIRA_S, 3, a(0, 0), a(-1, 4))
    p.poli(OURO_S, a(-1, -3), a(8, -3), a(8, 0), a(-1, 0))
    p.linha(OURO, 1, a(0, -3), a(8, -3))
    p.linha(ACO_S, 2, a(9, -2), a(12, -2))
    p.px(ACO_L, a(10, -3), a(1, -4), a(3, -4))
    p.px((244, 238, 214), a(3, -1), a(4, -1))
    p.px(OURO_S, a(3, 1), a(3, 2))
    if fogo > 0:
        k = 3 + round(5 * fogo)
        p.poli((246, 140, 40), a(13, -4), a(13 + k, -5), a(14 + k // 2, -2), a(15 + k, -1), a(13 + k // 2, 0), a(12 + k, 2), a(13, 0))
        p.poli((255, 230, 110), a(13, -3), a(11 + k, -2), a(13, -1))
        p.px(BRANCO, a(13, -2), a(14, -2))


def relojoeiro():
    """Relojoeiro: cartolinha com engrenagem, oculos de latao, bigode branco, colete e um relogio nas costas."""
    pele, sombra = (220, 164, 128), (170, 116, 94)
    colete, colete_s = (138, 82, 48), (94, 52, 34)
    camisa, camisa_s = (226, 214, 186), (176, 160, 138)
    calca, calca_s = (66, 70, 92), (44, 46, 64)

    def atras(p):  # relogio grande preso nas costas, com engrenagem
        for k in range(10):
            a = POSE["onda"] + k * math.pi / 5
            p.ret(OURO_S, round(-1 + math.cos(a) * 9) - 1, round(14 + math.sin(a) * 9) - 1, round(-1 + math.cos(a) * 9), round(14 + math.sin(a) * 9))
        relogio(p, -1, 14, 7, math.degrees(POSE["onda"]) - 90)

    def peito(p):
        p.poli(colete, (4, 9), (12, 9), (13, 13), (11, 22), (5, 22), (3, 13))
        p.poli(camisa, (7, 9), (11, 9), (9, 17))
        p.linha((150, 40, 44), 2, (9, 10), (9, 14))
        p.px(OURO, (8, 18), (8, 20))
        p.linha(OURO, 1, (11, 17), (10, 20), (8, 21), (6, 19))
        p.px(OURO_L, (6, 19))
        p.ret(colete_s, 4, 22, 12, 23)

    def cabeca(p):
        p.ret((60, 46, 52), 6, -6, 12, -1)
        p.ret((88, 70, 74), 8, -6, 12, -6)
        p.ret((60, 46, 52), 4, 0, 14, 0)
        p.ret(OURO_S, 6, -2, 12, -1)
        for q in ((8, -4), (10, -4), (9, -5), (9, -3)):
            p.px(OURO, q)
        p.ret(MADEIRA_S, 6, 2, 13, 2)  # tira e lentes dos oculos
        for x in (8, 11):
            p.ret(OURO, x, 2, x + 2, 4)
            p.px((130, 224, 240), (x + 1, 3))
        p.px(BRANCO, (10, 6), (11, 6), (12, 6), (13, 7), (9, 7), (6, 4), (6, 5), (5, 3), (5, 4))
        p.px((200, 200, 206), (8, 8), (9, 8), (6, 6))

    def frente(p):
        if not POSE["sem"]:
            pistola_mirada(p, 18, 17, POSE["apontado"], POSE["tiro_f"])
            p.ret(pele, 17, 16, 19, 18)
        if POSE["bomba"]:  # faisca azul juntando na mao, antes de abrir o relogio no chao
            r = 2 + round(abs(math.sin(POSE["onda"] * 2)))
            for k in range(8):
                a = POSE["onda"] * 3 + k * math.pi / 4
                p.px((130, 224, 240), (round(19 + math.cos(a) * (r + 2)), round(13 + math.sin(a) * (r + 2))))
            p.ret((90, 160, 250), 18, 12, 20, 14)
            p.px(BRANCO, (19, 13), (19, 12))

    def outra(p):
        pistola_mirada(p, 3, 19, POSE["apontado"], POSE["tiro_t"])
        p.ret(pele, 2, 18, 4, 20)

    return clone((colete, colete_s), peito=(camisa, camisa_s), calca=(calca, calca_s), bota=((70, 42, 30), OURO), pele=(pele, sombra),
                 manga=(camisa, camisa_s), cabelo=((226, 224, 220), (178, 174, 178)), maos=((3, 19), (18, 17)),
                 dobras=((-2, 0), (0, 2)), atras=atras, detalhe=peito, cabeca=cabeca, frente=frente, outra=outra)


# ---------------------------------------------------------------- Maestro
def maestro():
    """Maestro: chapeu vermelho de aba larga com pena, colete, lenco, e um banjo sempre tocando."""
    pele, sombra = (168, 108, 72), (122, 74, 52)
    azul, azul_s, azul_l = (48, 88, 168), (30, 56, 120), (86, 136, 212)
    verm, verm_s, verm_l = (208, 52, 52), (140, 28, 44), (244, 104, 80)
    calca, calca_s = (222, 190, 120), (170, 134, 82)
    cab = (40, 28, 30)

    def atras(p):  # pontas do lenco
        v = math.sin(POSE["onda"]) + POSE["vento"] * 5
        p.poli(verm, (6, 9), (8, 10), (1 - v, 17), (-3 - v, 14 + v * 0.4))
        p.poli(verm_s, (6, 10), (7, 11), (-1 - v, 22), (-3 - v, 20))

    def peito(p):
        p.poli(azul, (4, 9), (12, 9), (13, 13), (11, 22), (5, 22), (3, 13))
        p.poli((250, 236, 200), (8, 9), (11, 9), (10, 18), (9, 19))
        p.linha(azul_l, 1, (7, 10), (8, 21))
        p.px(OURO, (8, 13), (8, 16), (8, 19))
        p.ret(verm, 6, 8, 11, 9)
        p.px(verm_l, (9, 8), (10, 8))
        p.ret(verm_s, 4, 21, 12, 23)
        p.ret(OURO, 8, 21, 9, 23)

    def cabeca(p):
        p.px(cab, (5, 2), (5, 3), (5, 4), (6, 3), (6, 4), (6, 5), (6, 2), (5, 5))
        p.ret(verm, 5, -5, 11, -1)
        p.ret(verm_l, 6, -5, 10, -5)
        p.ret(OURO, 5, -1, 11, -1)
        p.ret(verm, 0, 0, 16, 1)
        p.ret(verm_s, 0, 1, 16, 1)
        p.px(verm, (-1, -1), (17, -1))
        v = math.sin(POSE["onda"])
        p.linha(BRANCO, 1, (5, -3), (1 - v, -9), (-3 - v, -10))
        p.linha((120, 220, 230), 1, (5, -2), (1 - v, -7), (-2 - v, -8))
        p.px(cab, (9, 7), (10, 7))

    def banjo(p):
        if POSE["sem"]:
            return
        t = POSE["toca"]  # -1 a 1: a mao que toca sobe e desce
        cx, cy = 10, 21
        a = em(cx, cy, -32)
        p.linha(MADEIRA_S, 3, a(5), a(22))
        p.linha(MADEIRA, 1, a(5), a(21))
        p.poli(MADEIRA_S, a(20, -3), a(27, -2), a(27, 2), a(20, 3))
        p.px(ACO_L, a(22, -4), a(25, -3), a(22, 4), a(25, 3))
        for dy in range(-8, 9):
            for dx in range(-8, 9):
                d = math.hypot(dx, dy)
                if d <= 7.6:
                    p.px(MADEIRA_S if d > 6.6 else OURO if d > 5.6 else (188, 170, 140) if d > 4.6 else (244, 232, 204), (cx + dx, cy + dy))
        for k in (-4, -2, 2, 4):
            p.px(ACO_L, (cx + round(math.cos(math.radians(k * 24)) * 6), cy + round(math.sin(math.radians(k * 24)) * 6)))
        for lado in (-1, 1):  # cordas, tremendo quando toca
            treme = round(t) if lado > 0 else 0
            p.linha((110, 96, 88), 1, a(-4, lado), a(9, lado + treme), a(24, lado))
        p.ret(MADEIRA_S, cx - 3, cy + 1, cx - 2, cy + 3)
        # braco que dedilha, por cima do banjo
        mao = (cx - 1, cy + round(t * 4))
        p.linha(azul_s, 3, (5, 12), (0, 19))
        p.linha(azul, 3, (0, 19), (mao[0] - 2, mao[1]))
        p.ret(pele, mao[0] - 1, mao[1] - 1, mao[0] + 1, mao[1] + 1)
        p.px(sombra, (mao[0] + 1, mao[1] + 1))
        h = a(17)
        p.ret(pele, h[0] - 1, h[1] - 1, h[0] + 1, h[1] + 1)  # mao no braco do banjo
        if POSE["nota"]:
            cores = ((236, 62, 66), (255, 140, 60)) if POSE["nota"] == 1 else ((255, 222, 70), (80, 232, 210))
            for k in range(4):
                v = (POSE["brilho"] + k / 4) % 1
                x, y = round(17 + k * 3 + math.sin(v * 6 + k) * 2), round(9 - v * 17)
                cor = cores[k % 2]
                p.ret(cor, x - 1, y, x, y + 1)
                p.linha(cor, 1, (x, y), (x, y - 4))
                p.linha(cor, 1, (x, y - 4), (x + 2, y - 2))

    return clone((azul, azul_s), calca=(calca, calca_s), bota=((96, 54, 36), OURO), pele=(pele, sombra), manga=(azul, azul_s),
                 cabelo=(cab, cab), maos=((4, 15), (22, 13)), dobras=((-3, 2), (-1, 4)),
                 atras=atras, detalhe=peito, cabeca=cabeca, frente=banjo)


# ---------------------------------------------------------------- Jardineira
def florzinha(p, x, y, cor, miolo=OURO_L):
    p.px(cor, (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
    p.px(miolo, (x, y))


def jardineira():
    """Jardineira: chapeu de palha florido, tranca ruiva, jardineira verde com avental e um cajado que brota."""
    pele, sombra = (232, 180, 142), (184, 128, 104)
    folha, folha_s, folha_l = (78, 158, 72), (46, 110, 62), (142, 206, 92)
    terra, terra_s = (150, 100, 62), (104, 66, 46)
    palha, palha_s, palha_l = (228, 190, 100), (178, 134, 62), (248, 222, 144)
    cab, cab_s = (188, 74, 44), (130, 42, 38)
    rosa, lilas = (246, 122, 160), (176, 118, 232)

    def atras(p):  # tranca e a saia rodada
        v = math.sin(POSE["onda"]) + POSE["vento"] * 4
        for k in range(8):
            x, y = 4 - k * 0.5 - v * k / 7, 7 + k * 2.4
            p.ret(cab if k % 2 else cab_s, round(x) - 1, round(y), round(x) + 1, round(y) + 2)
        x, y = 4 - 4.5 - v * 1.2, 27
        florzinha(p, round(x), round(y), rosa)
        p.poli(folha_s, (5, 20), (11, 20), (12, 31), (7, 33), (0 - v * 1.5, 31), (2 - v * 0.5, 25))

    def peito(p):
        p.poli((250, 238, 214), (4, 9), (12, 9), (13, 13), (11, 17), (5, 17), (3, 13))
        p.linha(folha, 2, (6, 9), (6, 15))
        p.linha(folha, 2, (10, 9), (10, 15))
        p.poli(folha, (5, 14), (11, 14), (12, 20), (14, 30), (8, 32), (3, 30), (4, 20))
        p.linha(folha_l, 1, (6, 16), (5, 28))
        p.linha(folha_s, 1, (10, 22), (12, 29))
        p.poli(terra, (6, 20), (11, 20), (11, 26), (6, 26))
        p.linha(terra_s, 1, (6, 22), (11, 22))
        p.px(OURO, (7, 15), (10, 15))
        p.px(folha_l, (8, 19), (8, 18), (7, 18), (9, 17))
        florzinha(p, 5, 30, rosa)
        florzinha(p, 11, 29, lilas)

    def cabeca(p):  # chapeu de palha com flores
        p.px(cab, (5, 2), (5, 3), (5, 4), (6, 2), (6, 3), (6, 4), (6, 5), (7, 2), (5, 5), (5, 6))
        p.ret(palha, 6, -3, 10, -1)
        p.ret(palha_l, 7, -3, 9, -3)
        p.ret(palha, 3, 0, 13, 0)
        p.ret(palha_s, 4, 1, 12, 1)
        p.px(palha_s, (8, -2), (5, 0), (11, 0))
        p.ret(folha, 6, -1, 10, -1)
        florzinha(p, 6, -1, rosa)
        florzinha(p, 10, -1, lilas)
        p.px((236, 130, 130), (10, 6))

    def cajado(p):
        if POSE["sem"]:
            return
        a = em(17, 20, POSE["haste"])
        p.linha(MADEIRA, 2, a(-19), a(16))
        p.linha(MADEIRA_S, 1, a(-19, 1), a(16, 1))
        for d, l in ((-8, -2), (3, 3), (10, -2), (12, 3)):
            p.poli(folha, a(d, 0), a(d + 2, l), a(d + 4, l), a(d + 3, 0))
            p.px(folha_l, a(d + 3, l))
        bx, by = a(19)
        abre = 1 + round(POSE["brilho"] * 2)
        for k in range(6):
            ang = k * math.pi / 3 + POSE["onda"] * 0.5
            qx, qy = bx + round(math.cos(ang) * (2 + abre)), by + round(math.sin(ang) * (2 + abre))
            p.ret(rosa, qx - 1, qy - 1, qx + 1, qy + 1)
            p.px((255, 190, 214), (qx, qy - 1))
        p.ret(OURO, bx - 1, by - 1, bx + 1, by + 1)
        p.px(OURO_L, (bx, by - 1))
        if POSE["brilho"] > 0:
            for k in range(8):
                ang = k * math.pi / 4 - POSE["onda"]
                p.px(folha_l, (bx + round(math.cos(ang) * 10), by + round(math.sin(ang) * 9)))
        p.ret(pele, 16, 19, 18, 21)

    def bolsa(p):
        p.ret(terra_s, 0, 21, 4, 26)
        p.ret(terra, 0, 21, 4, 22)
        p.px(folha_l, (1, 20), (2, 19), (3, 20))

    return clone((folha, folha_s), peito=(folha, folha_s), calca=((236, 214, 180), (188, 160, 130)), bota=(terra_s, terra), pele=(pele, sombra),
                 manga=((250, 238, 214), (196, 180, 162)), cabelo=(cab, cab_s), olho=(60, 110, 60), luva=(terra, terra_s),
                 maos=((2, 21), (17, 20)), dobras=((-2, 0), (2, 1)), atras=atras, detalhe=peito, cabeca=cabeca, frente=cajado, outra=bolsa)


# ---------------------------------------------------------------- registro
HEROIS = {"carrasco": carrasco, "flecha": flecha_sete, "cartomante": cartomante, "relojoeiro": relojoeiro,
          "maestro": maestro, "jardineira": jardineira}
A.FUNCAO.update(HEROIS)
A.COM_ARMA = tuple(A.COM_ARMA) + tuple(HEROIS)
q = A.quadro
mistura = A.mistura


def linha_do_tempo(h, chaves, n, **fixo):
    """chaves: [(instante 0..1, pose)]. Devolve n quadros misturando a pose entre as chaves."""
    saida = []
    for i in range(n):
        t = i / (n - 1)
        for (t0, p0), (t1, p1) in zip(chaves, chaves[1:]):
            if t0 <= t <= t1:
                break
        k = 0 if t1 == t0 else (t - t0) / (t1 - t0)
        k = k * k * (3 - 2 * k)
        pose = dict(fixo, onda=i * 0.5)
        for nome in set(p0) | set(p1):
            a, b = p0.get(nome, c.PARADO[nome]), p1.get(nome, c.PARADO[nome])
            if isinstance(a, tuple):
                pose[nome] = (round(a[0] + (b[0] - a[0]) * k), round(a[1] + (b[1] - a[1]) * k))
            elif isinstance(c.PARADO[nome], int) and nome in ("carta", "flecha", "bomba", "nota"):
                pose[nome] = a if k < 0.5 else b
            elif nome == "sobe":
                pose[nome] = round(a + (b - a) * k)
            else:
                pose[nome] = a + (b - a) * k
        saida.append(q(h, **pose))
    return saida


ANGULOS = (-75, -50, -25, 0, 25, 50, 75)  # negativo aponta para cima; para a esquerda, o jogo espelha
SOLTA = 0.56  # instante do ataque em que a carta sai da mao ou o raio acende


def arremesso_carta(ang):
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    tras = (round(-5 - 8 * co), round(-10 - 6 * se))
    frente = (round(-5 + 11 * co), round(-10 + 11 * se))
    chaves = [(0, {}), (0.34, dict(md=tras, incl=-0.1)), (0.44, dict(md=tras, incl=-0.12)),
              (SOLTA, dict(md=frente, incl=0.14)), (0.74, dict(md=frente, incl=0.12)), (1, {})]
    quadros = linha_do_tempo("cartomante", chaves, 36)
    for i, x in enumerate(quadros):  # depois de solta, a mao fica vazia: a carta virou projetil
        if SOLTA <= i / 35 < 0.8:
            quadros[i] = q("cartomante", **dict(x.pose[1], sem=True))
    return quadros


def poses_do_arco(ang):
    """Mira: o braco do arco aponta para o alvo e a outra mao puxa a corda na mesma linha. Solta: a mao vai para tras."""
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    md = (round(-6 + 8 * co), round(-5 + 8 * se))
    me = (round(18 + md[0] - 6 * co - 2), round(17 + md[1] - 6 * se - 19 - 1))
    mira = dict(md=md, me=me, puxa=1.0, apontado=float(ang), incl=-0.04)
    solta = dict(md=(md[0] + round(co), md[1] + round(se)), me=(me[0] - round(10 * co), me[1] - round(10 * se)),
                 flecha=0, apontado=float(ang), incl=0.03)
    return mira, solta


def tiro_arco(ang):
    mira, solta = poses_do_arco(ang)
    treme = [(0.47, -0.45), (0.52, 0.34), (0.57, -0.28), (0.62, 0.22), (0.67, -0.17), (0.72, 0.12), (0.77, -0.08), (0.82, 0.04), (0.87, 0.0)]
    sobe = dict(md=mira["md"], me=(mira["me"][0] + 2, mira["me"][1] + 2), puxa=0.25, apontado=float(ang))
    chaves = [(0, {}), (0.16, sobe), (0.36, mira), (0.43, mira)]
    chaves += [(t, dict(solta, puxa=v)) for t, v in treme] + [(1, {})]
    return linha_do_tempo("flecha", chaves, 60)


def rajada_arco(ang):
    mira, solta = poses_do_arco(ang)
    cheia = dict(mira, brilho=1.0)
    chaves = [(0, {}), (0.1, cheia)]
    for k in range(5):
        t = 0.1 + k * 0.14
        chaves += [(t + 0.05, cheia), (t + 0.065, dict(solta, puxa=-0.45)),
                   (t + 0.085, dict(solta, puxa=0.3)), (t + 0.105, dict(solta, puxa=-0.2)), (t + 0.14, cheia)]
    chaves += [(t, dict(solta, puxa=v)) for t, v in ((0.81, -0.4), (0.835, 0.3), (0.86, -0.22), (0.885, 0.16), (0.91, -0.1), (0.935, 0.05))]
    chaves += [(1, {})]
    return linha_do_tempo("flecha", chaves, 110)


def saidas_da_flecha(ang):
    """Onde a flecha sai do arco, em relacao aos pes."""
    mira, _ = poses_do_arco(ang)
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return (round(18 + mira["md"][0] + 8 * co + c.OX) - 32, round(17 + mira["md"][1] + 8 * se + c.OY) - 69)


def maos_do_tiro(ang):
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return (round(-7 + 8 * co), round(-7 + 9 * se)), (round(8 + 8 * co), round(-6 + 8 * se))


def dois_tiros(ang):
    """Levanta as duas pistolas na direcao do alvo e atira uma, depois a outra."""
    md, me = maos_do_tiro(ang)
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    coice = lambda m: (round(m[0] - 3 * co), round(m[1] - 3 * se))
    mira = dict(md=md, me=me, apontado=float(ang))
    chaves = [(0, {}), (0.18, mira), (0.24, dict(mira, md=coice(md), tiro_f=1.0, incl=-0.06)),
              (0.34, dict(mira, md=coice(md))), (0.46, dict(mira, incl=0.05)),
              (0.54, dict(mira, me=coice(me), tiro_t=1.0, incl=-0.04)), (0.66, dict(mira, me=coice(me))), (0.76, mira), (1, {})]
    return linha_do_tempo("relojoeiro", chaves, 48)


def bocas(ang):
    """Onde ficam os dois canos, em relacao aos pes, para os tiros sairem deles."""
    md, me = maos_do_tiro(ang)
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return [(round(x + m[0] + 13 * co + 2 * se + c.OX) - 32, round(y + m[1] + 13 * se - 2 * co + c.OY) - 69)
            for (x, y), m in (((18, 17), md), ((3, 19), me))]


def mao_do_raio(ang):
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return (round(-6 + 7 * co), round(-6 + 5 * se))


def raio_verde(ang):
    md = mao_do_raio(ang)
    aponta = dict(md=md, haste=float(ang), brilho=1.0, incl=0.08)
    recua = (round(md[0] - 3 * math.cos(math.radians(ang))), round(md[1] - 3 * math.sin(math.radians(ang))))
    chaves = [(0, {}), (0.36, dict(md=recua, haste=float(ang), brilho=0.5, incl=-0.08)), (SOLTA, aponta), (0.76, aponta), (1, {})]
    return linha_do_tempo("jardineira", chaves, 36)


def ponta(h, ang):
    """Onde nasce o disparo, em pixels da celula, no instante em que sai."""
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    if h == "cartomante":
        x, y, incl = -5 + 11 * co + 16 + 5, -10 + 11 * se + 20 - 2, 0.14
    else:
        md = mao_do_raio(ang)
        x, y, incl = 17 + md[0] + 19 * co, 20 + md[1] + 19 * se, 0.08
    x, y = x + c.OX, y + c.OY
    return (round(x + max(0, round((c.OY + 24 - y) * incl))), round(y))


def base_animacoes(h):
    parado = A.parado(h)
    return {"parado": parado, "andar": A.passos(h, "andar"), "correr": A.passos(h, "correr"), "rolar": A.rolar(h),
            "cair": A.cair(h, parado[0])}


def animacoes(h):
    """Devolve {nome: (quadros, segundos, repete)}."""
    base = base_animacoes(h)
    duras = {"parado": (1.32, True), "andar": (0.55, True), "correr": (0.5, True), "rolar": (0.35, False), "cair": (0.9, False)}
    esp = {}
    if h == "carrasco":
        golpe = [(0, {}), (0.38, dict(md=(-9, -5), gume=-140.0, incl=-0.1)), (0.48, dict(md=(-10, -5), gume=-148.0, incl=-0.12)),
                 (0.6, dict(md=(5, 1), gume=32.0, incl=0.26, sobe=-2)), (0.78, dict(md=(5, 2), gume=36.0, incl=0.24, sobe=-2)), (1, {})]
        esp["atacar"] = (linha_do_tempo(h, golpe, 40), 0.75, False)
        executa = [(0, {}), (0.2, dict(md=(-6, -3), gume=-112.0, sobe=-4, incl=-0.06)), (0.42, dict(md=(-9, -2), gume=-124.0, sobe=1, incl=-0.14)),
                   (0.54, dict(md=(-10, -2), gume=-130.0, sobe=1, incl=-0.16)), (0.62, dict(md=(6, 0), gume=28.0, sobe=-3, incl=0.34)),
                   (0.84, dict(md=(6, 0), gume=30.0, sobe=-3, incl=0.32)), (1, {})]
        esp["executar (10% de vida)"] = (linha_do_tempo(h, executa, 56), 1.1, False)
    elif h == "flecha":
        esp["atacar"] = (tiro_arco(0), 1.0, False)
        esp["especial: 5 flechas"] = (rajada_arco(0), 1.8, False)
    elif h == "cartomante":
        esp["atacar"] = (arremesso_carta(0), 0.7, False)
        for cor, nome in enumerate(("verde: cura", "amarela: velocidade", "vermelha: dano", "roxa: paralisa"), 1):
            saca = [(0, {}), (0.18, dict(md=(-6, -2), incl=-0.06)), (0.4, dict(md=(-1, -15), carta=cor, brilho=1.0)),
                    (0.82, dict(md=(-1, -16), carta=cor, brilho=1.0, incl=-0.04)), (1, {})]
            esp["carta " + nome] = (linha_do_tempo(h, saca, 56), 1.2, False)
    elif h == "relojoeiro":
        tiros = [(0, {}), (0.18, dict(md=(3, -5), me=(-2, -2))), (0.24, dict(md=(0, -7), me=(-2, -2), tiro_f=1.0, incl=-0.06)),
                 (0.34, dict(md=(2, -5), me=(8, -4))), (0.46, dict(md=(1, -3), me=(17, -4), incl=0.05)),
                 (0.54, dict(md=(0, -2), me=(15, -7), tiro_t=1.0, incl=-0.04)), (0.66, dict(md=(0, -1), me=(15, -5))), (1, {})]
        esp["atacar (dois tiros)"] = (linha_do_tempo(h, tiros, 48), 0.8, False)
        lanca = [(0, {}), (0.3, dict(md=(-9, -8), bomba=1, sem=True, incl=-0.1)), (0.52, dict(md=(-11, -9), bomba=1, sem=True, incl=-0.13)),
                 (0.64, dict(md=(6, -10), bomba=0, sem=True, incl=0.18)), (0.8, dict(md=(8, -5), sem=True, incl=0.14)), (1, {})]
        esp["especial: relogio do tempo"] = (linha_do_tempo(h, lanca, 52), 1.0, False)
    elif h == "maestro":
        base["parado"] = [q(h, onda=2 * math.pi * i / 24, sobe=-1 if 10 <= i <= 18 else 0, toca=math.sin(4 * math.pi * i / 24) * 0.6) for i in range(24)]

        def tocar(n, forca, pulo, cor):
            return [q(h, onda=i * 0.5, toca=math.sin(i / n * math.pi * 6) * forca, incl=0.08 * math.sin(i / n * math.pi * 2),
                      sobe=round(abs(math.sin(i / n * math.pi * 3)) * pulo), md=(0, -round(math.sin(i / n * math.pi) * pulo)),
                      nota=cor if 2 < i < n - 2 else 0, brilho=(i / n * 2) % 1) for i in range(n)]
        esp["atacar (notas de dano)"] = (tocar(36, 1.0, 1, 1), 0.8, False)
        esp["tocar (acelera o time)"] = (tocar(60, 1.0, 4, 2), 1.3, False)
    elif h == "jardineira":
        esp["atacar (raio verde)"] = (raio_verde(0), 0.7, False)
        planta = [(0, {}), (0.28, dict(md=(-1, -6), brilho=0.6, sobe=1, planta=0.3)), (0.46, dict(md=(2, 3), brilho=1.0, sobe=-4, incl=0.16, planta=1.0)),
                  (0.8, dict(md=(2, 3), brilho=1.0, sobe=-4, incl=0.14, planta=1.0)), (1, {})]
        esp["especial: plantar"] = (linha_do_tempo(h, planta, 56), 1.2, False)
    saida = {nome: (frames, *duras[nome]) for nome, frames in base.items() if nome != "cair"}
    saida.update(esp)
    saida["morte"] = (base["cair"], 0.9, False)
    return saida


def folha_jogo(h):
    """As animacoes com os nomes que o jogo usa: o golpe e cortado em armar (mirar) e soltar (atacar)."""
    an = animacoes(h)
    saida = {nome: an[nome][0] for nome in ("parado", "andar", "correr", "rolar")}
    saida["cair"] = an["morte"][0]

    def corta(quadros, onde, sufixo=""):
        k = round(onde * (len(quadros) - 1))
        saida["mirar" + sufixo], saida["atacar" + sufixo] = quadros[:k], quadros[k:]

    if h == "carrasco":
        corta(an["atacar"][0], 0.52)
        saida["executar"] = an["executar (10% de vida)"][0]
    elif h == "flecha":
        for i, ang in enumerate(ANGULOS):
            corta(tiro_arco(ang), 0.43, str(i))
            saida[f"rajada{i}"] = rajada_arco(ang)
        saida["mirar"], saida["atacar"], saida["rajada"] = saida["mirar3"], saida["atacar3"], saida["rajada3"]
    elif h == "relojoeiro":
        for i, ang in enumerate(ANGULOS):
            corta(dois_tiros(ang), 0.24, str(i))
        saida["mirar"], saida["atacar"] = saida["mirar3"], saida["atacar3"]
        saida["relogio"] = an["especial: relogio do tempo"][0]
    elif h == "maestro":
        corta(an["atacar (notas de dano)"][0], 0.35)
        saida["tocar"] = an["tocar (acelera o time)"][0]
    else:  # cartomante e jardineira miram em qualquer angulo
        golpe = arremesso_carta if h == "cartomante" else raio_verde
        for i, ang in enumerate(ANGULOS):
            corta(golpe(ang), SOLTA, str(i))
        saida["mirar"], saida["atacar"] = saida["mirar3"], saida["atacar3"]
        if h == "cartomante":
            for k, nome in enumerate(("verde: cura", "amarela: velocidade", "vermelha: dano", "roxa: paralisa"), 1):
                saida[f"carta{k}"] = an["carta " + nome][0]
        else:
            saida["plantar"] = an["especial: plantar"][0]
    return saida


# ---------------------------------------------------------------- efeitos (projeteis e plantas)
def tela(w, h):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    return img, ImageDraw.Draw(img)


def efeito_flecha(n=12):
    saida = []
    for i in range(n):
        img, d = tela(48, 20)
        for k in range(5):
            x = 2 + (k * 7 - i * 5) % 22
            d.line([(x, 10 + (k % 3 - 1) * 3), (x + 4, 10 + (k % 3 - 1) * 3)], fill=(255, 228, 140, 150))
        d.line([(12, 10), (40, 10)], fill=MADEIRA, width=1)
        d.polygon([(40, 7), (46, 10), (40, 13)], fill=ACO_L)
        for x in (12, 15):
            d.line([(x - 3, 7), (x, 10), (x - 3, 13)], fill=OURO)
        saida.append(img)
    return saida


def efeito_carta(cor, n=16):
    """A carta voando deitada, com a ponta para onde vai; o jogo gira o desenho para o alvo."""
    saida = []
    claro, escuro = CORES_CARTA[cor]
    for i in range(n):
        img, d = tela(32, 16)
        alto = 3 + round(abs(math.cos(2 * math.pi * i / n)))  # tremula no proprio eixo, sem nunca ficar em pe
        d.rectangle([17, 8 - alto, 30, 8 + alto], fill=escuro)
        d.rectangle([18, 9 - alto, 29, 7 + alto], fill=claro)
        d.point([(23, 7), (22, 8), (23, 8), (24, 8), (23, 9)], fill=escuro if cor == 0 else BRANCO)
        for k, y in enumerate((5, 8, 11)):
            x = 3 + (k * 5 - i) % 7
            d.line([(x, y), (x + 7, y)], fill=claro + (170,))
        saida.append(img)
    return saida


def efeito_bomba(n=132):
    """O especial: um relogio azul abre no chao, os dois ponteiros brancos disparam e ele explode."""
    saida = []
    s = random.Random(4)
    cacos = [(s.uniform(0, 6.28), s.uniform(24, 58), s.choice(((130, 224, 240), (90, 160, 250), BRANCO[:3], (176, 140, 250))))
             for _ in range(48)]
    cx, cy, achata = 64, 48, 0.55

    def oval(d, r, **kw):
        d.ellipse([cx - r, cy - r * achata, cx + r, cy + r * achata], **kw)

    def ponteiro(d, ang, tam, larg, alfa):
        cor = alfa if isinstance(alfa, tuple) else (255, 255, 255, alfa)
        d.line([(cx, cy), (cx + math.cos(ang) * tam, cy + math.sin(ang) * tam * achata)], fill=cor, width=larg)

    for i in range(n):
        img, d = tela(128, 96)
        t = i / (n - 1)
        if t < 0.7:
            abre = min(1, t / 0.09)
            r = 52 * (1 - (1 - abre) ** 3)
            aperta = max(0, (t - 0.55) / 0.15)  # antes de explodir: brilha e treme
            r += math.sin(i * 2.2) * 1.5 * aperta
            oval(d, r, fill=(30, 110, 240, round(150 + 80 * aperta)))
            oval(d, r, outline=(130, 224, 240, 255), width=3)
            oval(d, r * 0.86, outline=(90, 160, 250, 220), width=1)
            for k in range(12):  # marcas das horas
                a = k * math.pi / 6
                de = 0.68 if k % 3 == 0 else 0.76
                d.line([(cx + math.cos(a) * r * de, cy + math.sin(a) * r * achata * de),
                        (cx + math.cos(a) * r * 0.84, cy + math.sin(a) * r * achata * 0.84)],
                       fill=(235, 250, 255, 255), width=2 if k % 3 == 0 else 1)
            giro = max(0, t - 0.07) / 0.63
            a = -math.pi / 2 + giro * giro * 2 * math.pi * 5  # cada vez mais rapido
            if giro > 0.3:  # rastro azul claro do ponteiro comprido
                for k, cor in ((2, (110, 185, 255, 255)), (1, (180, 222, 255, 255))):
                    ponteiro(d, a - k * 0.22 * giro * 2, r * 0.76, 2, cor)
            ponteiro(d, a, r * 0.76, 2, 255)
            ponteiro(d, -math.pi / 2 + (a + math.pi / 2) / 4 + 1.6, r * 0.48, 3, 255)
            oval(d, 3, fill=(255, 255, 255, 255))
        else:
            k = (t - 0.7) / 0.3
            if k < 0.35:
                oval(d, 20 + k * 125, fill=(225, 245, 255, round(245 * (1 - k / 0.35))))
                d.rectangle([cx - 3, 4 + k * 90, cx + 3, cy], fill=(200, 240, 255, round(230 * (1 - k / 0.35))))
            alfa = round(255 * min(1, (1 - k) * 2))
            for a, dist, cor in cacos:
                e = dist * min(1, k * 1.9)
                x = round(cx + math.cos(a) * e)
                y = round(cy + math.sin(a) * e * achata - math.sin(math.pi * min(1, k * 1.3)) * 16 * (dist / 58))
                d.rectangle([x, y, x + 1, y + 1], fill=cor + (alfa,))
            for passo, cor in ((0, (130, 224, 240)), (8, (176, 140, 250))):
                r = 24 + min(1, k * 1.8) * 36 - passo
                oval(d, r, outline=cor + (alfa,), width=2)
        saida.append(img)
    return saida


def efeito_explosao(n=48):
    """O golpe de execucao: um corte branco, o clarao e os pedacos voando."""
    saida = []
    s = random.Random(7)
    cacos = [(s.uniform(0, 6.28), s.uniform(14, 40), s.choice(((190, 34, 40), (122, 16, 32), (236, 70, 50), (255, 170, 60))), s.randint(1, 3))
             for _ in range(46)]
    for i in range(n):
        img, d = tela(96, 72)
        k = i / (n - 1)
        if k < 0.2:
            d.line([(28 + k * 40, 6), (62 + k * 40, 56)], fill=BRANCO, width=4)
            d.line([(36 + k * 40, 8), (64 + k * 40, 50)], fill=(255, 90, 70), width=2)
        if 0.12 < k < 0.4:
            r = (k - 0.12) * 110
            d.ellipse([48 - r, 40 - r * 0.8, 48 + r, 40 + r * 0.8], fill=(255, 200, 90, round(240 * (1 - (k - 0.12) / 0.28))))
        if k > 0.14:
            v = (k - 0.14) / 0.86
            for a, dist, cor, t in cacos:
                e = dist * min(1, v * 2.2)
                x, y = round(48 + math.cos(a) * e), round(min(62, 40 + math.sin(a) * e * 0.7 + v * v * 34))
                d.rectangle([x, y, x + t - 1, y + t - 1], fill=cor + (round(255 * min(1, (1 - k) * 3)),))
        saida.append(img)
    return saida


def nota(d, x, y, cor, dupla):
    d.ellipse([x - 3, y - 1, x, y + 2], fill=cor)
    d.line([(x, y), (x, y - 8)], fill=cor)
    if dupla:
        d.ellipse([x + 3, y - 3, x + 6, y], fill=cor)
        d.line([(x + 6, y - 2), (x + 6, y - 10)], fill=cor)
        d.line([(x, y - 8), (x + 6, y - 10)], fill=cor, width=2)
    else:
        d.line([(x, y - 8), (x + 3, y - 5)], fill=cor, width=2)


def efeito_notas(cores, n=48):
    saida = []
    for i in range(n):
        img, d = tela(64, 48)
        for k in range(5):
            t = ((i / n) + k / 5) % 1
            x = 6 + t * 46
            y = 30 - math.sin(t * math.pi * 3 + k) * 8 - t * 10
            cor = cores[k % len(cores)]
            alfa = round(255 * min(1, t * 6, (1 - t) * 3))
            nota(d, round(x), round(y) + 4, cor + (alfa,), k % 2 == 0)
        saida.append(img)
    return saida


def planta(veneno, n=96):
    """Brota (primeiro terco) e fica balancando, com a aura no chao."""
    saida = []
    for i in range(n):
        img, d = tela(72, 60)
        k = min(1, i / 30)
        cresce = 1 - (1 - k) ** 2
        onda = math.sin(2 * math.pi * max(0, i - 30) / 33)
        aura = (150, 70, 220) if veneno else (90, 220, 130)
        chao = 50
        r = 30 * cresce
        d.ellipse([28, chao - 2, 44, chao + 2], fill=(104, 70, 46))
        caule, claro = ((70, 120, 60), (120, 170, 80)) if veneno else ((62, 140, 70), (142, 206, 92))
        alto = 22 * cresce
        topo = (36 + onda * 2 * cresce, chao - alto)
        d.line([(36, chao), (35 + onda, chao - alto * 0.55), topo], fill=caule, width=3)
        for lado, h_ in ((-1, 0.3), (1, 0.45)):
            x, y = 36, chao - alto * h_
            d.polygon([(x, y), (x + lado * 11 * cresce, y - 5 * cresce), (x + lado * 14 * cresce, y - 1), (x + lado * 7 * cresce, y + 2)], fill=caule)
            d.line([(x, y), (x + lado * 11 * cresce, y - 3 * cresce)], fill=claro)
        tx, ty = topo
        if veneno:  # boca carnivora roxa com dentes e bolhas
            abre = 3 + onda * 2
            d.pieslice([tx - 10 * k, ty - 10 * k - abre, tx + 10 * k, ty + 10 * k - abre], 180, 360, fill=(132, 50, 170))
            d.pieslice([tx - 10 * k, ty - 10 * k + abre, tx + 10 * k, ty + 10 * k + abre], 0, 180, fill=(96, 32, 134))
            for x in range(-7, 8, 4):
                d.polygon([(tx + x * k, ty - abre), (tx + x * k + 1, ty - abre + 3 * k), (tx + x * k + 2, ty - abre)], fill=BRANCO)
                d.polygon([(tx + x * k, ty + abre), (tx + x * k + 1, ty + abre - 3 * k), (tx + x * k + 2, ty + abre)], fill=(220, 214, 200))
            if k >= 1:
                for x in (-5, 2, 6):
                    d.point([(tx + x, ty - abre - 6)], fill=(214, 150, 250))
        else:  # flor grande que abre
            for j in range(8):
                a = j * math.pi / 4 + onda * 0.12
                px_, py_ = tx + math.cos(a) * 7 * cresce, ty + math.sin(a) * 6 * cresce
                d.ellipse([px_ - 3 * k, py_ - 3 * k, px_ + 3 * k, py_ + 3 * k], fill=(246, 122, 160) if j % 2 else (255, 170, 196))
            d.ellipse([tx - 3 * k, ty - 3 * k, tx + 3 * k, ty + 3 * k], fill=(252, 214, 80))
        if k >= 1:  # particulas subindo
            for j in range(6):
                t = ((i - 30) / 33 + j / 6) % 1
                x, y = 36 + math.cos(j * 2.1) * 24, chao - 2 - t * 28
                cor = (190, 110, 245) if veneno else (170, 255, 180)
                alfa = round(255 * (1 - t))
                if veneno:
                    d.ellipse([x - 1, y - 1, x + 1, y + 1], fill=cor + (alfa,))
                else:
                    d.line([(x - 1, y), (x + 1, y)], fill=cor + (alfa,))
                    d.line([(x, y - 1), (x, y + 1)], fill=cor + (alfa,))
        saida.append(img)
    return saida


def folha_efeitos():
    """Junta os efeitos aprovados numa folha so: {nome: [x, y, largura, altura, quadros, colunas]}."""
    lista = {"relogio": efeito_bomba(), "explosao": efeito_explosao(), "cura": planta(False), "veneno": planta(True),
             "notas": efeito_notas(((255, 222, 60), (90, 224, 255))), "flecha": efeito_flecha()}
    for k, nome in enumerate(("carta", "carta_verde", "carta_amarela", "carta_vermelha", "carta_roxa")):
        lista[nome] = efeito_carta(k)
    atlas, blocos, y, total = {}, [], 0, 2048
    for nome, quadros in lista.items():
        w, h = quadros[0].size
        colunas = total // w
        atlas[nome] = [0, y, w, h, len(quadros), colunas]
        blocos += [(q, (i % colunas) * w, y + (i // colunas) * h) for i, q in enumerate(quadros)]
        y += ((len(quadros) - 1) // colunas + 1) * h
    folha = Image.new("RGBA", (total, y))
    for q, x, yy in blocos:
        folha.paste(q.convert("RGBA"), (x, yy))
    return folha, atlas


def efeitos(h):
    """{nome: (quadros, segundos, repete)}"""
    if h == "carrasco":
        return {"execucao: o inimigo explode": (efeito_explosao(), 1.0, False)}
    if h == "flecha":
        return {"flecha": (efeito_flecha(), 0.3, True)}
    if h == "cartomante":
        return {nome: (efeito_carta(k), 0.45, True) for k, nome in enumerate(("carta comum", "verde", "amarela", "vermelha", "roxa"))}
    if h == "relojoeiro":
        return {"o relogio abre no chao, os ponteiros disparam e explode": (efeito_bomba(), 2.2, False)}
    if h == "maestro":
        return {"notas de dano": (efeito_notas(((236, 62, 66), (255, 140, 60))), 1.2, True),
                "notas de velocidade": (efeito_notas(((252, 204, 50), (90, 220, 200))), 1.2, True)}
    if h == "jardineira":
        return {"planta de cura": (planta(False), 2.4, False), "planta venenosa": (planta(True), 2.4, False)}
    return {}
