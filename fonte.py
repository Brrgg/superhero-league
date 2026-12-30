"""Fonte de pixel do jogo (maiusculas, minusculas e acentos), montada como TrueType sem bibliotecas."""
import base64
import struct
import unicodedata

# 7 linhas de 5 pixels (2 digitos hexadecimais por linha); as que tem 9 linhas descem abaixo da base
G = dict(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", """0E11111F111111 1E11111E11111E 0E11101010110E 1E11111111111E
1F10101E10101F 1F10101E101010 0E11101711110F 1111111F111111 0E04040404040E 0702020202120C 11121418141211 1010101010101F
111B1515111111 11111915131111 0E11111111110E 1E11111E101010 0E11111115120D 1E11111E141211 0F10100E01011E 1F040404040404
1111111111110E 11111111110A04 1111111515150A 11110A040A1111 11110A04040404 1F01020408101F 0E11131519110E 040C040404040E
0E11010204081F 1F02040201110E 02060A121F0202 1F101E0101110E 0608101E11110E 1F010204080808 0E11110E11110E 0E11110F01020C""".split()))
G.update({
    'a': '00000E010F110F', 'b': '10101E1111111E', 'c': '00000E1010110E', 'd': '01010F1111110F', 'e': '00000E111F100E',
    'f': '0609081C080808', 'g': '00000F1111110F010E', 'h': '10101619111111', 'i': '04000C0404040E', 'j': '02000602020202120C',
    'k': '10101214181412', 'l': '0C04040404040E', 'm': '00001A15151515', 'n': '00001619111111', 'o': '00000E1111110E',
    'p': '00001E1111111E1010', 'q': '00000F1111110F0101', 'r': '00001619101010', 's': '00000F100E011E', 't': '08081C08080906',
    'u': '0000111111130D', 'v': '00001111110A04', 'w': '0000111115150A', 'x': '0000110A040A11', 'y': '00001111110F01010E',
    'z': '00001F0204081F',
    '.': '00000000000404', ',': '000000000004040408', '!': '04040404040004', '?': '0E110102040004', ':': '00040400040400',
    ';': '00040400040408', '-': '0000001F000000', '_': '000000000000001F00', '/': '01010204081010', '\\': '10100804020101',
    '(': '02040808080402', ')': '08040202020408', '[': '0E08080808080E', ']': '0E02020202020E', '{': '02040408040402',
    '}': '08040402040408', '$': '040F140E051E04', '+': '0004041F040400', '%': '18190204081303', "'": '04040000000000',
    '"': '0A0A0000000000', '>': '08040201020408', '<': '02040810080402', '=': '00001F001F0000', '*': '0004150E150400',
    '#': '0A0A1F0A1F0A0A', '&': '0C12140815120D', '@': '0E11171517100E', '|': '04040404040404', '^': '040A1100000000',
    '~': '00000815020000', '`': '08040000000000', 'º': '0C12120C000000', 'ª': '0E010F110F0000', '·': '00000004000000',
    '•': '00000E0E0E0000', '×': '00110A040A1100', '…': '00000000000015', '→': '0004021F020400', '←': '0004081F080400',
    '★': '04040E1F0E0A11', '✓': '00010214080000',
})
G['−'] = G['–'] = G['—'] = G['-']
G['’'] = G["'"]
G['“'] = G['”'] = G['"']
ACENTOS = {'\u0301': [(3, 0), (2, 1)], '\u0300': [(1, 0), (2, 1)], '\u0302': [(2, 0), (1, 1), (3, 1)],
           '\u0303': [(1, 1), (2, 0), (3, 1), (4, 0)], '\u0308': [(1, 0), (3, 0)], '\u0327': [(2, 7), (1, 8)]}
P = 100  # unidades da fonte por pixel da arte


def pontos(ch):
    """pixels acesos (x, y) com y contado a partir do topo das maiusculas"""
    base, *marcas = unicodedata.normalize('NFD', ch) if ch not in G else ch
    g = G[base]
    px = {(c, l) for l in range(len(g) // 2) for c in range(5) if int(g[l * 2:l * 2 + 2], 16) & (16 >> c)}
    if base == 'i' and marcas:
        px = {p for p in px if p[1] > 1}
    for m in marcas:
        dy = -2 if base.isupper() and m != '\u0327' else 0
        px |= {(x, y + dy) for x, y in ACENTOS[m]}
    return px


def glifo(px):
    """cada fileira de pixels vizinhos vira um retangulo"""
    ret = []
    for y in sorted({y for _, y in px}):
        xs = sorted(x for x, b in px if b == y)
        i = xs[0]
        for k, x in enumerate(xs):
            if k + 1 == len(xs) or xs[k + 1] != x + 1:
                ret.append((i * P, (6 - y) * P, (x + 1) * P, (7 - y) * P))
                if k + 1 < len(xs):
                    i = xs[k + 1]
    if not ret:
        return b''
    fins, pts = [], []
    for x0, y0, x1, y1 in ret:
        pts += [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]
        fins.append(len(pts) - 1)
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    d = struct.pack('>hhhhh', len(ret), min(xs), min(ys), max(xs), max(ys))
    d += struct.pack(f'>{len(fins)}H', *fins) + struct.pack('>H', 0) + b'\x01' * len(pts)
    for eixo in (xs, ys):
        ant = 0
        for v in eixo:
            d += struct.pack('>h', v - ant)
            ant = v
    return d + b'\0' * (-len(d) % 4)


def montar():
    chars = sorted(set(G) | set('ÀÁÂÃÄÇÉÊÍÓÔÕÖÚÜàáâãäçéêíóôõöúü') | {' '}, key=ord)
    glifos, larg = [glifo({(x, y) for x in range(5) for y in range(7) if x in (0, 4) or y in (0, 6)})], [600]
    for ch in chars:
        if ch == ' ':
            glifos.append(b''); larg.append(400); continue
        px = pontos(ch)
        esq = min(x for x, _ in px) if ch in '.,:;!|\'' else 0
        px = {(x - esq, y) for x, y in px}
        glifos.append(glifo(px))
        larg.append((max(x for x, _ in px) + 2) * P if not ch.isdigit() else 600)
    n = len(glifos)

    glyf, loca = b'', [0]
    for g in glifos:
        glyf += g
        loca.append(len(glyf))
    hmtx = b''.join(struct.pack('>Hh', w, struct.unpack('>h', g[2:4])[0] if g else 0) for w, g in zip(larg, glifos))

    segs = []  # [primeiro, ultimo, diferenca para o indice do glifo]
    for i, ch in enumerate(chars, 1):
        c = ord(ch)
        if segs and segs[-1][1] == c - 1:
            segs[-1][1] = c
        else:
            segs.append([c, c, i - c])
    segs.append([0xFFFF, 0xFFFF, 1])
    k = len(segs)
    pot = 2 ** (k.bit_length() - 1)
    sub = struct.pack('>7H', 4, 16 + 8 * k, 0, k * 2, pot * 2, pot.bit_length() - 1, (k - pot) * 2)
    sub += b''.join(struct.pack('>H', s[1]) for s in segs) + b'\0\0'
    sub += b''.join(struct.pack('>H', s[0]) for s in segs)
    sub += b''.join(struct.pack('>H', s[2] & 0xFFFF) for s in segs) + b'\0\0' * k
    cmap = struct.pack('>HHHHI', 0, 1, 3, 1, 12) + sub

    nomes = [(1, 'Arena'), (2, 'Regular'), (3, 'Arena Pixel'), (4, 'Arena Regular'), (5, 'Version 1.0'), (6, 'Arena-Regular')]
    name, textos = struct.pack('>HHH', 0, len(nomes), 6 + 12 * len(nomes)), b''
    for i, t in nomes:
        b = t.encode('utf-16-be')
        name += struct.pack('>6H', 3, 1, 0x409, i, len(b), len(textos))
        textos += b
    name += textos

    asc, desc = 900, -200
    head = struct.pack('>IIIIHHqqhhhhHHhhh', 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, 1000, 0, 0, 0, desc, 600, asc, 0, 8, 2, 1, 0)
    hhea = struct.pack('>IhhhHhhhhhhhhhhhH', 0x10000, asc, desc, 0, 700, 0, 0, 600, 1, 0, 0, 0, 0, 0, 0, 0, n)
    maxp = struct.pack('>IH13H', 0x10000, n, 200, 50, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)
    os2 = struct.pack('>HhHHH11h10s4I4s3H3hHH2I2h3H', 4, 600, 400, 5, 0, 500, 500, 0, 0, 500, 500, 0, 0, 100, 300, 0, b'\0' * 10,
                      1, 0, 0, 0, b'ARNA', 0x40, ord(chars[0]), 0xFFFF, asc, desc, 0, asc, -desc, 1, 0, 500, 700, 0, 32, 1)
    post = struct.pack('>IIhhIIIII', 0x30000, 0, -100, 100, 0, 0, 0, 0, 0)
    tabelas = {b'OS/2': os2, b'cmap': cmap, b'glyf': glyf, b'head': head, b'hhea': hhea, b'hmtx': hmtx,
               b'loca': struct.pack(f'>{n + 1}I', *loca), b'maxp': maxp, b'name': name, b'post': post}

    soma = lambda d: sum(struct.unpack(f'>{(len(d) + 3) // 4}I', d + b'\0' * (-len(d) % 4))) & 0xFFFFFFFF
    pot = 2 ** (len(tabelas).bit_length() - 1)
    saida = struct.pack('>IHHHH', 0x10000, len(tabelas), pot * 16, pot.bit_length() - 1, (len(tabelas) - pot) * 16)
    pos, corpo, onde_head = 12 + 16 * len(tabelas), b'', 0
    for tag, d in tabelas.items():
        if tag == b'head':
            onde_head = pos
        saida += struct.pack('>4sIII', tag, soma(d), pos, len(d))
        d += b'\0' * (-len(d) % 4)
        corpo += d
        pos += len(d)
    fonte = bytearray(saida + corpo)
    struct.pack_into('>I', fonte, onde_head + 8, (0xB1B0AFBA - soma(bytes(fonte))) & 0xFFFFFFFF)
    return bytes(fonte)


def css():
    return "@font-face { font-family: 'Arena'; src: url(data:font/ttf;base64," + base64.b64encode(montar()).decode() + ") format('truetype'); }"
