"""Moon, o suporte que colhe almas: o desenho do dono separado em partes e animado (ainda fora do jogo)."""
import math
import os

from PIL import Image, ImageDraw

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')
ORIG = Image.open(os.path.join(RAIZ, 'moon_pixels.png')).convert('RGBA')
LARG, ALT = 112, 84
PE_X, PE_Y = 40, 76
MEIO = 17                      # coluna do centro do corpo no desenho
MAO = (26, 23)                 # mao do cajado
ANEL = (8, 10)                 # centro do circulo azul
ALMAS = 8
AZUL, CIANO, BRANCO = (0, 172, 255, 255), (24, 240, 255, 255), (240, 242, 255, 255)
PRATA = (190, 198, 226, 255)


def luminoso(c):
    return c[2] > 180 and c[2] > c[0] + 60 or (c[2] > 200 and c[0] > 170 and c[1] > 180)


def parte_de(x, y, c):
    ombreira = 10 <= x <= 13 and 10 <= y <= 13
    if x <= 14 and y <= 19 and c[2] > 180 and c[2] > c[0] + 120 and not ombreira:
        return 'anel'
    if (x >= 29 and y <= 21) or (x >= 24 and y >= 18 and luminoso(c)):
        return 'cajado'
    return 'corpo'


def separar():
    partes = {n: Image.new('RGBA', ORIG.size) for n in ('anel', 'corpo', 'cajado')}
    for x in range(ORIG.width):
        for y in range(ORIG.height):
            c = ORIG.getpixel((x, y))
            if c[3]:
                partes[parte_de(x, y, c)].putpixel((x, y), c)
    return partes


PARTES = separar()
CRISTAL = PARTES['cajado'].crop((29, 14, 36, 21))


def origem():
    return PE_X - MEIO, PE_Y - ORIG.height


def brilho(q, x, y, r, cor, alfa):
    c = Image.new('RGBA', q.size)
    ImageDraw.Draw(c).ellipse([x - r, y - r, x + r, y + r], fill=cor[:3] + (int(max(0, min(255, alfa))),))
    q.alpha_composite(c)


def alma(q, x, y, rastro=(0, 0), forca=1.0):
    """Uma alma: cabeca clara com halo e um rabicho."""
    x, y = round(x), round(y)
    brilho(q, x, y, 3, CIANO, 80 * forca)
    d = ImageDraw.Draw(q)
    for k, cor in ((3, AZUL[:3] + (90,)), (2, AZUL[:3] + (170,)), (1, CIANO)):
        d.point((round(x + rastro[0] * k), round(y + rastro[1] * k)), fill=cor)
    d.rectangle([x - 1, y - 1, x, y], fill=BRANCO)


def anel(q, fase, almas, dx=0, dy=0, aceso=0.0):
    """O circulo azul nas costas: flutua, brilha e carrega as almas colhidas."""
    x0, y0 = origem()
    cx, cy = x0 + ANEL[0] + dx, y0 + ANEL[1] + dy
    brilho(q, cx, cy, 11 + aceso * 4, AZUL, 28 + 90 * aceso)
    q.alpha_composite(PARTES['anel'], (x0 + dx, y0 + dy))
    # uma luz corre pelo aro
    d = ImageDraw.Draw(q)
    for k in range(5):
        a = fase - k * 0.17
        d.point((round(cx + math.cos(a) * 9), round(cy + math.sin(a) * 9.5)), fill=BRANCO[:3] + (255 - k * 48,))
    for i in range(almas):
        a = fase * 0.5 + i * 2 * math.pi / ALMAS
        alma(q, cx + math.cos(a) * 12.5, cy + math.sin(a) * 12.5, (math.sin(a) * 1.2, -math.cos(a) * 1.2), 1 + aceso)


def corpo(q, balanco=0.0, inclina=0.0, sobe=0):
    """O manto: a barra balanca e o tronco pode inclinar."""
    x0, y0 = origem()
    px = PARTES['corpo'].load()
    for y in range(ORIG.height):
        barra = max(0, y - 28) / 18
        dx = round(balanco * barra + inclina * max(0, 34 - y))
        dy = -sobe if y < 30 else 0
        for x in range(ORIG.width):
            if px[x, y][3]:
                q.putpixel((x0 + x + dx, y0 + y + dy), px[x, y])
                if y == 29 and sobe > 0:
                    q.putpixel((x0 + x + dx, y0 + y), px[x, y])


