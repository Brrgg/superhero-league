"""Queda "mole": o corpo original cortado em pecas (cabeca, tronco, coxas, canelas),
articuladas por quadros-chave. Bracos balancam soltos e a arma voa e cai no chao.
Coordenadas em relacao aos pes: x para a frente, y negativo para cima.
"""
import math
from PIL import Image, ImageDraw
import animar_base as a
import mover_base as m
import novos

W, H = a.W, a.H
CHAVE = (255, 0, 255)
FX, CHAO = a.OX + 8, a.OY + 47
COXA = CANELA = 11.2
N = 24

# instante, quadril, tronco, cabeca, pe da frente, pe de tras, mao da frente, mao de tras
CHAVES = [
    (0.00, (0, -23), 0, 0, (2, 0), (-3, 0), (7, 8), (-3, 11)),
    (0.11, (-3, -22), 18, -22, (3, 0), (-3, 0), (11, -1), (5, 1)),     # o tranco
    (0.27, (-3, -16), 20, 6, (5, 0), (-2, 0), (10, -7), (2, -8)),      # joelhos cedem
    (0.45, (-2, -10), 52, 30, (10, -3), (5, 0), (6, -12), (-1, -12)),  # tombando
    (0.60, (0, -5), 94, 78, (17, -10), (13, -2), (-3, -12), (-8, -8)),  # batida
    (0.71, (1, -8), 82, 110, (19, -5), (16, -8), (3, -10), (-8, -3)),  # quica
    (0.83, (1, -5), 91, 84, (20, -1), (17, -1), (-8, 2), (7, 2)),
    (1.00, (1, -5), 90, 94, (21, -1), (17, 0), (-10, 4), (8, 4)),
]
# instante, x, y, angulo da arma solta (0 = apontando para a frente, negativo = subindo)
ARMA = [(0.00, 8, -29, 0), (0.11, 9, -33, -20), (0.30, 13, -42, -95), (0.48, 18, -30, -170),
        (0.64, 21, -4, -186), (0.74, 22, -8, -172), (0.86, 23, -3, -180), (1.00, 23, -3, -180)]


def suave(t):
    return t * t * (3 - 2 * t)


def valor(chaves, t):
    for a_, b_ in zip(chaves, chaves[1:]):
        if t <= b_[0]:
            k = suave((t - a_[0]) / (b_[0] - a_[0]))
            mistura = lambda p, q: tuple(mistura(i, j) for i, j in zip(p, q)) if isinstance(p, tuple) else p + (q - p) * k
            return [mistura(p, q) for p, q in zip(a_[1:], b_[1:])]
    return list(chaves[-1][1:])


def rgba(img):
    img = img.convert("RGBA")
    img.putdata([(0, 0, 0, 0) if p[:3] == CHAVE else p for p in img.get_flattened_data()])
    return img


def corpo(classe):
    """Cabeca e tronco sem bracos nem arma; devolve tambem a linha do pescoco."""
    cam = Image.new("RGB", (W, H), CHAVE)
    d = ImageDraw.Draw(cam)
    if classe in novos.CORPOS:
        img, dy = novos.CORPOS[classe]
        cam.paste(img, (a.OX, a.OY + dy), img)
    else:
        dy = 0
        base = a.CORPO.crop((0, 0, a.CORPO.width, 24))
        cam.paste(base, (a.OX, a.OY), base)
        if classe in ("espada", "arco"):
            d.rectangle([a.OX + 6, a.OY, a.OX + 11, a.OY + 2], fill=(84, 52, 34) if classe == "espada" else (74, 110, 56))
        if classe == "arco":
            d.line([(a.OX + 6, a.OY + 1), (a.OX + 5, a.OY + 4), (a.OX + 5, a.OY + 7)], fill=(50, 78, 40), width=2)
    return rgba(cam), a.OY + 9 + dy


def perna(x, cor):
    img = Image.new("RGB", (W, H), CHAVE)
    m.perna(img, x, 0.25, 2 if x == 10 else 3, 0, cor, 0.55)
    return rgba(img)


def peca(origem, caixa, pivo, destino, ang, tela):
    """Recorta `caixa`, gira `ang` graus em volta de `pivo` e poe o pivo em `destino`."""
    parte = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    parte.paste(origem.crop(caixa), caixa[:2])
    k = 6  # gira ampliado para o pixel art nao esfarelar
    grande = parte.resize((W * k, H * k), Image.NEAREST)
    grande = grande.rotate(ang, resample=Image.NEAREST, center=(pivo[0] * k, pivo[1] * k),
                           translate=(round(destino[0] - pivo[0]) * k, round(destino[1] - pivo[1]) * k))
    pequena = grande.resize((W, H), Image.NEAREST)
    tela.alpha_composite(pequena)


def meio(img, y):
    xs = [x for x in range(W) if img.getpixel((x, y))[3]]
    return sum(xs) / len(xs) if xs else FX


def joelho(q, pe):
    dx, dy = pe[0] - q[0], pe[1] - q[1]
    d = max(0.1, min(math.hypot(dx, dy), COXA + CANELA - 0.01))
    ang = math.atan2(dy, dx) - math.acos(d / (2 * COXA))  # joelho para a frente / para cima
    return (q[0] + math.cos(ang) * COXA, q[1] + math.sin(ang) * COXA)


