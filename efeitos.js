// Efeitos visuais (so desenho; a simulacao nao depende deles).
let fx = [], tremor = 0, manchas = [];
let parada = 0, ultimaParada = 0; // micro-pausa (segundos) que da peso ao golpe forte; so segura o desenho e o relogio da tela
const FORTE = 20; // dano a partir do qual o golpe e pesado
const QUEDA = 0.95; // duracao da queda, em segundos
const VERDES = ['#1f7a3a', '#3fbf62', '#8ff0a0', '#eafff0'];
const bloco = (x, y, tam, cor) => { g.fillStyle = cor; g.fillRect(Math.round(x - tam / 2), Math.round(y - tam / 2), tam, tam); };
const entre = (a, b) => a + Math.random() * (b - a);

function anguloPerto(v) {
  return META.angulos.reduce((m, a) => Math.abs(a - v) < Math.abs(m - v) ? a : m, META.angulos[0]);
}

// Ponto em coordenadas do mundo, dado o deslocamento em relacao aos pes.
const noMundo = (u, x, y) => ({ x: u.x + u.dir * x, y: u.y + y });

// Ponta do cano: mesma conta que gira a arma na folha de sprites.
function boca(u) {
  const t = anguloPerto(u.ang || 0) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  const p = noMundo(u, 28 * c + s, -37 + 28 * s - c);
  p.ang = u.dir > 0 ? t : Math.PI - t;
  return p;
}

// De onde sai a cura da Aurora: a mao erguida.
const ponta = u => noMundo(u, 12, -34 - (u.alto || 0));

// boca do revolver do Gepeto na pose de disparo
function bocaRevolver(u) {
  const t = anguloPerto(u.ang || 0) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  const p = noMundo(u, 3 + 20 * c + 2.5 * s, -37 + 20 * s - 2.5 * c - (u.alto || 0));
  p.ang = u.dir > 0 ? t : Math.PI - t;
  return p;
}

function tiroRevolver(b) {
  const u = rodada.unidades[b.autor], p = bocaRevolver(u), a = Math.atan2(b.vy, b.vx);
  fx.push({ tipo: 'fogacho', x: p.x, y: p.y, ang: p.ang, i: 0, dur: 0.14 });
  for (let k = 0; k < 9; k++) {
    const d = a + entre(-0.55, 0.55), v = entre(60, 230);
    fx.push({ tipo: 'faisca', x: p.x, y: p.y, vx: Math.cos(d) * v, vy: Math.sin(d) * v - 15, i: 0, dur: entre(0.12, 0.35), g: 260 });
  }
  for (let k = 0; k < 7; k++) { // fumaca que sai do cano e sobe
    const d = a + entre(-0.45, 0.45), v = entre(10, 55);
    fx.push({ tipo: 'fumaca', x: p.x, y: p.y, vx: Math.cos(d) * v, vy: Math.sin(d) * v - 14, i: -entre(0, 0.14), dur: entre(0.4, 0.9), tam: entre(1.5, 3.2) });
  }
  tremor = Math.max(tremor, 0.05);
}

function tiro(u) {
  const b = boca(u);
  fx.push({ tipo: 'clarao', x: b.x, y: b.y, ang: b.ang, i: 0, dur: 0.18, giro: Math.random() });
  for (let k = 0; k < 11; k++) {
    const a = b.ang + entre(-0.3, 0.3), v = entre(420, 620);
    fx.push({ tipo: 'chumbo', cor: u.habs.has('fogo') ? '235,60,20' : u.habs.has('veneno') ? '70,180,50' : '255,150,40', x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, i: 0, dur: entre(0.09, 0.15) });
  }
  for (let k = 0; k < 22; k++) {
    const a = b.ang + entre(-0.75, 0.75), v = entre(40, 210);
    fx.push({ tipo: 'faisca', x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, i: 0, dur: entre(0.2, 0.55), g: 260 });
  }
  for (let k = 0; k < 9; k++) {
    const a = b.ang + entre(-0.5, 0.5), v = entre(25, 90);
    fx.push({ tipo: 'fumaca', x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 8, i: -entre(0.03, 0.12), dur: entre(0.45, 0.85), tam: entre(2, 4) });
  }
  tremor = 0.13;
}

// Corta o boneco em pedacos do proprio desenho e joga para longe do atirador.
function estourar(u) {
  const [linha] = META.anim[u.classe].parado, alto = 1;
  const faixas = [[-50, -36], [-36, -24], [-24, -12], [-12, 2]];
  for (const [de, ate] of faixas) for (const [x0, x1] of [[-13, 1], [1, 15]]) {
    const y0 = Math.round(de * alto), h = Math.round(ate * alto) - y0;
    const [pg, cx, cy] = recorte(u.time, linha, 0);
    fx.push({ tipo: 'pedaco', pg, sx: cx + META.peX + x0, sy: cy + META.peY + y0, w: x1 - x0, h, espelho: u.dir,
      x: u.x + u.dir * (x0 + x1) / 2, y: u.y + y0 + h / 2, chao: u.y + entre(-14, 18),
      vx: u.estouro.x * entre(60, 230) + entre(-55, 55), vd: u.estouro.y * entre(60, 230) + entre(-35, 35), vy: -entre(60, 190), g: 520,
      giro: entre(-3, 3), roda: entre(-14, 14), i: 0, dur: RENASCE - 0.1 });
  }
  for (let k = 0; k < 46; k++) {
    fx.push({ tipo: 'sangue', x: u.x + entre(-5, 5), y: u.y - entre(10, 38), chao: u.y + entre(-16, 20),
      vx: u.estouro.x * entre(20, 270) + entre(-60, 60), vd: u.estouro.y * entre(20, 270) + entre(-40, 40), vy: -entre(20, 170), g: 560, tam: entre(1, 4), i: 0, dur: 1.6 });
  }
  manchas.push({ x: u.x, y: u.y, rx: 14, ry: 6, t: 9 });
  tremor = 0.22;
}

// pedacos quicam e param; gotas viram mancha quando batem no chao
function cairNoChao(f) {
  if (f.y < f.chao || f.vy < 0) return;
  f.y = f.chao;
  if (f.tipo === 'entulho') { f.vy = f.vy > 60 ? -f.vy * 0.3 : 0; f.vx *= 0.55; if (!f.vy) { f.vx = 0; f.g = 0; } return; }
  if (f.tipo === 'sangue') {
    manchas.push({ x: f.x, y: f.y, rx: f.tam + 1, ry: f.tam * 0.6 + 0.5, t: 9 });
    if (manchas.length > 160) manchas.shift();
    f.i = f.dur;
    return;
  }
  if (f.vy > 70) manchas.push({ x: f.x, y: f.y + 1, rx: 4, ry: 2, t: 8 });
  f.vy = f.vy > 70 ? -f.vy * 0.35 : 0;
  f.vx *= f.vy ? 0.6 : 0.8;
  if (f.vd) f.vd *= f.vy ? 0.6 : 0.8;
  f.roda *= f.vy ? 0.6 : 0.8;
  if (!f.vy && Math.abs(f.vx) < 6 && Math.abs(f.vd || 0) < 6) f.vx = f.vd = f.roda = 0;
}

function desenharManchas() {
  for (const m of manchas) {
    if (m.riscos) { // rachadura no chao
      for (const r of m.riscos) linha(r, 1.5, `rgba(58,44,32,${0.75 * Math.min(1, m.t / 2)})`);
      continue;
    }
    g.fillStyle = `rgba(${m.cor || '122,24,22'},${0.55 * Math.min(1, m.t / 2)})`;
    g.beginPath(); g.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, 6.283); g.fill();
  }
}

// particula solta: sobe (g negativo), cai (g positivo) ou fica no ar
const grao = (x, y, cor, tam, vx, vy, dur, gv = 0) => fx.push({ tipo: 'grao', x, y, cor, tam, vx, vy, g: gv, i: 0, dur });
const marca = m => { manchas.push(m); if (manchas.length > 420) manchas.shift(); };

// copia apagada do boneco, deixada para tras
function vulto(u, cor, dur) {
  if (!u.quadro) return;
  fx.push({ tipo: 'eco', time: u.time, q: u.quadro, x: u.x, y: u.y - (u.alto || 0), dir: u.dir, cor, i: 0, dur });
}