CRISTALZAO = CRISTAL.resize((11, 11), Image.NEAREST)
REPOUSO = -48                                  # angulo do cajado parado


def cajado(q, mao, angulo):
    """Cajado grande girando em volta da mao; o cristal e o do desenho, ampliado."""
    d = ImageDraw.Draw(q)
    t = math.radians(angulo)
    ux, uy = math.cos(t), math.sin(t)
    mx, my = mao
    cabo = [(mx - ux * 11, my - uy * 11), (mx + ux * 13, my + uy * 13)]
    d.line([(round(x), round(y)) for x, y in cabo], fill=PRATA, width=2)
    d.line([(round(x), round(y - 1)) for x, y in cabo], fill=BRANCO, width=1)
    cx, cy = mx + ux * 16, my + uy * 16
    brilho(q, cx, cy, 7, CIANO, 55)
    q.alpha_composite(CRISTALZAO, (round(cx) - 5, round(cy) - 5))
    d.rectangle([round(mx) - 1, round(my) - 1, round(mx) + 1, round(my) + 1], fill=(170, 142, 124, 255))
    return cx, cy


def base_mao(sobe=0, inclina=0.0):
    x0, y0 = origem()
    return x0 + MAO[0] + round(inclina * (34 - MAO[1])), y0 + MAO[1] - sobe


def parado(i, almas=0):
    f = 2 * math.pi * i / 24
    q = Image.new('RGBA', (LARG, ALT))
    sobe = 1 if math.sin(f) > 0.4 else 0
    anel(q, f, almas, dy=round(math.sin(f) * 1.6))
    corpo(q, balanco=math.sin(f - 0.6) * 0.9, sobe=sobe)
    mx, my = base_mao(sobe)
    cajado(q, (mx, my + round(math.sin(f + 1.4))), REPOUSO)
    return q


def manto(q, giro, inclina, sobe):
    x0, y0 = origem()
    px = PARTES['corpo'].load()
    vai = math.sin(giro) * 2
    for x in range(ORIG.width):
        ergue = round(1.6 * max(0.0, math.sin(giro + x * 0.55)))     # a barra levanta em ondas
        for y in range(ORIG.height):
            if not px[x, y][3]:
                continue
            barra = max(0, y - 26) / 20
            borda = 0.5 if 12 < x < 24 else 1.0                       # o meio balanca menos que as abas
            dx = round(vai * barra * borda - 1.6 * barra + inclina * max(0, 34 - y))
            if y >= 36:                                               # encurta a coluna sem abrir buraco
                dy = -round(ergue * (y - 36) / 10)
            else:
                dy = -sobe
            q.putpixel((x0 + x + dx, y0 + y + dy), px[x, y])
            if y == 35 and sobe:
                q.putpixel((x0 + x + dx, y0 + y), px[x, y])


def mover(i, almas=0):
    giro = 2 * math.pi * i / 16
    q = Image.new('RGBA', (LARG, ALT))
    sobe = round(abs(math.sin(giro)))
    anel(q, giro * 2, almas, dx=-1, dy=round(math.sin(giro * 2 - 1) * 1.2) - sobe)
    manto(q, giro, 0.04, sobe)
    mx, my = base_mao(sobe)
    cajado(q, (mx + 1, my), REPOUSO + round(math.sin(giro * 2) * 3))
    return q


def suave(a, b, t):
    t = max(0.0, min(1.0, t))
    return a + (b - a) * t * t * (3 - 2 * t)


def curva(chaves, t):
    for (t0, v0), (t1, v1) in zip(chaves, chaves[1:]):
        if t <= t1:
            return suave(v0, v1, (t - t0) / (t1 - t0))
    return chaves[-1][1]


ALVO = (PE_X + 66, PE_Y - 22)


