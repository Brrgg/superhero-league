// Tela de menu: abertura, coliseu animado com herois lutando, botoes e os paineis
// (novo jogo, personagens, conquistas, configuracoes). Tudo desenhado em pixel art.
const menu = (() => {
  const raiz = document.getElementById('inicio');
  const ler = (k, padrao) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? padrao; } catch (_) { return padrao; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const novaTela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const sortear = a => a[Math.floor(Math.random() * a.length)];

  // ---------- fonte de pixel 5x7 ----------
  const GLIFOS = {
    A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010',
    G: '0E11101711110F', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F',
    M: '111B1515111111', N: '11111915131111', O: '0E11111111110E', P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211',
    S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', V: '11111111110A04', W: '1111111515150A', X: '11110A040A1111',
    Y: '11110A04040404', Z: '1F01020408101F', 0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E',
    4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C',
    '.': '00000000000404', ',': '00000000000408', '!': '04040404040004', '?': '0E110102040004', ':': '00040400040400', '-': '0000001F000000',
    '/': '01010204081010', '(': '02040808080402', ')': '08040202020408', '$': '040F140E051E04', 'º': '0C12120C000000', '·': '00000004000000',
    '+': '0004041F040400', '%': '18190204081303', "'": '04040000000000', '>': '08040201020408', '<': '02040810080402', ' ': '00000000000000',
  };
  const ACENTOS = { '́': [[3, 0], [2, 1]], '̀': [[1, 0], [2, 1]], '̂': [[2, 0], [1, 1], [3, 1]], '̃': [[1, 1], [2, 0], [3, 1], [4, 0]], '̧': [[2, 9], [1, 10]] };
  const pontos = str => { // lista de pixels acesos do texto
    const px = []; let x = 0;
    for (const ch of String(str).toUpperCase()) {
      const [base, ...marcas] = ch === 'º' ? [ch] : ch.normalize('NFD');
      const g = GLIFOS[base] || GLIFOS['?'];
      for (let l = 0; l < 7; l++) { const bits = parseInt(g.substr(l * 2, 2), 16); for (let c = 0; c < 5; c++) if (bits & (16 >> c)) px.push([x + c, l + 2]); }
      for (const m of marcas) for (const [a, b] of ACENTOS[m] || []) px.push([x + a, b]);
      x += base === ' ' ? 4 : 6;
    }
    return { px, w: Math.max(1, x - 1) };
  };
  const cacheTexto = new Map();
  function imagemTexto(str, cor) {
    const chave = str + '|' + cor;
    if (!cacheTexto.has(chave)) {
      const { px, w } = pontos(str), c = novaTela(w + 1, 12), x = c.getContext('2d');
      x.fillStyle = 'rgba(0,0,0,.55)'; for (const [a, b] of px) x.fillRect(a + 1, b + 1, 1, 1);
      x.fillStyle = cor; for (const [a, b] of px) x.fillRect(a, b, 1, 1);
      cacheTexto.set(chave, { src: c.toDataURL(), w: w + 1 });
    }
    return cacheTexto.get(chave);
  }
  // texto em HTML: uma imagem por palavra, para quebrar linha sozinho
  const T = (texto, esc = 2, cor = '#f4ead2') => { const str = tr(texto); return `<span class="px" style="--e:${esc}px" aria-label="${limpo(str)}">${String(str).split(' ').filter(Boolean).map(p => {
    const i = imagemTexto(p, cor);
    return `<img alt="" src="${i.src}" style="width:calc(${i.w} * var(--e));height:calc(12 * var(--e))">`;
  }).join('')}</span>`; };

  // ---------- molduras e icones ----------
  function moldura(borda, luz, meio, sombra) {
    const c = novaTela(16, 16), x = c.getContext('2d');
    const r = (cor, a, b, w, h) => { x.fillStyle = cor; x.fillRect(a, b, w, h); };
    r('#140e0c', 1, 0, 14, 16); r('#140e0c', 0, 1, 16, 14); r(borda, 1, 1, 14, 14); r('#140e0c', 3, 3, 10, 10);
    r(luz, 3, 3, 10, 1); r(meio, 3, 4, 10, 8); r(sombra, 3, 11, 10, 2); r(luz, 1, 1, 14, 1); r(sombra, 1, 14, 14, 1);
    for (const [a, b] of [[1, 1], [13, 1], [1, 13], [13, 13]]) { r('#fff0b8', a, b, 2, 2); r('#8a5a1e', a + 1, b + 1, 1, 1); }
    return `url(${c.toDataURL()})`;
  }
  const ICONES = {
    jogar: ['..#.......', '..##......', '..###.....', '..####....', '..#####...', '..####....', '..###.....', '..##......', '..#.......'],
    novo: ['#.......#', '##.....##', '.##...##.', '..##.##..', '...###...', '..##.##..', '###...###', '.##...##.', '#.#...#.#'],
    herois: ['...###...', '..#####..', '..#####..', '...###...', '.........', '.#######.', '#########', '#########', '#########'],
    taca: ['#########', '#.#####.#', '#.#####.#', '.#.###.#.', '..#####..', '...###...', '....#....', '...###...', '..#####..'],
    engrenagem: ['....###....', '.##.###.##.', '.#########.', '..##...##..', '###.....###', '###.....###', '###.....###', '..##...##..', '.#########.', '.##.###.##.', '....###....'],
    cadeado: ['..####...', '.#....#..', '.#....#..', '########.', '###..###.', '###..###.', '####.###.', '########.', '.........'],
  };
  const icone = (nome, cor = '#ffd873') => {
    const l = ICONES[nome], c = novaTela(11, 11), x = c.getContext('2d');
    for (const [dx, dy, f] of [[1, 1, 'rgba(0,0,0,.6)'], [0, 0, cor]]) { x.fillStyle = f; l.forEach((s, j) => [...s].forEach((p, i) => p === '#' && x.fillRect(i + dx, j + dy, 1, 1))); }
    return `<img class="ic" alt="" src="${c.toDataURL()}">`;
  };

  // ---------- conquistas ----------
  const CHAVE_CONQ = 'liga-da-arena-conquistas';
  const conq = Object.assign({ feitas: {}, vitorias: 0, lutas: 0 }, ler(CHAVE_CONQ, {}));
  // [id, dificuldade, nome, descricao, contador guardado, meta]
  const LISTA = [
    ['estreia', 'f', 'Estreia na areia', 'Jogue a primeira luta', 'lutas', 1],
    ['vitoria', 'f', 'Primeiro sangue', 'Vença uma luta', 'vitorias', 1],
    ['olheiro', 'f', 'Olheiro', 'Contrate um herói no mercado', 'contratou', 1],
    ['ferreiro', 'f', 'Bem equipado', 'Compre uma peça de equipamento', 'comprou', 1],
    ['venda', 'f', 'Porta de saída', 'Venda um herói', 'vendeu', 1],
    ['patrocinio', 'f', 'Patrocinado', 'Assine um patrocínio', 'patrocinio', 1],
    ['evento', 'f', 'Fora da arena', 'Envie um herói a um evento', 'evento', 1],
    ['banco', 'f', 'Pé-de-meia', 'Aplique dinheiro no banco', 'aplicou', 1],
    ['obras', 'f', 'Obras na academia', 'Melhore a academia uma vez', 'academia', 1],
    ['cinco', 'm', 'Embalado', 'Vença 5 lutas', 'vitorias', 5],
    ['varrida', 'm', 'Varrida', 'Vença uma luta sem perder nenhum round', 'varrida', 1],
    ['temporada', 'm', 'Sobrevivente', 'Termine uma temporada', 'terminou', 1],
    ['campeao', 'm', 'Campeão da Liga', 'Termine uma temporada em 1º lugar', 'titulo', 1],
    ['cofre', 'm', 'Cofre cheio', 'Junte $5000 no caixa', 'caixa', 5000],
    ['trinca', 'm', 'Três seguidas', 'Vença 3 lutas seguidas', 'recorde', 3],
    ['missao', 'm', 'Missão cumprida', 'Complete uma missão', 'missao', 1],
    ['troca', 'm', 'Bom negócio', 'Feche um negócio com outro time', 'trocou', 1],
    ['acesso', 'm', 'Subindo na vida', 'Suba de liga', 'liga', 1],
    ['elenco', 'm', 'Casa cheia', 'Tenha 10 heróis no elenco', 'elenco', 10],
    ['uniforme', 'm', 'Uniforme completo', 'Vista um herói com as 4 peças', 'pecas', 4],
    ['reliquia', 'm', 'Relíquia', 'Tenha um equipamento lendário', 'lendario', 1],
    ['goleador', 'm', 'Goleador', 'Some 200 abates nas suas lutas', 'abates', 200],
    ['promessa', 'm', 'Promessa', 'Tenha um herói com overall 30', 'overall', 30],
    ['vinte', 'd', 'Máquina de vencer', 'Vença 20 lutas', 'vitorias', 20],
    ['cinquenta', 'd', 'Veterano da arena', 'Vença 50 lutas', 'vitorias', 50],
    ['invicto', 'd', 'Invencível', 'Vença 10 lutas seguidas', 'recorde', 10],
    ['passeio', 'd', 'Passeio no parque', 'Vença 10 lutas sem perder round', 'varridas', 10],
    ['massacre', 'd', 'Rolo compressor', 'Some 1000 abates nas suas lutas', 'abates', 1000],
    ['elite', 'd', 'Academia de elite', 'Leve a academia ao nível máximo', 'academia', 3],
    ['estrela', 'd', 'Superestrela', 'Tenha um herói com overall 50', 'overall', 50],
    ['armadura', 'd', 'Exército blindado', 'Equipe os 5 titulares com as 4 peças', 'blindados', 5],
    ['estante', 'd', 'Colecionador', 'Conquiste 5 troféus', 'trofeus', 5],
    ['ouro', 'd', 'Febre do ouro', 'Chegue à Liga Ouro', 'liga', 4],
    ['fortuna', 'd', 'Fortuna', 'Junte $20000 no caixa', 'caixa', 20000],
    ['centuriao', 'l', 'Centurião', 'Vença 100 lutas', 'vitorias', 100],
    ['imparavel', 'l', 'Imparável', 'Vença 25 lutas seguidas', 'recorde', 25],
    ['perfeita', 'l', 'Temporada perfeita', 'Vença todas as partidas de uma temporada', 'perfeita', 1],
    ['magnata', 'l', 'Magnata', 'Junte $100000 no caixa', 'caixa', 100000],
    ['sobrehumano', 'l', 'Além do humano', 'Tenha um herói com overall 80', 'overall', 80],
    ['diamante', 'l', 'Brilho eterno', 'Chegue à Liga Diamante', 'liga', 7],
    ['topo', 'l', 'O topo do mundo', 'Chegue à Liga das Lendas', 'liga', 10],
    ['lenda', 'l', 'Lenda viva', 'Seja campeão da Liga das Lendas', 'lendas', 1],
  ];
  const NIVEIS = [['f', 'Fácil', '#8fe07a'], ['m', 'Intermediário', '#7cc4ff'], ['d', 'Difícil', '#ff9a5a'], ['l', 'Lendário', '#d99aff']];
  function avisar(titulo) { // varias de uma vez ficam empilhadas
    const pilha = document.querySelector('.conquista-avisos') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'conquista-avisos' }));
    const a = pilha.appendChild(document.createElement('div'));
    a.className = 'conquista-aviso';
    a.innerHTML = `${icone('taca')}<div>${T('Conquista', 1.5, '#ffd873')}<br>${T(titulo, 2)}</div>`;
    som.tocar('moeda');
    setTimeout(() => a.remove(), 3600);
  }
  const contar = chave => Number(conq[chave]) || 0;
  const maximo = (chave, valor) => { conq[chave] = Math.max(contar(chave), Number(valor) || 0); };
  // o que da para ver no jogo salvo; guarda o maior valor ja alcancado
  function olharJogo(e) {
    const elenco = e.elenco || [], pecas = l => Object.keys(l.equip || {}).length;
    const itens = [...(e.itens || []), ...elenco.flatMap(l => Object.values(l.equip || {}))];
    maximo('caixa', e.dinheiro);
    maximo('liga', LIGAS.indexOf(e.liga));
    maximo('academia', nivelAcademia(e));
    maximo('elenco', elenco.length);
    elenco.forEach(l => { maximo('overall', geral(l)); maximo('pecas', pecas(l)); });
    maximo('blindados', elenco.filter(l => (e.titulares || []).includes(l.id) && pecas(l) === 4).length);
    maximo('lendario', itens.some(i => i.raridade === 'lendario'));
    maximo('patrocinio', !!e.fin?.patro);
    maximo('evento', !!e.fin?.eventos?.length);
    maximo('aplicou', !!e.fin?.aplicacoes?.length);
    maximo('missao', Object.values(e.fin?.missoes || {}).some(s => s.feito));
    maximo('trofeus', Object.values(e.trofeus || {}).reduce((a, b) => a + b, 0));
    maximo('lendas', !!e.trofeus?.[`${LIGAS.length - 1}-0`]);
    if (e.historico) { conq.terminou = true; if (e.historico.posicao === 1) conq.titulo = true; }
    if (e.temporada > 1) conq.terminou = true;
    const meu = e.times?.[0];
    if (e.jogos?.length && e.rodada >= e.jogos.length && meu.v === e.jogos.length) conq.perfeita = true;
  }
  // confere o jogo salvo e os contadores; o que ficou pronto e marcado e avisado
  function conferir(estado) {
    if (estado) olharJogo(estado);
    for (const [id, , nome, , chave, meta] of LISTA) if (contar(chave) >= meta && !conq.feitas[id]) { conq.feitas[id] = Date.now(); avisar(nome); }
    gravar(CHAVE_CONQ, conq);
  }
  function fimDeLuta(r, estado) {
    conq.lutas++;
    conq.abates = contar('abates') + r.abates[0];
    conq.seguidas = r.ganhou ? contar('seguidas') + 1 : 0;
    maximo('recorde', conq.seguidas);
    if (r.ganhou) {
      conq.vitorias++;
      if (Math.min(...r.rounds) === 0) { conq.varrida = true; conq.varridas = contar('varridas') + 1; }
    }
    conferir(estado);
  }
  function feito(chave, estado) { conq[chave] = true; conferir(estado); }

  // ---------- cenario ----------
  const cena = novaTela(10, 10), g = cena.getContext('2d');
  const fundo = novaTela(10, 10), f = fundo.getContext('2d');
  cena.id = 'cena';
  let W = 320, H = 240, S = 3, chao = 200, publico = [], tochas = [], bandeiras = [];
  const ruido = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };

  function medir() {
    S = Math.max(2, Math.floor(Math.min(innerHeight / 270, innerWidth / 300)));
    W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S);
    cena.width = fundo.width = W; cena.height = fundo.height = H;
    cena.style.transform = `scale(${S})`;
    g.imageSmoothingEnabled = false;
    chao = Math.round(H * 0.74);
    pintarFundo();
    document.documentElement.style.setProperty('--fundo', `url(${fundo.toDataURL()})`);
  }

  function pintarFundo() {
    const r = (cor, x, y, w, h) => { f.fillStyle = cor; f.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const ceu = ['#171433', '#241a44', '#38204f', '#552756', '#7a2f55', '#a5404a', '#cf5f3f', '#ec8a3c', '#f7b550'];
    const muro = Math.round(H * 0.45), faixa = muro / (ceu.length - 1);
    ceu.forEach((cor, i) => {
      r(cor, 0, i * faixa, W, faixa + 1);
      if (i) for (let y = 0; y < 3; y++) for (let x = (y * 2) % 4; x < W; x += y ? 4 : 2) r(ceu[i - 1], x, i * faixa + y, 1, 1);
    });
    for (let i = 0; i < W / 3; i++) r(ruido(i, 3) > .8 ? '#fff4d0' : '#8a7ab8', ruido(i, 1) * W, ruido(i, 2) * muro * .45, 1, 1);
    const sol = { x: W / 2, y: muro * .86, r: Math.min(W, H) * .2 };
    for (const [k, cor] of [[1.35, 'rgba(255,190,90,.16)'], [1.15, 'rgba(255,200,100,.25)'], [1, '#ffd36a'], [.82, '#ffe59a']]) {
      f.fillStyle = cor;
      for (let y = -sol.r * k; y < sol.r * k; y++) { const l = Math.sqrt((sol.r * k) ** 2 - y * y); f.fillRect(Math.round(sol.x - l), Math.round(sol.y + y), Math.round(2 * l), 1); }
    }
    for (const [base, alt, cor, sem] of [[muro - 4, 34, '#5a2a52', 5], [muro + 2, 20, '#3d1f42', 9]])
      for (let x = 0; x < W; x++) { const h = alt * (.45 + .35 * Math.sin(x / 31 + sem) + .2 * Math.sin(x / 11 + sem * 3)); r(cor, x, base - h, 1, h + 10); }

    // coliseu: andar de arcos, arquibancada e muro baixo
    const topo = Math.round(H * 0.39), arq = Math.round(H * 0.51), baixo = Math.round(H * 0.63);
    r('#8a5d52', 0, topo, W, arq - topo); r('#c99a78', 0, topo, W, 2); r('#5c3a3c', 0, topo + 2, W, 2); r('#c99a78', 0, arq - 4, W, 2); r('#4a2c32', 0, arq - 2, W, 2);
    for (let x = -6; x < W; x += 26) {
      const vao = arq - topo - 14;
      r('#2a1830', x + 7, topo + 11, 14, vao - 4); r('#2a1830', x + 9, topo + 9, 10, 2); r('#2a1830', x + 11, topo + 8, 6, 1);
      r('#4a2a44', x + 8, topo + 12, 2, vao - 6);
      r('#a8755f', x, topo + 4, 4, arq - topo - 8); r('#d5a882', x, topo + 4, 1, arq - topo - 8); r('#d5a882', x - 1, topo + 4, 6, 2); r('#d5a882', x - 1, arq - 6, 6, 2);
    }
    for (let i = 0; i < W * 1.2; i++) r(ruido(i, 7) > .5 ? '#9c6c5a' : '#6e4844', ruido(i, 4) * W, topo + 4 + ruido(i, 5) * (arq - topo - 8), 2, 1);
    publico = [];
    const fileira = Math.max(6, Math.floor((baixo - arq) / 4));
    for (let l = 0; l < 4; l++) {
      const y = arq + l * fileira;
      r(l % 2 ? '#3a2330' : '#43293a', 0, y, W, fileira); r('#8a6458', 0, y + fileira - 2, W, 2);
      for (let x = (l * 3) % 7; x < W; x += 7) if (ruido(x, l + 11) > .16) publico.push({
        x, y: y + fileira - 7, fase: ruido(x, l) * 6.3, roupa: ['#b0463e', '#3f6fae', '#5c8a46', '#c8a04a', '#8a5aa8', '#c9c2b2'][Math.floor(ruido(x, l + 2) * 6)],
        pele: ['#f0c59a', '#c98d62', '#8a5638'][Math.floor(ruido(x, l + 5) * 3)] });
    }
    r('#9a6f5c', 0, baixo, W, chao - baixo); r('#d9ae86', 0, baixo, W, 3); r('#5f3f3c', 0, baixo + 3, W, 2);
    for (let y = baixo + 5, l = 0; y < chao - 3; y += 8, l++) for (let x = (l % 2) * -9; x < W; x += 18) {
      r('#b08469', x + 1, y, 16, 6); r('#c39678', x + 1, y, 16, 1); r('#7c5549', x + 1, y + 6, 16, 1);
      if (ruido(x, y) > .7) r('#8d6353', x + 3 + ruido(y, x) * 9, y + 2, 3, 2);
    }
    // portao central
    const pw = 46, px = W / 2 - pw / 2, py = baixo + 6;
    r('#d9ae86', px - 5, py, pw + 10, chao - py); r('#d9ae86', px + 2, py - 5, pw - 4, 5); r('#1d1016', px, py + 2, pw, chao - py - 2);
    for (let x = px + 3; x < px + pw; x += 8) { r('#5a4a4e', x, py + 2, 3, chao - py - 4); r('#8d7a78', x, py + 2, 1, chao - py - 4); }
    for (let y = py + 9; y < chao - 4; y += 11) r('#6d5a5c', px, y, pw, 2);
    // areia
    const areia = ['#8f5a3e', '#b37648', '#c88b52', '#d69c5c', '#c98f55'];
    areia.forEach((cor, i) => r(cor, 0, chao + (H - chao) * [0, .06, .18, .4, .78][i], W, H - chao));
    r('#5d3830', 0, chao - 2, W, 3);
    for (let i = 0; i < W * 2.2; i++) { const y = chao + 3 + ruido(i, 21) * (H - chao); r(ruido(i, 23) > .5 ? '#e8b878' : '#96603f', ruido(i, 22) * W, y, ruido(i, 24) > .93 ? 3 : 1, 1); }
    for (let i = 0; i < 10; i++) { const x = ruido(i, 31) * W, y = chao + 8 + ruido(i, 32) * (H - chao - 12); r('#6e4534', x, y + 2, 7, 2); r('#a98068', x + 1, y, 5, 3); r('#c9a285', x + 2, y, 2, 1); }
    tochas = [.07, .3, .7, .93].map(p => ({ x: Math.round(W * p), y: baixo + 8 }));
    bandeiras = [.17, .385, .615, .83].map((p, i) => ({ x: Math.round(W * p), y: topo - 2, cor: i < 2 ? ['#c23a34', '#8a2228'] : ['#3a6cc2', '#243f82'] }));
  }

  // ---------- luta ao fundo ----------
  // duas lutas de verdade: a mesma simulacao e o mesmo desenho do jogo, num quadro transparente
  const SEM_PALCO = ['aurora', 'mariposa']; // suportes sozinhos quase nao fazem nada
  const CY = 300, PASSEIO = 55; // onde a dupla luta dentro da arena do jogo e o tamanho do recorte
  const quadroLuta = novaTela(ARENA.w, ARENA.h), ql = quadroLuta.getContext('2d');
  let duplas = [], particulas = [], tremorMenu = 0, primeira = true;

  function sortearDupla(d) {
    const usadas = duplas.filter(o => o !== d && o.r).flatMap(o => o.r.unidades.map(u => u.classe));
    const todas = Object.keys(FUNCOES).filter(k => !SEM_PALCO.includes(k) && !usadas.includes(k));
    const a = primeira && d.i === 0 ? 'cerne' : sortear(todas);
    primeira = false;
    const b = sortear(todas.filter(k => k !== a));
    d.r = criarRodada(Math.floor(Math.random() * 1e6), d.i ? [[b], [a]] : [[a], [b]]);
    d.r.unidades.forEach((u, k) => Object.assign(u, { x: 360 + (k ? 48 : -48), y: CY, pod: 1.2 + Math.random() * 2, escudo: 0 }));
    d.fx = []; d.manchas = []; d.tremor = 0; d.fim = 0; d.dura = 0;
  }
  function montarDuplas() {
    duplas = [{ i: 0 }, { i: 1 }];
    duplas.forEach(sortearDupla);
  }
  // troca o estado global do jogo pelo da dupla enquanto ela anda e e desenhada
  function comoDupla(d, fn) {
    const antes = [rodada, fx, manchas, tremor, g2()], pedras = OBSTACULOS.splice(0);
    rodada = d.r; fx = d.fx; manchas = d.manchas; tremor = d.tremor; usarPincel(ql); soLutadores = true; som.calar(true);
    try { fn(); } finally {
      d.fx = fx; d.manchas = manchas; d.tremor = tremor;
      [rodada, fx, manchas, tremor] = antes; usarPincel(antes[4]); soLutadores = false; OBSTACULOS.push(...pedras); som.calar(false);
    }
  }
  function passoLuta(dt) {
    for (const d of duplas) {
      d.dura += dt;
      const morto = d.r.unidades.find(u => u.estado === 'morto');
      if (morto) d.fim += dt;
      if (d.fim > 2.4 || d.dura > 22) sortearDupla(d);
      comoDupla(d, () => {
        andarFx(dt); passo(d.r, dt); observar(d.r, dt);
        for (const u of d.r.unidades) {
          u.x = Math.max(360 - PASSEIO, Math.min(360 + PASSEIO, u.x));
          u.y = Math.max(CY - 18, Math.min(CY + 14, u.y));
          if (u.estado !== 'morto' && u.pod > 5) u.pod = 4 + Math.random(); // no menu o especial vem mais vezes
        }
      });
      tremorMenu = Math.max(tremorMenu - dt, Math.min(.12, d.tremor));
    }
  }
  function desenharDuplas() {
    for (const d of duplas) {
      ql.setTransform(1, 0, 0, 1, 0, 0); ql.clearRect(0, 0, ARENA.w, ARENA.h); ql.imageSmoothingEnabled = false;
      comoDupla(d, window.desenhar); // o desenho do jogo, nao o do menu
      const cx = Math.max(PASSEIO + 16, Math.min(W - PASSEIO - 16, W * (d.i ? .83 : .17)));
      const pe = Math.round(chao + (H - chao) * (d.i ? .52 : .7));
      g.drawImage(quadroLuta, Math.round(cx) - 360, pe - CY); // o quadro inteiro: nenhum efeito sai cortado
    }
  }
  function faiscas(x, y, cor, n, v = 70) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random()); particulas.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, g: 130, cor: Math.random() < .3 ? '#ffffff' : cor, t: .25 + Math.random() * .4 }); }
  }

  // ---------- logo ----------
  function pintarPalavra(palavra, escala, cores) {
    const { px, w } = pontos(palavra), ext = Math.max(2, Math.round(escala * .7));
    const c = novaTela(w * escala + 6, 11 * escala + ext + 6), x = c.getContext('2d');
    const bloco = (cor, dx, dy) => { x.fillStyle = cor; for (const [a, b] of px) x.fillRect(a * escala + 3 + dx, b * escala + 3 + dy, escala, escala); };
    for (let e = 0; e <= ext; e++) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, 2], [2, 2]]) bloco('#1a0c14', dx, dy + e);
    for (let e = ext; e > 0; e--) bloco(e > ext / 2 ? '#5a1e22' : '#8f3626', 0, e);
    for (const [a, b] of px) for (let l = 0; l < escala; l++) {
      const p = ((b - 2) * escala + l) / (7 * escala);
      x.fillStyle = cores[Math.max(0, Math.min(cores.length - 1, Math.floor(p * cores.length)))];
      x.fillRect(a * escala + 3, b * escala + 3 + l, escala, 1);
    }
    x.fillStyle = 'rgba(255,255,255,.7)';
    for (const [a, b] of px) if (!px.some(([c2, d]) => c2 === a && d === b - 1)) x.fillRect(a * escala + 3, b * escala + 3, escala, 1);
    return c;
  }
  let logoA, logoB;
  function pintarLogo() {
    const grande = Math.max(4, Math.min(9, Math.floor(Math.min(W * .84 / 72, H * .19 / 9))));
    logoB = pintarPalavra(Idioma.atual === 'en' ? 'LEAGUE' : 'SUPER-HERÓIS', grande, ['#fff6c8', '#ffe07a', '#ffc23c', '#f09a24', '#d96a1e']);
    logoA = pintarPalavra(Idioma.atual === 'en' ? 'SUPERHERO' : 'LIGA DOS', Math.max(2, Math.round(grande * .6)), ['#ffffff', '#e8e0f0', '#bcb0d8']);
  }
  const alturaLogo = () => logoA.height + logoB.height - 6;
  let espadas = null;
  // espada em pixel art ja inclinada: cada ponto da tela e levado de volta para o eixo da espada
  // (u corre do pomo ate a ponta, v atravessa a lamina)
  function pintarEspada(lado, meia) {
    const a = .56, dx = lado * Math.cos(a), dy = -Math.sin(a);
    const L = Math.ceil(2 * meia * Math.cos(a)) + 48, A = Math.ceil(2 * meia * Math.sin(a)) + 48;
    const guarda = -meia + 30;
    const cor = (u, v) => {
      const d = Math.hypot(u + meia - 6, v);
      if (d < 7) return d < 3 ? (v < 0 ? '#ff7088' : '#b81e3e') : v < 0 ? '#ffd968' : '#b87a1e';          // pomo com rubi
      if (u >= -meia + 11 && u < guarda && Math.abs(v) < 4) return Math.floor((u + v + 999) / 4) % 2 ? '#8a4a28' : '#57291a'; // cabo trancado
      const curva = (v / 21) ** 2 * 9, g0 = u - guarda - curva;                                              // guarda curvada
      if (Math.abs(v) < 21 && g0 >= 0 && g0 < 7) return Math.hypot(u - guarda - 4, v) < 3 ? '#e8385a' : g0 < 2 ? '#8f5c14' : v < 0 ? '#ffd968' : '#d99a2c';
      const meiaLamina = Math.min(9, (meia - u) * .42);                                                      // lamina larga com ponta
      if (u >= guarda + 6 && u < meia && Math.abs(v) <= meiaLamina) {
        if (Math.abs(v) < 1.2 && u < meia - 30) return '#6f7aa0';
        if (v < 0) return v < -meiaLamina + 2 ? '#ffffff' : '#dfe6f8';
        return v > meiaLamina - 2 ? '#7c86a8' : '#a9b3d0';
      }
      return null;
    };
    const em = (x, y) => {
      const X = x + .5 - L / 2, Y = y + .5 - A / 2;
      return cor(X * dx + Y * dy, (X * -dy + Y * dx) * lado); // v < 0 e o lado de cima, iluminado
    };
    const c = novaTela(L, A), x = c.getContext('2d');
    for (let j = 0; j < A; j++) for (let i = 0; i < L; i++) {
      const tinta = em(i, j) || (em(i - 1, j) || em(i + 1, j) || em(i, j - 1) || em(i, j + 1) ? '#1a0c14' : null);
      if (tinta) { x.fillStyle = tinta; x.fillRect(i, j, 1, 1); }
    }
    return c;
  }
  function desenharLogo(topo, t) {
    const xb = Math.round((W - logoB.width) / 2), yb = Math.round(topo + logoA.height - 9);
    // espadas cruzadas atras do nome, cabos embaixo e pontas para cima
    const px = 1, meia = Math.round(logoB.width * .36);
    if (!espadas || espadas.chave !== px * 10000 + meia) espadas = { chave: px * 10000 + meia, lados: [-1, 1].map(lado => pintarEspada(lado, meia)) };
    for (const c of espadas.lados) {
      g.imageSmoothingEnabled = false;
      g.drawImage(c, Math.round(W / 2 - c.width * px / 2), Math.round(yb + logoB.height / 2 - c.height * px / 2 - logoB.height * .1), c.width * px, c.height * px);
    }
    g.drawImage(logoB, xb, yb);
    g.drawImage(logoA, Math.round((W - logoA.width) / 2), Math.round(topo));
    const brilho = (t % 3.4) / .9; // faixa de luz que varre o nome
    if (brilho < 1) {
      const c = novaTela(logoB.width, logoB.height), x = c.getContext('2d');
      x.drawImage(logoB, 0, 0); x.globalCompositeOperation = 'source-in';
      const bx = -30 + brilho * (logoB.width + 60);
      x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(bx, 0); x.lineTo(bx + 9, 0); x.lineTo(bx - 6, c.height); x.lineTo(bx - 15, c.height); x.fill();
      g.drawImage(c, xb, yb);
    }
  }

  // ---------- abertura e laco ----------
  let fase = 'logo', tFase = 0, tempo = 0, antes = 0, rodando = false, impacto = false, painel = null;
  const CHAVE_MENU = 'liga-da-arena-menu';
  const opcoes = Object.assign({ abertura: true, velocidade: 1 }, ler(CHAVE_MENU, {}));

  function mudarFase(nova) {
    fase = nova; tFase = 0;
    raiz.dataset.fase = nova;
    if (nova === 'menu') raiz.querySelector('.botoes button:not(:disabled)')?.focus({ preventScroll: true });
  }

  function escrever(str, y, esc, cor, alfa = 1) {
    const { px, w } = pontos(tr(str)), x0 = Math.round((W - w * esc) / 2);
    g.globalAlpha = alfa;
    g.fillStyle = '#1a0c14'; for (const [a, b] of px) g.fillRect(x0 + a * esc + 1, y + b * esc + 1, esc, esc);
    g.fillStyle = cor; for (const [a, b] of px) g.fillRect(x0 + a * esc, y + b * esc, esc, esc);
    g.globalAlpha = 1;
  }

  function desenhar(dt) {
    tempo += dt; tFase += dt;
    const pronto = paginas.every(par => par.every(i => i.complete));
    passoLuta(dt);
    particulas = particulas.filter(p => (p.t -= dt) > 0);
    for (const p of particulas) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }
    tremorMenu = Math.max(0, tremorMenu - dt);

    g.save();
    if (tremorMenu > 0 && !semTremor) g.translate(Math.round((Math.random() - .5) * tremorMenu * 14), Math.round((Math.random() - .5) * tremorMenu * 14));
    g.drawImage(fundo, 0, 0);
    for (const p of publico) { // torcida pulando
      const s = Math.sin(tempo * 5 + p.fase + p.x * .03), y = p.y - (s > .7 ? 2 : 0);
      g.fillStyle = p.roupa; g.fillRect(p.x, y + 3, 5, 4); g.fillStyle = p.pele; g.fillRect(p.x + 1, y, 3, 3);
      if (s > .93) { g.fillRect(p.x - 1, y, 1, 3); g.fillRect(p.x + 5, y, 1, 3); }
    }
    for (const b of bandeiras) {
      g.fillStyle = '#3a2430'; g.fillRect(b.x - 9, b.y, 18, 2);
      for (let i = 0; i < 14; i++) { const o = Math.round(Math.sin(tempo * 3 - i * .45 + b.x) * (i / 9)); g.fillStyle = b.cor[0]; g.fillRect(b.x - 7 + o, b.y + 2 + i * 2, 14, 2); g.fillStyle = b.cor[1]; g.fillRect(b.x + 3 + o, b.y + 2 + i * 2, 4, 2); }
      g.fillStyle = '#ffd873'; g.fillRect(b.x - 2, b.y + 10, 4, 8); g.fillRect(b.x - 4, b.y + 12, 8, 4);
    }
    for (const t of tochas) {
      const luz = g.createRadialGradient(t.x, t.y, 0, t.x, t.y, 34);
      luz.addColorStop(0, `rgba(255,170,60,${.32 + Math.sin(tempo * 11 + t.x) * .05})`); luz.addColorStop(1, 'rgba(255,170,60,0)');
      g.fillStyle = luz; g.fillRect(t.x - 34, t.y - 34, 68, 68);
      g.fillStyle = '#3a2430'; g.fillRect(t.x - 3, t.y + 3, 6, 3); g.fillRect(t.x - 1, t.y + 6, 2, 8);
      for (const [cor, l, a] of [['#e8541e', 6, 11], ['#ffa42c', 4, 8], ['#fff0a0', 2, 4]])
        for (let i = 0; i < a; i++) { const w = Math.max(1, Math.round(l * (1 - i / a))); g.fillStyle = cor; g.fillRect(t.x - (w >> 1) + Math.round(Math.sin(tempo * 13 + i * .9 + t.x) * i / a * 2), t.y + 2 - i, w, 1); }
      if (Math.random() < dt * 5) particulas.push({ x: t.x, y: t.y - 8, vx: Math.random() * 10 - 5, vy: -18 - Math.random() * 14, g: 0, cor: '#ffb040', t: 1.2 });
    }
    if (Math.random() < dt * 14) particulas.push({ x: Math.random() * W, y: H + 2, vx: 6 + Math.random() * 10, vy: -12 - Math.random() * 18, g: 0, cor: sortear(['#ffb040', '#ffd873', '#ff7030']), t: 2 + Math.random() * 3 });
    if (pronto) {
      desenharDuplas();
    }
    for (const p of particulas) { g.fillStyle = p.cor; g.fillRect(Math.round(p.x), Math.round(p.y), p.tiro ? 7 : 2, p.tiro ? 2 : 2); }
    const sombra = g.createLinearGradient(0, 0, 0, H);
    sombra.addColorStop(0, 'rgba(10,6,20,.45)'); sombra.addColorStop(.3, 'rgba(10,6,20,0)'); sombra.addColorStop(.82, 'rgba(10,6,20,0)'); sombra.addColorStop(1, 'rgba(10,6,20,.5)');
    g.fillStyle = sombra; g.fillRect(-9, -9, W + 18, H + 18);

    // o nome cai no meio, bate, e sobe quando os botoes aparecem
    const alto = Math.round(H * .045), meio = Math.round(H * .28);
    let topo = alto;
    if (fase === 'logo') {
      const q = Math.min(1, tFase / .45);
      topo = q < 1 ? -alturaLogo() - 10 + (meio + alturaLogo() + 10) * q * q : meio - Math.abs(Math.sin((tFase - .45) * 14)) * 7 * Math.max(0, 1 - (tFase - .45) * 3);
      if (q >= 1 && !impacto) { impacto = true; tremorMenu = .45; som.tocar('clique'); faiscas(W / 2, meio + alturaLogo(), '#ffd873', 90, 170); }
    } else if (fase === 'menu') {
      const q = Math.min(1, tFase / .5); topo = painel || raiz.dataset.pulou ? alto : meio + (alto - meio) * (1 - (1 - q) ** 3);
    }
    desenharLogo(topo, tempo);
    if (fase === 'logo' && tFase > .9) { g.fillStyle = 'rgba(16,8,18,.7)'; g.fillRect(0, Math.round(meio + alturaLogo() + 9), W, 20); }
    if (fase === 'logo' && tFase > .9) escrever('clique para começar', Math.round(meio + alturaLogo() + 14), Math.max(1, Math.round(W / 320)), '#fff0c0', .55 + .45 * Math.sin(tempo * 5));
    if (fase === 'logo' && tFase > .45 && tFase < .7) { g.fillStyle = `rgba(255,240,200,${(.7 - tFase) * 2.4})`; g.fillRect(-9, -9, W + 18, H + 18); }
    g.restore();
    raiz.style.setProperty('--topo-botoes', Math.round((alto + alturaLogo() + 6) * S) + 'px');
  }

  function laco(agora) {
    if (!raiz.classList.contains('visivel')) { rodando = false; return; }
    const dt = Math.min(.05, (agora - (antes || agora)) / 1000);
    antes = agora;
    desenhar(dt);
    requestAnimationFrame(laco);
  }

  // ---------- paineis ----------
  function fechar() {
    painel = null; document.querySelector('.painel-fundo')?.remove();
    const depois = aoFechar; aoFechar = null;
    if (depois) depois(); else raiz.querySelector('.botoes button:not(:disabled)')?.focus({ preventScroll: true });
  }
  let aoFechar = null;
  // a mesma pagina de configuracoes, aberta por cima da sede, da luta ou do resultado
  function configurar() {
    if (painel === 'config') return fechar();
    const segue = luta && !pausado;
    if (segue) pausar(true);
    const aviso = document.getElementById('pausado'), mostrava = !aviso.hidden;
    aviso.hidden = true; // o aviso de pausa cobria as configuracoes
    painelConfig();
    aoFechar = () => { if (segue && luta) pausar(false); else if (mostrava && !segue) aviso.hidden = false; };
  }
  function abrirPainel(id, titulo, corpo) {
    const depois = aoFechar; aoFechar = null; fechar(); aoFechar = depois; painel = id; // redesenhar o painel nao conta como fechar
    const naSede = !raiz.classList.contains('visivel');
    const p = (naSede ? document.body : raiz).appendChild(document.createElement('div'));
    p.className = 'painel-fundo' + (naSede ? ' solto' : '');
    p.innerHTML = `<div class="painel painel-${id}" role="dialog" aria-label="${titulo}"><header>${T(titulo, 3, '#ffd873')}<button class="fechar" aria-label="Fechar">${T('X', 2)}</button></header><div class="corpo">${corpo}</div></div>`;
    p.onclick = e => { if (e.target === p) fechar(); };
    p.querySelector('.fechar').onclick = fechar;
    p.querySelector('input, button:not(.fechar)')?.focus({ preventScroll: true });
    return p;
  }

  function comecar(time, tecnico) {
    jogo = novoDraft(time, tecnico, Date.now());
    salvar(); aba = 'jogo'; telaSede();
  }
  function painelNovo() {
    const salvo = carregar();
    const p = abrirPainel('novo', 'Novo jogo', `${T('Monte seu time no draft e seja campeão da liga.')}
      <label for="nome-time">${T('Nome do seu time', 2, '#ffd873')}</label><input id="nome-time" maxlength="22" autocomplete="off" autocapitalize="words" spellcheck="false">
      <button class="botao grande" id="proximo">${icone('jogar')}${T('Continuar', 2)}</button>`);
    const seguinte = () => painelTecnico(p.querySelector('#nome-time').value.trim(), salvo);
    p.querySelector('#proximo').onclick = seguinte;
    p.querySelector('#nome-time').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); seguinte(); } };
  }
  function painelTecnico(time, salvo) {
    const p = abrirPainel('novo', 'Novo jogo', `<label for="nome-tecnico">${T('Nome do técnico (o seu)', 2, '#ffd873')}</label><input id="nome-tecnico" maxlength="22" autocomplete="off" autocapitalize="words" spellcheck="false">
      ${salvo ? `<p>${T(`Atenção: isso apaga o jogo do time ${salvo.times[0].nome}.`, 2, '#ff9a80')}</p>` : ''}
      <button class="botao grande" id="novo">${icone('novo')}${T(salvo ? 'Apagar e começar' : 'Começar', 2)}</button>`);
    const ir = () => comecar(time, p.querySelector('#nome-tecnico').value.trim());
    p.querySelector('#novo').onclick = ir;
    p.querySelector('#nome-tecnico').onkeydown = e => { if (e.key === 'Enter' && !salvo) ir(); };
  }

  function painelHerois() {
    const todos = Object.keys(FUNCOES);
    const p = abrirPainel('herois', 'Personagens', `<div class="grade">${todos.map(c => `<button class="heroi" data-h="${c}" aria-label="${FUNCOES[c]}"><canvas width="48" height="56" data-mini="${c}"></canvas></button>`).join('')}</div><div class="detalhe"></div>`);
    const mostrarHeroi = c => {
      p.querySelectorAll('.heroi').forEach(b => b.classList.toggle('escolhido', b.dataset.h === c));
      p.querySelector('.detalhe').innerHTML = `<canvas width="72" height="64" data-grande="${c}"></canvas>
        <div>${T(FUNCOES[c], 3, '#ffd873')}<br>${T(PAPEL[c], 2, '#a8c8ff')}</div>
        <ul>${GOLPES[c].map((t, i) => t ? `<li>${T(TIPOS[i][1], 2, '#ffd873')}<span>${limpo(t)}</span></li>` : '').join('')}</ul>`;
    };
    p.querySelector('.grade').onclick = e => { const b = e.target.closest('.heroi'); if (b) { mostrarHeroi(b.dataset.h); som.tocar('clique'); } };
    mostrarHeroi(todos[0]);
  }
  setInterval(() => { // retratos animados do painel de personagens
    if (painel !== 'herois') return;
    const q = performance.now() / 90;
    raiz.querySelectorAll('canvas[data-mini], canvas[data-grande]').forEach(c => {
      const grande = !!c.dataset.grande, a = META.anim[c.dataset.mini || c.dataset.grande];
      let [linha, n] = a.parado, i = q % n;
      const golpe = a.atacar || a.atacar3, vez = q % 46;
      if (grande && golpe && vez < golpe[1]) { linha = golpe[0]; i = vez; }
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, c.width, c.height);
      const [pg, cx, cy] = recorte(0, linha, i);
      if (!pg.complete) return;
      x.drawImage(pg, cx + META.peX - (grande ? 30 : 24), cy + META.peY - (grande ? 60 : 53), c.width, c.height, 0, 0, c.width, c.height);
      if ((c.dataset.mini || c.dataset.grande) === 'nebula') pulsoPlasma(x, pg, cx, cy, (grande ? 30 : 24) - META.peX, (grande ? 60 : 53) - META.peY);
    });
  }, 1000 / 60);

  function painelConquistas() {
    const item = ([id, , nome, desc, chave, meta]) => {
      const ok = !!conq.feitas[id], v = ok ? meta : contar(chave);
      return `<div class="trofeu${ok ? ' feito' : ''}">${icone(ok ? 'taca' : 'cadeado', ok ? '#ffd873' : '#8a8090')}
        <div>${T(nome, 2, ok ? '#ffd873' : '#d8d0e0')}<span>${desc}</span><i><b style="width:${Math.min(100, v / meta * 100)}%"></b></i></div></div>`;
    };
    const feitas = lista => lista.filter(([id]) => conq.feitas[id]).length;
    abrirPainel('conquistas', 'Conquistas', `<p>${T(`${feitas(LISTA)} de ${LISTA.length} desbloqueadas`, 2, '#a8c8ff')}</p>${NIVEIS.map(([n, nome, cor]) => {
      const grupo = LISTA.filter(c => c[1] === n);
      return `<h3 class="nivel">${T(nome, 2, cor)} ${T(`${feitas(grupo)}/${grupo.length}`, 2, cor)}</h3><div class="lista">${grupo.map(item).join('')}</div>`;
    }).join('')}`);
  }

  function painelConfig() {
    const salvo = carregar(), noMenu = raiz.classList.contains('visivel'); // teste e apagar so no menu
    const deslizar = (k, nome) => `<label class="linha">${T(nome)}<input type="range" min="0" max="100" data-som="${k}" value="${Math.round(som.ajustes[k] * 100)}"></label>`;
    const chave = (id, nome, valor) => `<div class="linha">${T(nome)}<button class="botao pequeno" id="${id}">${T(valor)}</button></div>`;
    // os dois idiomas lado a lado; o atual fica marcado. Na luta nao, porque trocar recarrega o jogo
    const idiomas = `<div class="linha">${T('Idioma')}<span class="idiomas">${[['pt', 'Português'], ['en', 'English']].map(([k, nome]) =>
      `<button class="botao pequeno${Idioma.atual === k ? ' ativo' : ''}" data-idioma="${k}">${T(nome, 2, Idioma.atual === k ? '#2a1600' : undefined)}</button>`).join('')}</span></div>`;
    const p = abrirPainel('config', 'Configurações', (luta ? '' : idiomas) + deslizar('efeitos', 'Efeitos') + deslizar('musica', 'Música') +
      chave('c-tremor', 'Tremor da tela', semTremor ? 'Não' : 'Sim') +
      chave('c-vista', 'Arena em perspectiva', perspectiva ? 'Sim' : 'Não') +
      chave('c-vel', 'Velocidade da luta', opcoes.velocidade + 'x') +
      chave('c-abertura', 'Abertura do jogo', opcoes.abertura ? 'Sim' : 'Não') +
      chave('c-cheia', 'Tela cheia', document.fullscreenElement ? 'Sim' : 'Não') +
      (noMenu ? chave('c-teste', 'Luta de teste', 'Assistir') : '') +
      (salvo && noMenu ? chave('c-apagar', 'Jogo salvo', 'Apagar') : '') +
      (!noMenu && !luta ? chave('c-menu', 'Menu principal', 'Sair') : '')); // na luta a saida e o Abandonar
    p.querySelectorAll('input[data-som]').forEach(c => { c.oninput = () => som.ajustar(c.dataset.som, c.value / 100); c.onchange = () => som.tocar('clique'); });
    const ligar = (id, fn) => { const b = p.querySelector('#' + id); if (b) b.onclick = () => fn(b); };
    ligar('c-tremor', () => { botaoTremor.onclick(); painelConfig(); });
    ligar('c-vista', () => { botaoVista.onclick(); painelConfig(); });
    ligar('c-vel', () => { opcoes.velocidade = { 1: 2, 2: 4, 4: 1 }[opcoes.velocidade]; gravar(CHAVE_MENU, opcoes); aplicarVelocidade(); painelConfig(); });
    p.querySelectorAll('[data-idioma]').forEach(b => { b.onclick = () => { if (b.dataset.idioma !== Idioma.atual) Idioma.trocar(b.dataset.idioma); }; });
    ligar('c-abertura', () => { opcoes.abertura = !opcoes.abertura; gravar(CHAVE_MENU, opcoes); painelConfig(); });
    ligar('c-cheia', () => { const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); Promise.resolve(r).catch(() => {}).finally(() => painel === 'config' && painelConfig()); });
    ligar('c-menu', () => { fechar(); telaInicio(); });
    ligar('c-teste', () => { fechar(); lutaDeTeste(); });
    ligar('c-apagar', b => { // pede um segundo clique
      if (!b.dataset.certeza) { b.dataset.certeza = 1; b.innerHTML = T('Confirmar', 2, '#ff9a80'); return; }
      try { localStorage.removeItem(CHAVE_SALVO); } catch (_) {}
      fechar(); montarBotoes();
    });
  }
  const aplicarVelocidade = () => document.querySelector(`.vel[data-v="${opcoes.velocidade}"]`)?.onclick();

  // ---------- montagem ----------
  function montarBotoes() {
    const salvo = carregar();
    const resumo = salvo ? `${salvo.times[0].nome} · ano ${salvo.temporada} · $${salvo.dinheiro}` : 'Nenhum jogo salvo';
    raiz.querySelector('.botoes').innerHTML = `
      <button class="botao grande ouro" id="continuar" ${salvo ? '' : 'disabled'}>${icone('jogar')}<span>${T('Continuar', 2)}<small>${T(resumo, 1.5, '#f0d8a8')}</small></span></button>
      <button class="botao grande${salvo ? '' : ' ouro'}" id="abrir-novo">${icone('novo')}<span>${T('Novo jogo', 2)}</span></button>
      <div class="trio">
        <button class="botao" id="abrir-herois">${icone('herois')}${T('Personagens', 1.5)}</button>
        <button class="botao" id="abrir-conquistas">${icone('taca')}${T('Conquistas', 1.5)}</button>
        <button class="botao" id="abrir-config">${icone('engrenagem')}${T('Configurações', 1.5)}</button>
      </div>`;
    raiz.querySelectorAll('.botoes button').forEach((b, i) => b.style.setProperty('--i', i));
    if (salvo) raiz.querySelector('#continuar').onclick = () => { jogo = salvo; aba = 'jogo'; telaSede(); };
    raiz.querySelector('#abrir-novo').onclick = painelNovo;
    raiz.querySelector('#abrir-herois').onclick = painelHerois;
    raiz.querySelector('#abrir-conquistas').onclick = painelConquistas;
    raiz.querySelector('#abrir-config').onclick = painelConfig;
  }

  let montado = false;
  function abrir() {
    if (!montado) {
      montado = true;
      const s = document.documentElement.style;
      s.setProperty('--moldura', moldura('#b0802c', '#7a5468', '#4a3044', '#331f32'));
      s.setProperty('--moldura-ouro', moldura('#f0b83c', '#e8704a', '#b8402e', '#822a28'));
      s.setProperty('--moldura-painel', moldura('#b0802c', '#3c2c42', '#2a1e30', '#221828'));
      raiz.append(cena);
      raiz.insertAdjacentHTML('beforeend', '<div class="botoes"></div>');
      medir(); pintarLogo(); montarDuplas(); aplicarVelocidade();
      fase = opcoes.abertura ? 'logo' : 'menu'; raiz.dataset.fase = fase;
      if (fase === 'menu') raiz.dataset.pulou = 1;
      addEventListener('resize', () => { medir(); pintarLogo(); montarDuplas(); });
    } else { raiz.dataset.pulou = 1; fase = 'menu'; raiz.dataset.fase = fase; }
    fechar(); montarBotoes();
    conferir(carregar());
    antes = 0;
    if (!rodando) { rodando = true; requestAnimationFrame(t => setTimeout(() => laco(t), 0)); }
  }

  function seguir() { if (fase === 'logo' && tFase > .6) { delete raiz.dataset.pulou; mudarFase('menu'); som.tocar('clique'); return true; } return false; }
  raiz.addEventListener('pointerdown', e => { if (seguir()) e.preventDefault(); });
  addEventListener('keydown', e => {
    if (!raiz.classList.contains('visivel')) return;
    if (seguir()) { e.preventDefault(); return; }
    if (e.key === 'Escape') fechar();
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !painel && fase === 'menu') {
      const b = [...raiz.querySelectorAll('.botoes button:not(:disabled)')], i = b.indexOf(document.activeElement);
      b[(i + (e.key === 'ArrowDown' ? 1 : b.length - 1)) % b.length].focus(); e.preventDefault(); som.tocar('clique');
    }
  });

  const letreiro = (texto, cores, escala = 8) => pintarPalavra(tr(texto), escala, cores).toDataURL();
  return { abrir, configurar, icone, fimDeLuta, feito, conferir, letreiro, estado: () => ({ fase, painel }) };
})();