// rastro de cada heroi enquanto se mexe (e algumas auras paradas)
function rastro(u, andou, dt) {
  const chance = taxa => Math.random() < taxa * dt;
  const atras = () => u.x - (u.dx > 0 ? 1 : -1) * entre(4, 14);
  const alto = a => u.y - a - (u.alto || 0);
  u.eco = (u.eco || 0) - dt;
  if (u.classe === 'nox' && u.estado === 'investida') { // dash roubado: deixa copias roxas pelo caminho
    if (u.eco <= 0) { u.eco = 0.03; vulto(u, 'roxo', 0.3); }
    return;
  }
  switch (u.classe) {
    case 'estalo':
      if (!andou) return;
      if (u.eco <= 0) { u.eco = 0.045; vulto(u, 'eletrico', 0.26); }
      if (chance(30)) grao(atras(), alto(entre(8, 40)), '#ffe94a', 2, -u.dx * 0.8, entre(-20, 20), 0.22);
      if (chance(14)) fx.push({ tipo: 'risco', x: atras(), y: alto(entre(4, 36)), comp: entre(10, 22) * (u.dx > 0 ? -1 : 1), i: 0, dur: 0.16 });
      if (chance(8)) poeira(u.x, u.y, 0.15);
      return;
    case 'zenite':
      if (u.estado === 'disparada') { // arrancada: copias e riscos de velocidade
        if (u.eco <= 0) { u.eco = 0.02; vulto(u, 'ceu', 0.3); }
        for (let k = 0; k < 2; k++)
          fx.push({ tipo: 'risco', x: u.x - u.dir * entre(6, 26), y: alto(entre(6, 46)), comp: -u.dir * entre(18, 36), i: 0, dur: 0.18 });
        return;
      }
      if (andou && u.eco <= 0) { u.eco = 0.09; vulto(u, 'ceu', 0.3); }
      if (chance(andou ? 22 : 9)) grao(u.x + entre(-9, 9), u.y - entre(0, 5), 'rgba(190,235,245,.8)', 2, entre(-16, 16), entre(-4, 8), 0.45);
      return;
    case 'vulto':
      if (u.estado === 'investida') { // fitas roxas e copias atras dele
        if (u.eco <= 0) { u.eco = 0.022; vulto(u, 'roxo', 0.32); }
        u.fita.pontos.push({ x: u.x, y: u.y });
        return;
      }
      if (andou && chance(16)) grao(atras(), alto(entre(0, 30)), 'rgba(90,50,130,.55)', 4, entre(-8, 8), entre(-14, 0), 0.55);
      return;
    case 'mariposa':
      if (chance(18)) grao(u.x + entre(-14, 14), alto(entre(8, 36)), 'rgba(201,160,238,.9)', 2, entre(-8, 8), entre(6, 20), 0.8);
      return;
    case 'brasa':
      if (chance(14)) grao(u.x + entre(-8, 8), alto(entre(10, 48)), Math.random() < 0.5 ? '#f48224' : '#ffde5a', 2, entre(-6, 6), -entre(18, 45), 0.5);
      if (andou && chance(7)) marca({ x: u.x + entre(-4, 4), y: u.y, rx: 4, ry: 2, t: 1.6, cor: '60,35,25' });
      return;
    case 'geada':
      if (andou && chance(8)) marca({ x: u.x + entre(-4, 4), y: u.y, rx: 5, ry: 2.5, t: 2, cor: '140,205,235' });
      return;
    case 'prisma':
      if (andou && chance(20)) grao(atras(), alto(entre(4, 36)), ['#ff6aa8', '#60d6de', '#fad25a'][Math.floor(entre(0, 3))], 2, 0, -8, 0.4);
      return;
    case 'aurora':
      if (chance(6)) grao(u.x + entre(-9, 9), alto(entre(4, 40)), '#ffe27a', 2, 0, -entre(10, 22), 0.7);
      return;
    case 'colosso': // passo pesado
      if (andou && u.eco <= 0) { u.eco = 0.34; poeira(u.x, u.y, 0.3); } // sem tremer a tela ao andar
      return;
    case 'abissal':
      if (chance(5)) fx.push({ tipo: 'bolha', x: u.x + entre(-12, 12), y: u.y - entre(2, 16), vx: 0, vy: -entre(8, 18), i: 0, dur: 0.7, tam: entre(1.5, 3) });
      return;
    case 'cerne':
      if (andou && chance(5) || u.estado === 'mirar' && chance(20))
        grao(u.x + entre(-18, 18), alto(entre(20, 52)), '#64a044', 3, entre(-14, 14), entre(10, 26), 0.9);
      return;
    case 'rebite':
      if (andou && chance(5)) grao(atras(), alto(entre(20, 30)), 'rgba(200,200,190,.6)', 4, 0, -14, 0.6);
      return;
    case 'bigorna':
      if (chance(u.sem ? 14 : 4)) grao(u.x + u.dir * entre(2, 14), alto(entre(2, 18)), '#9ae2ff', 2, entre(-30, 30), entre(-30, 10), 0.18);
      return;
  }
}

function raio(u, alvo) {
  fx.push({ tipo: 'raio', autor: u, alvo, de: ponta(u), i: 0, dur: 0.45 });
  for (let k = 0; k < 14; k++)
    fx.push({ tipo: 'brilho', x: alvo.x + entre(-10, 10), y: alvo.y - entre(6, 40), vx: 0, vy: -entre(14, 42), i: -entre(0, 0.25), dur: entre(0.35, 0.7) });
}

function poeira(x, y, forca) {
  for (let k = 0; k < Math.round(16 * forca); k++) {
    const lado = k % 2 ? 1 : -1;
    fx.push({ tipo: 'poeira', x: x + entre(-12, 12), y: y + entre(-2, 2), vx: lado * entre(15, 75) * forca, vy: -entre(4, 26) * forca,
      i: 0, dur: entre(0.4, 0.8), tam: entre(2, 4.5) * (0.6 + 0.4 * forca) });
  }
  for (let k = 0; k < Math.round(9 * forca); k++)
    fx.push({ tipo: 'pedrisco', x: x + entre(-10, 10), y, vx: entre(-60, 60), vy: -entre(30, 80) * forca, g: 320, i: 0, dur: entre(0.2, 0.4) });
}

// onde fica a boca do cano (o desenho e os tracantes usam o mesmo ponto)
const bocaTorreta = o => ({ x: o.x + Math.cos(o.ang) * 11, y: o.y - 12 + Math.sin(o.ang) * 11 });
const pix = (x, y, l, a, cor) => { g.fillStyle = cor; g.fillRect(Math.round(x), Math.round(y), l, a); };
function tracoPix(x0, y0, x1, y1, cor) { // linha de 1px sem suavizacao
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) pix(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, cor);
}

// cabeca + canos, girados pixel a pixel (vizinho mais proximo) e guardados prontos
const CABECAS = new Map(), LADO_T = 32;
function cabecaTorreta(time, dois, cano, lente, passo, vira) {
  const chave = [time, dois, cano, lente, passo, vira].join();
  if (CABECAS.has(chave)) return CABECAS.get(chave);
  const base = document.createElement('canvas'); base.width = base.height = LADO_T;
  const b = base.getContext('2d'), m = LADO_T / 2;
  const r = (x, y, l, a, cor) => { b.fillStyle = cor; b.fillRect(m + x, m + y, l, a); };
  for (const oy of dois ? [-2, 1] : [-1]) if (cano > 0) { // canos com bocal
    r(4, oy, cano, 2, '#8e9aa4'); r(4, oy + 1, cano, 1, '#5d6872'); r(3 + cano, oy, 2, 2, '#4a545e');
  }
  r(-5, -4, 10, 8, '#4c9e8e'); r(-4, -5, 8, 1, '#7fd0bd'); r(-5, -4, 10, 1, '#69bbaa'); // carcaca arredondada
  r(-5, 2, 10, 2, '#3a7c74'); r(-4, 4, 8, 1, '#2f655f');
  r(-3, -3, 2, 5, time === 0 ? '#e8695c' : '#6da4ee'); r(-3, 1, 2, 1, time === 0 ? '#b14a41' : '#4a7cc0');
  r(1, -2, 3, 3, lente ? '#fff4c0' : '#fabe3c'); r(1, -2, 1, 1, '#fff8dc');
  r(-7, -2, 2, 5, '#a98545'); r(-7, 0, 2, 1, '#e0b354'); // caixa de municao
  const origem = b.getImageData(0, 0, LADO_T, LADO_T), pronta = document.createElement('canvas');
  pronta.width = pronta.height = LADO_T;
  const destino = b.createImageData(LADO_T, LADO_T), a = passo * Math.PI / 12, c = Math.cos(a), sn = Math.sin(a);
  for (let y = 0; y < LADO_T; y++) for (let x = 0; x < LADO_T; x++) {
    const dx = (x + 0.5 - m) * vira, dy = y + 0.5 - m;
    const ox = Math.floor(m + c * dx + sn * dy), oy = Math.floor(m - sn * dx + c * dy);
    if (ox < 0 || oy < 0 || ox >= LADO_T || oy >= LADO_T) continue;
    for (let k = 0; k < 4; k++) destino.data[(y * LADO_T + x) * 4 + k] = origem.data[(oy * LADO_T + ox) * 4 + k];
  }
  pronta.getContext('2d').putImageData(destino, 0, 0);
  CABECAS.set(chave, pronta);
  return pronta;
}

function desenharTorreta(o) {
  const dono = rodada.unidades[o.autor], nivel = dono.pilha, idade = rodada.agora - o.nasceu;
  const monta = Math.min(1, idade / 0.55), abre = Math.min(1, monta / 0.45), sobe = Math.max(0, Math.min(1, (monta - 0.35) / 0.4)), canos = Math.max(0, (monta - 0.7) / 0.3);
  const coice = o.atirou === undefined ? 0 : Math.max(0, 1 - (rodada.agora - o.atirou) / 0.12);
  let d = o.mira === undefined ? o.ang : o.mira; // gira suave ate o alvo
  d += Math.atan2(Math.sin(o.ang - d), Math.cos(o.ang - d)) * 0.25;
  o.mira = d;
  const x = Math.round(o.x), y = Math.round(o.y);
  g.save();
  if (o.t < 1.5 && Math.floor(o.t * 10) % 2) g.globalAlpha = 0.55; // vai desmontar: pisca
  pix(x - Math.round(8 * abre), y, Math.round(16 * abre), 2, 'rgba(30,25,20,.22)');
  for (const [px, py, cor] of [[2, -2, '#69727a'], [-8, 0, '#8c949c'], [8, 0, '#7b848c']]) { // tripe
    tracoPix(x, y - 7, x + px * abre, y + py, cor);
    tracoPix(x + 1, y - 7, x + 1 + px * abre, y + py, '#58606a');
    pix(x + px * abre - 1, y + py, 3, 1, '#4a525a');
  }
  pix(x - 2, y - 9, 4, 3, '#586068'); // pivo
  const cy = y - 12 + Math.round((1 - sobe) * 5), vira = Math.cos(d) < 0 ? -1 : 1;
  const passo = Math.round(Math.atan2(Math.sin(d), Math.abs(Math.cos(d))) / (Math.PI / 12)) * vira;
  g.imageSmoothingEnabled = false;
  g.drawImage(cabecaTorreta(dono.time, nivel ? 1 : 0, Math.max(0, Math.round(7 * canos - 2 * coice)), coice > 0.3 ? 1 : 0, passo, vira), x - LADO_T / 2, cy - LADO_T / 2);
  pix(x - 2 * vira, cy - 8, 1, 3, '#69727a'); // antena
  pix(x - 2 * vira, cy - 9, 1, 1, Math.floor(rodada.agora * 4) % 2 ? '#ff5a4a' : '#8a3a32');
  if (coice > 0.25) { // clarao na boca
    const bx = Math.round(x + Math.cos(o.ang) * 12), by = Math.round(cy + Math.sin(o.ang) * 12);
    halo(bx, by, 8 * coice, '255,200,80', 0.8);
    pix(bx - 2, by, 5, 1, '#ffd35a'); pix(bx, by - 2, 1, 5, '#ffd35a'); pix(bx - 1, by - 1, 3, 3, '#fff1b8');
  }
  g.restore();
  for (let i = 0; i < nivel; i++) pix(x - nivel * 2 + i * 4 + 1, y + 4, 2, 2, '#fabe3c'); // nivel da oficina
}

