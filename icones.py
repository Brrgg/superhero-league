"""Icones de habilidade em pixel art: uma linha por heroi, colunas passiva / auto-ataque / especial.
Cada icone e um quadrado 28x28 de moldura prateada, nas cores do heroi. Gera icones.png."""
import math

from PIL import Image, ImageDraw

LADO = 28
# fundo, meio, claro (tema de cada heroi)
TEMAS = {
    "espingarda": ((74, 34, 20), (214, 112, 40), (255, 214, 120)),
    "baluarte": ((18, 62, 44), (64, 150, 92), (240, 204, 80)),
    "colosso": ((70, 28, 24), (196, 92, 62), (246, 190, 150)),
    "abissal": ((38, 18, 58), (128, 76, 168), (206, 164, 240)),
    "cerne": ((46, 32, 18), (140, 98, 52), (132, 208, 80)),
    "zenite": ((8, 52, 68), (32, 150, 166), (250, 214, 70)),
    "bigorna": ((52, 30, 18), (222, 112, 36), (170, 214, 236)),
    "vulto": ((28, 16, 44), (132, 62, 190), (226, 184, 255)),
    "estalo": ((16, 26, 66), (50, 96, 196), (255, 222, 50)),
    "prisma": ((70, 14, 52), (218, 62, 140), (110, 236, 240)),
    "rebite": ((16, 46, 46), (60, 146, 134), (250, 190, 70)),
    "brasa": ((60, 14, 8), (226, 84, 24), (255, 216, 70)),
    "geada": ((12, 34, 74), (66, 140, 204), (206, 244, 255)),
    "aurora": ((98, 22, 40), (224, 172, 64), (255, 244, 190)),
    "yara": ((28, 48, 24), (96, 146, 62), (240, 186, 60)),
    "zeus": ((20, 34, 84), (94, 168, 244), (255, 230, 80)),
    "nebula": ((34, 12, 52), (150, 70, 200), (255, 90, 160)),
    "mariposa": ((40, 24, 60), (136, 110, 180), (224, 204, 248)),
    "colmeia": ((52, 36, 6), (222, 170, 40), (255, 234, 140)),
    "sol": ((70, 12, 8), (214, 66, 34), (255, 190, 40)),
    "nox": ((22, 12, 44), (112, 80, 208), (220, 210, 255)),
    "gepeto": ((66, 16, 34), (150, 102, 56), (232, 188, 122)),
    "kyrion": ((44, 20, 18), (196, 62, 48), (236, 228, 206)),
    "murion": ((40, 30, 66), (30, 150, 240), (232, 40, 80)),
    "moon": ((12, 22, 46), (0, 172, 255), (236, 240, 255)),
    "carrasco": ((34, 10, 14), (190, 42, 46), (214, 220, 230)),
    "flecha": ((16, 44, 30), (60, 160, 90), (246, 220, 140)),
    "cartomante": ((46, 14, 54), (168, 62, 196), (252, 214, 90)),
    "relojoeiro": ((10, 26, 70), (44, 124, 232), (176, 236, 248)),
    "maestro": ((62, 20, 12), (206, 112, 40), (255, 226, 90)),
    "jardineira": ((20, 46, 22), (72, 168, 74), (250, 170, 200)),
}
ORDEM = list(TEMAS)
BRANCO = (255, 255, 255)
CONTORNO = (16, 12, 16)


class D:
    def __init__(self, tema):
        self.f, self.m, self.c = tema
        self.im = Image.new("RGBA", (LADO, LADO))
        self.d = ImageDraw.Draw(self.im)

    def p(self, cor, *pts):
        self.d.polygon(pts, fill=cor)

    def l(self, cor, larg, *pts):
        self.d.line(pts, fill=cor, width=larg)

    def o(self, cor, x, y, rx, ry=None):
        ry = rx if ry is None else ry
        self.d.ellipse((x - rx, y - ry, x + rx, y + ry), fill=cor)

    def anel(self, cor, x, y, rx, ry=None, larg=1):
        ry = rx if ry is None else ry
        self.d.ellipse((x - rx, y - ry, x + rx, y + ry), outline=cor, width=larg)

    def r(self, cor, x0, y0, x1, y1):
        self.d.rectangle((x0, y0, x1, y1), fill=cor)

    def px(self, cor, *pts):
        for q in pts:
            self.d.point(q, fill=cor)

    def raios(self, cor, x, y, de, ate, n, giro=0.0, larg=1):
        for i in range(n):
            a = giro + i * math.tau / n
            self.l(cor, larg, (x + math.cos(a) * de, y + math.sin(a) * de), (x + math.cos(a) * ate, y + math.sin(a) * ate))


# ---------------- pecas que se repetem ----------------
def escudo(d, x, y, cor, borda, meio=BRANCO):
    d.p(borda, (x - 6, y - 7), (x + 6, y - 7), (x + 6, y + 1), (x, y + 8), (x - 6, y + 1))
    d.p(cor, (x - 4, y - 5), (x + 4, y - 5), (x + 4, y), (x, y + 5), (x - 4, y))
    d.l(meio, 2, (x, y - 4), (x, y + 3))
    d.l(meio, 1, (x - 3, y - 2), (x + 3, y - 2))


def punho(d, x, y, cor, luz):
    d.r(cor, x - 5, y - 4, x + 3, y + 4)
    d.r(cor, x + 4, y - 3, x + 4, y + 3)
    for dy in (-3, -1, 1, 3):
        d.r(luz, x + 1, y + dy, x + 3, y + dy)
    d.r(luz, x - 4, y - 4, x, y - 3)
    d.r(cor, x - 8, y - 2, x - 6, y + 3)


