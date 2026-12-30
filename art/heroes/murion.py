"""Murion, o duelista: o desenho do dono separado em partes e animado (ainda fora do jogo)."""
import math
import os
import random

from PIL import Image, ImageDraw

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')
ORIG = Image.open(os.path.join(RAIZ, 'murion_pixels.png')).convert('RGBA')
# linhas e colunas repetidas: aumenta o boneco sem engrossar braco, perna ou cabeca
LINHAS, COLUNAS = [15, 21, 25, 30, 33, 38, 41], [9, 15, 29, 36]

LARG, ALT = 128, 106     # quadro
PE_X, PE_Y = 42, 94      # ponto no chao
FLUTUA = 5               # altura em que ele paira
MEIO = 24                # coluna do centro do corpo (ja aumentado)


def azul(c):
    return c[2] > c[0] + 60


def vermelho(c):
    return c[0] > c[1] + 60 and c[0] > c[2] + 20


def parte_de(x, y, c):
    if y <= 14 and x <= 17 and azul(c):
        return 'asa_azul'
    if y <= 14 and x >= 28 and vermelho(c):
        return 'asa_vermelha'
    if x <= 15 and y >= 20 and (y < 29 or azul(c)):
        return 'braco_azul'
    if (20 <= y <= 24 and x >= 29) or (y >= 25 and x >= 32):
        return 'braco_vermelho'
    return 'corpo'


def aumentar(img):
    ys = [y for r in range(img.height) for y in [r] * (2 if r in LINHAS else 1)]
    xs = [x for c in range(img.width) for x in [c] * (2 if c in COLUNAS else 1)]
    m = Image.new('RGBA', (len(xs), len(ys)))
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            m.putpixel((i, j), img.getpixel((x, y)))
    return m


def separar():
    partes = {n: Image.new('RGBA', ORIG.size) for n in ('asa_azul', 'asa_vermelha', 'corpo', 'braco_azul', 'braco_vermelho')}
    for x in range(ORIG.width):
        for y in range(ORIG.height):
            c = ORIG.getpixel((x, y))
            if c[3]:
                partes[parte_de(x, y, c)].putpixel((x, y), c)
    return {n: aumentar(p) for n, p in partes.items()}


PARTES = separar()


def colar(quadro, img, dx=0, dy=0, coluna=None, linha=None):
    """Cola uma parte; `coluna(x)` desloca cada coluna na vertical, `linha(y)` cada linha na horizontal."""
    px = img.load()
    for x in range(img.width):
        for y in range(img.height):
            if not px[x, y][3]:
                continue
            tx = x + dx + (linha(y) if linha else 0)
            ty = y + dy + (coluna(x) if coluna else 0)
            if 0 <= tx < quadro.width and 0 <= ty < quadro.height:
                quadro.putpixel((tx, ty), px[x, y])


def base(sobe, asa, inclina=0.0, bracos=True, cauda=0.0, cauda_fase=0.0, braco_dy=0):
    """Um quadro: `asa` > 0 baixa as pontas das asas, `inclina` joga o tronco para a frente."""
    q = Image.new('RGBA', (LARG, ALT))
    x0, y0 = PE_X - MEIO, PE_Y - FLUTUA - PARTES['corpo'].height - sobe
    tronco = lambda y: round(inclina * max(0, 34 - y))

    def capa(y):  # a capa e as pernas ficam para tras no movimento
        k = max(0, y - 30)
        return tronco(y) - round(cauda * k / 5 + math.sin(cauda_fase - k / 4) * cauda * k / 30)

    # a raiz da asa fica presa; quanto mais longe, mais ela sobe ou desce
    colar(q, PARTES['asa_azul'], x0, y0, coluna=lambda x: round(asa * max(0, 17 - x) / 17), linha=tronco)
    colar(q, PARTES['asa_vermelha'], x0, y0, coluna=lambda x: round(asa * max(0, x - 31) / 17), linha=tronco)
    colar(q, PARTES['corpo'], x0, y0, linha=capa)
    if bracos:
        colar(q, PARTES['braco_azul'], x0, y0 + braco_dy, linha=tronco)
        colar(q, PARTES['braco_vermelho'], x0, y0 + braco_dy, linha=tronco)
    return q