def camada(desenho):
    img = Image.new("RGB", (W, H), CHAVE)
    desenho(img, ImageDraw.Draw(img))
    return rgba(img)


def local(p):
    return (p[0] - a.OX, p[1] - a.OY)


def arma(classe, t):
    x, y, ang = valor(ARMA, t)
    c = (FX + x - a.OX, CHAO + y - a.OY)

    def desenho(img, d):
        def em(dist, lado=0):
            p = a.ponto(c, ang, dist, lado)
            return (p[0] + a.OX, p[1] + a.OY)

        def traco(de, ate, cor):
            d.line([em(de), em(ate)], fill=a.CONTORNO, width=3)
            d.line([em(de), em(ate)], fill=cor)

        if classe == "espingarda":
            a.espingarda(img, a.ponto(c, ang, -6, 0), ang, 0)
        elif classe == "espada":
            traco(-4, 14, (206, 222, 232))
            d.line([em(-3, -3), em(-3, 3)], fill=a.MADEIRA, width=1)
        elif classe == "arco":
            pts = [em(-9, 0), em(-5, 3), em(0, 4), em(5, 3), em(9, 0)]
            d.line(pts, fill=a.MADEIRA, width=1)
            d.line([pts[0], pts[-1]], fill=a.CAMISA)
        elif classe == "curandeira":
            traco(-13, 13, a.MADEIRA)
            x_, y_ = em(14)
            d.ellipse([x_ - 2, y_ - 2, x_ + 2, y_ + 2], fill=novos.VERDE)
        else:
            traco(-8, 8, a.MADEIRA)
            x_, y_ = em(9)
            d.ellipse([x_ - 3, y_ - 3, x_ + 3, y_ + 3], fill=novos.ACO_S)
            d.ellipse([x_ - 2, y_ - 2, x_ + 1, y_ + 1], fill=novos.ACO)
    return camada(desenho)


def escudo(t):
    """O escudo do tanque escorrega para a frente e deita."""
    x, y, ang = valor([(0, 9, -19, 0), (0.3, 13, -22, -15), (0.55, 17, -7, -60), (0.7, 18, -9, -95),
                       (1.0, 19, -5, -90)], t)

    def desenho(img, d):
        cx, cy = FX + x, CHAO + y
        forma = [(-4, -9), (4, -9), (4, 5), (0, 10), (-4, 5)]
        r = math.radians(ang)
        d.polygon([(cx + px * math.cos(r) - py * math.sin(r), cy + px * math.sin(r) + py * math.cos(r))
                   for px, py in forma], fill=a.CASACO, outline=novos.ACO_L)
    return camada(desenho)


def queda(classe):
    cima, pescoco = corpo(classe)
    cor_f, cor_t = novos.PERNAS.get(classe, (m.CALCA_F, m.CALCA_T))
    pernas = {10: perna(10, cor_t), 5: perna(5, cor_f)}
    manga = ((92, 112, 134), novos.ACO_S) if classe == "tanque" else (a.CASACO, a.CASACO_S)
    quadros = []
    for i in range(N):
        t = i / (N - 1)
        quadril, tronco, cabeca, pe_f, pe_t, mao_f, mao_t = valor(CHAVES, t)
        q = (FX + quadril[0], CHAO + quadril[1])
        r = math.radians(tronco)
        ombro = (q[0] - math.sin(r) * 13, q[1] - math.cos(r) * 13)
        nuca = (q[0] - math.sin(r) * 15, q[1] - math.cos(r) * 15)
        mao = lambda p: (ombro[0] + p[0], min(CHAO - 1, ombro[1] + p[1]))
        tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))

        def braco(para):
            tela.alpha_composite(camada(lambda img, d: (
                a.braco(img, local(ombro), local(mao(para)), (1, 2), *manga), a.mao(img, local(mao(para))))))

        def desenhar_perna(x, pe, lado):
            origem = pernas[x]
            base = (q[0] + lado, q[1])
            alvo = (FX + pe[0] + lado, CHAO + pe[1])
            k = joelho(base, alvo)
            topo, mid = CHAO - 23, CHAO - 11
            peca(origem, (0, topo, W, mid + 1), (meio(origem, topo + 1), topo), base,
                 math.degrees(math.atan2(k[0] - base[0], k[1] - base[1])), tela)
            peca(origem, (0, mid, W, H), (meio(origem, mid), mid), k,
                 math.degrees(math.atan2(alvo[0] - k[0], alvo[1] - k[1])), tela)

        braco(mao_t)
        desenhar_perna(10, pe_t, 2)
        desenhar_perna(5, pe_f, -2)
        peca(cima, (0, pescoco, W, a.OY + 24), (FX, a.OY + 23), q, tronco, tela)
        peca(cima, (0, 0, W, pescoco + 1), (FX, pescoco), nuca, cabeca, tela)
        braco(mao_f)
        if classe == "tanque":
            tela.alpha_composite(escudo(t))
        tela.alpha_composite(arma(classe, t))
        quadros.append(tela)
    return quadros