// ferragens do Rebite: desenhadas pixel a pixel em 8 posicoes de giro
const FERRAGENS = new Map();
function ferragem(tipo, passo) {
  const chave = tipo + ':' + passo;
  if (FERRAGENS.has(chave)) return FERRAGENS.get(chave);
  const L = 16, m = L / 2, base = document.createElement('canvas'); base.width = base.height = L;
  const b = base.getContext('2d');
  const r = (x, y, l, a, cor) => { b.fillStyle = cor; b.fillRect(m + x, m + y, l, a); };
  const claro = '#e6edf2', meio = '#9aa7b2', fundo = '#596572';
  if (tipo === 0) { // parafuso: cabeca sextavada e haste com rosca
    r(-5, -3, 3, 6, meio); r(-5, -3, 3, 1, claro); r(-5, 2, 3, 1, fundo);
    r(-2, -1, 7, 2, meio); r(-2, -1, 7, 1, claro); for (const x of [-1, 1, 3]) r(x, -1, 1, 3, fundo); r(5, -1, 1, 1, claro);
  } else if (tipo === 1) { // porca: anel sextavado com furo
    r(-2, -4, 4, 2, claro); r(-4, -2, 2, 4, meio); r(2, -2, 2, 4, meio); r(-2, 2, 4, 2, fundo);
    r(-3, -3, 1, 1, meio); r(2, -3, 1, 1, meio); r(-3, 2, 1, 1, fundo); r(2, 2, 1, 1, fundo);
  } else { // rebite de cobre: cabeca redonda e pino curto
    r(-3, -3, 3, 6, '#d98c4a'); r(-4, -2, 1, 4, '#d98c4a'); r(-3, -3, 3, 1, '#ffd0a0'); r(-3, 2, 3, 1, '#8f5428');
    r(0, -1, 5, 2, '#c07a3c'); r(0, -1, 5, 1, '#f0b478');
  }
  const origem = b.getImageData(0, 0, L, L), pronta = document.createElement('canvas'); pronta.width = pronta.height = L;
  const destino = b.createImageData(L, L), a = passo * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const dx = x + 0.5 - m, dy = y + 0.5 - m, ox = Math.floor(m + c * dx + sn * dy), oy = Math.floor(m - sn * dx + c * dy);
    if (ox < 0 || oy < 0 || ox >= L || oy >= L) continue;
    for (let k = 0; k < 4; k++) destino.data[(y * L + x) * 4 + k] = origem.data[(oy * L + ox) * 4 + k];
  }
  pronta.getContext('2d').putImageData(destino, 0, 0);
  FERRAGENS.set(chave, pronta);
  return pronta;
}

// o tiro: uma peca grande na frente e duas menores atras, cada uma girando no seu ritmo
function desenharFerragens(b, x, y, rx, ry) {
  if (b.peca === undefined) { b.peca = Math.floor(Math.random() * 3); b.x0 = b.x; b.y0 = b.y; }
  const andou = Math.hypot(b.x - b.x0, b.y - b.y0);
  g.imageSmoothingEnabled = false;
  for (const [atras, lado, tipo, tam] of [[22, 3, (b.peca + 2) % 3, 9], [12, -4, (b.peca + 1) % 3, 11], [0, 0, b.peca, 16]]) {
    if (andou < atras) continue;
    const passo = Math.floor(andou / 9 + atras) % 8, px = x - rx * atras - ry * lado, py = y - ry * atras + rx * lado;
    g.drawImage(ferragem(tipo, passo), Math.round(px - tam / 2), Math.round(py - tam / 2), tam, tam);
  }
  const c = Math.min(12, andou); // risco curto de velocidade
  for (let i = 6; i < 6 + c; i += 2) pix(x - rx * i, y - ry * i, 1, 1, 'rgba(255,255,255,.7)');
}

// campo gravitacional da Nebula: um poco no chao, em perspectiva, com uma parede baixa de luz na borda.
// Desenhado em duas partes: o fundo atras dos personagens e a beirada da frente por cima deles.
const DEITA = 0.45; // quanto o circulo do chao e achatado
function desenharCampo(u, frente) {
  const z = PASSIVA.gravidade, idade = z.dura - u.t, abre = Math.min(1, idade / 0.25), fim = Math.max(0, 1 - u.t / 0.45), r = z.raio * abre;
  const x = Math.round(u.x), y = Math.round(u.y), FUNDO = 9;
  const fundura = d => FUNDO * (1 - d / Math.max(1, r)) ** 1.5; // quanto o chao afunda perto do centro
  const ponto = (a, d, cor, lado, alto = 0) => pix(x + Math.cos(a) * d - lado / 2, y + Math.sin(a) * d * DEITA + fundura(d) - alto - lado / 2, lado, lado, cor);
  const oval = (rx, desce) => { g.beginPath(); g.ellipse(x, y + desce, rx, rx * DEITA, 0, 0, 6.283); };
  g.save();
  if (!frente) {
    for (const [k, alfa] of [[1, 0.16], [0.74, 0.18], [0.5, 0.24], [0.28, 0.34], [0.12, 0.55]]) { // degraus descendo: o poco
      g.fillStyle = `rgba(${k < 0.2 ? '45,8,80' : '110,40,180'},${alfa + fim * 0.08})`; oval(r * k, fundura(r * k)); g.fill();
      g.strokeStyle = 'rgba(205,150,255,.28)'; g.lineWidth = 1; oval(r * k, fundura(r * k)); g.stroke();
    }
    for (let n = 0; n < 3; n++) { // aneis escorrendo para o fundo
      const p = 1 - (idade * 1.3 + n / 3) % 1;
      for (let i = 0; i < 48; i++) if (i % 4) ponto(i / 48 * Math.PI * 2 - idade * 2 + n, r * p, '#b878f5', 2);
    }
    for (let i = 0; i < 26; i++) { // particulas sugadas em espiral, caindo do alto
      const p = 1 - (idade * (1.1 + (i % 5) * 0.12) + i * 0.137) % 1, a = i * 2.4 + (1 - p) * 3, alto = (i % 3) * 9 * p;
      ponto(a, r * p, i % 4 ? '#d79bff' : '#ffffff', p > 0.5 ? 2 : 3, alto);
      ponto(a - 0.12, r * Math.min(1, p + 0.07), '#8a44cc', 2, alto);
    }
  }
  for (let i = 0; i < 64; i++) { // parede de luz da borda: metade atras, metade na frente
    const a = i / 64 * Math.PI * 2 + idade * 0.6;
    if ((Math.sin(a) > 0) !== frente) continue;
    const px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r * DEITA);
    const h = Math.round(7 + 4 * Math.sin(i * 1.7 + idade * 9) + 5 * fim);
    g.fillStyle = 'rgba(170,90,240,.22)'; g.fillRect(px - 1, py - h, 3, h);
    g.fillStyle = 'rgba(205,140,255,.5)'; g.fillRect(px, py - Math.round(h * 0.55), 1, Math.round(h * 0.55));
    pix(px - 1, py - 1, 3, 2, i % 3 ? '#9a52e0' : '#e0b4ff');
  }
  if (!frente) halo(x, y + FUNDO - 2, 18 + 16 * fim + Math.sin(idade * 18) * 3, '200,120,255', 0.55 + 0.35 * fim); // nucleo carregando
  g.restore();
}

// o cipo da Yara: trancado com folhas, da mao ate a lanca cravada ou voando
// a versao do Nox: corrente roxa de elos, com uma garra na ponta
function desenharCorrente(x0, y0, x1, y1, voando) {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / d, uy = (y1 - y0) / d, bamba = voando ? 4 : 0.8;
  halo(x0, y0, 7 + Math.sin(rodada.agora * 16) * 2, '150,110,255', 0.6);
  for (let i = 0, n = 0; i <= d; i += 4, n++) {
    const q = Math.sin(i * 0.16 - rodada.agora * 26) * bamba * Math.sin(Math.PI * i / d);
    const x = x0 + ux * i - uy * q, y = y0 + uy * i + ux * q;
    if (n % 2) { pix(x - 2, y - 1, 4, 2, '#5a40b4'); pix(x - 1, y - 1, 2, 1, '#9270f2'); } // elo deitado
    else { pix(x - 2, y - 2, 4, 4, '#9270f2'); pix(x - 1, y - 1, 2, 2, '#2a1850'); pix(x - 2, y - 2, 2, 1, '#dcd2ff'); } // elo aberto
  }
  halo(x1, y1, 10 + Math.sin(rodada.agora * 14) * 2, '150,110,255', 0.75);
  for (const lado of [-1, 1]) { // garra que abraca o alvo
    tracoPix(x1 - uy * 3 * lado, y1 + ux * 3 * lado, x1 + ux * 5 - uy * 7 * lado, y1 + uy * 5 + ux * 7 * lado, '#9270f2');
    tracoPix(x1 + ux * 5 - uy * 7 * lado, y1 + uy * 5 + ux * 7 * lado, x1 + ux * 11 - uy * 3 * lado, y1 + uy * 11 + ux * 3 * lado, '#dcd2ff');
  }
}

