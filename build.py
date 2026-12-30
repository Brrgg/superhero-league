"""Builds jogo.html: draws every sprite with the scripts in art/ and packs them with the code in src/.

Intermediate images are written to build/.
"""
import base64
import json
import os
import sys

RAIZ = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(RAIZ, "src")
sys.path.insert(0, os.path.join(RAIZ, "art"))
os.makedirs(os.path.join(RAIZ, "build"), exist_ok=True)
os.chdir(os.path.join(RAIZ, "build"))

import cromos
import trofeus
import fonte
import icones
import icones_itens
import sprites


def codigo(nome):
    with open(os.path.join(SRC, nome), encoding="utf-8") as arquivo:
        return arquivo.read()


meta = sprites.gerar()
ordem_icones = icones.gerar()
html = codigo("template.html")
for marca, arq in (("/*SOM*/", "som.js"), ("/*LIGA*/", "liga.js"), ("/*JOGO*/", "jogo.js"), ("/*MENU*/", "menu.js")):
    html = html.replace(marca, codigo(arq))
html = html.replace("/*EFEITOS*/", codigo("efeitos.js") + codigo("mortes.js"))
html = html.replace("/*SIM*/", codigo("sim.js"))
html = html.replace("/*IDIOMA*/", codigo("idioma.js"))


def paginar():
    """A folha inteira passava de 200 MB na memoria e, cada vez que o jogo lia um pixel dela, travava.
    O jogo recebe paginas de ate 2048px; a azul so existe onde muda de cor (o Atirador)."""
    import io
    from PIL import Image
    w, h, cols = meta["w"], meta["h"], meta["cols"]
    por_linha, por_pagina = 2048 // w, (2048 // w) * (2048 // h)
    total = 1 + max(max(mapa) for mapa in meta["quadros"])
    paginas = []
    cores = [Image.open(a).convert("RGBA") for a in ("folha_vermelho.png", "folha_azul.png")]
    for inicio in range(0, total, por_pagina):
        n = min(por_pagina, total - inicio)
        dados = []
        for folha in cores:
            pagina = Image.new("RGBA", (por_linha * w, -(-n // por_linha) * h))
            for k in range(n):
                i = inicio + k
                x, y = i % cols * w, i // cols * h
                pagina.paste(folha.crop((x, y, x + w, y + h)), (k % por_linha * w, k // por_linha * h))
            dados.append(pagina)
        igual = dados[0].tobytes() == dados[1].tobytes()
        urls = []
        for pagina in dados[:1 if igual else 2]:
            saida = io.BytesIO()
            pagina.save(saida, "PNG", optimize=True)
            urls.append("data:image/png;base64," + base64.b64encode(saida.getvalue()).decode())
        paginas.append(urls)
    return paginas, por_linha, por_pagina


paginas, por_linha, por_pagina = paginar()
html = html.replace("/*PAGINAS*/null", json.dumps(paginas))
html = html.replace("/*META*/null", json.dumps(dict(meta, cols=por_linha, porPagina=por_pagina)))
import seis
folha, atlas = seis.folha_efeitos()
folha.save("folha_efeitos6.png")
html = html.replace("/*ATLAS6*/null", json.dumps(atlas))
html = html.replace("/*EFEITOS6*/", "data:image/png;base64," + base64.b64encode(open("folha_efeitos6.png", "rb").read()).decode())
dados = base64.b64encode(open("icones.png", "rb").read()).decode()
html = html.replace("/*MURION*/", "data:image/png;base64," + base64.b64encode(open("murion_golpe.png", "rb").read()).decode())
html = html.replace("/*ICONES*/", "data:image/png;base64," + dados)
html = html.replace("/*ORDEM_ICONES*/[]", json.dumps(ordem_icones))
icones_itens.gerar()
html = html.replace("/*ICONES_ITENS*/", "data:image/png;base64," + base64.b64encode(open("icones_itens.png", "rb").read()).decode())
cromos.gerar(meta)
cromos.gerar_itens()
html = html.replace("/*CROMOS_ITENS*/", "data:image/png;base64," + base64.b64encode(open("cromos_itens.png", "rb").read()).decode())
trofeus.folha().save("folha_trofeus.png")
html = html.replace("/*TROFEUS*/", "data:image/png;base64," + base64.b64encode(open("folha_trofeus.png", "rb").read()).decode())
html = html.replace("/*CROMOS*/", "data:image/png;base64," + base64.b64encode(open("cromos.png", "rb").read()).decode())
html = html.replace("/*LINHAS_ICONES*/", str(100 * len(ordem_icones)))
html = html.replace("/*FONTE*/", fonte.css())
open(os.path.join(RAIZ, "jogo.html"), "w", encoding="utf-8").write(html)
print("jogo.html pronto")