def gota(d, x, y, r, cor, luz):
    d.o(cor, x, y, r)
    d.p(cor, (x - r, y), (x, y - r * 2), (x + r, y))
    d.px(luz, (x - 1, y - 1), (x - 2, y))


def chama(d, x, y, fora, dentro):
    d.p(fora, (x - 6, y + 2), (x - 4, y - 4), (x - 2, y - 1), (x, y - 9), (x + 3, y - 2), (x + 5, y - 5), (x + 6, y + 2), (x + 3, y + 7), (x - 3, y + 7))
    d.p(dentro, (x - 3, y + 3), (x, y - 3), (x + 3, y + 3), (x + 1, y + 6), (x - 1, y + 6))


def floco(d, x, y, r, cor, ponta):
    d.raios(cor, x, y, 0, r, 6, -math.pi / 2)
    for i in range(6):
        a = -math.pi / 2 + i * math.tau / 6
        cx, cy = x + math.cos(a) * r * 0.65, y + math.sin(a) * r * 0.65
        for b in (-0.8, 0.8):
            d.l(ponta, 1, (cx, cy), (cx + math.cos(a + b) * 3, cy + math.sin(a + b) * 3))


def relampago(d, x, y, cor, luz):
    d.p(cor, (x + 2, y - 10), (x - 5, y + 1), (x - 1, y + 1), (x - 3, y + 10), (x + 6, y - 2), (x + 1, y - 2), (x + 5, y - 10))
    d.l(luz, 1, (x + 2, y - 8), (x - 2, y - 1), (x + 1, y - 1), (x - 1, y + 5))


def alvo(d, x, y, r, cor):
    d.anel(cor, x, y, r)
    d.raios(cor, x, y, r - 2, r + 2, 4)


def cabecinha(d, x, y, cor):
    d.o(cor, x, y - 2, 2)
    d.r(cor, x - 3, y + 1, x + 3, y + 5)


# ---------------- os desenhos ----------------
def espingarda(d, i):
    if i == 2:  # cano duplo
        for y in (9, 17):
            d.l((150, 154, 168), 4, (3, y + 3), (12, y))
            d.p(d.c, (12, y - 3), (25, y - 7), (20, y), (25, y + 6), (13, y + 3))
            d.p(d.m, (16, y - 1), (22, y - 3), (20, y), (23, y + 3))
        return True
    if i == 0:  # certeiro: o 4o tiro no mesmo alvo
        alvo(d, 14, 12, 7, d.c)
        d.o(d.m, 14, 12, 2)
        d.px(BRANCO, (14, 12))
        for k, x in enumerate((7, 11, 15, 19)):
            d.r(d.c if k == 3 else d.m, x, 21, x + 2, 23)
    else:  # dois tiros em leque
        d.p(d.c, (4, 17), (9, 14), (11, 18), (6, 21))
        d.l((90, 92, 104), 3, (7, 17), (15, 13))
        d.p(d.m, (15, 12), (25, 4), (22, 12), (25, 18), (16, 14))
        d.p(d.c, (15, 12), (21, 8), (19, 12), (22, 15))
        d.px(BRANCO, (23, 9), (21, 18), (19, 5), (24, 13))


def baluarte(d, i):
    if i == 0:  # aura: escudo dentro do circulo de luz
        d.anel(d.m, 14, 19, 11, 6)
        d.raios(d.c, 14, 13, 8, 11, 8, 0.39)
        escudo(d, 14, 13, d.m, d.c)
    elif i == 1:  # escudo e maca
        escudo(d, 10, 14, d.m, d.c)
        d.l((150, 110, 70), 2, (14, 23), (20, 10))
        d.o((168, 174, 190), 20, 8, 3)
        d.raios((220, 224, 236), 20, 8, 3, 6, 6)
    else:  # muralha: escudo grande irradiando
        d.raios(d.m, 14, 14, 9, 13, 16)
        d.anel(d.c, 14, 14, 11)
        escudo(d, 14, 13, d.m, d.c)


def colosso(d, i):
    if i == 0:  # casca grossa: torso blindado
        d.p(d.m, (5, 8), (11, 6), (17, 6), (23, 8), (20, 14), (19, 22), (9, 22), (8, 14))
        d.l(d.c, 1, (8, 11), (13, 13), (15, 13), (20, 11))
        d.l(d.f, 1, (14, 8), (14, 21))
        d.l(d.c, 1, (11, 16), (13, 16))
        d.l(d.c, 1, (15, 16), (17, 16))
        d.l(d.c, 1, (11, 19), (13, 19))
        d.l(d.c, 1, (15, 19), (17, 19))
    elif i == 1:
        punho(d, 16, 14, d.m, d.c)
        for y in (9, 14, 19):
            d.l(d.c, 1, (3, y), (6, y))
    else:  # agarrao: punho no pe do inimigo, batendo de um lado e do outro
        punho(d, 8, 20, d.m, d.c)
        d.l(d.c, 3, (11, 17), (18, 8))
        d.o(d.c, 21, 6, 3)
        d.l(d.c, 2, (15, 12), (21, 14))
        d.l(BRANCO, 1, (4, 11), (7, 6), (12, 4))
        d.l(BRANCO, 1, (24, 12), (23, 18), (19, 22))
        d.l(d.m, 1, (16, 24), (25, 24))


