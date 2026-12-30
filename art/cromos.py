"""Cartoes dos herois em pixel art: moldura, cenario e o boneco do jogo. Os textos entram por cima, no HTML.
Gera cromos.png, um cartao de 280x416 por heroi, lado a lado, na ordem dos icones."""
import random

from PIL import Image, ImageDraw

from icones import CONTORNO, ORDEM, TEMAS

W, H = 140, 208
JANELA = (24, 22, 116, 114)  # x0, y0, x1, y1
OURO, OURO_CLARO, OURO_ESCURO = (214, 160, 60), (255, 222, 128), (130, 84, 30)
CENARIO = {
    "yara": "mata", "cerne": "mata", "zenite": "ceu", "aurora": "ceu", "zeus": "ceu", "estalo": "tempestade",
    "vulto": "noite", "abissal": "noite", "nebula": "noite", "mariposa": "noite", "prisma": "noite",
    "geada": "gelo", "brasa": "fogo", "bigorna": "forja", "rebite": "forja",
    "baluarte": "arena", "colosso": "arena", "espingarda": "arena", "colmeia": "mata", "sol": "fogo", "nox": "noite", "gepeto": "arena", "kyrion": "mata", "murion": "ceu", "moon": "noite",
    "carrasco": "noite", "flecha": "mata", "cartomante": "noite", "relojoeiro": "arena", "maestro": "fogo", "jardineira": "mata",
}


def mistura(a, b, t):
    return tuple(int(x + (y - x) * t) for x, y in zip(a, b))