function desenharCipo(u) {
  const l = u.lanca, v = rodada.unidades[l.alvo];
  const x0 = u.x + u.dir * 12, y0 = u.y - 30, x1 = l.fase === 'voa' ? l.x : v.x, y1 = (l.fase === 'voa' ? l.y : v.y) - 26;
  const d = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / d, uy = (y1 - y0) / d, ponta = l.fase === 'voa' ? 8 : -6;
  if (u.classe === 'nox') return desenharCorrente(x0, y0, x1, y1, l.fase === 'voa');
  const bamba = l.fase === 'voa' ? 3 : 0.6; // solto no voo, esticado no puxao
  for (let i = 0; i <= d - 16; i += 2) {
    const q = Math.sin(i * 0.22 + rodada.agora * 30) * bamba * Math.sin(Math.PI * i / d), x = x0 + ux * i - uy * q, y = y0 + uy * i + ux * q;
    pix(x - 1, y - 1, 3, 3, i % 4 ? '#3f7a34' : '#7a5a30');
    pix(x - 1, y - 1, 2, 1, '#77b455');
    if (i % 14 === 6) pix(x - uy * 3, y + ux * 3, 3, 2, '#5ea544');
  }
  const bx = x1 + ux * ponta, by = y1 + uy * ponta; // a lanca na outra ponta
  tracoPix(bx - ux * 30, by - uy * 30, bx - ux * 6, by - uy * 6, '#84582f');
  tracoPix(bx - ux * 30, by - uy * 30 + 1, bx - ux * 6, by - uy * 6 + 1, '#5c3c22');
  halo(bx - ux * 3, by - uy * 3, 11 + Math.sin(rodada.agora * 14) * 2, '200,110,255', 0.7);
  for (let i = 0; i <= 11; i++) { // cristal roxo
    const w = Math.round(i < 4 ? 1 + i * 0.8 : 3.5 * (1 - (i - 4) / 7));
    for (let k = -w; k <= w; k++) pix(bx - ux * (10 - i) - uy * k, by - uy * (10 - i) + ux * k, 1, 1, k === 0 ? '#f0d4ff' : Math.abs(k) === w ? '#6422a0' : '#aa46e6');
  }
  tracoPix(bx - ux * 11 - uy * 3, by - uy * 11 + ux * 3, bx - ux * 11 + uy * 3, by - uy * 11 - ux * 3, '#f0ba3c');
  tracoPix(bx - ux * 9, by - uy * 9, bx - ux * 15 - uy * 5, by - uy * 15 + ux * 5, '#cc382c');
}

// novidades das torretas: montagem, disparo (coice, capsula, fumaca) e desmanche
function observarTorretas(r) {
  for (const u of r.unidades) { // Yara: folhas saltam quando a lanca crava, e rastro de poeira na cacada
    if (u.classe !== 'yara' || u.estado === 'morto') continue;
    const puxando = u.estado === 'lancar' && u.lanca.fase === 'puxa', v = puxando && r.unidades[u.lanca.alvo];
    if (puxando && !u.puxavaAntes) {
      som.tocar('pancada');
      for (let k = 0; k < 16; k++) grao(v.x, v.y - 24, ['#c878ff', '#77b455', '#f0d4ff'][k % 3], 2, entre(-110, 110), -entre(10, 120), entre(0.25, 0.5), 300);
    }
    u.puxavaAntes = puxando;
    if (u.cacando && r.agora - u.pisou < 0.05 && Math.random() < 0.35)
      grao(u.x - u.dir * entre(6, 14), u.y - entre(2, 26), Math.random() < 0.5 ? '#ffffff' : '#a9d68a', 2, -u.dir * entre(40, 90), entre(-6, 6), 0.18);
  }
  for (const u of r.unidades) { // Nebula: o baque da lamina no chao e a explosao do campo
    if (u.classe !== 'nebula') continue;
    const campo = u.estado === 'cravar' && u.campo;
    if (campo && !u.campoAntes) {
      som.tocar('cravada');
      poeira(u.x + u.dir * 14, u.y, 0.8);
      for (let k = 0; k < 14; k++) grao(u.x + u.dir * 14, u.y - 3, k % 2 ? '#ff5a9c' : '#c58bff', 2, entre(-90, 90), -entre(30, 130), entre(0.25, 0.5), 340);
    } else if (!campo && u.campoAntes && u.t <= 0 && u.estado !== 'morto') {
      som.tocar('implosao');
      for (let k = 0; k < 46; k++) {
        const a = Math.random() * Math.PI * 2, v = entre(90, 260);
        grao(u.x, u.y - 8, k % 3 ? '#b463ff' : '#ffe6ff', k % 4 ? 3 : 4, Math.cos(a) * v, Math.sin(a) * v * 0.62, entre(0.2, 0.45));
      }
      poeira(u.x, u.y, 1);
    }
    u.campoAntes = campo;
  }
  for (const o of r.torretas) {
    if (!o.vista) {
      o.vista = true; som.tocar('montar'); poeira(o.x, o.y, 0.4);
      for (let k = 0; k < 14; k++) grao(o.x + entre(-8, 8), o.y - entre(4, 20), k % 2 ? '#ffe27a' : '#fff8dc', 2, entre(-70, 70), -entre(10, 90), entre(0.2, 0.55), 220);
    }
    if (o.tiros > (o.tirosVistos || 0)) {
      o.tirosVistos = o.tiros; o.atirou = r.agora; o.mira = o.ang; som.tocar('torreta');
      grao(o.x - Math.cos(o.ang) * 4, o.y - 13, '#e0b04a', 2, -Math.cos(o.ang) * entre(20, 60), -entre(50, 100), entre(0.3, 0.5), 320); // capsula
      const b = bocaTorreta(o);
      grao(b.x, b.y, '#b8b0a4', 3, Math.cos(o.ang) * 18 + entre(-8, 8), -entre(10, 28), entre(0.25, 0.45));
    }
  }
  for (const o of r.torretasAntes || []) if (!r.torretas.includes(o)) { // desmontou: pecas e fumaca
    poeira(o.x, o.y, 0.6); som.tocar('queda');
    for (let k = 0; k < 16; k++) grao(o.x + entre(-8, 8), o.y - entre(4, 20), ['#4c9e8e', '#8c949c', '#343c42', '#fabe3c'][k % 4], k % 3 ? 2 : 3, entre(-90, 90), -entre(30, 140), entre(0.35, 0.8), 320);
  }
  r.torretasAntes = [...r.torretas];
  const tiros = r.balas.filter(b => b.tipo === 'torre');
  for (const b of r.tirosAntes || []) if (!r.balas.includes(b)) // bateu: estilhaco
    for (let k = 0; k < 7; k++) grao(b.x, b.y - 22, k % 2 ? '#ffd35a' : '#fffbe6', 2, entre(-90, 90), entre(-90, 60), entre(0.1, 0.25), 150);
  r.tirosAntes = tiros;
  const chumbos = r.balas.filter(b => b.tipo === 'revolver');
  for (const b of chumbos) if (!(r.revolverAntes || []).includes(b)) tiroRevolver(b); // acabou de sair
  for (const b of r.revolverAntes || []) if (!r.balas.includes(b)) // bateu
    for (let k = 0; k < 8; k++) grao(b.x, b.y - 24, k % 2 ? '#ffd35a' : '#fffbe6', 2, entre(-90, 90), entre(-90, 60), entre(0.1, 0.25), 150);
  r.revolverAntes = chumbos;
  const pecas = r.balas.filter(b => b.tipo === 'canhao');
  for (const b of r.pecasAntes || []) if (!r.balas.includes(b)) { // bateu: as pecas saltam e tinem
    som.tocar('tinido');
    for (let k = 0; k < 9; k++) grao(b.x, b.y - 22, ['#e6edf2', '#9aa7b2', '#d98c4a', '#596572'][k % 4], k % 3 ? 2 : 3, entre(-80, 80), -entre(20, 110), entre(0.25, 0.55), 380);
  }
  r.pecasAntes = pecas;
}

