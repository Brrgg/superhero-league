"""Folhas de sprites (uma por time) das 3 classes, a partir da base do personagem."""
import json
import math
from PIL import Image, ImageDraw
import animar_base as a
import mover_base as m
import novos
from morte import queda

W, H = a.W, a.H
CHAVE = (255, 0, 255)
AZUL = {a.CASACO: (48, 90, 158), a.CASACO_S: (28, 54, 104)}
NOVAS = ("tanque", "curandeira")


def transparente(img):
    img = img.convert("RGBA")
    img.putdata([(0, 0, 0, 0) if p[:3] == CHAVE else p for p in img.get_flattened_data()])
    return img


def pernas(img, fase, modo):
    if modo == "parado":
        m.perna(img, 10, 0.25, 2, 0, m.CALCA_T, 0.55)
        m.perna(img, 5, 0.3, 3, 0, m.CALCA_F, 0.55)
        return
    cfg = dict(passo=9, altura=9, apoio=0.4) if modo == "correr" else dict(passo=5, altura=4, apoio=0.55)
    m.perna(img, 10, (fase + 0.5) % 1, cor=m.CALCA_T, **cfg)
    m.perna(img, 5, fase, cor=m.CALCA_F, **cfg)


OMBRO = (8, 10)
ANGULOS = (-75, -50, -25, 0, 25, 50, 75)  # negativo aponta para cima


def torso(classe, pose):
    cam = Image.new("RGB", (W, H), CHAVE)
    corpo = a.CORPO.crop((0, 0, a.CORPO.width, 24))
    cam.paste(corpo, (a.OX, a.OY), corpo)
    d = ImageDraw.Draw(cam)

    theta = pose.get("theta", 0)

    def giro(p):
        return a.ponto(OMBRO, theta + math.degrees(math.atan2(p[1] - OMBRO[1], p[0] - OMBRO[0])),
                       math.hypot(p[0] - OMBRO[0], p[1] - OMBRO[1]))

    def linha(pts, cor, larg=1):
        d.line([(x + a.OX, y + a.OY) for x, y in pts], fill=cor, width=larg)

    def mira(pts, cor, larg=1):
        linha([giro(p) for p in pts], cor, larg)

    if classe == "espingarda":
        eixo, ang, abre = giro(pose["eixo"]), pose["ang"] + theta, pose.get("abre", 0)
        gat = a.ponto(eixo, ang, -4, 1)
        apoio = giro(pose["mao"]) if "mao" in pose else a.ponto(eixo, ang + abre, 8, 1)
        a.braco(cam, (11, 10), apoio, (2, 3), a.CASACO, a.CASACO_S)
        a.braco(cam, (4, 10), gat, (-4, 3), a.CASACO, a.CASACO_S)
        a.espingarda(cam, eixo, ang, abre)
        a.mao(cam, gat)
        a.mao(cam, apoio)
    elif classe == "arco":
        # capuz verde para diferenciar
        d.rectangle([a.OX + 6, a.OY, a.OX + 11, a.OY + 2], fill=(74, 110, 56))
        linha([(6, 1), (5, 4), (5, 7)], (50, 78, 40), 2)
        puxa, baixo = pose["puxa"], pose.get("baixo", False)
        if baixo:
            a.braco(cam, (11, 10), (15, 19), (1, 1), a.CASACO, a.CASACO_S)
            linha([(14, 11), (18, 15), (19, 19), (18, 24), (14, 28)], a.MADEIRA)
            linha([(14, 11), (14, 28)], a.CAMISA)
            a.mao(cam, (15, 19))
            a.braco(cam, (4, 10), (3, 20), (-2, 0), a.CASACO, a.CASACO_S)
            a.mao(cam, (3, 20))
        else:
            corda = 17 - puxa
            mira([(17, 1), (20, 4), (21, 10), (20, 16), (17, 19)], a.MADEIRA)
            if not pose.get("semcorda"):
                mira([(17, 1), (corda, 10), (17, 19)], a.CAMISA)
            a.braco(cam, (11, 10), giro((20, 10)), (0, 1), a.CASACO, a.CASACO_S)
            a.braco(cam, (4, 10), giro((corda, 11)), (-4, 2), a.CASACO, a.CASACO_S)
            if puxa:
                mira([(corda, 10), (corda + 14, 10)], a.CONTORNO)
                mira([(corda + 14, 10), (corda + 15, 10)], a.ACO)
            a.mao(cam, giro((20, 10)))
            a.mao(cam, giro((corda, 11)))
    else:  # espada: cabelo no lugar da touca
        d.rectangle([a.OX + 6, a.OY, a.OX + 11, a.OY + 2], fill=(84, 52, 34))
        mao, ponta = pose["mao"], pose["ponta"]
        a.braco(cam, (4, 10), (2, 20), (-2, 0), a.CASACO, a.CASACO_S)
        a.mao(cam, (2, 20))
        if pose.get("rastro"):
            d.arc([a.OX - 4, a.OY - 6, a.OX + 33, a.OY + 30], 270, 40, fill=(250, 250, 244), width=2)
        linha([mao, ponta], a.CONTORNO, 3)
        linha([mao, ponta], (206, 222, 232))
        linha([(mao[0], mao[1] - 2), (mao[0], mao[1] + 2)], a.MADEIRA)
        a.braco(cam, (11, 10), mao, (1, 3), a.CASACO, a.CASACO_S)
        a.mao(cam, mao)
    return transparente(cam)