def cenario(nome, tema):
    w, h = JANELA[2] - JANELA[0], JANELA[3] - JANELA[1]
    im = Image.new("RGBA", (w, h))
    d = ImageDraw.Draw(im)
    s = random.Random(nome)

    def ceu(*cores, ate=h):
        for y in range(h):
            d.line((0, y, w, y), fill=cores[min(len(cores) - 1, y * len(cores) // ate)])

    def chao(cor, risco, y0=78):
        d.rectangle((0, y0, w, h), fill=cor)
        for _ in range(90):
            x, y = s.randrange(w), s.randrange(y0 + 1, h)
            d.line((x, y, x + s.randint(1, 3), y), fill=risco)

    tipo = CENARIO.get(nome, "arena")
    if tipo == "mata":
        ceu((52, 62, 92), (74, 86, 106), (94, 112, 114), (62, 94, 84), ate=70)
        for cor, base, r in (((46, 82, 70), 56, 11), ((30, 62, 50), 70, 9)):
            for x in range(-4, w + 8, 9):
                y = base + s.randint(-9, 6)
                d.ellipse((x - r, y - r, x + r, y + r), fill=cor)
                d.rectangle((x - r, y, x + r, h), fill=cor)
        chao((58, 80, 40), (88, 116, 52))
    elif tipo == "ceu":
        ceu((108, 152, 196), (136, 172, 206), (180, 192, 208), (232, 200, 172), (246, 216, 164))
        for cx, cy, r in ((10, 26, 6), (78, 16, 5), (4, 74, 13), (28, 84, 12), (56, 82, 14), (86, 72, 12)):
            for dx, dy, k in ((-r, 2, .7), (0, 0, 1), (r, 3, .65)):
                q = int(r * k)
                d.ellipse((cx + dx - q, cy + dy - q, cx + dx + q, cy + dy + q), fill=(238, 214, 204))
                d.ellipse((cx + dx - q + 1, cy + dy - q + 1, cx + dx + q - 2, cy + dy + q - 3), fill=(254, 238, 220))
        d.rectangle((0, 86, w, h), fill=(238, 214, 204))
    elif tipo in ("noite", "tempestade"):
        base = tema[0]
        ceu(base, mistura(base, tema[1], .2), mistura(base, tema[1], .35), mistura(base, tema[1], .5), ate=76)
        for _ in range(34):
            d.point((s.randrange(w), s.randrange(40)), fill=(206, 206, 240))
        d.ellipse((12, 8, 26, 22), fill=(238, 232, 198))
        d.ellipse((17, 6, 31, 20), fill=base)
        for x0, x1, topo in ((0, 18, 30), (74, w, 22), (18, 29, 48), (63, 74, 44)):
            d.rectangle((x0, topo, x1, h), fill=mistura(base, CONTORNO, .4))
            d.polygon((x0 - 2, topo, (x0 + x1) // 2, topo - 9, x1 + 2, topo), fill=mistura(base, CONTORNO, .65))
            for y in range(topo + 6, 70, 12):
                d.rectangle((x0 + 4, y, x0 + 7, y + 4), fill=(216, 162, 84) if s.random() < .4 else mistura(base, tema[1], .3))
        if tipo == "tempestade":
            for x in (30, 66):
                pts = [(x, 0)]
                for y in range(10, 60, 10):
                    pts.append((x + s.randint(-8, 8), y))
                d.line(pts, fill=tema[2], width=1)
        chao(mistura(base, (120, 110, 130), .4), mistura(base, CONTORNO, .2))
    elif tipo == "gelo":
        ceu((28, 52, 100), (54, 96, 148), (104, 152, 196), (170, 212, 236), ate=74)
        for x, alto in ((4, 46), (24, 30), (46, 22), (70, 36), (88, 52)):
            d.polygon((x - 20, 80, x, 80 - alto, x + 20, 80), fill=(126, 170, 210))
            d.polygon((x - 7, 80 - alto + 14, x, 80 - alto, x + 7, 80 - alto + 14, x, 80 - alto + 11), fill=(236, 248, 255))
        for _ in range(40):
            d.point((s.randrange(w), s.randrange(78)), fill=(255, 255, 255))
        chao((206, 232, 248), (156, 196, 228))
    elif tipo == "fogo":
        ceu((36, 10, 12), (70, 18, 14), (126, 36, 16), (190, 72, 22), ate=76)
        d.polygon((0, 80, 0, 52, 22, 32, 34, 46, 52, 24, 68, 50, 80, 38, w, 56, w, 80), fill=(44, 18, 18))
        d.line((52, 26, 50, 44, 56, 60, 52, 80), fill=(255, 150, 40), width=2)
        for _ in range(50):
            d.point((s.randrange(w), s.randrange(80)), fill=(255, 190, 70))
        chao((52, 26, 24), (232, 110, 30))
    elif tipo == "forja":
        ceu((46, 30, 24), (64, 40, 30), (84, 52, 34), (104, 64, 38), ate=76)
        for y in range(2, 76, 8):
            for x in range(-((y // 8) % 2) * 7, w, 15):
                d.rectangle((x, y, x + 13, y + 6), outline=(38, 24, 20))
        d.ellipse((60, 40, 96, 92), fill=(30, 16, 14))
        d.ellipse((66, 56, 90, 88), fill=(214, 100, 30))
        d.ellipse((71, 66, 85, 86), fill=(255, 200, 80))
        chao((66, 52, 46), (40, 30, 28))
    else:  # arena
        ceu((74, 70, 124), (120, 88, 130), (190, 116, 108), (236, 164, 100), ate=40)
        d.rectangle((0, 34, w, 78), fill=(178, 138, 98))
        for x in range(4, w, 18):
            d.rectangle((x, 46, x + 10, 72), fill=(92, 62, 56))
            d.ellipse((x, 41, x + 10, 51), fill=(92, 62, 56))
        d.line((0, 34, w, 34), fill=(226, 190, 140), width=2)
        chao((206, 158, 100), (170, 122, 78))
    return im


def moldura(tema, metal=(OURO, OURO_CLARO, OURO_ESCURO)):
    ouro, claro_ouro, ouro_escuro = metal
    fundo, meio, claro = tema
    escuro = mistura(fundo, CONTORNO, .45)
    im = Image.new("RGBA", (W, H), mistura(fundo, CONTORNO, .7) + (255,))
    d = ImageDraw.Draw(im)
    d.rectangle((5, 5, W - 6, H - 6), fill=escuro, outline=CONTORNO)
    d.rectangle((6, 6, W - 7, H - 7), outline=ouro_escuro)
    # faixa com o desenho geometrico nas cores do heroi
    a, b = mistura(meio, escuro, .25), mistura(claro, escuro, .45)
    for y in range(8, H - 14, 12):
        for x, lado in ((8, 1), (W - 9, -1)):
            d.polygon((x, y, x + 8 * lado, y + 6, x, y + 12), fill=a)
            d.polygon((x, y + 3, x + 4 * lado, y + 6, x, y + 9), fill=b)
    for x in range(18, W - 24, 12):
        for y, lado in ((8, 1), (H - 9, -1)):
            d.polygon((x, y, x + 6, y + 8 * lado, x + 12, y), fill=a)
            d.polygon((x + 3, y, x + 6, y + 4 * lado, x + 9, y), fill=b)
    d.rectangle((17, 17, W - 18, H - 18), fill=escuro, outline=ouro_escuro)
    # cantos e pontas douradas
    for x, y, sx, sy in ((5, 5, 1, 1), (W - 6, 5, -1, 1), (5, H - 6, 1, -1), (W - 6, H - 6, -1, -1)):
        d.line((x, y + 16 * sy, x, y, x + 16 * sx, y), fill=ouro, width=1)
        d.line((x + sx, y + 14 * sy, x + sx, y + sy, x + 14 * sx, y + sy), fill=claro_ouro)
        d.rectangle((min(x + 3 * sx, x + 6 * sx), min(y + 3 * sy, y + 6 * sy), max(x + 3 * sx, x + 6 * sx), max(y + 3 * sy, y + 6 * sy)), outline=ouro)
    d.polygon((60, 5, 80, 5, 70, 15), fill=ouro, outline=CONTORNO)
    for x, lado in ((5, 1), (W - 6, -1)):
        d.polygon((x, 94, x + 8 * lado, 104, x, 114), fill=ouro, outline=CONTORNO)
    return im


def placa(d, caixa, cor, borda=OURO, bico=4):
    x0, y0, x1, y1 = caixa
    meio = (y0 + y1) // 2
    d.polygon((x0 + bico, y0, x1 - bico, y0, x1, meio, x1 - bico, y1, x0 + bico, y1, x0, meio), fill=cor, outline=borda)


def punho(d, x, y):
    d.rectangle((x + 1, y + 1, x + 6, y + 6), fill=(236, 176, 112), outline=(120, 70, 40))
    for i in (2, 4):
        d.line((x + i, y + 2, x + i, y + 3), fill=(120, 70, 40))
    d.rectangle((x + 2, y + 7, x + 5, y + 8), fill=(214, 160, 60))


def coracao(d, x, y):
    for i, linha in enumerate((".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X...")):
        for j, c in enumerate(linha):
            if c == "X":
                d.point((x + j + 1, y + i + 2), fill=(232, 62, 82))
    d.point((x + 2, y + 3), fill=(255, 180, 190))


def bota(d, x, y):
    d.polygon((x + 3, y + 1, x + 6, y + 1, x + 6, y + 5, x + 8, y + 6, x + 8, y + 8, x + 3, y + 8), fill=(70, 150, 220), outline=(24, 60, 100))
    for i in (2, 4, 6):
        d.line((x, y + i, x + 2, y + i), fill=(230, 236, 246))


# cartas de equipamento: a mesma estrutura da carta de heroi, com metal e fundo da raridade
METAIS = [((168, 132, 108), (214, 184, 160), (96, 72, 60)),     # comum: bronze
          ((150, 178, 214), (222, 238, 255), (78, 100, 140)),   # raro: prata azulada
          (OURO, OURO_CLARO, OURO_ESCURO)]                      # lendario: ouro
TEMAS_ITEM = [((70, 56, 54), (122, 98, 84), (190, 160, 130)),
              ((28, 52, 96), (62, 108, 172), (150, 200, 255)),
              ((104, 36, 40), (176, 100, 44), (255, 214, 110))]


def gerar_itens():
    import icones_itens as itens

    saida = Image.new("RGBA", (W * 2 * len(itens.PECAS), H * 2 * len(METAIS)))
    for r, metal in enumerate(METAIS):
        ouro, claro, escuro_metal = metal
        tema = TEMAS_ITEM[r]
        fundo = tema[0]
        for p, desenho in enumerate(itens.PECAS):
            im = moldura(tema, metal)
            d = ImageDraw.Draw(im)
            x0, y0, x1, y1 = 24, 24, 116, 104
            cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
            d.rectangle((x0 - 2, y0 - 2, x1 + 1, y1 + 1), fill=mistura(fundo, CONTORNO, .55), outline=ouro)
            for raio, t in ((38, .25), (30, .5), (21, .8)):  # clarao atras da peca
                d.ellipse((cx - raio, cy - raio, cx + raio, cy + raio), fill=mistura(mistura(fundo, CONTORNO, .55), tema[1], t))
            if r:  # raios de luz nas pecas melhores
                for dx, dy in ((-44, -38), (44, -38), (-44, 38), (44, 38), (0, -39), (0, 39)):
                    d.line((cx + dx // 2, cy + dy // 2, cx + dx, cy + dy), fill=mistura(tema[1], tema[2], .5))
            d.rectangle((x0 - 1, y0 - 1, x1, y1), outline=CONTORNO)
            # medalhao no lugar do overall: uma, duas ou tres pedras
            d.ellipse((8, 8, 40, 40), fill=ouro, outline=CONTORNO)
            d.ellipse((11, 11, 37, 37), fill=escuro_metal, outline=claro)
            for gx, gy in [[(24, 24)], [(19, 24), (29, 24)], [(24, 18), (18, 29), (30, 29)]][r]:
                d.polygon((gx, gy - 5, gx + 5, gy, gx, gy + 5, gx - 5, gy), fill=tema[2], outline=CONTORNO)
                d.point((gx - 1, gy - 2), fill=(255, 255, 255))
            # placas: nome, raridade, descricao e preco
            base = mistura(fundo, CONTORNO, .35)
            placa(d, (12, 107, W - 13, 124), mistura(fundo, tema[1], .35), ouro, bico=5)
            placa(d, (30, 124, W - 31, 134), (62, 40, 32), escuro_metal)
            d.rectangle((19, 137, W - 20, 183), fill=base, outline=mistura(tema[1], base, .4))
            placa(d, (26, 187, W - 27, 199), mistura(fundo, tema[1], .3), ouro, bico=5)
            im = im.resize((W * 2, H * 2), Image.NEAREST)
            peca = Image.new("RGBA", (itens.LADO, itens.LADO))
            desenho(ImageDraw.Draw(peca), r, itens.MATERIAL[r])
            peca = itens.volume(peca, itens.MATERIAL[r]).resize((itens.LADO * 3, itens.LADO * 3), Image.NEAREST)
            im.alpha_composite(peca, (cx * 2 - peca.width // 2, cy * 2 - peca.height // 2))
            saida.paste(im, (p * W * 2, r * H * 2))
    saida.save("cromos_itens.png")
    return saida


def gerar(meta, icones_png="icones.png", folha_png="folha_vermelho.png"):
    folha = Image.open(folha_png).convert("RGBA")
    icones = Image.open(icones_png).convert("RGBA")
    saida = Image.new("RGBA", (W * 2 * len(ORDEM), H * 2))
    for n, heroi in enumerate(ORDEM):
        tema = TEMAS[heroi]
        fundo = tema[0]
        im = moldura(tema)
        x0, y0, x1, y1 = JANELA
        arte = cenario(heroi, tema)
        linha = meta["anim"][heroi]["parado"][0]
        # so a celula do heroi, para nao pegar os pes da linha de cima
        celula = meta["quadros"][linha][0]
        esq, topo = celula % meta["cols"] * meta["w"], celula // meta["cols"] * meta["h"]
        boneco = folha.crop((esq + meta["peX"] - 48, max(topo, topo + meta["peY"] - 90), esq + meta["peX"] + 48, topo + meta["h"]))
        boneco = boneco.crop(boneco.getbbox())
        larg, chao = x1 - x0, y1 - y0 - 6
        ImageDraw.Draw(arte).ellipse((larg // 2 - 24, chao - 4, larg // 2 + 24, chao + 3), fill=mistura(fundo, CONTORNO, .5))
        im.paste(arte, (x0, y0))
        d = ImageDraw.Draw(im)
        d.rectangle((x0 - 2, y0 - 2, x1 + 1, y1 + 1), outline=OURO)
        d.rectangle((x0 - 1, y0 - 1, x1, y1), outline=CONTORNO)
        # selo do overall
        selo = [(24, 9), (30, 14), (39, 13), (38, 22), (43, 27), (38, 32), (39, 40), (31, 39), (24, 46),
                (17, 39), (9, 40), (10, 32), (5, 27), (10, 22), (9, 13), (18, 14)]
        selo = [(x + 3, y) for x, y in selo]  # um pouco para dentro do cartao
        d.polygon(selo, fill=OURO, outline=CONTORNO)
        d.polygon([(27 + (x - 27) * .78, 27 + (y - 27) * .78) for x, y in selo], fill=OURO_ESCURO, outline=OURO_CLARO)
        # icone da classe (a passiva do heroi)
        col = 56 if heroi in ("carrasco", "flecha", "cartomante", "relojoeiro", "maestro", "jardineira") else 0  # sem passiva: selo do especial
        ic = icones.crop((col, n * 28, col + 28, n * 28 + 28))
        im.alpha_composite(ic, (103, 13))
        # placas: nome, classe, atributos e salario
        base = mistura(fundo, CONTORNO, .15)
        placa(d, (16, 115, W - 17, 134), mistura(fundo, tema[1], .25), bico=5)
        placa(d, (30, 134, W - 31, 143), (62, 40, 32), OURO_ESCURO)
        for i, icone in enumerate((punho, coracao, bota)):
            y = 146 + i * 13
            d.rectangle((22, y, W - 23, y + 11), fill=base, outline=mistura(tema[1], base, .5))
            icone(d, 25, y + 1)
        placa(d, (26, 187, W - 27, 199), mistura(fundo, tema[1], .2), bico=5)
        # o cartao e ampliado em dobro e o boneco entra maior, sem deformar os pixels
        im = im.resize((W * 2, H * 2), Image.NEAREST)
        k = 3 if boneco.height * 3 <= chao * 2 + 2 and boneco.width * 3 <= larg * 2 else 2  # folga para o cocar da Yara
        boneco = boneco.resize((boneco.width * k, boneco.height * k), Image.NEAREST)
        x, y = x0 * 2 + (larg * 2 - boneco.width) // 2, y0 * 2 + max(0, chao * 2 - boneco.height)
        corte = max(0, x0 * 2 - x)
        im.alpha_composite(boneco.crop((corte, 0, boneco.width - corte, boneco.height)), (x + corte, y))
        saida.paste(im, (n * W * 2, 0))
    saida.save("cromos.png")
    return saida


if __name__ == "__main__":
    import sprites

    gerar(sprites.gerar())