// ---- impacto dos especiais (estilo realista) ----
const TERRA = ['#8a7458', '#5a4a38', '#a89470', '#6e6258'];
const onda = (x, y, raio, cor = '150,130,100', dur = 0.45) => fx.push({ tipo: 'onda', x, y, raio, cor, i: 0, dur });
const luz = (x, y, raio, cor, dur = 0.25) => fx.push({ tipo: 'luz', x, y, raio, cor, i: 0, dur });
function entulho(x, y, n, forca = 1, cores = TERRA) {
  for (let k = 0; k < n; k++)
    fx.push({ tipo: 'entulho', x: x + entre(-8, 8), y: y - entre(0, 5), chao: y + entre(-7, 9), cor: cores[k % cores.length], tam: Math.random() < 0.25 ? 4 : Math.random() < 0.6 ? 3 : 2,
      vx: entre(-110, 110) * forca, vy: -entre(60, 220) * forca, g: 560, i: 0, dur: entre(0.7, 1.3) });
}
function rachadura(x, y, raio) {
  const riscos = [];
  for (let k = 0; k < 7; k++) {
    let a = k * 0.9 + entre(-0.35, 0.35), px = x, py = y;
    const pts = [{ x, y }];
    for (let j = 0; j < 3; j++) {
      a += entre(-0.6, 0.6);
      px += Math.cos(a) * raio / 3; py += Math.sin(a) * raio / 3 * DEITA;
      pts.push({ x: px, y: py });
    }
    riscos.push(pts);
  }
  marca({ x, y, riscos, t: 5 });
}
function fumo(x, y, n, espalha = 14) {
  for (let k = 0; k < n; k++)
    fx.push({ tipo: 'fumaca', x: x + entre(-espalha, espalha), y: y - entre(0, 8), vx: entre(-30, 30), vy: -entre(8, 34), i: -entre(0, 0.12), dur: entre(0.6, 1.3), tam: entre(2.5, 5) });
}
function lascas(x, y, n, cores, forca = 1) { // fagulhas ou estilhacos saindo para todos os lados
  for (let k = 0; k < n; k++) {
    const a = entre(0, 6.283), v = entre(50, 230) * forca;
    grao(x, y, cores[k % cores.length], k % 5 ? 2 : 3, Math.cos(a) * v, Math.sin(a) * v - 40, entre(0.2, 0.55), 330);
  }
}
// pancada completa no chao: clarao, onda, racha, terra e po
function baque(x, y, forca = 1) {
  luz(x, y - 8, 40 * forca, '255,235,200', 0.18);
  onda(x, y, 52 * forca);
  rachadura(x, y, 30 * forca);
  entulho(x, y, Math.round(16 * forca), forca);
  fumo(x, y, Math.round(8 * forca), 16 * forca);
  poeira(x, y, 1.2 * forca);
  tremor = Math.max(tremor, 0.16 * forca);
}

// no instante em que o especial e ativado
function especialLiga(u) {
  const x = u.x, y = u.y, meio = y - 26, som_ = n => som.tocar(n);
  switch (u.classe) {
    case 'carrasco': som_('arranque'); poeira(x, y, 1); lascas(x + u.dir * 10, meio, 12, ['#e8ecf4', '#d8352f']); return;
    case 'flecha': som_('montar'); poeira(x, y, 0.8); return;
    case 'cartomante': som_('aurea'); luz(x, meio - 20, 45, '190,110,240', 0.5); return;
    case 'relojoeiro': som_('montar'); luz(x, meio, 50, '90,160,255', 0.5); return;
    case 'maestro': som_('aurea'); luz(x, meio, 70, '255,210,80', 0.6); onda(x, y, 60, '250,200,70', 0.7); return;
    case 'jardineira': som_('gosma'); onda(x, y, 34, '90,200,100', 0.6); return;
    case 'baluarte': som_('metal'); som_('baque'); baque(x, y, 0.9); onda(x, y, 80, '240,190,70', 0.6); lascas(x + u.dir * 10, meio, 14, ['#fff2c0', '#ffd35a']); return;
    case 'colosso': som_('baque'); baque(x, y, 0.8); return;
    case 'bigorna': som_('metal'); som_('arranque'); poeira(x, y, 1); lascas(x, meio - 8, 10, ['#9ae2ff', '#ffffff'], 0.6); return;
    case 'zeus': som_('trovoada'); luz(x, meio - 20, 70, '170,220,255', 0.4); onda(x, y, 60, '130,170,220'); lascas(x, meio - 20, 20, ['#ffe25a', '#8fd8ff', '#ffffff']); tremor = 0.25; return;
    case 'brasa': som_('labareda'); luz(x, meio, 60, '255,150,40', 0.6); onda(x, y, 34, '220,100,40', 0.6); return;
    case 'geada': som_('gelo_quebra'); luz(x, y - 56, 34, '190,235,255', 0.5); onda(x, y, 30, '150,210,240'); return;
    case 'zenite': som_('arranque'); poeira(x, y, 1.2); onda(x, y, 34); return;
    case 'vulto': case 'estalo': som_('arranque'); poeira(x, y, 1); fumo(x, y, 5, 8); lascas(x, meio, 12, u.classe === 'estalo' ? ['#ffe94a', '#ffffff'] : ['#b06ae0', '#e6c8ff']); return;
    case 'aurora': som_('aurea'); luz(x, meio, 90, '255,225,140', 0.8); onda(x, y, 70, '255,215,120', 0.9); return;
    case 'abissal': som_('gosma'); onda(x, y, 36, '110,76,150'); lascas(x + u.dir * 16, meio, 18, ['#7c56a0', '#b48ad2', '#4a3264']); return;
    case 'rebite': som_('metal'); som_('montar'); poeira(x, y + 6, 1); entulho(x, y + 6, 8, 0.5); lascas(x, y - 10, 12, ['#fff2c0', '#e0b04a']); return;
    case 'prisma': som_('aurea'); som_('trovoada'); luz(x + u.dir * 16, meio, 60, '210,130,255', 0.45); onda(x, y, 46, '170,100,220'); return;
    case 'mariposa': som_('aurea'); luz(x, meio, 45, '200,160,240', 0.5); fumo(x, y - 20, 6, 20); return;
    case 'cerne': som_('baque'); baque(x, y, 0.7); entulho(x, y, 8, 0.8, ['#6a4a2c', '#4d7a34', '#8a6a40']); return;
    case 'espingarda': som_('baque'); poeira(x, y, 1.4); fumo(x + u.dir * 20, y - 20, 10, 10); tremor = 0.3; return;
    case 'nebula': som_('arranque'); luz(x, meio - 22, 40, '200,120,255', 0.4); return;
    case 'colmeia': som_('montar'); lascas(x + u.dir * 12, meio, 14, ['#fcde68', '#261e18', '#ffffff']); return;
    case 'nox': som_('aurea'); luz(x, meio, 55, '146,112,242', 0.5); return;
    case 'gepeto': som_('aurea'); luz(x, meio, 60, '206,208,230', 0.7); return;
    case 'kyrion': som_('arranque'); luz(x, meio, 55, '220,50,40', 0.6); lascas(x, meio, 12, ['#c43e30', '#ff7a5a']); return;
    case 'sol': som_('labareda'); luz(x, meio, 60, '255,150,40', 0.5); return;
    case 'yara': som_('arranque'); luz(x + u.dir * 12, meio, 30, '200,110,255', 0.4); poeira(x, y, 0.8); return;
    default: som_('sino');
  }
}

// momentos em que o especial acerta, depois de ativado
function especialAcerta(r, u) {
  const na = u.mirado === undefined ? null : r.unidades[u.mirado];
  if (u.classe === 'nebula') {
    if (u.campo && !u.campoVisto) { som.tocar('baque'); baque(u.x + u.dir * 12, u.y, 0.9); lascas(u.x + u.dir * 12, u.y - 6, 18, ['#c878ff', '#f0d4ff'], 0.7); }
    if (!u.campo && u.campoVisto && u.estado !== 'morto') { // o campo explode
      som.tocar('baque'); baque(u.x, u.y, 1.7); luz(u.x, u.y - 20, 120, '200,130,255', 0.45);
      onda(u.x, u.y, 115, '180,100,240', 0.6); lascas(u.x, u.y - 14, 50, ['#c878ff', '#f0d4ff', '#7a3ab0'], 1.4);
    }
    u.campoVisto = u.campo;
  }
  if (u.classe === 'yara') {
    const l = u.lanca, fase = l?.fase;
    if (fase === 'puxa' && u.faseVista !== 'puxa') { // a ponta crava
      som.tocar('metal'); luz(l.x, l.y - 24, 36, '210,130,255'); lascas(l.x, l.y - 24, 18, ['#c878ff', '#ffffff', '#a3201c']); poeira(l.x, l.y, 1);
    }
    if (!fase && u.faseVista === 'puxa' && u.estado !== 'morto' && na) { som.tocar('baque'); baque(na.x, na.y, 1.1); }
    u.faseVista = fase;
  }
  if (u.classe === 'colosso' && (u.batidas || 0) > (u.batidasVistas || 0) && u.ponto) { som.tocar('baque'); baque(u.ponto.x, u.ponto.y, 1.25); }
  if ((u.classe === 'zenite' || u.classe === 'nox') && u.estado === 'impacto' && u.antes !== 'impacto') { som.tocar('baque'); baque(u.x + u.dir * 22, u.y, 1.3); }
  if (u.classe === 'vulto' && u.antes === 'investida' && u.estado !== 'investida') { som.tocar('metal'); luz(u.x, u.y - 22, 34, '200,150,240'); poeira(u.x, u.y, 1); }
  if ((u.classe === 'brasa' || u.classe === 'nox') && u.estado === 'raio' && na) { // o feixe chamusca o chao e solta brasa
    if (u.antes !== 'raio') { som.tocar('labareda'); baque(na.x, na.y, 0.9); }
    if (Math.random() < 0.35) lascas(na.x, na.y - 20, 4, ['#fff2c0', '#ffb52e', '#e0561c'], 0.7);
    if (Math.random() < 0.15) { fumo(na.x, na.y, 1, 6); marca({ x: na.x + entre(-8, 8), y: na.y + entre(-3, 3), rx: entre(5, 9), ry: entre(2, 4), t: 4, cor: '50,34,26' }); }
  }
}