def parado(n=12):
    saida = []
    for i in range(n):
        f = 2 * math.pi * i / n
        saida.append(base(round(math.sin(f) * 2), math.sin(f + 1.3) * 5, braco_dy=round(math.sin(f - 0.8))))
    return saida


def mover(n=16):
    saida = []
    for i in range(n):
        f = 2 * math.pi * i / (n / 2)
        saida.append(base(round(math.sin(f) * 1.5), math.sin(f + 1.2) * 8, inclina=0.22,
                          cauda=1.6, cauda_fase=f * 2))
    return saida


AZUL, AZUL_C, AZUL_E = (8, 160, 250, 255), (30, 240, 255, 255), (20, 100, 190, 255)
VERM, VERM_C, VERM_E = (224, 10, 62, 255), (255, 70, 70, 255), (165, 14, 68, 255)
ACO, ACO_E, OURO = (188, 180, 172, 255), (150, 134, 126, 255), (245, 196, 52, 255)


BRANCO = (255, 255, 255)


def luz(q, pontos, cor, alfa):
    """Poligono translucido por cima do quadro."""
    c = Image.new('RGBA', q.size)
    ImageDraw.Draw(c).polygon(pontos, fill=cor[:3] + (max(0, min(255, int(alfa))),))
    q.alpha_composite(c)


def ponto(q, x, y, cor, tam=1):
    ImageDraw.Draw(q).rectangle([round(x), round(y), round(x) + tam - 1, round(y) + tam - 1], fill=cor)