def abissal(d, i):
    if i == 0:  # fome: boca cheia de dentes
        d.o(d.m, 14, 14, 10)
        d.o(CONTORNO, 14, 15, 7, 6)
        for x in (9, 13, 17):
            d.p(BRANCO, (x, 9), (x + 3, 9), (x + 1, 13))
            d.p(BRANCO, (x, 21), (x + 3, 21), (x + 1, 17))
    elif i == 1:  # golpe de gosma e rastro
        d.p(d.m, (3, 22), (7, 18), (12, 20), (17, 12), (24, 9), (22, 17), (25, 22))
        d.o(d.m, 20, 11, 4)
        d.px(d.c, (19, 9), (20, 9), (18, 10))
        d.o(d.c, 8, 14, 1)
        d.o(d.m, 11, 8, 2)
        d.l(d.c, 1, (5, 22), (22, 22))
    else:  # engolir
        d.p(d.m, (3, 14), (9, 4), (22, 3), (16, 9), (15, 14), (17, 19), (23, 24), (9, 23))
        d.o(BRANCO, 10, 9, 2)
        d.px(CONTORNO, (11, 9))
        for y in (8, 12, 16):
            d.p(BRANCO, (15, y), (19, y + 1), (15, y + 3))
        cabecinha(d, 21, 13, d.c)


def cerne(d, i):
    if i == 0:  # folego: folha que cura
        d.p(d.c, (6, 20), (7, 9), (15, 5), (23, 5), (22, 14), (16, 21))
        d.l(d.f, 1, (7, 21), (20, 8))
        d.r(BRANCO, 17, 17, 19, 23)
        d.r(BRANCO, 15, 19, 21, 21)
    elif i == 1:  # raizes correndo pelo chao
        d.l(d.m, 3, (3, 21), (9, 18), (13, 21), (19, 15), (24, 9))
        d.l(d.m, 2, (9, 18), (10, 12), (14, 9))
        d.l(d.m, 2, (16, 18), (22, 20))
        d.px(d.c, (14, 8), (15, 7), (24, 8), (23, 21), (10, 11))
        d.o(d.c, 24, 8, 2)
    else:  # alvo preso
        cabecinha(d, 14, 12, (222, 206, 180))
        for x, lado in ((6, 1), (22, -1)):
            d.l(d.m, 3, (x, 24), (x - 2 * lado, 17), (x + 5 * lado, 14), (x + 11 * lado, 16))
            d.o(d.c, x - 2 * lado, 15, 2)
        d.l(d.m, 2, (5, 21), (23, 21))


def zenite(d, i):
    if i == 0:  # embalo de voo: punho puxando o vento
        punho(d, 18, 12, d.m, d.c)
        for y, x in ((6, 3), (12, 2), (18, 5)):
            d.l(d.c, 2, (x, y), (x + 6, y))
        d.d.arc((2, 14, 24, 28), 200, 330, fill=BRANCO, width=1)
        return True
    if i == 1:  # soco voando
        punho(d, 17, 13, d.m, d.c)
        for x, y in ((3, 8), (5, 19), (2, 14)):
            d.l(BRANCO, 1, (x, y), (x + 5, y))
    else:  # super soco
        d.p(d.c, (25, 3), (22, 10), (26, 14), (21, 16), (22, 23), (16, 19), (14, 12), (18, 7))
        punho(d, 13, 15, d.m, d.c)
        d.l(BRANCO, 1, (2, 22), (9, 19))
        d.l(d.c, 1, (3, 10), (8, 11))


def martelo(d, x, y):
    d.l((150, 108, 66), 2, (x - 7, y + 8), (x + 1, y))
    d.p((150, 160, 176), (x - 3, y - 5), (x + 2, y - 10), (x + 10, y - 2), (x + 5, y + 3))
    d.l(d.c, 1, (x - 1, y - 5), (x + 2, y - 8), (x + 8, y - 2))


def bigorna(d, i):
    if i == 0:  # ricochete: bigorna carregada
        d.p((150, 160, 176), (4, 11), (23, 11), (20, 15), (17, 15), (17, 18), (21, 22), (8, 22), (12, 18), (12, 15), (9, 15))
        d.l(d.c, 1, (5, 11), (22, 11))
        d.raios(d.m, 14, 9, 3, 7, 7, math.pi)
        d.o(BRANCO, 14, 8, 1)
    elif i == 1:
        martelo(d, 13, 13)
        d.raios(d.m, 20, 18, 2, 5, 6)
    else:  # arremesso que volta
        d.d.arc((3, 3, 25, 25), 20, 300, fill=d.m, width=2)
        d.p(d.m, (20, 3), (25, 7), (19, 9))
        martelo(d, 13, 14)


def adaga(d, x0, y0, x1, y1, cor):
    d.l((200, 204, 220), 2, (x0, y0), (x1, y1))
    d.px(BRANCO, (x1, y1))
    d.l(cor, 2, (x0 - 2, y0 - 2), (x0 + 2, y0 + 2))


def vulto(d, i):
    if i == 0:  # das sombras: olhos e adaga pelas costas
        d.p(d.m, (6, 23), (7, 10), (14, 4), (21, 10), (22, 23))
        d.p(CONTORNO, (10, 11), (14, 8), (18, 11), (17, 17), (11, 17))
        d.r(d.c, 11, 13, 12, 13)
        d.r(d.c, 16, 13, 17, 13)
        adaga(d, 8, 22, 21, 19, d.c)
    elif i == 1:  # corte
        d.p(d.m, (4, 21), (10, 9), (23, 4), (16, 12), (12, 21))
        d.l(d.c, 1, (6, 19), (12, 10), (22, 5))
        adaga(d, 9, 19, 20, 8, d.m)
    else:  # dash atras do alvo
        for k, x in enumerate((4, 9)):
            cabecinha(d, x + 2, 14, d.m if k else (84, 46, 120))
        d.p(d.c, (13, 9), (25, 14), (13, 19), (17, 14))
        d.l(d.c, 1, (3, 8), (12, 8))
        d.l(d.c, 1, (3, 22), (12, 22))