// trovoes do Zeus, martelo da Bigorna e bola da Geada
function impactosSoltos(r) {
  for (const x of r.raios) if (x.cor === 'trovao' && !x.marcado) {
    x.marcado = true;
    som.tocar('trovoada'); baque(x.x1, x.y1, 1.1); luz(x.x1, x.y1 - 30, 80, '180,225,255', 0.3);
    lascas(x.x1, x.y1 - 8, 16, ['#ffe25a', '#8fd8ff', '#ffffff']);
    marca({ x: x.x1, y: x.y1, rx: 14, ry: 6, t: 4, cor: '40,36,40' });
  }
  for (const m of r.martelos) if (m.feridos.length > (m.vistos || 0)) {
    m.vistos = m.feridos.length;
    som.tocar('metal'); luz(m.x, m.y - 24, 34, '190,230,255'); lascas(m.x, m.y - 24, 16, ['#ffffff', '#9ae2ff', '#ffd35a']); poeira(m.x, m.y, 1); tremor = Math.max(tremor, 0.14);
  }
  for (const b of r.gelosAntes || []) if (!r.gelos.includes(b)) { // a bola se estilhaca
    som.tocar('gelo_quebra'); luz(b.x, b.y - 24, 44, '190,235,255', 0.3); onda(b.x, b.y, 34, '150,210,240');
    lascas(b.x, b.y - 24, 26, ['#ffffff', '#bfe9ff', '#6fc3ee']); entulho(b.x, b.y, 10, 0.7, ['#dff4ff', '#8fd0f0']);
    marca({ x: b.x, y: b.y, rx: 20, ry: 9, t: 4, cor: '150,205,235' });
  }
  r.gelosAntes = [...r.gelos];
}

// Chamada depois de cada passo da simulacao.
function observar(r, dt) {
  observarTorretas(r);
  impactosSoltos(r);
  for (const x of r.raios) if (x.cor === 'trovao' && !x.visto) { x.visto = true; som.tocar('estouro'); tremor = Math.max(tremor, 0.25); }
  const lancas = r.balas.filter(b => b.tipo === 'trovao');
  for (const b of r.lancasAntes || []) if (!r.balas.includes(b)) { // bateu: choque no alvo
    fx.push({ tipo: 'choque', x: b.x, y: b.y - 24, i: 0, dur: 0.35 });
    for (let k = 0; k < 10; k++) {
      const a = entre(0, 6.283), v = entre(60, 170);
      grao(b.x, b.y - 24, k % 2 ? '#ffe25a' : '#8fd8ff', 2, Math.cos(a) * v, Math.sin(a) * v, entre(0.15, 0.35), 120);
    }
  }
  r.lancasAntes = lancas;
  const fogos = r.balas.filter(b => b.tipo === 'fogo');
  for (const b of fogos) { // brasas e fumaca pelo caminho
    if (Math.random() < 0.7) grao(b.x + entre(-4, 4), b.y - 24 + entre(-4, 4), Math.random() < 0.5 ? '#ffb52e' : '#e0561c',
      Math.random() < 0.3 ? 3 : 2, -b.vx * entre(0.05, 0.2) + entre(-20, 20), -b.vy * entre(0.05, 0.2) - entre(0, 45), entre(0.18, 0.45));
    if (Math.random() < 0.2) grao(b.x - b.vx * 0.08, b.y - 24 - b.vy * 0.08, '#6b5a52', 3, entre(-10, 10), -entre(15, 40), entre(0.3, 0.6));
  }
  for (const b of r.fogosAntes || []) if (!r.balas.includes(b)) { // bateu: explode no tamanho da area
    fx.push({ tipo: 'estouro_fogo', x: b.x, y: b.y - 20, raio: b.raio || 28, i: 0, dur: 0.32 });
    for (let k = 0; k < 24; k++) {
      const a = entre(0, 6.283), v = entre(50, 190);
      grao(b.x, b.y - 22, k % 3 ? (k % 2 ? '#ffb52e' : '#e0561c') : '#fff2c0', k % 5 ? 2 : 4, Math.cos(a) * v, Math.sin(a) * v - 30, entre(0.2, 0.55), 160);
    }
    marca({ x: b.x, y: b.y, rx: (b.raio || 28) * 0.55, ry: (b.raio || 28) * 0.25, t: 3, cor: '60,40,30' });
  }
  r.fogosAntes = fogos;
  for (const u of r.unidades) {
    especialAcerta(r, u);
    const dx = u.px === undefined ? 0 : (u.x - u.px) / dt, dy = u.py === undefined ? 0 : (u.y - u.py) / dt;
    u.px = u.x; u.py = u.y; u.dx = dx;
    if (u.estado !== 'livre') u.agiu = performance.now() / 1000;
    if (u.estado === 'impacto' && u.antes !== 'impacto') { // BUM
      tremor = 0.3;
      const x = u.x + u.dir * 24, y = u.y - 32;
      fx.push({ tipo: 'clarao', x, y, ang: u.dir > 0 ? 0 : Math.PI, i: 0, dur: 0.24, giro: Math.random() });
      for (let k = 0; k < 30; k++) {
        const a = entre(-0.9, 0.9) + (u.dir > 0 ? 0 : Math.PI), v = entre(100, 330);
        grao(x, y, k % 3 ? '#ffd23c' : '#ffffff', k % 4 ? 2 : 4, Math.cos(a) * v, Math.sin(a) * v, entre(0.15, 0.4));
      }
      som.tocar('estouro');
    }
    if (u.estado === 'combo') { // rastro amarelo nos saltos e um estouro a cada soco, cada vez maior
      const c = u.combo;
      if (c.fase !== 'soco') { vulto(u, 'eletrico', 0.3); for (let k = 0; k < 2; k++) grao(u.x + entre(-6, 6), u.y - entre(8, 38), '#ffe94a', 2, entre(-30, 30), entre(-20, 20), 0.22); }
      if (c.n > (c.visto || 0)) {
        c.visto = c.n;
        const x = u.x + u.dir * 20, y = u.y - 24;
        lascas(x, y, 8 + c.n * 4, ['#ffe94a', '#ffffff']); luz(x, y, 20 + c.n * 6, '255,230,80');
        tremor = Math.max(tremor, 0.12 + c.n * 0.07); som.tocar('estouro');
      }
    }
    if (u.estado === 'investida' && u.antes !== 'investida') {
      u.fita = { tipo: 'fita', pontos: [{ x: u.voa.x0, y: u.voa.y0 }], i: 0, dur: 0.55 };
      fx.push(u.fita);
    }
    if (u.antes === 'investida' && u.estado !== 'investida') { // chegada
      for (let k = 0; k < 16; k++) {
        const a = entre(0, 6.283), v = entre(50, 140);
        grao(u.x, u.y - 22, k % 3 ? '#b06ae0' : '#e6c8ff', 3, Math.cos(a) * v, Math.sin(a) * v, entre(0.15, 0.35));
      }
    }
    if (u.classe === 'colosso') { // cada batida do agarrao: poeira, pedrinhas e pancada
      if ((u.batidas || 0) > (u.batidasVistas || 0) && u.ponto) {
        poeira(u.ponto.x, u.ponto.y, 1.4);
        for (let k = 0; k < 10; k++) grao(u.ponto.x + entre(-14, 14), u.ponto.y - 2, k % 2 ? '#8a7458' : '#5a4a38', 3, entre(-70, 70), -entre(30, 120), entre(0.2, 0.45));
        som.tocar('martelo'); som.tocar('estouro');
      }
      u.batidasVistas = u.batidas || 0;
    }
    if (u.estado !== 'morto' && u.estado !== 'engolido' && u.estado !== 'agarrado') rastro(u, Math.hypot(dx, dy) > 12 && Math.hypot(dx, dy) < 700, dt);
    if (u.estado !== u.antes) {
      if (u.classe === 'cerne' && u.estado === 'atacar') { entulho(u.x + u.dir * 16, u.y, 9, 0.8, ['#6a4a2c', '#4d7a34', '#8a6a40']); poeira(u.x + u.dir * 16, u.y, 1); tremor = Math.max(tremor, 0.1); }
      if (u.estado === 'agarrao') som.tocar('rolar');
      if (u.estado === 'cravar') som.tocar('rolar');
      if (u.estado === 'lancar') som.tocar('flecha');
      if (u.classe === 'nebula' && u.estado === 'atacar') // rastro do corte de plasma
        for (let k = 0; k < 18; k++) {
          const a = -1.3 + k / 17 * 2.1;
          grao(u.x + u.dir * Math.cos(a) * 26, u.y - 28 + Math.sin(a) * 24, k % 3 ? '#ff5a9c' : '#ffd7e8', k % 4 ? 2 : 3, u.dir * entre(10, 40), entre(-10, 30), 0.1 + k * 0.008);
        }
      if (u.classe === 'colosso' && u.estado === 'atacar') poeira(u.x + u.dir * 14, u.y, 0.6);
      if (u.estado === 'atacar') som.tocar({ espingarda: 'tiro', baluarte: 'martelo', colosso: 'martelo', abissal: 'cavar',
        cerne: 'queda', zenite: 'espada', bigorna: 'martelo', vulto: 'espada', estalo: 'espada', prisma: 'flecha',
        rebite: 'rebitadeira', brasa: 'pipa', geada: 'flecha', mariposa: 'pipa', zeus: 'flecha', nebula: 'espada', yara: 'espada', colmeia: 'flecha', sol: 'pipa', nox: 'flecha', gepeto: 'rebitadeira', kyrion: 'espada', murion: 'espada', moon: 'flecha',
        carrasco: 'martelo', flecha: 'flecha', cartomante: 'pipa', relojoeiro: 'rebitadeira', maestro: 'moeda', jardineira: 'flecha' }[u.classe]);
      else if (u.estado === 'especial') som.tocar({ executar: 'arranque', rajada: 'flecha', cartada: 'moeda', relogio: 'recarga', tocar: 'moeda', plantar: 'cavar' }[u.gesto] || 'rolar');
      else if (u.estado === 'voo') som.tocar('rolar');
      else if (u.estado === 'engolido') som.tocar('cavar');
      else if (u.estado === 'investida') som.tocar('rolar');
      else if (u.estado === 'disparada') som.tocar('rolar');
      else if (u.estado === 'gelar') som.tocar('rolar');
      else if (u.estado === 'cano') { tiro(u); som.tocar('tiro'); som.tocar('estouro'); }
      else if (u.estado === 'alvorada') som.tocar('moeda');
      else if (u.estado === 'tempestade') som.tocar('estouro');
      else if (u.estado === 'concentrar') som.tocar('rolar');
      else if (u.estado === 'raio') som.tocar('estouro');
      else if (u.estado === 'arremesso') som.tocar('rolar');
      else if (u.estado === 'rolar') som.tocar('rolar');
      else if (u.estado === 'recarregar') som.tocar('recarga');
      else if (u.estado === 'morto') { if (u.estouro) { estourar(u); som.tocar('estouro'); } else som.tocar('morte'); }
    }
    if (u.estado === 'atacar' && u.antes !== 'atacar') {
      if (u.classe === 'espingarda') tiro(u);
    }
    // poeira quando as costas batem no chao, e um pouco no quique
    const caindo = u.estado === 'morto' && !u.estouro && !u.torrado && !Morte.tem(u.classe) ? RENASCE - u.t : -1;
    for (const [quando, forca] of [[0.6 * QUEDA, 1], [0.83 * QUEDA, 0.4]])
      if (caindo >= quando && caindo - dt < quando) { poeira(u.x - u.dir * 10, u.y, forca); if (forca === 1) som.tocar('queda'); }
    if (u.classe === 'bigorna' && u.tinhaSem && !u.sem && u.estado !== 'morto') { // martelo de volta na mao
      som.tocar('martelo');
      for (let k = 0; k < 14; k++) {
        const a = entre(0, 6.283), v = entre(40, 130);
        grao(u.x + u.dir * 10, u.y - 26, k % 3 ? '#9ae2ff' : '#ffffff', 2, Math.cos(a) * v, Math.sin(a) * v, entre(0.12, 0.3));
      }
    }
    if (u.jogado && u.estado !== 'morto') {
      for (let k = 0; k < 4; k++) { // preenche o caminho entre um passo e outro
        const x = u.x - dx * dt * k / 4, y = u.y - dy * dt * k / 4;
        for (const lado of [-3, 3]) marca({ x, y: y + lado, rx: 4, ry: 1.6, t: 4.5, cor: '96,76,52' });
      }
      if (Math.random() < 0.7) poeira(u.x, u.y, 0.3);
    }
    u.tinhaSem = u.sem;
    u.antes = u.estado;
    // Kyrion puxa a lamina (quadro 12 de 16): o sangue espirra para a frente
    if (u.estado !== 'sangrar') u.espirrou = false;
    else if (!u.espirrou && u.t <= RITUAL * 4 / 16) {
      u.espirrou = true;
      for (let k = 0; k < 34; k++)
        fx.push({ tipo: 'sangue', x: u.x + u.dir * entre(2, 8), y: u.y - entre(17, 25), chao: u.y + entre(-8, 12),
          vx: u.dir * entre(30, 190), vy: -entre(10, 130), g: 420, tam: entre(1, 3.6), i: 0, dur: 1.4 });
    }
    if (u.estado !== 'morto') {
      if (u.estados.fogo && Math.random() < 0.5)
        fx.push({ tipo: 'faisca', x: u.x + entre(-7, 7), y: u.y - entre(4, 34), vx: entre(-8, 8), vy: -entre(20, 55), i: 0, dur: entre(0.2, 0.45), g: 0 });
      if (u.estados.veneno && Math.random() < 0.18)
        fx.push({ tipo: 'bolha', x: u.x + entre(-7, 7), y: u.y - entre(8, 34), vx: entre(-5, 5), vy: -entre(10, 24), i: 0, dur: entre(0.4, 0.8), tam: entre(1.5, 3) });
    }
  }
  if (r.tremor) { tremor = 0.2; r.tremor = 0; som.tocar('queda'); }
  for (const e of r.efeitos) {
    if (e.visto) continue;
    e.visto = true;
    if (e.tipo === 'poder') especialLiga(r.unidades[e.quem]);
    if (e.tipo === 'boom6') { som.tocar('estouro'); som.tocar('gelo_quebra'); }
    if (e.salto) fx.push({ tipo: 'raio', autor: {}, alvo: { x: e.x, y: e.y + 30 }, de: { x: e.salto.x, y: e.salto.y - 28 }, i: 0, dur: 0.4 });
    if (e.tipo === 'esquiva') som.tocar('esquiva');
    if (e.tipo !== 'dano') continue;
    const ladra = r.unidades[e.autor];
    if (!e.de && ladra?.classe === 'nebula') // vida roubada: gotas saindo do alvo ate ela
      for (let k = 0; k < 9; k++) {
        const dur = 0.22 + k * 0.025, x = e.x + entre(-6, 6), y = e.y + entre(-6, 8);
        grao(x, y, k % 3 ? '#ff5a9c' : '#8ef0a0', k % 4 ? 2 : 3, (ladra.x - x) / dur, (ladra.y - 26 - y) / dur, dur);
      }
    const seco = e.de !== 'dot' && e.de !== 'feixe', forte = seco && e.valor >= FORTE, alvo = r.unidades[e.quem];
    if (seco) {
      som.tocar(forte ? 'pancada' : 'golpe');
      alvo.pancada = { t: performance.now(), forca: forte ? 1 : 0.55, lado: e.de ? 0 : e.lado };
      if (forte && performance.now() - ultimaParada > 450) { parada = 0.07; ultimaParada = performance.now(); }
    }
    for (let k = 0; k < (forte ? 14 : 8); k++) { // faiscas saem para o lado em que o golpe empurrou
      const a = seco && !e.de ? entre(-1, 1) + (e.lado > 0 ? 0 : Math.PI) : entre(0, 6.283), v = entre(50, forte ? 210 : 130);
      fx.push({ tipo: 'faisca', x: e.x, y: e.y + 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, i: 0, dur: entre(0.12, 0.28), g: 120 });
    }
  }
}