def quadro(classe, pose, fase=0.0, modo="parado"):
    img = Image.new("RGB", (W, H), CHAVE)
    pernas(img, fase, modo)
    sobe = 0 if modo == "parado" else round((2 if modo == "correr" else 1) * abs(math.sin(2 * math.pi * fase)))
    m.colar(img, torso(classe, pose), sobe, 0.2 if modo == "correr" else 0)
    return transparente(img)


ARMA = dict(eixo=(11, 18), ang=0, abre=0)
CORRE = dict(eixo=(12, 18), ang=18, abre=0)
MIRA = dict(eixo=(12, 9), ang=0, abre=0)
DESCANSO = {
    "espada": dict(mao=(15, 18), ponta=(28, 12)),
    "espingarda": ARMA,
    "arco": dict(puxa=0, baixo=True),
    "curandeira": novos.DESCANSO["curandeira"],
    "tanque": novos.DESCANSO["tanque"],
}


def suave(t):
    return t * t * (3 - 2 * t)


def entre(a_, b_, t):
    """Pose intermediaria entre duas poses."""
    saida = dict(b_)
    for k, v in b_.items():
        u = a_.get(k, v)
        if isinstance(v, bool):
            saida[k] = v if t >= 0.5 else u
        elif isinstance(v, tuple):
            saida[k] = tuple(p + (q - p) * t for p, q in zip(u, v))
        else:
            saida[k] = u + (v - u) * t
    return saida


def trilha(chaves, n, curva=suave):
    """n poses ao longo de [(instante 0..1, pose)], com aceleracao e freio."""
    poses = []
    for i in range(n):
        t = i / max(1, n - 1)
        for (t0, p0), (t1, p1) in zip(chaves, chaves[1:]):
            if t <= t1:
                poses.append(entre(p0, p1, curva((t - t0) / (t1 - t0))))
                break
    return poses


def mexer(classe, pose, dy, dx=0.0):
    """Desloca maos e arma, para o braco balancar com o corpo."""
    q = dict(pose)
    for k in ("eixo", "mao", "ponta", "arma"):
        if k in q:
            q[k] = (q[k][0] + dx, q[k][1] + dy)
    return q


def desenhar(classe, pose, fase=0.0, modo="parado", respiro=0):
    """Um quadro: pernas + tronco, com o balanco do passo ou da respiracao."""
    img = Image.new("RGB", (W, H), CHAVE)
    if classe in NOVAS:
        frente, tras = novos.PERNAS[classe]
        cam = novos.torso(classe, pose)
    else:
        frente, tras = m.CALCA_F, m.CALCA_T
        cam = torso(classe, pose)
    if modo == "parado":
        sobe, inclina = -respiro, 0
        quadris, ciclos = (9.5, 5.5), ((0.25, 2, 0, 0.55), (0.3, 3, 0, 0.55))
    elif modo == "recuar":  # passinhos para tras, sem chutar para a frente
        sobe, inclina = 0, 0
        quadris, ciclos = (9, 6.5), (((0.5 - fase) % 1, 3, 2, 0.6), ((-fase) % 1, 3, 2, 0.6))
    else:
        correndo = modo == "correr"
        cfg = (9, 8, 0.42) if correndo else (6, 4, 0.56)
        # o corpo sobe quando a perna de apoio passa por baixo dele
        sobe = round((2 if correndo else 1) * abs(math.sin(2 * math.pi * fase)))
        inclina = 0.2 if correndo else 0.04
        quadris = (8.5, 7)
        ciclos = (((fase + 0.5) % 1,) + cfg, (fase,) + cfg)
    hy = 24 - sobe  # o quadril anda junto com o tronco
    for i, cor in ((0, tras), (1, frente)):
        fase_, passo_, altura_, apoio_ = ciclos[i]
        if i == 1:
            m.bacia(img, hy, tras)
        m.perna(img, quadris[i], fase_, passo_, altura_, cor, apoio_, hy)
    m.colar(img, cam, sobe, inclina)
    return transparente(img)