def orbe(q, x, y, r, forca=1.0):
    brilho(q, x, y, r * 2.2, AZUL, 70 * forca)
    brilho(q, x, y, r * 1.35, CIANO, 170 * forca)
    brilho(q, x, y, max(1, r * 0.7), BRANCO, 255 * forca)


def estouro(q, x, y, k, tam=1.0):
    brilho(q, x, y, 3 + k * 7 * tam, CIANO, 200 * (1 - k))
    d = ImageDraw.Draw(q)
    for j in range(8):
        a = j * math.pi / 4 + 0.3
        r = 2 + k * 9 * tam
        d.line([(x + math.cos(a) * r, y + math.sin(a) * r), (x + math.cos(a) * (r + 3), y + math.sin(a) * (r + 3))], fill=BRANCO[:3] + (int(255 * (1 - k)),))


def atacar(t, almas=0, solto=True):
    """t em ms (0 a 1100): aponta o cajado, forma o orbe, dispara de longe e a alma volta para o circulo."""
    ang = curva([(0, REPOUSO), (180, -75), (330, -8), (400, -22), (480, -12), (850, REPOUSO)], t)
    incl = curva([(0, 0), (180, -0.04), (300, -0.06), (400, 0.07), (600, 0.04), (850, 0)], t)
    q = Image.new('RGBA', (LARG, ALT))
    anel(q, t / 180, almas + (t >= 980), aceso=max(0, 1 - abs(t - 990) / 110))
    corpo(q, balanco=-incl * 9, inclina=incl)
    mx, my = base_mao(0, incl)
    mao = (mx + curva([(0, 0), (300, 1), (360, 3), (400, 0), (600, 1), (850, 0)], t),
           my + curva([(0, 0), (180, -4), (330, -3), (850, 0)], t))
    ponta = cajado(q, mao, ang)
    if solto and 120 <= t < 360:  # o orbe se forma no cristal, puxando fagulhas
        k = (t - 120) / 240
        orbe(q, ponta[0] + 3, ponta[1], 1.4 + 2.8 * k)
        d = ImageDraw.Draw(q)
        for j in range(7):
            a = j * 0.9 + t / 90
            r = 11 * (1 - (k * 2 + j * 0.13) % 1) + 2
            d.point((ponta[0] + 3 + math.cos(a) * r, ponta[1] + math.sin(a) * r), fill=CIANO)
    saida = (PE_X + 28, PE_Y - 24)
    if solto and 360 <= t < 440:
        estouro(q, saida[0], saida[1], (t - 360) / 80, 0.6)
    if solto and 360 <= t < 620:  # o orbe voa
        u = (t - 360) / 260
        voa = lambda v: (saida[0] + (ALVO[0] - saida[0]) * v, saida[1] + (ALVO[1] - saida[1]) * v + math.sin(v * 9) * 1.2)
        for j in range(9, 0, -1):
            v = u - j * 0.045
            if v > 0:
                brilho(q, *voa(v), 3.2 - j * 0.25, AZUL, 190 - j * 19)
        orbe(q, *voa(u), 3.6)
    if solto and 620 <= t < 800:
        estouro(q, ALVO[0], ALVO[1], (t - 620) / 180)
    if solto and 660 <= t < 980:  # a alma sai do alvo e volta em arco para o circulo
        x0, y0 = origem()
        fim = (x0 + ANEL[0], y0 + ANEL[1])

        def em(u):
            u = max(0.0, min(1.0, u))
            meio = ((ALVO[0] + fim[0]) / 2, fim[1] - 22)
            return tuple((1 - u) ** 2 * ALVO[i] + 2 * (1 - u) * u * meio[i] + u * u * fim[i] for i in (0, 1))
        u = ((t - 660) / 320) ** 1.2
        for j in range(9, 0, -1):
            brilho(q, *em(u - j * 0.035), 1.4, AZUL, 190 - j * 18)
        alma(q, *em(u), forca=1.6)
    return q


# --- no jogo ---
CELULA = (PE_X - 32, PE_Y - 69, PE_X - 32 + 96, PE_Y - 69 + 76)


