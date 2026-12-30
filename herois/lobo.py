"""Conceito do cacador Kyrion: gasta a propria vida para bater mais forte. Ainda nao esta no jogo."""
import math
import clones as c

POSE, clone = c.POSE, c.clone


def lobo():
    """Pele vermelha, couro de lobo cinza na cabeca e nas costas, tanga de couro e katana."""
    pele, sombra = (196, 62, 48), (138, 38, 34)
    pelo, pelo_s, pelo_l = (138, 138, 150), (90, 90, 106), (190, 190, 198)
    couro, couro_s = (128, 84, 48), (86, 54, 32)
    preto, osso = (34, 28, 30), (236, 228, 206)
    aco, aco_s, fio = (196, 206, 220), (120, 132, 154), (250, 252, 255)

    def pelagem(p):  # o couro do lobo descendo pelas costas, com o rabo na ponta
        v = round(POSE["vento"] * 3 + math.sin(POSE["onda"]))
        p.poli(pelo_s, (5, 6), (10, 7), (8, 20), (5 - v, 29), (3 - v, 26), (1 - v, 30), (0 - v, 24), (-3 - v, 26), (0, 14), (2, 9))
        p.poli(pelo, (5, 8), (9, 9), (6, 19), (3 - v, 25), (1 - v, 22), (2, 12))
        p.poli(pelo_s, (1 - v, 26), (-3 - v, 31), (-7 - v, 33), (-5 - v, 29), (-1 - v, 25))
        p.px(pelo_l, (-6 - v, 32), (-5 - v, 31), (-6 - v, 33))

    def tronco(p):  # peito nu, faixas de couro e tanga
        p.linha(couro, 2, (4, 9), (12, 20))
        p.px(osso, (6, 11), (8, 14), (10, 17))  # colar de presas
        p.ret(couro, 3, 21, 13, 23)
        p.ret(preto, 7, 21, 9, 23)
        p.poli(couro, (4, 23), (12, 23), (11, 29), (9, 27), (8, 31), (6, 27), (4, 28))
        p.linha(couro_s, 1, (8, 24), (8, 29))
        p.poli(pelo, (1, 8), (7, 7), (6, 11), (4, 10), (3, 13), (1, 11))  # ombreira de pelo
        p.px(pelo_l, (2, 9), (4, 8), (5, 9))

    def cabeca(p):  # capuz de lobo justo na cabeca: orelhas curtas, focinho curto e presas na testa
        p.poli(pelo, (5, 5), (5, 1), (7, -1), (11, -1), (13, 1), (15, 2), (15, 3), (12, 3), (7, 3), (6, 7), (5, 7))
        p.poli(pelo, (6, 0), (6, -4), (8, -1))  # orelha de tras
        p.poli(pelo, (10, -1), (12, -4), (12, 0))
        p.px(sombra, (7, -2), (11, -2))
        p.linha(pelo_l, 1, (7, 0), (11, 0))
        p.linha(pelo_s, 1, (6, 2), (6, 6))
        p.ret(pelo_l, 13, 2, 14, 2)
        p.px(preto, (15, 2))
        p.px((250, 196, 60), (11, 1))  # olho do lobo
        p.px(osso, (12, 4))
        p.ret(pele, 7, 4, 12, 7)  # rosto limpo sob o capuz
        p.ret(sombra, 7, 4, 12, 4)
        p.linha(sombra, 1, (10, 7), (11, 7))  # boca
        p.px(preto, (9, 5), (11, 5))  # duas bolinhas pretas

    sangue = c.POSE.get("sangue", 0)
    modo_k = c.POSE.get("arma_k")  # ritual: "alto", "gira" ou "dentro" (lamina virada para a barriga)
    crava = c.POSE.get("crava", 0)  # quanto da lamina esta enfiada (0 a 1)
    if sangue:
        aco, aco_s, fio = (206, 40, 46), (128, 14, 30), (255, 104, 90)

    def katana(p):  # lamina longa e curva saindo da mao da frente
        ouro = (214, 168, 60)
        if modo_k == "alto":  # erguida com as duas maos, ponta para o ceu
            p.linha(preto, 2, (15, 18), (15, 25))
            p.px(osso, (15, 24))
            p.ret(ouro, 13, 17, 18, 18)
            p.poli(aco, (14, 16), (15, 9), (17, 4), (20, 1), (19, 6), (17, 11), (17, 16))
            p.linha(aco_s, 1, (17, 16), (17, 11), (19, 6), (20, 1))
            p.linha(fio, 1, (14, 15), (15, 9), (17, 4), (20, 1))
            p.ret(pele, 14, 19, 16, 20)
            p.ret(pele, 14, 22, 16, 23)
            return
        if modo_k == "gira":  # virando por cima da cabeca
            p.linha(preto, 2, (16, 19), (23, 19))
            p.ret(ouro, 14, 17, 15, 21)
            p.poli(aco, (13, 18), (5, 17), (-2, 15), (-7, 12), (-3, 17), (4, 20), (13, 20))
            p.linha(fio, 1, (13, 18), (5, 17), (-2, 15), (-7, 12))
            p.ret(pele, 17, 18, 18, 20)
            p.ret(pele, 20, 18, 21, 20)
            return
        if modo_k == "dentro":  # ponta virada para a propria barriga; o que entrou some
            ate = max(1, 11 - round(c.POSE["md"][0]))
            p.linha(preto, 2, (16, 19), (23, 19))
            p.px(osso, (22, 19))
            p.ret(ouro, 15, 17, 16, 21)
            p.linha(aco, 2, (ate, 19), (14, 19))
            p.linha(fio, 1, (ate, 18), (14, 18))
            p.ret(pele, 17, 18, 18, 20)
            p.ret(pele, 20, 18, 21, 20)
            if crava > 0:  # ferida
                v = (206, 30, 40)
                p.ret(v, ate - 1, 17, ate, 21)
                p.px(v, (ate + 1, 21), (ate, 23), (ate - 1, 25))
                if crava > 0.8:
                    p.px(v, (ate - 2, 17), (ate + 2, 22), (ate, 27), (ate + 1, 30))
            return
        p.linha(preto, 2, (11, 23), (15, 19))  # cabo
        p.px(osso, (12, 22), (14, 20))
        p.ret((214, 168, 60), 15, 17, 18, 18)
        p.poli(aco, (16, 17), (21, 12), (26, 6), (29, -1), (29, 3), (26, 9), (21, 15), (18, 18))
        p.linha(aco_s, 1, (18, 18), (21, 15), (26, 9), (29, 3))
        p.linha(fio, 1, (17, 16), (21, 12), (26, 6), (29, -1))
        p.ret(pele, 13, 19, 16, 21)
        if sangue:  # pingando
            p.px((206, 40, 46), (27, 9), (24, 13), (21, 18))

    return clone((pele, sombra), calca=(pele, sombra), bota=(couro, couro_s), cabelo=(pelo, pelo_s), pele=(pele, sombra),
                 manga=(pele, sombra), maos=((3, 21), (15, 20)), dobras=((-1, 0), (1, 1)),
                 atras=pelagem, detalhe=tronco, cabeca=cabeca, frente=katana, grosso=1)