def passos(classe, modo, n=16):
    base = CORRE if (classe == "espingarda" and modo == "correr") else DESCANSO[classe]
    saida = []
    for i in range(n):
        f = i / n
        # a arma atrasa um pouco em relacao ao corpo
        dy = 0.9 * math.sin(4 * math.pi * f - 1.4)
        dx = (1.4 if modo == "correr" else 0.7) * math.sin(2 * math.pi * f - 0.8)
        saida.append(desenhar(classe, mexer(classe, base, dy, dx), f, modo))
    return saida


def golpes(classe):
    """(preparar, atacar): antecipacao, impacto rapido, passada do golpe e volta."""
    d = DESCANSO[classe]
    if classe == "espada":
        alto = dict(mao=(9, 1), ponta=(-5, -4))
        prep = trilha([(0, d), (0.75, dict(mao=(8, 0), ponta=(-7, -1))), (1, alto)], 8)
        atq = [dict(p) for p in trilha([(0, alto), (0.16, dict(mao=(18, 8), ponta=(33, 6))),
                                        (0.34, dict(mao=(17, 18), ponta=(27, 29))),
                                        (0.55, dict(mao=(15, 20), ponta=(23, 31))), (1, d)], 12)]
        for p in atq[1:5]:
            p["rastro"] = True
    elif classe == "tanque":
        alto = dict(mao=(9, 4), arma=(-3, -4), escudo=12)
        golpe = dict(mao=(20, 13), arma=(30, 17), escudo=8)
        prep = trilha([(0, d), (0.75, dict(mao=(8, 3), arma=(-6, 1), escudo=13)), (1, alto)], 8)
        atq = [dict(p) for p in trilha([(0, alto), (0.18, golpe), (0.36, dict(mao=(19, 19), arma=(27, 28), escudo=9)),
                                        (0.55, dict(mao=(18, 19), arma=(26, 28), escudo=9)), (1, d)], 12)]
        for p in atq[1:4]:
            p["rastro"] = True
    elif classe == "curandeira":
        alto = dict(mao=(13, 8), brilho=2)
        prep = trilha([(0, d), (0.3, dict(mao=(16, 19), brilho=1)), (1, alto)], 10)
        atq = trilha([(0, alto), (0.2, dict(mao=(13, 5), brilho=4)), (0.45, dict(mao=(14, 8), brilho=3)), (1, d)], 12)
    elif classe == "arco":
        arma = dict(puxa=0, baixo=False)
        cheio = dict(puxa=10, baixo=False)
        prep = [dict(d)] + trilha([(0, arma), (0.8, cheio), (1, dict(puxa=11, baixo=False))], 11)
        atq = [dict(arma, semcorda=True) for _ in range(10)] + [dict(d)]
    else:
        mira = dict(MIRA, mao=(20, 10))
        prep = trilha([(0, dict(ARMA, mao=(19, 19))), (0.8, dict(mira, eixo=(12, 8))), (1, mira)], 9)
        coice = dict(eixo=(8, 7), ang=-18, abre=0, mao=(16, 6))
        atq = [dict(p) for p in trilha([(0, mira), (0.12, coice), (0.35, dict(eixo=(9, 8), ang=-13, abre=0, mao=(17, 7))),
                                        (1, mira)], 12)]
        atq[0]["tiro"] = atq[1]["tiro"] = True
    return prep, atq


def recarga(n=24):
    aberta = dict(eixo=(14, 17), ang=-10, abre=58)
    baixa = dict(eixo=(11, 18), ang=-4, abre=0)
    chaves = [(0, dict(MIRA, mao=(20, 10))), (0.10, dict(baixa, mao=(19, 19))),
              (0.19, dict(baixa, mao=(26, 6))), (0.24, dict(baixa, mao=(25, 16))),
              (0.33, dict(aberta, mao=(21, 27))), (0.48, dict(aberta, mao=(11, 25))),
              (0.62, dict(aberta, mao=(20, 13))), (0.70, dict(aberta, mao=(17, 14))),
              (0.76, dict(aberta, mao=(19, 24))), (0.84, dict(eixo=(13, 13), ang=-34, abre=0, mao=(21, 12))),
              (0.90, dict(eixo=(13, 14), ang=-28, abre=0, mao=(21, 13))), (1, dict(ARMA, mao=(19, 19)))]
    return [desenhar("espingarda", p, (-i / 6) % 1, "andar") for i, p in enumerate(trilha(chaves, n))]