function andarFx(dt) {
  tremor = Math.max(0, Math.min(tremor, 0.16) - dt); // teto curto: a tela so da um solavanco
  for (const m of manchas) m.t -= dt;
  manchas = manchas.filter(m => m.t > 0);
  for (const f of fx) {
    f.i += dt;
    if (f.i < 0 || f.vx === undefined) continue;
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.g) f.vy += f.g * dt;
    if (f.vd) { f.y += f.vd * dt; f.chao += f.vd * dt; } // desliza pelo chao para cima ou para baixo
    if (f.roda) f.giro += f.roda * dt;
    if (f.chao !== undefined) cairNoChao(f);
    if (f.tipo === 'poeira') { f.vx *= 0.9; f.vy *= 0.9; }
    if (f.tipo === 'fumaca') { f.vx *= 0.93; f.vy *= 0.93; f.vy -= 14 * dt; }
  }
  fx = fx.filter(f => f.i < f.dur);
}

function linha(pts, larg, cor) {
  g.strokeStyle = cor; g.lineWidth = larg;
  g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke();
}

function halo(x, y, r, cor, forca) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(${cor},${forca})`); grad.addColorStop(1, `rgba(${cor},0)`);
  g.fillStyle = grad; g.fillRect(x - r, y - r, r * 2, r * 2);
}

// Estrela do clarao, apontada para a frente do cano.
function estrela(f, escala, cor) {
  const raios = [[0, 40], [0.45, 15], [0.85, 25], [1.5, 7], [2.2, 14], [3.14, 5], [-2.2, 14], [-1.5, 7], [-0.85, 25], [-0.45, 15]];
  g.fillStyle = cor; g.beginPath();
  raios.forEach(([a, r], k) => {
    const rr = r * escala * (0.85 + 0.3 * ((f.giro * 7 + k * 0.37) % 1));
    const vale = a + 0.22, rv = 6 * escala;
    g[k ? 'lineTo' : 'moveTo'](f.x + Math.cos(f.ang + a) * rr, f.y + Math.sin(f.ang + a) * rr);
    g.lineTo(f.x + Math.cos(f.ang + vale) * rv, f.y + Math.sin(f.ang + vale) * rv);
  });
  g.closePath(); g.fill();
}

// Feixe ondulante em duas tiras, com bolinhas correndo ate o alvo.
function feixe(f) {
  if (f.autor.estado === 'atacar') f.de = ponta(f.autor);
  const a = f.de, b = { x: f.alvo.x, y: f.alvo.y - 28 }, p = f.i / f.dur;
  const dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
  const alcance = Math.min(1, p / 0.22), some = p < 0.65 ? 1 : (1 - p) / 0.35;
  const em = (t, fase, amp) => {
    const o = Math.sin(t * n * 0.09 - f.i * 26 + fase) * amp * Math.sin(Math.PI * t);
    return { x: a.x + dx * t + nx * o, y: a.y + dy * t + ny * o };
  };
  const tira = (fase, amp) => Array.from({ length: 25 }, (_, k) => em(k / 24 * alcance, fase, amp));
  g.globalAlpha = some; g.lineCap = 'round'; g.lineJoin = 'round';
  linha(tira(0, 2), 9, 'rgba(96,230,130,.25)');
  linha(tira(0, 8), 3, VERDES[1]);
  linha(tira(Math.PI, 8), 3, VERDES[0]);
  linha(tira(0, 2), 3, VERDES[2]);
  linha(tira(0, 2), 1, VERDES[3]);
  for (let k = 0; k < 4; k++) {
    const t = (f.i * 3.2 + k / 4) % 1;
    if (t > alcance) continue;
    const q = em(t, 0, 2);
    halo(q.x, q.y, 7, '143,240,160', 0.8); bloco(q.x, q.y, 3, VERDES[3]);
  }
  halo(a.x, a.y, 16, '96,230,130', 0.9);
  if (alcance === 1) {
    halo(b.x, b.y, 22, '96,230,130', 0.7);
    g.strokeStyle = VERDES[2]; g.lineWidth = 2;
    g.beginPath(); g.ellipse(f.alvo.x, f.alvo.y, 8 + p * 16, (8 + p * 16) * 0.4, 0, 0, 6.283); g.stroke();
  }
  g.globalAlpha = 1; g.lineCap = 'butt';
}

function desenharFx() {
  for (const f of fx) {
    if (f.i < 0) continue;
    const p = f.i / f.dur;
    if (f.tipo === 'raio') feixe(f);
    else if (f.tipo === 'choque') { // arcos de eletricidade tremendo em volta do ponto
      const passo = Math.floor(f.i * 30);
      halo(f.x, f.y, 26 * (1 - p * 0.5), '170,220,255', 0.9 * (1 - p));
      g.globalAlpha = 1 - p * p;
      for (let k = 0; k < 6; k++) {
        const a = k * 1.047 + passo * 0.8, alc = 12 + 14 * p;
        tracarRaio(relampago(f.x, f.y, f.x + Math.cos(a) * alc, f.y + Math.sin(a) * alc, 5, passo, k + 30), 1.3);
      }
      g.globalAlpha = 1;
    }
    else if (f.tipo === 'estouro_fogo') {
      const r = f.raio * (0.45 + 0.75 * Math.sqrt(p));
      halo(f.x, f.y, r * 1.5, '255,150,40', 0.8 * (1 - p));
      for (const [k, cor] of [[1, '200,60,28'], [0.72, '255,154,36'], [0.45, '255,224,102']]) {
        g.fillStyle = `rgba(${cor},${0.85 * (1 - p)})`; g.beginPath(); g.arc(f.x, f.y, r * k * (1 - p * 0.3), 0, 6.283); g.fill();
      }
      g.strokeStyle = `rgba(255,200,90,${1 - p})`; g.lineWidth = 2;
      g.beginPath(); g.ellipse(f.x, f.y + 14, r * 1.15, r * 0.6, 0, 0, 6.283); g.stroke();
    }
    else if (f.tipo === 'clarao') {
      halo(f.x + Math.cos(f.ang) * 12, f.y + Math.sin(f.ang) * 12, 46 * (1 - p * 0.4), '255,170,50', 0.85 * (1 - p));
      const e = 1.15 - p * 0.75;
      estrela(f, e * 1.12, '#c8401c');
      estrela(f, e * 0.92, '#ff9a24');
      estrela(f, e * 0.62, '#ffe066');
      estrela(f, e * 0.34, '#fffbe6');
    } else if (f.tipo === 'chumbo') {
      const rabo = { x: f.x - f.vx * 0.035, y: f.y - f.vy * 0.035 };
      linha([rabo, f], 3, `rgba(${f.cor},${0.75 * (1 - p)})`);
      linha([{ x: f.x - f.vx * 0.014, y: f.y - f.vy * 0.014 }, f], 1.5, '#fff6c8');
    } else if (f.tipo === 'faisca') {
      bloco(f.x, f.y, p < 0.5 ? 3 : 2, p < 0.25 ? '#fff6c8' : p < 0.55 ? '#ffc53d' : p < 0.8 ? '#f07420' : '#a8321c');
    } else if (f.tipo === 'grao') {
      g.globalAlpha = 1 - p * p;
      bloco(f.x, f.y, f.tam, f.cor);
      g.globalAlpha = 1;
    } else if (f.tipo === 'risco') {
      linha([f, { x: f.x + f.comp, y: f.y }], 2, `rgba(255,240,140,${1 - p})`);
    } else if (f.tipo === 'fita') {
      // varias linhas onduladas seguindo o caminho; a ponta de tras some primeiro
      const pts = f.pontos.slice(Math.floor(f.pontos.length * Math.max(0, p - 0.25) * 1.3));
      if (pts.length > 1) for (const [alto, larg, cor, onda] of [[40, 1.5, '200,150,240', 4], [31, 3, '150,80,200', 3], [22, 5, '110,60,160', 2], [14, 2, '176,106,224', 4], [6, 1.5, '120,70,170', 5]]) {
        linha(pts.map((q, i) => ({ x: q.x, y: q.y - alto + Math.sin(i * 0.9 + alto + f.i * 30) * onda })), larg, `rgba(${cor},${0.9 * (1 - p)})`);
      }
    } else if (f.tipo === 'eco') {
      g.save(); g.translate(Math.round(f.x), Math.round(f.y)); g.scale(f.dir, 1);
      g.globalAlpha = 0.5 * (1 - p);
      g.filter = f.cor === 'roxo' ? 'brightness(1.2) sepia(1) hue-rotate(230deg) saturate(4)' : f.cor === 'eletrico' ? 'brightness(1.7) sepia(1) saturate(5)' : 'brightness(1.5) sepia(1) hue-rotate(140deg) saturate(3)';
      g.drawImage(...recorte(f.time, f.q[0], f.q[1]), META.w, META.h, -META.peX, -META.peY, META.w, META.h);
      g.restore();
    } else if (f.tipo === 'fumaca') {
      const r = f.tam * (1 + p * 1.6);
      g.fillStyle = `rgba(${p < 0.2 ? '190,150,110' : '120,114,104'},${0.4 * (1 - p)})`;
      g.beginPath(); g.arc(Math.round(f.x), Math.round(f.y), r, 0, 6.283); g.fill();
    } else if (f.tipo === 'poeira') {
      g.fillStyle = `rgba(${f.tam > 3 ? '150,132,100' : '172,156,122'},${0.75 * (1 - p)})`;
      g.beginPath(); g.arc(Math.round(f.x), Math.round(f.y), f.tam * (0.7 + p), 0, 6.283); g.fill();
    } else if (f.tipo === 'onda') { // onda de choque rente ao chao: poeira larga e uma borda clara
      const r = f.raio * (0.15 + 0.85 * Math.sqrt(p));
      g.strokeStyle = `rgba(${f.cor},${0.4 * (1 - p)})`; g.lineWidth = 9 * (1 - p) + 1;
      g.beginPath(); g.ellipse(f.x, f.y, r, r * DEITA, 0, 0, 6.283); g.stroke();
      g.strokeStyle = `rgba(255,250,230,${0.85 * (1 - p)})`; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(f.x, f.y, r * 1.05, r * 1.05 * DEITA, 0, 0, 6.283); g.stroke();
    } else if (f.tipo === 'luz') {
      halo(f.x, f.y, f.raio * (1 - p * 0.3), f.cor, 0.9 * (1 - p) * (1 - p));
    } else if (f.tipo === 'entulho') {
      g.globalAlpha = Math.min(1, (f.dur - f.i) / 0.3);
      bloco(f.x, f.y, f.tam, f.cor);
      bloco(f.x, f.y - 1, Math.max(1, f.tam - 2), 'rgba(255,240,210,.45)');
      g.globalAlpha = 1;
    } else if (f.tipo === 'pedrisco') {
      bloco(f.x, f.y, 2, '#8d7f62');
    } else if (f.tipo === 'pedaco') {
      g.save(); g.translate(Math.round(f.x), Math.round(f.y - f.h / 2 * (f.vy || f.vx ? 0 : 0.5))); g.rotate(f.giro); g.scale(f.espelho, 1);
      g.globalAlpha = Math.min(1, (f.dur - f.i) / 0.5);
      g.drawImage(f.pg, f.sx, f.sy, f.w, f.h, -f.w / 2, -f.h / 2, f.w, f.h);
      g.restore();
    } else if (f.tipo === 'fogacho') { // clarao curto na boca do revolver
      const s = 1 - p, dx = Math.cos(f.ang), dy = Math.sin(f.ang);
      halo(f.x, f.y, 14 * s + 4, '255,190,70', 0.85 * s);
      for (const [ax, ay, n] of [[dx, dy, 11], [dx * 0.6 + dy * 0.7, dy * 0.6 - dx * 0.7, 6], [dx * 0.6 - dy * 0.7, dy * 0.6 + dx * 0.7, 6], [dy * 0.6, -dx * 0.6, 7], [-dy * 0.6, dx * 0.6, 7]])
        tracoPix(f.x, f.y, f.x + ax * n * s, f.y + ay * n * s, '#ffd35a');
      pix(f.x - 2, f.y - 2, 4, 4, '#fff1b8');
    } else if (f.tipo === 'sangue') {
      bloco(f.x, f.y, Math.max(1, Math.round(f.tam)), '#a3201c');
    } else if (f.tipo === 'bolha') {
      g.strokeStyle = `rgba(60,150,40,${1 - p})`; g.lineWidth = 1.5;
      g.beginPath(); g.arc(Math.round(f.x), Math.round(f.y), f.tam, 0, 6.283); g.stroke();
    } else if (f.tipo === 'brilho') {
      g.globalAlpha = 1 - p;
      bloco(f.x, f.y, 1, VERDES[3]);
      g.fillStyle = VERDES[1 + Math.round(f.dur * 10) % 2];
      g.fillRect(Math.round(f.x) - 3, Math.round(f.y), 7, 1); g.fillRect(Math.round(f.x), Math.round(f.y) - 3, 1, 7);
      g.globalAlpha = 1;
    }
  }
}
