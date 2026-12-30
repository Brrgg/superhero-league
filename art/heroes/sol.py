"""Conceito da Sol, que cria zonas de fogo. Mesma base da Nebula. Ainda nao esta no jogo."""
import math
import clones as c

POSE, clone = c.POSE, c.clone


def sol():
    """Mulher feita de fogo: corpo vermelho incandescente, cabelo longo dourado em labaredas."""
    pele, sombra = (214, 66, 34), (160, 38, 26)
    brasa, laranja = (120, 22, 22), (244, 122, 26)
    ouro, ouro_l, ouro_s = (255, 190, 40), (255, 236, 130), (240, 134, 20)

    def lingua(p, cor, base, ponta, larg):  # labareda: base larga, ponta fina
        dx, dy = ponta[0] - base[0], ponta[1] - base[1]
        n = math.hypot(dx, dy) or 1
        nx, ny = -dy / n * larg, dx / n * larg
        meio = (base[0] + dx * 0.55 + nx * 0.5, base[1] + dy * 0.55 + ny * 0.5)
        p.poli(cor, (base[0] + nx, base[1] + ny), meio, ponta, (base[0] - nx, base[1] - ny))

    def cabelo_atras(p):  # uma peca so, fina: sai da cabeca e escorre em S ate a cintura, ondulando devagar
        t = POSE["onda"]
        v = POSE["vento"] * 3
        # (x, y) e quanto balanca (a ponta mexe mais que a raiz)
        fora = ((10, -1, 0), (8, -2, 0.2), (5, -2, 0.3), (3, 0, 0.5), (2, 3, 0.7), (2, 7, 0.9), (2, 11, 1.1), (1, 14, 1.3), (-1, 17, 1.6), (-3, 20, 2))
        dentro = ((1, 18, 1.5), (4, 15, 1.1), (5, 11, 0.8), (5, 7, 0.6), (6, 4, 0.3), (7, 2, 0))

        def mexe(x, y, peso):
            return (x + math.sin(t - y * 0.25) * peso * 0.8 - v * peso / 3, y)

        p.poli(ouro_s, *[mexe(*q) for q in fora + dentro])
        p.poli(ouro, *[mexe(x + 1, y, m) for x, y, m in fora[1:8]], *[mexe(*q) for q in dentro[1:]])
        p.linha(ouro_l, 1, *[mexe(x + 2, y, m) for x, y, m in fora[2:7]])
        p.linha(ouro_s, 1, mexe(5, 3, 0.5), mexe(4, 8, 0.8), mexe(3, 13, 1.1), mexe(0, 17, 1.6))  # um veio que separa as mechas

    def torso(p):  # o mesmo corpo da Nebula, com veios de fogo por cima
        p.ret(pele, 7, 7, 9, 9)
        p.poli(pele, (5, 9), (11, 9), (13, 11), (12, 14), (10, 17), (11, 19), (13, 22), (11, 24), (9, 27), (7, 27), (5, 24), (3, 22), (5, 19), (6, 17), (4, 14), (3, 11))
        p.ret(pele, 2, 9, 4, 11)
        p.ret(pele, 12, 9, 14, 11)
        p.linha(laranja, 1, (5, 12), (7, 13), (8, 16), (7, 20), (9, 24))
        p.linha(laranja, 1, (11, 12), (9, 13), (8, 16))
        p.linha(brasa, 1, (4, 14), (6, 17), (5, 20))
        p.px(ouro, (8, 14), (8, 15), (7, 20), (10, 22))
        p.px(ouro_l, (8, 11))

    def cabeca(p):  # rosto em brasa, olhos claros e a franja baixa jogada para tras
        p.poli(ouro_s, (5, 4), (5, 0), (7, -2), (10, -2), (12, 0), (12, 1), (9, 0), (7, 1), (6, 4))
        p.linha(ouro, 1, (6, 0), (8, -1), (11, -1))
        p.px(ouro_l, (8, -1), (9, -1))
        p.px(ouro_l, (9, 3), (11, 3))

    def fogo_na_mao(p, x, y, fase):
        t = POSE["onda"] * 3 + fase
        p.poli(laranja, (x - 2, y + 1), (x - 2, y - 2), (x, y - 1), (x + round(math.sin(t)), y - 6), (x + 2, y - 1), (x + 2, y + 1), (x, y + 2))
        p.poli(ouro, (x - 1, y), (x, y - 3), (x + 1, y), (x, y + 1))
        p.px(ouro_l, (x, y))

    def na_frente(p):
        fogo_na_mao(p, 15, 19, 0)

    def na_outra(p):
        fogo_na_mao(p, 3, 20, 2)

    if POSE["modo"] != "chao":
        POSE["modo"] = "voo"
    corpo = clone((pele, sombra), calca=(pele, sombra), bota=(brasa, laranja), cabelo=(ouro, ouro_s), pele=(pele, sombra), olho=ouro_l,
                 manga=(pele, sombra), maos=((3, 20), (14, 19)), dobras=((-1, 0), (2, 0)),
                 corpo_proprio=torso, atras=cabelo_atras, cabeca=cabeca, frente=na_frente, outra=na_outra, grosso=1)
    img = c.Image.new("RGBA", corpo.size, (0, 0, 0, 0))
    img.alpha_composite(corpo, (0, 0), (0, 5 + round(math.sin(POSE["onda"]))))  # paira acima do chao
    return img
