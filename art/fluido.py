"""60 quadros por segundo: cria os quadros do meio interpolando as poses e guarda cada desenho uma vez so."""
import math

# quanto dura cada animacao no jogo, em segundos (o bastante para saber quantos quadros do meio criar)
DURA = {'parado': 1.32, 'parado_cheio': 1.2, 'parado_sem': 1.32, 'andar': 0.45, 'andar_cheio': 0.55, 'andar_sem': 0.45, 'correr': 0.65,
        'flutuar': 1.08, 'canalizar': 1.5, 'mirar': 0.35, 'atacar': 0.4, 'rolar': 0.35, 'cair': 0.9, 'recarregar': 2.1,
        'agarrao': 0.46, 'engolir': 0.6, 'cuspir': 0.4, 'arremessar': 0.65, 'carregar': 0.45, 'disparada': 0.18, 'impacto': 0.4,
        'concentrar': 0.8, 'soltar': 0.4, 'gelar': 0.9, 'lancar': 0.45, 'cravar': 1.0, 'erguer': 0.6, 'sangrar': 1.7, 'alvorada': 1.6,
        'executar': 1.1, 'rajada': 1.8, 'carta': 1.2, 'relogio': 1.0, 'tocar': 1.3, 'plantar': 1.2}
CICLICA = ('parado', 'andar', 'correr', 'flutuar', 'canalizar')
VOLTA = {'onda': 2 * math.pi, 'fluxo': 2 * math.pi, 'fase': 1.0}  # parametros que dao a volta


class Pronta(list):
    """Quadros ja feitos a 60 por segundo; n = quantos quadros o jogo pensa que sao."""
    def __init__(self, quadros, n):
        super().__init__(quadros)
        self.n = n


def base(nome):
    """'mirar3_s' -> 'mirar'; 'andar_cheio' continua."""
    for fim in ('_s', '_v', '_e', '_maca'):
        if nome.endswith(fim):
            return base(nome[:-len(fim)])
    return nome.rstrip('0123456')


def ciclica(nome):
    return base(nome).split('_')[0] in CICLICA


def fator(nome, n):
    return max(1, min(8, math.ceil(DURA.get(base(nome), 0.5) * 60 / n)))


def meio(k, p, q, t):
    if isinstance(p, bool) or isinstance(p, str) or p is None or q is None:
        return p if t < 0.5 else q
    if isinstance(p, (tuple, list)):
        return tuple(meio(k, a, b, t) for a, b in zip(p, q)) if len(p) == len(q) else p
    if not isinstance(p, (int, float)):
        return p
    if k in VOLTA:  # pelo caminho mais curto: ha ciclos que andam para tras (recarga da espingarda)
        d = (q - p + VOLTA[k] / 2) % VOLTA[k] - VOLTA[k] / 2
        return (p + d * t) % VOLTA[k]
    v = p + (q - p) * t
    return round(v) if isinstance(p, int) and isinstance(q, int) else v


def expandir(quadros, nome, refazer, parado):
    """Os n quadros viram n*k: entre dois vizinhos, a pose misturada."""
    k = fator(nome, len(quadros))
    saida = []
    for i, a in enumerate(quadros):
        saida.append(a)
        if i + 1 < len(quadros):
            b = quadros[i + 1]
        else:
            b = quadros[0] if ciclica(nome) else a
        pa, pb = getattr(a, 'pose', None), getattr(b, 'pose', None)
        for j in range(1, k):
            t = j / k
            if not pa or not pb or pa[0] != pb[0] or a is b:
                saida.append(a if t < 0.5 else b)
                continue
            chaves = set(pa[1]) | set(pb[1])
            pose = {c: meio(c, pa[1].get(c, parado.get(c)), pb[1].get(c, parado.get(c)), t) for c in chaves}
            try:
                saida.append(refazer(pa[0], {c: v for c, v in pose.items() if v is not None}))
            except Exception:  # pose que nao aceita meio-termo: segura o quadro mais perto
                saida.append(a if t < 0.5 else b)
    return saida, k


def empacotar(linhas, w, h, colunas=52):
    """Cada desenho diferente entra uma vez; devolve a folha e, por animacao, a lista de celulas."""
    from PIL import Image
    vistos, celulas, mapas = {}, [], []
    for quadros in linhas:
        mapa = []
        for q in quadros:
            chave = q.tobytes()
            if chave not in vistos:
                vistos[chave] = len(celulas)
                celulas.append(q)
            mapa.append(vistos[chave])
        mapas.append(mapa)
    folha = Image.new('RGBA', (colunas * w, -(-len(celulas) // colunas) * h), (0, 0, 0, 0))
    for i, q in enumerate(celulas):
        folha.paste(q, (i % colunas * w, i // colunas * h))
    return folha, mapas, len(celulas)
