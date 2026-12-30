"""Conceito do Colmeia, o apicultor. Mesma base do Rebite. Ainda nao esta no jogo."""
import math
import clones as c

POSE, clone = c.POSE, c.clone


def colmeia():
    """Macacao amarelo quadradao, chapeu com tela, luvas, caixa de abelhas nas costas e fumegador."""
    amarelo, amarelo_s, amarelo_l = (236, 190, 48), (184, 136, 30), (252, 222, 104)
    couro, couro_s = (122, 82, 48), (84, 54, 32)
    madeira, madeira_s = (170, 116, 62), (116, 76, 42)
    tela, fio = (58, 52, 46), (132, 124, 110)
    metal, metal_s = (168, 174, 182), (106, 114, 124)
    preto, asa = (38, 30, 24), (232, 244, 250)

    def caixa(p):  # a colmeia nas costas
        p.ret(madeira, -1, 9, 4, 20)
        p.ret(madeira_s, -1, 13, 4, 13)
        p.ret(madeira_s, -1, 17, 4, 17)
        p.ret(couro_s, -2, 8, 5, 9)
        p.ret(preto, 0, 18, 1, 18)

    def macacao(p):  # gola, ziper, bolso e cinto
        p.ret(amarelo_s, 5, 8, 11, 9)
        p.linha(amarelo_s, 1, (8, 10), (8, 19))
        p.ret(amarelo_l, 9, 12, 11, 14)
        p.px(preto, (10, 13))
        p.ret(couro, 3, 20, 13, 21)
        p.px(amarelo_l, (8, 20))
        p.linha(couro_s, 1, (5, 9), (4, 19))  # alca da caixa

    def chapeu(p):  # aba larga, copa quadrada e a tela na frente do rosto
        p.ret(amarelo, 5, -4, 12, -1)
        p.ret(amarelo_l, 6, -4, 11, -4)
        p.ret(couro, 5, -1, 12, -1)
        p.ret(amarelo, 2, 0, 15, 0)
        p.ret(amarelo_s, 2, 1, 15, 1)
        p.ret(tela, 4, 2, 13, 8)
        for y in (3, 5, 7):
            for x in (5, 7, 9, 11, 13):
                p.px(fio, (x, y))
        p.px((255, 232, 160), (9, 4), (11, 4))  # olhos atras da tela
        p.linha(amarelo_s, 1, (4, 2), (4, 8))
        p.linha(amarelo_s, 1, (4, 8), (13, 8))

    def fumegador(p):
        p.ret(metal, 15, 18, 19, 23)
        p.ret(metal_s, 15, 18, 15, 23)
        p.poli(metal_s, (16, 17), (19, 14), (21, 15), (19, 17))
        p.ret(couro, 13, 20, 14, 23)
        t = POSE["onda"]
        p.px((206, 200, 190), (21, 12 + round(math.sin(t))), (23, 10), (22 + round(math.cos(t)), 8))

    def abelha(p, x, y):
        p.px(asa, (x, y - 1), (x + 1, y - 2))
        p.ret(amarelo_l, x - 1, y, x + 1, y + 1)
        p.px(preto, (x, y), (x, y + 1), (x + 2, y))

    def na_frente(p):
        fumegador(p)
        t = POSE["onda"] * 2
        for k, (x, y) in enumerate(((19, 2), (-4, 4), (22, 26), (-6, 24), (16, -7))):
            abelha(p, x + round(math.cos(t + k * 1.7) * 2), y + round(math.sin(t * 1.3 + k * 2.3) * 2))

    return clone((amarelo, amarelo_s), peito=(amarelo, amarelo_s), calca=(amarelo, amarelo_s), bota=(couro, couro_s),
                 luva=(couro, couro_s), manga=(amarelo, amarelo_s), maos=((3, 21), (15, 19)),
                 atras=caixa, detalhe=macacao, cabeca=chapeu, frente=na_frente, larg=6, grosso=3)
