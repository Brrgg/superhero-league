"""Gepeto, o mestre de marionetes: atira de revolver e controla um inimigo por fios que descem do ceu."""
import math

import clones as c

POSE, clone = c.POSE, c.clone


def mestre():
    """Cartola, casaca vinho de cauda, luvas brancas e a cruzeta de madeira na mao."""
    vinho, vinho_s = (128, 34, 62), (86, 20, 44)
    preto, preto_s = (44, 36, 50), (28, 22, 34)
    ouro, luva, luva_s = (222, 180, 74), (236, 234, 228), (188, 184, 178)
    madeira, madeira_s = (170, 116, 62), (116, 76, 42)

    def cauda(p):  # as duas pontas da casaca
        v = round(POSE["vento"] * 2 + math.sin(POSE["onda"]))
        p.poli(vinho_s, (4, 18), (9, 19), (7, 33), (4 - v, 31), (0 - v, 35), (2, 24))

    def casaca(p):  # peito da camisa, gravata, botoes e cinto
        p.poli((236, 234, 228), (7, 9), (11, 9), (9, 16))
        p.px(preto_s, (8, 9), (9, 10), (10, 9), (9, 11))
        p.linha(ouro, 1, (6, 9), (8, 17))
        p.px(ouro, (10, 17), (10, 19))
        p.ret(preto, 4, 21, 12, 22)

    def cartola(p):  # cartola pequena, do tamanho da cabeca
        p.ret(preto, 6, -2, 10, 0)
        p.ret(preto_s, 6, -2, 6, 0)
        p.ret(vinho, 6, 0, 10, 0)
        p.ret(preto, 5, 1, 11, 1)

    canal = c.POSE.get("canal", 0)
    pele, pele_s = c.c_pele if hasattr(c, "c_pele") else ((222, 168, 128), (180, 128, 96))

    def palma(p, x, y):  # mao aberta virada para cima
        p.ret(luva, x - 2, y, x + 3, y)
        p.px(luva_s, (x - 1, y + 1), (x, y + 1), (x + 1, y + 1), (x + 2, y + 1))
        p.px(luva, (x - 2, y - 1), (x, y - 2), (x + 2, y - 2), (x + 3, y - 1))

    def revolver(p):  # revolver na mao da frente
        if canal:
            return palma(p, 15, 19)
        aco, aco_s, brilho = (150, 156, 172), (82, 86, 104), (228, 232, 242)
        theta = c.POSE.get("theta")
        if theta is not None:  # mirando: a arma gira em volta da mao (negativo aponta para cima)
            t = math.radians(theta)

            def r(*pts):
                return [(round(14 + x * math.cos(t) - y * math.sin(t)), round(20 + x * math.sin(t) + y * math.cos(t))) for x, y in pts]

            p.linha(madeira_s, 2, *r((0, 3), (1, 0)))
            p.linha(aco_s, 4, *r((1, -2), (5, -2)))
            p.linha(aco, 2, *r((5, -2), (10, -2)))
            p.linha(brilho, 1, *r((2, -3), (10, -3)))
            p.px(aco_s, *r((10, -4), (1, -4), (3, 1)))
            p.px(pele, *r((0, 0), (1, 0), (0, 1)))
            return
        p.linha(madeira_s, 2, (14, 23), (15, 20))  # coronha
        p.px(madeira, (14, 21))
        p.ret(aco_s, 16, 17, 19, 20)  # tambor
        p.px(aco, (17, 18), (18, 18))
        k = c.POSE.get("coice", 0)  # no coice a boca do cano sobe
        p.poli(aco, (20, 17), (24, 17 - k), (24, 18 - k), (20, 18))  # cano
        p.linha(brilho, 1, (17, 17), (20, 17), (24, 17 - k))
        p.px(aco_s, (24, 16 - k), (15, 16), (16, 16), (17, 21))  # mira, cao e gatilho

    def outra_mao(p):
        if canal:
            palma(p, 3, 19)

    def cabeca_(p):
        cartola(p)
        if canal:  # olhar no ceu: os olhos sobem um pixel
            p.px(pele, (8, 4), (10, 4))
            p.px((48, 32, 28), (8, 3), (10, 3))

    return clone((vinho, vinho_s), calca=(preto, preto_s), bota=(preto_s, preto), luva=(luva, luva_s),
                 maos=((3, 20), (14, 20)), dobras=((-1, 0), (1, 1)), atras=cauda, detalhe=casaca, cabeca=cabeca_, frente=revolver, outra=outra_mao)