def rolagem(classe):
    d = DESCANSO[classe]
    bola = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    for y, linha in enumerate(m.BOLA):
        for x, c in enumerate(linha):
            if c != ".":
                bola.putpixel((x, y), m.CORES[c] + (255,))

    def abaixado(fator):
        cheio = desenhar(classe, d)
        caixa = cheio.crop((0, 0, W, a.OY + 47))
        menor = caixa.resize((W, round(caixa.height * fator)), Image.NEAREST)
        q = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        q.paste(menor, (0, a.OY + 47 - menor.height), menor)
        return q

    quadros = [abaixado(0.82), abaixado(0.62)]
    for k in range(8):
        g = bola.rotate(-45 * k, resample=Image.NEAREST)
        q = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        q.paste(g, (a.OX, a.OY + 47 - 16 - (2 if 1 <= k <= 3 else 0)), g)
        quadros.append(q)
    return quadros + [abaixado(0.62), abaixado(0.84)]


def animacoes(classe):
    respiro = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0]
    parado = [desenhar(classe, mexer(classe, DESCANSO[classe], respiro[(i - 2) % 12]), respiro=respiro[i])
              for i in range(12)]
    poses_prep, poses_atq = golpes(classe)
    prep = [desenhar(classe, p) for p in poses_prep]
    atq = [desenhar(classe, p) for p in poses_atq]
    an = {"parado": parado, "andar": passos(classe, "andar"), "correr": passos(classe, "correr"),
          "mirar": prep, "atacar": atq, "cair": queda(classe)}
    if classe == "espingarda":
        an["recarregar"] = recarga()
    an["rolar"] = rolagem(classe)
    if classe in ("espingarda", "arco"):
        for i, ang in enumerate(ANGULOS):
            # a arma sobe ja apontando, e volta a posicao de descanso no fim
            n, k = len(poses_prep), len(poses_atq)
            an[f"mirar{i}"] = [desenhar(classe, dict(p, theta=ang * suave(min(1, j / (n * 0.6)))))
                               for j, p in enumerate(poses_prep)]
            an[f"atacar{i}"] = [desenhar(classe, dict(p, theta=ang if p.get("semcorda") else ang * (1 - suave(max(0, j / (k - 1) - 0.5) * 2))))
                                for j, p in enumerate(poses_atq)]
        del an["mirar"], an["atacar"]
    return an


def gerar():
    """O atirador (com troca de cor por time) e os herois (mesmas cores nos dois times)."""
    import os
    import sys
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "heroes"))
    import animar

    import fluido
    import clones as c

    # quem passa por desenhar() (o Atirador) e quadro() (os herois) guarda a pose para os quadros do meio
    global desenhar
    desenho = desenhar

    def anotado(classe, pose, fase=0.0, modo="parado", respiro=0):
        img = desenho(classe, pose, fase, modo, respiro)
        img.pose = (classe, dict(pose, fase=fase, modo=modo, respiro=respiro))
        return img

    def refazer_atirador(classe, p):
        p = dict(p)
        fase, modo, respiro = p.pop("fase", 0.0), p.pop("modo", "parado"), p.pop("respiro", 0)
        return desenho(classe, p, fase, modo, round(respiro))

    linhas, indice, mapa_k = [], {}, []

    def juntar(classes, fonte, refazer, parado_de):
        for classe in classes:
            indice[classe] = {}
            for nome, quadros in fonte(classe).items():
                if isinstance(quadros, fluido.Pronta):
                    cheio, n = list(quadros), quadros.n
                else:
                    cheio, n = fluido.expandir(quadros, nome, refazer, parado_de(classe))[0], len(quadros)
                indice[classe][nome] = [len(linhas), n]
                linhas.append(cheio)

    desenhar = anotado
    juntar(("espingarda",), animacoes, refazer_atirador, lambda k: DESCANSO[k])
    desenhar = desenho
    do_atirador = len(linhas)
    herois_quadro = animar.quadro
    juntar(animar.IDS, animar.animacoes, lambda h, p: herois_quadro(h, **p), lambda k: c.PARADO)
    folha, mapas, unicos = fluido.empacotar(linhas, W, H)
    folha.save("folha_vermelho.png")
    azul = folha.copy()
    for i in sorted({i for mapa in mapas[:do_atirador] for i in mapa}):  # so o Atirador muda de cor
        x, y = i % 52 * W, i // 52 * H
        q = folha.crop((x, y, x + W, y + H))
        q.putdata([AZUL.get(p[:3], p[:3]) + (p[3],) for p in q.get_flattened_data()])
        azul.paste(q, (x, y))
    azul.save("folha_azul.png")
    import murion
    golpe, meta_golpe = murion.folha_golpe()
    golpe.save("murion_golpe.png")
    print("quadros:", sum(map(len, linhas)), "desenhos:", unicos, folha.size)
    return dict(quadros=mapas, cols=52, murion=meta_golpe, angulos=ANGULOS, w=W, h=H, peX=a.OX + 8, peY=a.OY + 47, anim=indice)