def estalo(d, i):
    if i == 0:  # embalo: setas subindo
        for y in (5, 11, 17):
            d.l(d.c if y == 5 else d.m, 3, (7, y + 6), (14, y), (21, y + 6))
        d.px(BRANCO, (14, 5), (13, 6))
    elif i == 1:  # golpes rapidos
        for y in (7, 14, 21):
            d.l(d.m, 1, (3, y), (13, y))
            d.o(d.c, 18 + (y == 14) * 3, y, 2)
            d.px(BRANCO, (18 + (y == 14) * 3, y - 1))
    else:  # atravessa como um raio
        d.l(d.m, 1, (3, 8), (12, 8))
        d.l(d.m, 1, (16, 21), (25, 21))
        d.p(d.c, (3, 21), (15, 11), (14, 15), (25, 6), (15, 19), (16, 15))
        d.l(BRANCO, 1, (7, 18), (13, 14), (21, 9))


def cristal(d, x, y):
    d.p(d.c, (x, y - 6), (x + 5, y), (x, y + 6), (x - 5, y))
    d.p(BRANCO, (x, y - 4), (x, y), (x - 3, y))


def prisma(d, i):
    if i == 0:  # tres marcas e estoura
        d.raios(d.m, 14, 14, 8, 12, 12)
        for x, y in ((14, 7), (8, 18), (20, 18)):
            d.p(d.c, (x, y - 3), (x + 3, y), (x, y + 3), (x - 3, y))
            d.px(BRANCO, (x, y - 1))
        d.o(BRANCO, 14, 14, 2)
    elif i == 1:  # raio que se divide
        d.l(d.c, 2, (2, 14), (11, 14))
        cristal(d, 13, 14)
        for x, y in ((24, 6), (25, 14), (24, 22)):
            d.l(d.m, 2, (17, 14), (x, y))
            d.o(BRANCO, x, y, 1)
    else:  # salta por todo o mapa
        pts = [(5, 20), (8, 6), (15, 17), (20, 5), (23, 20)]
        d.l(d.m, 3, *pts)
        d.l(d.c, 1, *pts)
        for q in pts:
            d.o(BRANCO, q[0], q[1], 2)


def rebite(d, i):
    if i == 0:  # oficina: engrenagem
        d.raios(d.m, 14, 14, 6, 11, 8, 0.0, 3)
        d.o(d.m, 14, 14, 7)
        d.o(d.f, 14, 14, 3)
        d.l(d.c, 2, (14, 17), (14, 11))
        d.l(d.c, 1, (12, 13), (14, 11), (16, 13))
    elif i == 1:  # canhao
        d.p(d.m, (4, 12), (16, 10), (16, 18), (4, 18))
        d.r(d.c, 15, 10, 17, 18)
        d.o((200, 206, 214), 8, 20, 3)
        d.o(d.f, 8, 20, 1)
        d.o(CONTORNO, 22, 14, 3)
        d.px(BRANCO, (21, 13))
        d.l(d.c, 1, (17, 8), (20, 6))
        d.l(d.c, 1, (17, 20), (20, 22))
    else:  # torreta
        d.l((190, 196, 204), 2, (13, 16), (7, 24))
        d.l((190, 196, 204), 2, (13, 16), (19, 24))
        d.l((190, 196, 204), 2, (13, 16), (13, 23))
        d.r(d.m, 7, 9, 17, 16)
        d.r(d.c, 18, 11, 24, 13)
        d.r(d.c, 9, 11, 11, 13)
        d.r(d.m, 9, 6, 14, 8)
        d.px(BRANCO, (25, 12), (25, 10), (25, 14))


def brasa(d, i):
    if i == 0:  # fogo que acumula
        chama(d, 9, 17, d.m, d.c)
        chama(d, 19, 17, d.m, d.c)
        chama(d, 14, 12, d.m, d.c)
        d.px(BRANCO, (14, 14), (14, 13))
    elif i == 1:  # bola de fogo
        d.p(d.m, (2, 21), (10, 11), (17, 8), (21, 15), (13, 19))
        d.o(d.m, 18, 11, 6)
        d.o(d.c, 19, 10, 4)
        d.o(BRANCO, 20, 9, 1)
        d.l(d.c, 1, (4, 23), (11, 19))
    else:  # raio continuo
        d.p(d.m, (6, 17), (24, 2), (27, 9), (10, 21))
        d.p(d.c, (7, 18), (25, 4), (26, 7), (9, 20))
        d.l(BRANCO, 1, (8, 19), (25, 6))
        d.o(d.m, 8, 19, 5)
        d.o(d.c, 8, 19, 3)
        d.o(BRANCO, 8, 19, 1)


