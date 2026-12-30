"""Conceito do Nox, o que copia especiais. Mesma base da Geada. Ainda nao esta no jogo."""
import math
import clones as c

POSE, clone = c.POSE, c.clone


def nox():
    """Manto e capuz da Geada em roxo escuro; visor com espinhos cobrindo os olhos, orbe de eco e cristais."""
    roxo, roxo_s = (72, 48, 122), (46, 30, 86)
    fio, fio_s = (212, 168, 76), (150, 112, 50)
    escuro, noite = (26, 18, 48), (18, 12, 32)
    cristal, cristal_s, cristal_l = (146, 112, 242), (90, 64, 180), (220, 210, 255)

    def forro(p):  # o lado de dentro do manto, atras das pernas
        chao = 45 + POSE["sobe"]
        p.poli((36, 24, 66), (6, 21), (10, 21), (14, chao), (2, chao))

    def capuz(p):
        p.ret(roxo, 6, 0, 11, 7)
        p.px(roxo, (7, -1), (8, -1), (9, -1), (5, 2), (5, 3), (5, 4), (5, 5))
        p.ret(escuro, 8, 2, 11, 6)
        p.ret(roxo_s, 5, 6, 6, 8)
        p.px((0, 0, 0, 0), (6, 0), (11, 0), (11, 7))
        for base, ponta in (((6, 1), (2, -2)), ((7, 0), (5, -5)), ((9, -1), (9, -6)), ((10, 0), (13, -4))):  # espinhos
            p.poli(noite, (base[0] - 1, base[1]), ponta, (base[0] + 1, base[1]))
            p.px(roxo, ponta)
        p.ret(noite, 7, 1, 12, 3)  # visor que tampa a visao
        p.linha(fio, 1, (7, 4), (12, 4))
        p.px(cristal_l, (10, 2))
        p.px(cristal, (9, 2), (11, 2), (10, 1))

    def veste(p):  # o mesmo manto da Geada: barra ondula ao andar e a gola cobre meio rosto
        andando = POSE["modo"] != "parado"
        giro = 2 * math.pi * POSE["fase"] if andando else POSE["onda"]
        vai = math.sin(giro) * (2 if andando else 0.6)
        chao = 47 + POSE["sobe"]
        xs = (-2, 0, 3, 8, 13, 16, 19)
        barra = [(x + round(vai * (0.5 if 2 < x < 14 else 1)), chao - (round(1.6 * max(0, math.sin(giro + x * 0.8))) if andando else 0)) for x in xs]
        # manto aberto na frente, da faixa para baixo: duas abas que deixam ver as pernas
        abre = round(vai * 0.5)
        esq, dire = (3 + abre, chao - 1), (13 + abre, chao - 1)
        p.poli(roxo, (4, 9), (12, 9), (13, 22), barra[6], barra[5], dire, (9, 22), (7, 22), esq, barra[2], barra[1], barra[0], (3, 22))
        p.poli(roxo_s, (4, 9), (6, 9), (5, 24), barra[1], barra[0], (3, 22))
        for k in (1, 5):  # dobras das abas
            p.linha(roxo_s, 1, (5 if k == 1 else 12, 25), (barra[k][0] + 1, barra[k][1] - 1))
        p.linha(fio, 1, (8, 10), (8, 20))
        p.linha(fio, 1, (7, 23), esq)  # bordas douradas da abertura
        p.linha(fio, 1, (9, 23), dire)
        p.ret(escuro, 4, 21, 12, 22)
        p.px(cristal, (8, 21), (8, 22))
        for a_, b_ in zip((barra[0], barra[1], barra[2]), (barra[1], barra[2], esq)):
            p.linha(fio_s, 1, a_, b_)
        for a_, b_ in zip((dire, barra[5]), (barra[5], barra[6])):
            p.linha(fio_s, 1, a_, b_)
        p.poli(roxo, (4, 5), (12, 5), (13, 10), (8, 12), (3, 10))  # gola alta
        p.linha(fio, 1, (4, 5), (12, 5))

    return clone((roxo, roxo_s), calca=((92, 80, 128), (62, 52, 94)), bota=((44, 30, 70), fio), luva=(noite, escuro),
                 maos=((3, 21), (16, 17)), dobras=((-1, 0), (0, 2)), atras=forro, detalhe=veste, cabeca=capuz)