def lua(q, centro, de, ate, forca):
    """Rastro em meia-lua: cheio na ponta da lamina e sumindo para tras, com fio branco."""
    cx, cy = centro
    faixas = ((39, 34, AZUL_C, 235), (34, 28, AZUL, 215), (28, 23, VERM_C, 215), (23, 16, VERM, 170), (16, 11, VERM_E, 90))
    n = 30

    def p(k, r_fora, r_dentro, fora):
        t = k / n
        a = math.radians(de + (ate - de) * t)
        r = r_fora if fora else r_fora - (r_fora - r_dentro) * t ** 0.6   # afina na cauda
        return (cx + math.cos(a) * r, cy + math.sin(a) * r)

    for r_fora, r_dentro, cor, alfa in faixas:
        for k in range(n):
            luz(q, [p(k, r_fora, r_dentro, True), p(k + 1, r_fora, r_dentro, True),
                    p(k + 1, r_fora, r_dentro, False), p(k, r_fora, r_dentro, False)], cor, alfa * forca * ((k + 1) / n) ** 0.8)
    for k in range(n // 3, n):
        ImageDraw.Draw(q).line([p(k, 40, 40, True), p(k + 1, 40, 40, True)], fill=BRANCO + (int(255 * forca),), width=2)
    s = random.Random(int(de * 7 + ate))
    for _ in range(26):  # faiscas soltas do fio
        a = math.radians(de + (ate - de) * s.uniform(0.25, 1.05))
        r = s.uniform(36, 48)
        ponto(q, cx + math.cos(a) * r, cy + math.sin(a) * r, s.choice((AZUL_C, VERM_C, BRANCO + (255,))), s.choice((1, 1, 2)))


def impacto(q, x, fase):
    """A porrada no chao: clarao, onda, rachaduras, colunas de luz e pedacos voando."""
    y = PE_Y
    k = fase / 5
    d = ImageDraw.Draw(q)
    s = random.Random(11)
    for i in range(9):  # rachaduras
        a = math.pi * (i / 4.5) + s.uniform(-0.2, 0.2)
        px, py = x, y
        for j in range(3):
            nx = px + math.cos(a) * s.uniform(4, 8) + s.uniform(-2, 2)
            ny = py + math.sin(a) * s.uniform(1, 2.5)
            d.line([(px, py), (nx, ny)], fill=(96, 62, 36, int(255 * (1 - k * 0.5))), width=1)
            px, py = nx, ny
    onda = 8 + fase * 9
    for largura, cor in ((2, BRANCO + (255,)), (1, AZUL_C)):
        c = Image.new('RGBA', q.size)
        r = onda - (0 if largura == 2 else 4)
        ImageDraw.Draw(c).ellipse([x - r, y - r * 0.3, x + r, y + r * 0.3], outline=cor[:3] + (int(255 * (1 - k)),), width=largura)
        q.alpha_composite(c)
    for dx, alto, larg, cor in ((-9, 26, 3, AZUL_C), (0, 38, 5, BRANCO), (9, 28, 3, VERM_C), (-17, 14, 2, AZUL), (17, 16, 2, VERM)):
        h = alto * (1 - k) * (1.0 if fase else 0.8)
        if h > 2:  # colunas de energia
            luz(q, [(x + dx - larg, y), (x + dx, y - h), (x + dx + larg, y)], cor, 230 * (1 - k))
    if fase < 2:  # clarao em estrela
        r = 15 - fase * 5
        for ax, ay in ((1, 0), (0, 1)):
            luz(q, [(x - r * 1.6 * ax - ay * 2, y - 2 - r * ay - ax * 2), (x + ay * 2, y - 2 + ax * 2),
                    (x + r * 1.6 * ax + ay * 2, y - 2 + r * ay + ax * 2), (x - ay * 2, y - 2 - ax * 2)], BRANCO, 240)
    for i in range(22):  # pedacos do chao e estilhacos de luz
        a = s.uniform(math.pi * 1.05, math.pi * 1.95)
        v = s.uniform(14, 38)
        t = (fase + 0.6) / 5
        px, py = x + math.cos(a) * v * t * 1.2, y + math.sin(a) * v * t + 26 * t * t
        if py < y + 2:
            ponto(q, px, py, s.choice(((120, 82, 50, 255), (160, 116, 72, 255), AZUL_C, VERM_C, BRANCO + (255,))), s.choice((1, 2, 2)))


def carga(q, x, y, fase):
    """No alto, a energia das duas cores e puxada para as laminas."""
    s = random.Random(5)
    for i in range(20):
        a = s.uniform(0, 2 * math.pi)
        r = s.uniform(10, 26) * (1 - fase / 3.4)
        cor = AZUL_C if i % 2 else VERM_C
        for j in range(3):
            ponto(q, x + math.cos(a) * (r + j * 2), y + math.sin(a) * (r + j * 2), cor[:3] + (255 - j * 80,))
    ponto(q, x - 1, y - 1, BRANCO + (255,), 3)


def golpe(maos, ang, asa, incl, sobe, rastro=None, comp=24, brilho=0, junta=None, bate=None):
    """Maos juntas em `maos` (a partir do peito), laminas lado a lado apontando para `ang` graus."""
    q = base(sobe, asa, inclina=incl, bracos=False)
    y0 = PE_Y - FLUTUA - PARTES['corpo'].height - sobe
    puxa = round(incl * 16)
    cx, cy = PE_X + 1 + puxa, y0 + 20                        # peito
    ombro_a, ombro_v = (cx - 7, cy - 1), (cx + 6, cy - 1)
    mx, my = cx + maos[0], cy + maos[1]
    t = math.radians(ang)
    ux, uy = math.cos(t), math.sin(t)
    nx, ny = -uy, ux                                          # de um lado para o outro da lamina

    def p(k, lado=0.0):
        return (round(mx + ux * k + nx * lado), round(my + uy * k + ny * lado))

    if rastro:
        lua(q, (cx + 4, cy), *rastro)
    if brilho:  # laminas acesas
        for folga, alfa in ((5.5, 60), (3.5, 110)):
            luz(q, [p(3, -folga), p(comp, -folga), p(comp + folga, 0), p(comp, folga), p(3, folga)],
                BRANCO if folga < 4 else AZUL_C, alfa * brilho)
    d = ImageDraw.Draw(q)

    def braco(ombro, cor, sombra, dobra):
        ex, ey = (ombro[0] + mx) / 2 + dobra, (ombro[1] + my) / 2 + 4
        cot = (round(ex), round(ey))
        d.line([ombro, cot], fill=sombra, width=3)
        d.line([cot, (mx, my)], fill=cor, width=3)
        d.rectangle([cot[0] - 1, cot[1] - 1, cot[0], cot[1]], fill=ACO)

    braco(ombro_a, AZUL, AZUL_E, -4)
    # as duas espadas coladas: metade azul, metade vermelha
    for lado, cor, clara in ((-1.0, AZUL, AZUL_C), (1.0, VERM, VERM_C)):
        d.line([p(4, lado), p(comp - 3, lado)], fill=cor, width=2)
        d.line([p(6, lado * 1.8), p(comp - 4, lado * 1.8)], fill=clara, width=1)
        d.line([p(comp - 3, lado), p(comp, 0)], fill=clara, width=1)
    if brilho:
        d.line([p(5), p(comp - 1)], fill=BRANCO + (255,), width=1)
    d.line([p(3, -3), p(3, 3)], fill=ACO_E, width=2)          # guarda
    d.line([p(-4), p(2)], fill=ACO_E, width=2)                # punho
    d.point(p(-5), fill=OURO)
    braco(ombro_v, VERM, VERM_E, 4)
    d.rectangle([mx - 2, my - 1, mx + 1, my + 2], fill=ACO)   # maos juntas
    d.line([(mx - 2, my + 2), (mx + 1, my + 2)], fill=ACO_E)
    if junta is not None:
        carga(q, *p(comp * 0.6), junta)
    if bate is not None:
        impacto(q, p(comp)[0], bate)
    return q


# poses-chave do corte: ms, mao x, mao y, angulo, asa, inclina, sobe, comprimento, brilho
CHAVES = [(0, 5, 8, 5, 1, .04, 0, 24, 0), (140, 3, 6, -55, 0, 0, 0, 24, .1), (320, 2, 3, -90, 1, 0, 0, 24, .5),
          (500, 2, 3, -90, 1, 0, 0, 24, .6), (640, 2, -8, -102, -2, -.04, 1, 24, .4), (760, 0, -18, -132, -5, -.10, 3, 25, .6),
          (890, -3, -21, -164, -8, -.15, 5, 26, .8), (1180, -4, -23, -178, -10, -.19, 7, 26, 1.3),
          (1250, 6, -18, -80, -5, .04, 5, 28, 1.0), (1305, 15, 0, 8, 6, .24, -1, 28, 1.2), (1350, 14, 14, 52, 12, .38, -5, 28, 1.2),
          (1450, 14, 15, 56, 11, .39, -6, 28, .9), (1680, 14, 15, 54, 8, .32, -5, 28, .2), (1880, 12, 12, 46, 5, .21, -3, 26, 0),
          (2060, 8, 10, 24, 2, .09, -1, 24, 0), (2200, 5, 8, 5, 1, .04, 0, 24, 0)]
TOPO, BATE = 1180, 1350


def pose(t):
    """Curva suave pelas poses-chave: sem parar em cada uma, parando so onde o movimento vira."""
    i = max(k for k in range(len(CHAVES) - 1) if CHAVES[k][0] <= t)
    t0, t1 = CHAVES[i][0], CHAVES[i + 1][0]
    u = min(1.0, (t - t0) / (t1 - t0))
    saida = []
    for c in range(1, len(CHAVES[0])):
        def inclinacao(k):
            if k in (0, len(CHAVES) - 1):
                return 0.0
            a = (CHAVES[k][c] - CHAVES[k - 1][c]) / (CHAVES[k][0] - CHAVES[k - 1][0])
            b = (CHAVES[k + 1][c] - CHAVES[k][c]) / (CHAVES[k + 1][0] - CHAVES[k][0])
            return 0.0 if a * b <= 0 else 2 * a * b / (a + b)
        p0, p1 = CHAVES[i][c], CHAVES[i + 1][c]
        m0, m1 = inclinacao(i) * (t1 - t0), inclinacao(i + 1) * (t1 - t0)
        u2, u3 = u * u, u * u * u
        saida.append((2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1)
    return saida


def quadro_em(t):
    mx, my, ang, asa, incl, sobe, comp, brilho = pose(t)
    rastro = junta = bate = None
    if TOPO < t < 1680:
        ate = ang
        if t <= BATE:
            de = pose(max(TOPO, t - 130))[2]
        else:  # a cauda do rastro alcanca a lamina e some
            k = min(1.0, (t - BATE) / 300)
            de = pose(BATE - 130)[2] + (ate - 8 - pose(BATE - 130)[2]) * k
        if ate - de > 30:
            rastro = (de, ate, max(0.0, min(1.0, (1680 - t) / 260)))
    if 890 <= t <= TOPO:
        junta = (t - 890) / 290 * 2.4
    if BATE <= t < 1760:
        bate = (t - BATE) / 82
    return golpe((round(mx), round(my)), ang, asa, incl, round(sobe), rastro=rastro, comp=round(comp),
                 brilho=max(0.0, brilho), junta=junta, bate=bate)


def tempos():
    """(instante, duracao) de cada quadro: mais quadros na descida."""
    t, saida = 0, []
    while t < 2200:
        passo = 25 if TOPO <= t < 1480 else 40
        saida.append((t, passo))
        t += passo
    return saida


def atacar():
    """Junta as espadas como quem reza, ergue acima da cabeca, carrega e desce a porrada ate o chao."""
    return [quadro_em(t) for t, _ in tempos()]


# --- no jogo ---
MIRAR = (0, 140, 320, 500, 640, 760, 890, 1000, 1090, 1180, 1225, 1260, 1290, 1320)
ATACAR = (1350, 1375, 1410, 1460, 1540, 1640, 1720, 1860, 2000, 2150)
CELULA = (PE_X - 32, PE_Y - 69, PE_X - 32 + 96, PE_Y - 69 + 76)  # recorte para a celula da folha comum


def esticar(marcas, n):
    """n tempos seguindo o mesmo ritmo das marcas (60 quadros por segundo)."""
    def em(x):
        i = min(int(x), len(marcas) - 2)
        return marcas[i] + (marcas[i + 1] - marcas[i]) * (x - i)
    return [round(em(k / (n - 1) * (len(marcas) - 1))) for k in range(n)]


SUBIDA, QUEDA = 30, 16


def riscos(q, ang, n, comp, alfa):
    """Riscos das duas cores ficando para tras (ang = para onde eles apontam)."""
    s = random.Random(n * 31 + int(comp))
    a = math.radians(ang)
    d = ImageDraw.Draw(q)
    c = Image.new('RGBA', q.size)
    dc = ImageDraw.Draw(c)
    for i in range(n):
        x, y = PE_X + s.uniform(-16, 18), PE_Y - s.uniform(14, 56)
        k = comp * s.uniform(0.5, 1.3)
        cor = (AZUL_C, VERM_C, BRANCO + (255,))[i % 3]
        dc.line([(x + math.cos(a) * 10, y + math.sin(a) * 10), (x + math.cos(a) * (10 + k), y + math.sin(a) * (10 + k))], fill=cor[:3] + (int(alfa),), width=1 + (i % 4 == 0))
    c.alpha_composite(q)
    return c


def mergulhando(k):
    """De ponta: espadas juntas para a frente, o corpo todo inclinado atras delas."""
    q = golpe((15, 1), 0, -9 + (k % 4 < 2) * 2, 0.3, 0, comp=30, brilho=1.1)
    q = q.rotate(-52, resample=Image.NEAREST, center=(PE_X + 2, PE_Y - 34))
    return riscos(q, 232, 16, 22 + k % 3 * 6, 235)


def subindo(i):
    x = i / (SUBIDA - 1)
    if x < 0.18:  # agacha e junta as espadas
        t = x / 0.18
        return golpe((round(5 - 2 * t), round(8 - 3 * t)), 5 + 85 * t, 2 + 6 * t, 0.2 * t, round(-5 * t), brilho=0.5 * t)
    if x < 0.68:  # arranca para cima
        t = (x - 0.18) / 0.5
        q = golpe((3, 6), 100, 12 - 20 * min(1, t * 3), -0.04, 4, brilho=0.6)
        return riscos(q, 90, round(18 * (1 - t * 0.5)), 30 * (1 - t * 0.6), 230 * (1 - t * 0.5))
    t = (x - 0.68) / 0.32  # la em cima, vira de ponta
    q = golpe((round(3 + 12 * t), round(6 - 5 * t)), 100 - 100 * t, -9, 0.3 * t, round(4 * (1 - t)), comp=round(24 + 6 * t), brilho=0.6 + 0.5 * t)
    return q.rotate(-52 * t, resample=Image.NEAREST, center=(PE_X + 2, PE_Y - 34))


def cravado(i, n=33):
    """As espadas entram no chao: estouro, e ele se levanta."""
    x = i / (n - 1)
    volta = max(0.0, (x - 0.6) / 0.4)
    q = golpe((round(14 - 9 * volta), round(14 - 6 * volta)), 58 - 53 * volta, 12 - 11 * volta, 0.38 * (1 - volta),
              round(-6 * (1 - volta)), comp=round(27 - 3 * volta), brilho=max(0.0, 1.2 - x * 2),
              bate=x * 9 if x < 0.55 else None)
    return q


def golpe_60():
    """Linha 1: salto (SUBIDA quadros) e mergulho (QUEDA quadros). Linha 2: o impacto."""
    return ([subindo(i) for i in range(SUBIDA)] + [mergulhando(i) for i in range(QUEDA)], [cravado(i) for i in range(33)])


# golpe comum: uma espada de cada vez (vermelha desce por cima, azul sobe por baixo)
SEGURA = {  # braco e lamina (graus): parado, armado, fim do corte
    'vermelha': ((60, 35), (-110, -140), (35, 55)),
    'azul': ((125, 145), (158, 200), (-35, -55)),
}


def espada(qual, braco, lamina, sobe, incl, rastro=None):
    """Um quadro com so um braco em movimento; o outro fica como no desenho."""
    q = base(sobe, 0, inclina=incl, bracos=False)
    y0 = PE_Y - FLUTUA - PARTES['corpo'].height - sobe
    puxa = round(incl * 16)
    cx, cy = PE_X + 1 + puxa, y0 + 20
    x0 = PE_X - MEIO
    colar(q, PARTES['braco_azul' if qual == 'vermelha' else 'braco_vermelho'], x0 + puxa, y0)
    cor, clara, sombra = (VERM, VERM_C, VERM_E) if qual == 'vermelha' else (AZUL, AZUL_C, AZUL_E)
    ombro = (cx + 6, cy - 1) if qual == 'vermelha' else (cx - 5, cy)

    def em(centro, ang, r):
        return (centro[0] + math.cos(math.radians(ang)) * r, centro[1] + math.sin(math.radians(ang)) * r)

    if rastro:  # meia-lua da cor da espada, mais forte perto da lamina
        de, ate, forca = rastro
        for r1, r2, c, alfa in ((33, 27, clara, 230), (27, 20, cor, 190), (20, 14, sombra, 100)):
            for k in range(20):
                a1, a2 = de + (ate - de) * k / 20, de + (ate - de) * (k + 1) / 20
                luz(q, [em(ombro, a1, r1), em(ombro, a2, r1), em(ombro, a2, r2), em(ombro, a1, r2)], c, alfa * forca * ((k + 1) / 20))
        d = ImageDraw.Draw(q)
        for k in range(8, 20):
            d.line([em(ombro, de + (ate - de) * k / 20, 34), em(ombro, de + (ate - de) * (k + 1) / 20, 34)], fill=BRANCO + (int(255 * forca),), width=1)
    d = ImageDraw.Draw(q)
    mao = tuple(round(v) for v in em(ombro, braco, 10))
    cot = tuple(round(v) for v in ((ombro[0] + mao[0]) / 2, (ombro[1] + mao[1]) / 2 + 2))
    d.line([ombro, cot], fill=sombra, width=3)
    d.line([cot, mao], fill=cor, width=3)
    d.rectangle([cot[0] - 1, cot[1] - 1, cot[0], cot[1]], fill=ACO)
    t = math.radians(lamina)
    ux, uy = math.cos(t), math.sin(t)
    p = lambda k, lado=0.0: (round(mao[0] + ux * k - uy * lado), round(mao[1] + uy * k + ux * lado))
    d.line([p(3), p(19)], fill=cor, width=3)
    d.line([p(4), p(20)], fill=clara, width=1)
    d.line([p(19), p(23)], fill=clara, width=1)
    d.line([p(2, -3), p(2, 3)], fill=ACO_E, width=2)
    d.line([p(-4), p(1)], fill=ACO_E, width=2)
    d.point(p(-5), fill=OURO)
    d.rectangle([mao[0] - 1, mao[1] - 1, mao[0] + 1, mao[1] + 1], fill=ACO)
    return q


def corte_simples(qual, n=24):
    """(preparar, cortar) de uma espada so."""
    parado_, armado, fim = SEGURA[qual]
    suave_ = lambda t: t * t * (3 - 2 * t)
    mix = lambda a, b, t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    lado = 1 if qual == 'vermelha' else -1
    preparar, cortar = [], []
    for i in range(n):
        t = suave_(i / (n - 1))
        b, l = mix(parado_, armado, t)
        preparar.append(espada(qual, b, l, round(2 * t * lado), -0.08 * t))
    for i in range(n):
        x = i / (n - 1)
        rastro = None
        if x < 0.3:  # o corte: rapido
            t = 1 - (1 - x / 0.3) ** 3
            (b, l), incl = mix(armado, fim, t), -0.08 + 0.3 * t
        elif x < 0.55:
            (b, l), incl = fim, 0.22
        else:  # volta
            t = suave_((x - 0.55) / 0.45)
            (b, l), incl = mix(fim, parado_, t), 0.22 * (1 - t)
        if x < 0.6:
            cauda = armado[1] + (l - armado[1]) * max(0.0, (x - 0.2) / 0.4)
            if abs(l - cauda) > 15:
                rastro = (cauda, l, max(0.0, min(1.0, (0.6 - x) / 0.3)))
        cortar.append(espada(qual, b, l, 0, incl, rastro))
    return preparar, cortar


def folha_jogo():
    """Quadros do tamanho dos outros herois (o corte grande vai numa folha a parte)."""
    from fluido import Pronta
    celula = lambda qs: [q.crop(CELULA) for q in qs]
    andar = celula(mover(48))
    (m1, a1), (m2, a2) = corte_simples('vermelha'), corte_simples('azul')
    return {'parado': Pronta(celula(parado(80)), 12), 'andar': Pronta(andar, 16), 'correr': Pronta(andar, 16),
            'rolar': Pronta(andar[:36], 12), 'mirar': Pronta(celula(m1), 14), 'atacar': Pronta(celula(a1), 10),
            'mirar_maca': Pronta(celula(m2), 14), 'atacar_maca': Pronta(celula(a2), 10)}


def folha_golpe():
    linhas = golpe_60()
    folha = Image.new('RGBA', (LARG * len(linhas[0]), ALT * 2))
    for j, linha in enumerate(linhas):
        for i, q in enumerate(linha):
            folha.paste(q, (i * LARG, j * ALT))
    meta = dict(w=LARG, h=ALT, peX=PE_X, peY=PE_Y, mirar=len(linhas[0]), atacar=len(linhas[1]), subida=SUBIDA)
    return folha, meta


def animacoes():
    return {'parado': parado(), 'mover': mover(), 'atacar': atacar()}