def geada(d, i):
    if i == 0:  # friagem: passos lentos
        floco(d, 14, 10, 7, d.c, d.m)
        for y in (19, 23):
            d.l(d.m, 1, (6, y), (9, y - 1), (12, y), (15, y - 1), (18, y), (21, y - 1))
    elif i == 1:  # tiro de gelo em duas marcas
        d.p(d.c, (8, 16), (23, 4), (17, 19), (14, 15))
        d.l(BRANCO, 1, (11, 15), (21, 6))
        d.l(d.m, 1, (3, 17), (8, 14))
        d.l(d.m, 1, (6, 23), (12, 19))
        d.r(d.c, 19, 21, 21, 23)
        d.r(d.m, 23, 21, 25, 23)
    else:  # bola de gelo
        d.o(d.m, 14, 14, 9)
        d.o(d.c, 14, 14, 7)
        floco(d, 14, 14, 6, BRANCO, d.m)
        d.raios(d.c, 14, 14, 10, 13, 8, 0.39)


def aurora(d, i):
    if i == 0:  # abrigo: maos de luz protegendo o aliado
        d.d.arc((4, 4, 24, 26), 180, 360, fill=d.c, width=2)
        d.d.arc((7, 7, 21, 24), 180, 360, fill=d.m, width=1)
        cabecinha(d, 14, 17, BRANCO)
        d.l(d.c, 2, (4, 15), (4, 22))
        d.l(d.c, 2, (24, 15), (24, 22))
    elif i == 1:  # raio que liga dois aliados
        for q in ((6, 8), (22, 20)):
            d.l(d.m, 3, (14, 14), q)
            d.l(d.c, 1, (14, 14), q)
            d.anel(d.c, q[0], q[1], 3)
        d.o(d.m, 14, 14, 4)
        d.o(BRANCO, 14, 14, 2)
    else:  # alvorada: sol nascendo sobre o time
        d.raios(d.c, 14, 15, 8, 13, 9, math.pi, 2)
        d.o(d.m, 14, 15, 7)
        d.o(d.c, 14, 15, 5)
        d.o(BRANCO, 14, 15, 2)
        d.r(d.f, 3, 18, 25, 25)
        for x in (8, 14, 20):
            cabecinha(d, x, 20, d.c)


def zeus(d, i):
    if i == 0:  # tres marcas, trovao
        d.p((86, 104, 150), (5, 9), (8, 5), (13, 6), (17, 3), (22, 6), (23, 10), (5, 11))
        relampago(d, 14, 15, d.c, BRANCO)
        for x in (5, 8, 11):
            d.r(d.m, x, 22, x + 1, 23)
    elif i == 1:  # raio arremessado
        pts = [(3, 22), (11, 15), (10, 19), (18, 10), (16, 14), (25, 4)]
        d.l(d.m, 4, *pts)
        d.l(d.c, 2, *pts)
        d.l(BRANCO, 1, *pts)
        d.raios(d.m, 23, 6, 2, 5, 6)
    else:  # tempestade: nuvem despejando trovoes
        for x, y, r in ((8, 9, 4), (14, 7, 5), (20, 9, 4)):
            d.o((86, 104, 150), x, y, r)
        for x in (7, 14, 21):
            d.l(d.m, 3, (x + 1, 11), (x - 2, 17), (x + 1, 17), (x - 2, 24))
            d.l(d.c, 1, (x + 1, 11), (x - 2, 17), (x + 1, 17), (x - 2, 24))


def mariposa(d, i):
    if i == 0:  # leveza: desviar
        d.p(d.c, (5, 22), (9, 10), (19, 4), (23, 5), (18, 9), (21, 10), (15, 14), (17, 16), (9, 18))
        d.l(d.m, 1, (5, 23), (19, 7))
        d.px(BRANCO, (23, 16), (21, 20), (25, 12))
    elif i == 1:  # sopro de po
        for x, y, r in ((7, 16, 2), (12, 13, 3), (19, 12, 5)):
            d.o(d.m, x, y, r)
            d.o(d.c, x - 1, y - 1, max(1, r - 2))
        d.px(BRANCO, (23, 6), (25, 17), (17, 21), (10, 20), (13, 7), (20, 19))
    else:  # confusao: espiral
        pts = [(14 + math.cos(t / 3) * t * 0.34, 14 + math.sin(t / 3) * t * 0.34) for t in range(2, 33)]
        d.l(d.c, 2, *pts)
        for x, y in ((5, 6), (23, 6), (22, 23)):
            d.raios(BRANCO, x, y, 0, 2, 4)


def nebula(d, i):
    if i == 2:  # campo gravitacional com a lamina cravada
        for r, cor in ((12, d.m), (8, d.c)):
            d.l(cor, 2, *[(14 + math.cos(a / 16 * math.tau) * r, 20 + math.sin(a / 16 * math.tau) * r * 0.5) for a in range(17)])
        d.p(d.c, (14, 22), (10, 15), (11, 9), (14, 3), (17, 9), (18, 15))
        d.l(BRANCO, 1, (14, 6), (14, 19))
        return
    if i == 0:  # escudo rachado
        d.p(d.m, (6, 5), (22, 5), (21, 16), (14, 24), (7, 16))
        d.l(BRANCO, 2, (16, 4), (12, 11), (16, 14), (12, 24))
        d.l(d.c, 1, (16, 4), (12, 11), (16, 14), (12, 24))
        return
    # gota: base redonda embaixo, ponta fina em cima
    d.p((160, 62, 186), (4, 20), (5, 15), (9, 11), (16, 8), (25, 3), (20, 12), (17, 19), (13, 23), (8, 24))
    d.p(d.c, (6, 20), (8, 15), (12, 12), (22, 6), (16, 16), (13, 21), (9, 22))
    d.l(BRANCO, 2, (9, 19), (14, 13), (18, 10))