def folha_jogo():
    """60 quadros por segundo; o orbe, as almas e o luar quem desenha e o jogo."""
    from fluido import Pronta
    celula = lambda qs: [q.crop(CELULA) for q in qs]
    tempos = lambda k, a, b: [a + (b - a) * i / (k - 1) for i in range(k)]
    andar = celula([mover(i * 16 / 48) for i in range(48)])
    return {'parado': Pronta(celula([parado(i * 24 / 80) for i in range(80)]), 12),
            'andar': Pronta(andar, 16), 'correr': Pronta(andar, 16), 'rolar': Pronta(andar[:36], 12),
            'mirar': Pronta(celula([atacar(t, solto=False) for t in tempos(22, 0, 360)]), 8),
            'atacar': Pronta(celula([atacar(t, solto=False) for t in tempos(24, 360, 850)]), 10)}


def luar(q, x, forca, t):
    """Circulo de luar no chao e coluna de luz."""
    y = PE_Y
    c = Image.new('RGBA', q.size)
    d = ImageDraw.Draw(c)
    for r, cor in ((15, CIANO), (11, AZUL)):
        d.ellipse([x - r, y - r * 0.3, x + r, y + r * 0.3], outline=cor[:3] + (int(255 * forca),), width=1)
    for k in range(6):
        a = t / 90 + k * math.pi / 3
        d.point((x + math.cos(a) * 13, y + math.sin(a) * 4), fill=BRANCO[:3] + (int(255 * forca),))
    d.rectangle([x - 8, 0, x + 8, y], fill=AZUL[:3] + (int(45 * forca),))
    d.rectangle([x - 3, 0, x + 3, y], fill=CIANO[:3] + (int(60 * forca),))
    q.alpha_composite(c)


def troca(t, inimigo):
    """t em ms (0 a 1500): com 8 almas, Moon e o inimigo somem em luar e reaparecem trocados."""
    meu, dele = PE_X, PE_X + 46
    q = Image.new('RGBA', (LARG, ALT))
    forca = curva([(0, 0), (300, 1), (1100, 1), (1450, 0)], t)
    if forca > 0:
        luar(q, meu, forca, t)
        luar(q, dele, forca, t + 200)
    some = curva([(0, 1), (500, 1), (680, 0), (820, 0), (1000, 1), (1500, 1)], t)  # largura do boneco
    trocado = t >= 750
    almas = ALMAS if t < 620 else 0
    eu = Image.new('RGBA', (LARG, ALT))
    anel(eu, t / (180 - min(t, 600) * 0.2), almas, aceso=curva([(0, 0), (480, 1), (750, 0.6), (1500, 0)], t))
    corpo(eu)
    cajado(eu, (base_mao()[0], base_mao()[1] - curva([(0, 0), (400, 7), (900, 7), (1200, 0)], t)),
           curva([(0, REPOUSO), (400, -92), (900, -92), (1200, REPOUSO)], t))

    def por(img, centro, x):
        if some <= 0.02:
            return
        larg, alt = max(1, round(img.width * some)), round(img.height * (1 + (1 - some) * 0.5))
        m = img.resize((larg, alt), Image.NEAREST)
        if some < 0.9:  # vira luz
            m = Image.blend(m, Image.composite(Image.new('RGBA', m.size, CIANO), m, m.getchannel('A')), 1 - some)
        q.alpha_composite(m, (round(x - centro * some), PE_Y - round(PE_Y * (1 + (1 - some) * 0.5))))

    outro = Image.new('RGBA', (LARG, ALT))
    outro.alpha_composite(inimigo, (PE_X - inimigo.width // 2, PE_Y - inimigo.height))
    por(eu, PE_X, dele if trocado else meu)
    por(outro, PE_X, meu if trocado else dele)
    if 600 <= t < 880:  # as duas almas cruzam
        u = (t - 600) / 280
        for a, b, alto in ((meu, dele, 34), (dele, meu, 16)):
            for j in range(7, -1, -1):
                v = max(0, u - j * 0.04)
                p = (a + (b - a) * v, PE_Y - 22 - math.sin(math.pi * v) * alto)
                alma(q, *p, forca=1.5) if j == 0 else brilho(q, *p, 2, AZUL, 180 - j * 22)
    return q