def yara(d, i):
    def lanca(x0, y0, x1, y1):
        d.l(d.m, 2, (x0, y0), (x1 - 4, y1 + 4))
        d.p((170, 70, 230), (x1, y1), (x1 - 7, y1 + 2), (x1 - 5, y1 + 5), (x1 - 2, y1 + 7))
        d.l((228, 164, 255), 1, (x1 - 1, y1 + 1), (x1 - 4, y1 + 4))
    if i == 0:  # cacada: pegadas e riscos de corrida
        for x, y in ((8, 20), (15, 14), (21, 7)):
            d.o(d.c, x, y, 3)
            d.px(BRANCO, (x + 2, y - 4), (x - 1, y - 4))
        for y in (8, 13, 24):
            d.l(d.m, 1, (3, y), (9, y))
    elif i == 1:
        lanca(5, 23, 24, 4)
        d.l(BRANCO, 1, (10, 22), (22, 12))
    else:  # lanca com o cipo
        lanca(10, 18, 24, 4)
        d.l((119, 180, 85), 2, (11, 17), (6, 18), (5, 22), (10, 24), (15, 21), (19, 23), (23, 20))


def abelha(d, x, y):
    d.o((232, 244, 250), x - 1, y - 3, 2)
    d.o((232, 244, 250), x + 3, y - 3, 2)
    d.o((252, 222, 104), x, y, 3)
    d.o((252, 222, 104), x + 3, y, 3)
    d.l((38, 30, 24), 1, (x + 1, y - 3), (x + 1, y + 3))
    d.l((38, 30, 24), 1, (x + 4, y - 2), (x + 4, y + 2))


def colmeia(d, i):
    if i == 0:  # ferrao envenenado
        d.p(d.c, (5, 5), (13, 9), (9, 13))
        d.l(d.m, 3, (9, 9), (20, 20))
        d.l(d.c, 1, (5, 5), (13, 13))
        d.o((132, 208, 80), 22, 22, 3)
        d.px((132, 208, 80), (24, 15), (17, 25))
    elif i == 1:
        abelha(d, 11, 15)
        d.px(BRANCO, (3, 15), (5, 19), (4, 11))
    else:  # enxame
        for x, y in ((5, 9), (17, 6), (13, 16), (4, 22), (19, 20)):
            abelha(d, x, y)


def fogueira(d, x, y, r):
    d.p(d.m, (x - r, y), (x - r, y - r), (x - r // 3, y - r // 2), (x, y - r * 2), (x + r, y - r // 2), (x + r, y), (x, y + r // 2))
    d.p(d.c, (x - r // 2, y), (x, y - r), (x + r // 2, y), (x, y + r // 4))


def sol(d, i):
    if i == 0:  # brasa que continua ardendo
        fogueira(d, 14, 20, 9)
        d.px(BRANCO, (7, 7), (22, 9), (20, 4))
    elif i == 1:  # bola de chama
        d.o(d.m, 17, 12, 7)
        d.o(d.c, 18, 11, 4)
        d.px(BRANCO, (19, 9), (20, 10))
        for x, y in ((3, 23), (5, 17), (9, 25)):
            d.l(d.m, 1, (x, y), (x + 6, y - 5))
    else:  # area de fogo no chao
        d.l(d.m, 2, *[(14 + math.cos(a / 16 * math.tau) * 12, 21 + math.sin(a / 16 * math.tau) * 5) for a in range(17)])
        for x, y, r in ((8, 19, 4), (20, 19, 4), (14, 22, 6)):
            fogueira(d, x, y, r)


def nox(d, i):
    if i == 0:  # olho que grava
        d.p(d.m, (3, 14), (14, 6), (25, 14), (14, 22))
        d.o(d.c, 14, 14, 4)
        d.o(CONTORNO, 14, 14, 2)
    elif i == 1:  # orbe de eco
        d.o(d.m, 17, 11, 7)
        d.o(d.c, 17, 11, 3)
        d.l(d.m, 2, (4, 24), (11, 17))
    else:  # eco: dois losangos
        d.p(d.m, (10, 4), (17, 13), (10, 22), (3, 13))
        d.p(d.c, (19, 8), (25, 16), (19, 25), (13, 16))


def gepeto(d, i):
    if i == 0:  # fios na cruzeta
        d.l(d.m, 3, (5, 6), (23, 6))
        for x in (7, 14, 21):
            d.l(d.c, 1, (x, 7), (x, 22))
    elif i == 1:  # revolver
        d.r(d.c, 11, 8, 25, 11)
        d.r(d.m, 7, 8, 14, 15)
        d.p(d.m, (6, 13), (11, 14), (8, 24), (3, 23))
        d.l(d.c, 1, (14, 16), (16, 19))
    else:  # quatro fios descendo num boneco
        for x in (6, 11, 17, 22):
            d.l(d.c, 1, (x, 2), (13 + (x > 14) * 2, 14))
        d.o(d.m, 14, 17, 4)
        d.r(d.m, 11, 20, 17, 25)


def kyrion(d, i):
    if i == 0:  # presas
        d.p(d.c, (5, 7), (12, 7), (9, 22))
        d.p(d.c, (16, 7), (23, 7), (19, 22))
        d.l(d.m, 2, (4, 6), (24, 6))
    elif i == 1:  # katana
        d.l(d.c, 3, (8, 20), (23, 5))
        d.l(d.m, 3, (4, 24), (9, 19))
    else:  # gota de sangue
        d.p(d.m, (14, 3), (22, 17), (18, 24), (10, 24), (6, 17))
        d.o(d.c, 11, 18, 2)


def murion(d, i):
    if i == 0:  # asas gemeas
        for dy, larg in ((0, 9), (4, 7), (8, 5)):
            d.l(d.c, 3, (13, 9 + dy), (13 - larg, 5 + dy))
            d.l(d.m, 3, (15, 9 + dy), (15 + larg, 5 + dy))
    elif i == 1:  # uma espada de cada cor, cruzadas
        d.l(d.c, 3, (6, 22), (21, 6))
        d.l(d.m, 3, (22, 22), (7, 6))
        d.l(d.m, 2, (5, 18), (10, 23))
        d.l(d.c, 2, (23, 18), (18, 23))
    else:  # mergulho: as duas espadas de ponta e o estouro
        d.l(d.m, 3, (5, 3), (17, 17))
        d.l(d.c, 3, (10, 3), (19, 14))
        d.l(d.c, 2, (10, 23), (25, 23))
        d.l(d.m, 2, (20, 20), (20, 26))
        d.l(d.m, 2, (14, 26), (11, 27))
        d.l(d.m, 2, (24, 19), (27, 16))


def moon(d, i):
    if i == 0:  # alma
        d.l(d.c, 9, (15, 12), (15, 13))
        d.l(d.m, 4, (13, 16), (9, 22))
        d.l(d.m, 2, (10, 21), (6, 23))
    elif i == 1:  # dois raios saindo do mesmo cajado
        d.l(d.m, 3, (4, 23), (11, 14), (14, 16), (18, 4))
        d.l(d.c, 1, (4, 23), (11, 14), (14, 16), (18, 4))
        d.l(d.m, 3, (4, 23), (14, 19), (16, 22), (25, 15))
        d.l(d.c, 1, (4, 23), (14, 19), (16, 22), (25, 15))
    else:  # teleporte: some num circulo e aparece no canto
        d.l(d.m, 2, (4, 20), (8, 17), (12, 20), (8, 23), (4, 20))
        d.l(d.c, 2, (9, 13), (12, 8), (16, 6))
        d.l(d.c, 3, (20, 6), (15, 3))
        d.l(d.c, 3, (20, 6), (15, 10))
        d.l(d.m, 3, (23, 3), (24, 3), (24, 12))


# os seis herois sem passiva deixam a primeira coluna com um selo simples
def vazio(d):
    d.l(d.m, 3, (8, 14), (20, 14))


def carrasco(d, i):
    if i == 0:
        vazio(d)
    elif i == 1:  # machado
        d.l(d.m, 3, (6, 23), (18, 7))
        d.p(d.c, (13, 3), (22, 4), (25, 13), (19, 15), (17, 10), (11, 9))
    else:  # machado caindo sobre a caveira
        d.o(d.c, 14, 18, 7, 6)
        d.r(d.c, 11, 21, 17, 25)
        d.o(d.f, 11, 18, 2)
        d.o(d.f, 17, 18, 2)
        d.p(d.m, (5, 3), (23, 3), (20, 9), (14, 12), (8, 9))


def flecha(d, i):
    if i == 0:
        vazio(d)
    elif i == 1:  # uma flecha
        d.l(d.c, 2, (5, 22), (21, 6))
        d.p(d.c, (24, 3), (23, 12), (15, 4))
        d.p(d.m, (3, 24), (4, 17), (9, 19), (10, 24))
    else:  # cinco em leque
        for k, y in enumerate((4, 9, 14, 19, 24)):
            x = 22 - abs(k - 2) * 3
            d.l(d.m, 1, (4, y), (x, y))
            d.p(d.c, (x, y - 3), (x + 4, y), (x, y + 3))


def cartomante(d, i):
    if i == 0:
        vazio(d)
    elif i == 1:  # carta deitada voando
        d.r(d.c, 10, 9, 24, 18)
        d.p(d.m, (17, 10), (21, 13), (17, 17), (13, 13))
        for y in (10, 14, 17):
            d.l(d.m, 1, (3, y), (8, y))
    else:  # leque das quatro cores
        for k, cor in enumerate(((60, 208, 110), (252, 204, 50), (236, 62, 66), (174, 84, 236))):
            x = 3 + k * 6
            y = 6 + (2 if k in (0, 3) else 0)
            d.r((250, 246, 236), x, y, x + 5, y + 14)
            d.r(cor, x + 1, y + 1, x + 4, y + 13)


def relojoeiro(d, i):
    if i == 0:
        vazio(d)
    elif i == 1:  # duas pistolas
        for y in (6, 16):
            d.r(d.c, 8, y, 23, y + 3)
            d.p(d.m, (8, y + 3), (13, y + 3), (10, y + 9), (5, y + 9))
    else:  # o relogio
        d.o(d.m, 14, 14, 11)
        d.anel(d.c, 14, 14, 11, larg=2)
        d.l((255, 255, 255), 2, (14, 14), (14, 6))
        d.l((255, 255, 255), 2, (14, 14), (20, 17))


def maestro(d, i):
    if i == 0:
        vazio(d)
    elif i == 1:  # banjo
        d.l(d.m, 3, (13, 15), (24, 4))
        d.o(d.m, 10, 18, 7)
        d.o(d.c, 10, 18, 4)
    else:  # notas
        d.o(d.c, 8, 21, 3)
        d.o(d.c, 19, 18, 3)
        d.l(d.c, 2, (11, 21), (11, 8))
        d.l(d.c, 2, (22, 18), (22, 5))
        d.l(d.m, 3, (11, 8), (22, 5))


def jardineira(d, i):
    if i == 0:
        vazio(d)
    elif i == 1:  # flor soltando o raio
        for k in range(6):
            d.o(d.c, 9 + round(math.cos(k * math.tau / 6) * 5), 18 + round(math.sin(k * math.tau / 6) * 5), 3)
        d.o((252, 214, 80), 9, 18, 3)
        d.l(d.m, 3, (13, 14), (24, 3))
    else:  # broto na terra
        d.r((104, 70, 46), 6, 22, 22, 25)
        d.l(d.m, 3, (14, 22), (14, 9))
        d.p(d.m, (14, 16), (5, 10), (13, 11))
        d.p(d.m, (14, 14), (23, 7), (15, 9))
        d.o(d.c, 14, 6, 4)


DESENHOS = {n: globals()[n] for n in ORDEM}

def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def volume(desenho, meio, claro):
    """Da volume ao desenho chapado: borda de baixo escura, borda de cima acesa e miolo quase branco."""
    origem = desenho.load()
    saida = desenho.copy()
    out = saida.load()

    def cor(x, y):
        if 0 <= x < LADO and 0 <= y < LADO and origem[x, y][3]:
            return origem[x, y][:3]
        return None

    for y in range(LADO):
        for x in range(LADO):
            c = cor(x, y)
            if c not in (meio, claro):
                continue
            baixo = cor(x, y + 1) is None or cor(x + 1, y) is None
            cima = cor(x, y - 1) is None or cor(x - 1, y) is None
            miolo = all(cor(x + dx, y + dy) == c for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if baixo:
                novo = mix(c, (30, 0, 36), 0.34)
            elif cima:
                novo = mix(c, claro if c == meio else BRANCO, 0.5)
            elif miolo:
                novo = mix(c, claro if c == meio else BRANCO, 0.28 if c == meio else 0.6)
            else:
                novo = c
            out[x, y] = novo + (255,)
    return saida


def brilho(desenho, meio):
    """Aura em volta do desenho: dois aneis da cor do meio, cada vez mais fracos."""
    cheio = {(x, y) for y in range(LADO) for x in range(LADO) if desenho.getpixel((x, y))[3]}
    aura = Image.new("RGBA", (LADO, LADO))
    feito = set(cheio)
    for alfa in (150, 70):
        anel = {(x + dx, y + dy) for x, y in feito for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - feito
        for x, y in anel:
            if 0 <= x < LADO and 0 <= y < LADO:
                aura.putpixel((x, y), meio + (alfa,))
        feito |= anel
    return aura


def icone(heroi, i):
    fundo, meio, claro = TEMAS[heroi]
    d = D(TEMAS[heroi])
    feito = DESENHOS[heroi](d, i) is not False
    if not feito:
        fundo, meio = (48, 45, 44), (78, 74, 72)

    miolo = Image.new("RGBA", (LADO, LADO), fundo + (255,))
    p = miolo.load()
    escuro = mix(fundo, (0, 0, 10), 0.55)
    for y in range(LADO):
        for x in range(LADO):
            faixa = (x + y + len(heroi) * 2 + i * 3) % 11
            tom = mix(escuro, mix(fundo, meio, 0.22), y / LADO)  # mais escuro em cima
            if feito and faixa < 2:
                tom = mix(tom, meio, 0.2)  # riscos na diagonal
            p[x, y] = tom + (255,)
    if feito:
        miolo.alpha_composite(brilho(d.im, meio))
        miolo.alpha_composite(volume(d.im, meio, claro))
    else:
        ImageDraw.Draw(miolo).line((10, 13, 16, 13), fill=(128, 122, 116), width=2)

    base = Image.new("RGBA", (LADO, LADO))
    b = ImageDraw.Draw(base)

    def quadro(x0, x1, cor):  # quadrado de cantos cortados
        b.polygon(((x0 + 1, x0), (x1 - 1, x0), (x1, x0 + 1), (x1, x1 - 1), (x1 - 1, x1), (x0 + 1, x1), (x0, x1 - 1), (x0, x0 + 1)), fill=cor)

    quadro(1, 27, (0, 0, 0, 170))  # sombra
    quadro(0, 26, (6, 4, 8))
    quadro(1, 25, (214, 218, 228) if feito else (132, 128, 124))
    b.line((25, 3, 25, 24), fill=(140, 144, 160))
    b.line((3, 25, 24, 25), fill=(100, 106, 128))
    b.line((13, 25, 23, 25), fill=mix((100, 106, 128), meio, 0.6))
    quadro(2, 24, mix(fundo, meio, 0.45))
    base.paste(miolo.crop((3, 3, 24, 24)), (3, 3))
    return base


def gerar(arq="icones.png"):
    folha = Image.new("RGBA", (LADO * 3, LADO * len(ORDEM)))
    for n, heroi in enumerate(ORDEM):
        for i in range(3):
            folha.paste(icone(heroi, i), (i * LADO, n * LADO))
    folha.save(arq)
    return ORDEM


if __name__ == "__main__":
    gerar()
    folha = Image.open("icones.png")
    vista = Image.new("RGBA", (LADO * 12 + 44, LADO * 4 + 20), (58, 68, 104, 255))
    for n in range(len(ORDEM)):
        x, y = (n % 4) * (LADO * 3 + 8) + 8, (n // 4) * (LADO + 4) + 4
        vista.alpha_composite(folha.crop((0, n * LADO, LADO * 3, (n + 1) * LADO)), (x, y))
    vista.resize((vista.width * 4, vista.height * 4), Image.NEAREST).save("herois/big.png")
