// Regras e IA da arena. Sem tela: roda no navegador e no Node.
const ARENA = { w: 720, h: 420 };
const DURACAO = 60, RENASCE = 3;
const OBSTACULOS = []; // arena limpa, a pedido
// pod = segundos entre um poder e outro
const CLASSES = {
  espingarda: { vida: 127, vel: 48, alcance: 70,  dano: 33, mira: 0.30, espera: 0.45, pente: 2, recarga: 2.1, pod: 9 },
  baluarte:   { vida: 208, vel: 42, alcance: 26,  dano: 11, mira: 0.3,  espera: 0.8, armadura: 0.85, pod: 8 },
  colosso:    { vida: 245, vel: 40, alcance: 30,  dano: 16, mira: 0.35, espera: 0.9, pod: 12 },
  abissal:    { vida: 321, vel: 36, alcance: 30,  dano: 19, mira: 0.35, espera: 0.8, pod: 9 },
  cerne:      { vida: 262, vel: 36, alcance: 135, dano: 19, mira: 0.55, espera: 1.3, pod: 6 },
  zenite:     { vida: 184, vel: 58, alcance: 26,  dano: 20, mira: 0.2,  espera: 0.55, pod: 7 },
  bigorna:    { vida: 200, vel: 46, alcance: 26,  dano: 27, mira: 0.3,  espera: 0.8, pod: 6 },
  vulto:      { vida: 106, vel: 68, alcance: 24,  dano: 21, mira: 0.15, espera: 0.55, pod: 6 },
  estalo:     { vida: 104,  vel: 104, alcance: 22,  dano: 15, mira: 0.1,  espera: 0.35, pod: 10 },
  prisma:     { vida: 80,  vel: 46, alcance: 140, dano: 13, mira: 0.5,  espera: 1.3, pod: 10 },
  rebite:     { vida: 128, vel: 42, alcance: 165, dano: 18, mira: 0.5,  espera: 1.2, pod: 11 },
  brasa:      { vida: 100, vel: 45, alcance: 135, dano: 16, mira: 0.5,  espera: 1.4, pod: 10 },
  geada:      { vida: 117, vel: 45, alcance: 130, dano: 12, mira: 0.4,  espera: 0.9, pod: 10 },
  aurora:     { vida: 93,  vel: 46, alcance: 150, dano: 14, pod: 12 }, // dano por segundo, so quando esta sozinha
  mariposa:   { vida: 117,  vel: 50, alcance: 115, dano: 9,  mira: 0.35, espera: 1.0, pod: 9 },
  zeus:       { vida: 173, vel: 36, alcance: 140, dano: 18, mira: 0.55, espera: 1.2, pod: 18 },
  nebula:   { vida: 182, vel: 62, alcance: 30,  dano: 21, mira: 0.18, espera: 0.55, pod: 12 },
  yara:     { vida: 173, vel: 58, alcance: 34,  dano: 20, mira: 0.2,  espera: 0.6, pod: 12 },
  colmeia:  { vida: 140, vel: 42, alcance: 130, dano: 10, mira: 0.45, espera: 1.1, pod: 11 },
  sol:      { vida: 100, vel: 46, alcance: 130, dano: 13, mira: 0.45, espera: 1.2, pod: 10 },
  nox:      { vida: 112, vel: 46, alcance: 135, dano: 14, mira: 0.45, espera: 1.1, pod: 9 },
  gepeto:   { vida: 108, vel: 46, alcance: 175, dano: 15, mira: 0.3,  espera: 0.9,  pod: 16 },
  murion:   { vida: 165, vel: 58, alcance: 36,  dano: 20, mira: 0.25, espera: 0.55, pod: 10 },
  moon:     { vida: 145, vel: 46, alcance: 300, dano: 10, mira: 0.36, espera: 1.0, pod: 12 },
  kyrion:   { vida: 170, vel: 60, alcance: 30,  dano: 22, mira: 0.2,  espera: 0.6, pod: 14 },
  carrasco: { vida: 215, vel: 46, alcance: 32,  dano: 22, mira: 0.45, espera: 0.8,  pod: 1 }, // a execucao quase nao tem recarga
  flecha:   { vida: 95,  vel: 46, alcance: 230, dano: 15, mira: 0.42, espera: 0.95, pod: 10 },
  cartomante: { vida: 105, vel: 46, alcance: 190, dano: 13, mira: 0.35, espera: 0.9, pod: 10 },
  relojoeiro: { vida: 112, vel: 48, alcance: 150, dano: 9, mira: 0.3,  espera: 0.85, pod: 12 }, // dois tiros
  maestro:  { vida: 115, vel: 46, alcance: 150, dano: 11, mira: 0.35, espera: 1.0,  pod: 9 },
  jardineira: { vida: 110, vel: 44, alcance: 200, dano: 11, mira: 0.4, espera: 1.1, pod: 8 },
};
// especiais dos seis: quanto dura o gesto de cada um
const GESTO = { executar: 1.1, rajada: 1.8, cartada: 1.2, relogio: 1.0, tocar: 1.3, plantar: 1.2 };
const EXECUCAO = { limite: 0.1, alcance: 46, golpe: 0.62 };
const RELOGIO = { solta: 0.64, dura: 2.2, explode: 1.54, raio: 95, para: 3.5, dano: 25 };
const PLANTA = { raio: 72, dura: 9, maximo: 4, cura: 6, veneno: 5 };
const BOCA_PISTOLA = [[[6, -59], [6, -55]], [[15, -55], [15, -51]], [[21, -48], [21, -44]], [[24, -39], [24, -36]], [[23, -29], [23, -27]], [[18, -21], [18, -19]], [[10, -16], [10, -14]]]; // os dois canos do Relojoeiro em cada angulo
const ARCO = [[8, -51], [14, -47], [18, -41], [20, -35], [18, -29], [14, -23], [8, -19]]; // de onde a flecha sai em cada angulo
const PONTA_CARTA = [[15, -50], [18, -47], [21, -44], [21, -39], [20, -34], [16, -31], [12, -28]]; // mao da Cartomante no disparo
const CARTAS = ['verde', 'amarela', 'vermelha', 'roxa'];
const CARTA = { area: 140, cura: 0.22, pressa: 1.45, dano: 1.35, dura: 5, para: 2 };
const MUSICA = { area: 170, pressa: 1.3, dura: 5 };
// em qual dos 7 angulos desenhados a mira cai (-75 a 75 graus)
const faixaMira = ang => Math.max(0, Math.min(6, Math.round(((ang || 0) + 75) / 25)));
const PONTA_FLOR = [[13, -56], [21, -52], [28, -43], [30, -33], [26, -23], [19, -14], [10, -10]];
const FRAGEIS = ['prisma', 'rebite', 'brasa', 'geada', 'aurora', 'mariposa', 'colmeia', 'sol', 'nox', 'gepeto', 'moon', 'flecha', 'cartomante', 'relojoeiro', 'maestro', 'jardineira'];
const TANQUES = ['baluarte', 'colosso', 'abissal', 'cerne', 'zeus'];
const CORPO_A_CORPO = [...TANQUES.filter(k => k !== 'zeus'), 'zenite', 'bigorna', 'vulto', 'estalo', 'nebula', 'yara', 'kyrion', 'murion', 'carrasco']; // nao precisam de visao livre
const A_DISTANCIA = ['prisma', 'rebite', 'brasa', 'geada', 'mariposa', 'colmeia', 'sol', 'nox', 'gepeto', 'moon',
  'flecha', 'cartomante', 'relojoeiro', 'maestro', 'jardineira']; // recuam quando chegam perto
const TIME_PADRAO = ['baluarte', 'zenite', 'espingarda', 'prisma', 'aurora'];

function gerador(semente) {
  let s = semente >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function visaoLivre(a, b) {
  return OBSTACULOS.every(o => {
    const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.y - a.y) * dy) / l));
    return Math.hypot(a.x + dx * t - o.x, a.y + dy * t - o.y) > o.r * 0.8;
  });
}

function nascer(u, rng, faixa) {
  const c = CLASSES[u.classe];
  // qualquer ponto da area de nascimento; com `faixa`, um por faixa para o time nao nascer amontoado
  const fundo = 28 + rng() * 85;
  u.x = u.time === 0 ? fundo : ARENA.w - fundo;
  u.y = faixa === undefined ? 60 + rng() * (ARENA.h - 80) : 60 + (faixa + rng()) * (ARENA.h - 80) / 5;
  Object.assign(u, { estados: {}, corteAzul: 0, voado: 0, pod: [CLASSES.brasa, CLASSES.prisma, CLASSES.zeus, CLASSES.aurora, CLASSES.espingarda, CLASSES.nebula, CLASSES.moon, CLASSES.cartomante, CLASSES.relojoeiro].includes(c) ? c.pod : 3, atordoado: 0, lento: 0, confuso: 0, preso: 0, jogado: null, protegido: 0, elo: 0, bencao: 0, torrado: false, gelado: 0, maca: false, seguidos: 0, naMira: null, aura: 0, oculto: c === CLASSES.vulto, folego: false, curando: false, elos: [], raioEm: null, enraizado: 0, frio: 0, sem: false, voa: null, refem: null, cargas: 2, recarregaDash: 0, estatica: 0, cuspindo: 0, engoleTotal: 0, marcas: 0, forte: false, friagem: 0, dono: null, presa: null, furia: 0, recuo: 0, recuou: false, copia: null, vida: u.max, estado: 'livre', t: 0, espera: 0.3, municao: c.pente || 0,
    escudo: 1.2, dash: 2, ritmo: 0, ritmoForca: 1, brabo: 0, tempo: 0, gesto: null, segundo: false, alvo: null, dir: u.time === 0 ? 1 : -1, andando: 0, hx: 0, hy: 0 });
}

function criarRodada(semente, times = [TIME_PADRAO, TIME_PADRAO]) {
  const rng = gerador(semente);
  const unidades = [];
  times.forEach((lista, time) => {
    // ordem sorteada a cada round
    const faixas = lista.map((_, i) => i);
    for (let i = faixas.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [faixas[i], faixas[j]] = [faixas[j], faixas[i]];
    }
    lista.forEach((l, vaga) => {
    // cada vaga e o nome da classe ou um lutador com atributos (60 = padrao)
    const classe = typeof l === 'string' ? l : l.classe;
    const mult = v => 1 + ((v ?? 60) - 60) * 0.006;
    const u = { id: unidades.length, time, vaga, classe, abates: 0, mortes: 0, assist: 0, dano: 0, sofrido: 0, curou: 0, curado: 0, toques: {}, ajudas: {}, nome: l.nome, pilha: 0, oculto: false, // abates acumulados pela passiva; zera a cada round
      habs: new Set(l.habs || []), md: mult(l.forca), mg: mult(l.agil), max: CLASSES[classe].vida * mult(l.vida) };
    nascer(u, rng, faixas[vaga]);
    unidades.push(u);
    });
  });
  return { rng, unidades, balas: [], gelos: [], relogios: [], plantas: [], raizes: [], pocas: [], martelos: [], orbes: [], torretas: [], raios: [], enxames: [], chamas: [], fios: [], efeitos: [], avisos: [], placar: [0, 0],
    tempo: DURACAO, agora: 0, morteSubita: false, vencedor: null };
}

// Quanto dura o movimento depois do golpe (a passada da arma e a volta).
const DEPOIS = { espingarda: 0.34, baluarte: 0.4, colosso: 0.45, abissal: 0.45, cerne: 0.45, zenite: 0.34, bigorna: 0.45,
  vulto: 0.3, estalo: 0.22, prisma: 0.4, rebite: 0.4, brasa: 0.4, geada: 0.35, aurora: 0.4, mariposa: 0.35, zeus: 0.45, nebula: 0.34, yara: 0.38, colmeia: 0.4, sol: 0.4, nox: 0.4, gepeto: 0.4, kyrion: 0.34, murion: 0.3, moon: 0.4,
  carrasco: 0.4, flecha: 0.4, cartomante: 0.35, relojoeiro: 0.5, maestro: 0.45, jardineira: 0.35 };

const JANELA_ASSIST = 6;

// dano por segundo dos efeitos que ficam no alvo
const DOT = { fogo: { dps: 4, dura: 3 }, veneno: { dps: 2.5, dura: 4 }, sangue: { dps: 5, dura: 3 } };
const ASAS = { lento: 2.5, bonus: 1.3 }; // Murion: vermelha sangra, azul atrasa, os dois juntos doem mais

// passivas (valores para ajustar testando)
const BOLA = { carga: 0.9, solta: 0.3, vel: 270, dano: 15, congela: 5 }; // especial da Geada
// especial do Estalo: tempos de cada etapa e dano de cada soco da corrente
const COMBO = { vai: 0.11, soco: 0.13, foge: 0.24, dano: 16, cresce: 8 };
const naArena = (x, y) => [Math.max(16, Math.min(ARENA.w - 16, x)), Math.max(46, Math.min(ARENA.h - 8, y))];
function combo(s, u, dt) {
  const c = u.combo, vivo = v => v.estado !== 'morto' && !FORA.includes(v.estado);
  u.t -= dt;
  if (c.fase === 'soco') {
    if (u.t > 0) return;
    Object.assign(c, { fase: 'vai', x0: u.x, y0: u.y });
    u.t = COMBO.vai;
  }
  if (c.fase === 'vai') {
    while (c.fila.length && !vivo(s.unidades[c.fila[0]])) c.fila.shift();
    if (!c.fila.length) { // acabou a fila: some para o canto mais longe de todos
      const ini = inimigos(s, u), longe = p => Math.min(999, ...ini.map(v => Math.hypot(v.x - p[0], v.y - p[1])));
      const cantos = [[0.1, 0.2], [0.9, 0.2], [0.1, 0.9], [0.9, 0.9], [0.5, 0.15], [0.5, 0.95]].map(([a, b]) => naArena(a * ARENA.w, b * ARENA.h));
      const [x, y] = cantos.reduce((a, b) => longe(b) > longe(a) ? b : a);
      Object.assign(c, { fase: 'foge', x0: u.x, y0: u.y, x1: x, y1: y });
      u.t = COMBO.foge; u.dir = x >= u.x ? 1 : -1;
      s.raios.push({ x0: u.x, y0: u.y - 22, x1: x, y1: y - 22, t: 0.3, cor: 'raio' });
      return;
    }
    const v = s.unidades[c.fila[0]], lado = v.x >= c.x0 ? 1 : -1;
    const [x, y] = naArena(v.x - lado * 22, v.y + 1), k = Math.min(1, 1 - u.t / COMBO.vai);
    u.x = c.x0 + (x - c.x0) * k; u.y = c.y0 + (y - c.y0) * k; u.dir = lado;
    if (u.t > 0) return;
    c.fila.shift();
    s.raios.push({ x0: c.x0, y0: c.y0 - 22, x1: u.x, y1: u.y - 22, t: 0.25, cor: 'raio' });
    ferir(s, v, COMBO.dano + COMBO.cresce * c.n, u);
    c.n++; c.fase = 'soco'; u.t = COMBO.soco;
    return;
  }
  const k = Math.min(1, 1 - u.t / COMBO.foge), p = 1 - (1 - k) ** 2;
  u.x = c.x0 + (c.x1 - c.x0) * p; u.y = c.y0 + (c.y1 - c.y0) * p;
  if (u.t <= 0) Object.assign(u, { estado: 'livre', espera: 0.2 });
}

// especial da Brasa: raio de fogo preso em um inimigo, queimando enquanto dura
const FEIXE = { carga: 0.8, dura: 2, alcance: 240, dps: 34, chega: 0.15 };
// especial do Colmeia: abelhas grudam no alvo; cada golpe dele mata uma
const ENXAME = { abelhas: 6, ferroada: 1.6, cansa: 1.5, voo: 230, alcance: 200 };
// especial da Sol: area de fogo no chao; quem sai continua queimando um pouco
const CHAMA = { raio: 72, dura: 4.5, dano: 6, arde: 2, alcance: 180 };
const BOTE = 0.6; // tempo do bote do Abissal
const PASSIVA = {
  zeus: { marcas: 3, dano: 34, area: 62, parte: 0.4, achata: 0.7 }, // onda: 40% do dano em quem esta perto            // terceiro raio chama o trovao
  aura: { raio: 70, defesa: 0.15 },          // Baluarte: aliados por perto
  casca: 0.4,                                // Colosso: defesa maxima, quase sem vida
  pilha: { estalo: 5, rebite: 4, abissal: 3 }, // teto de abates que acumulam
  pressa: 0.08,                              // Estalo: velocidade de ataque por abate
  torre: { dano: 0.25, ritmo: 0.15 },        // Rebite: por abate
  barriga: { tempo: 0.3, dps: 5, extra: 3 }, // Abissal: segundos e dano por segundo por abate
  folego: { comeca: 0.25, ate: 0.5, cura: 0.04 }, // Cerne: fracoes da vida (cura por segundo)
  certeiro: { seguidos: 3, dano: 1.6 },      // Atirador: tiro reforcado depois de 3 no mesmo alvo
  prisma: { marcas: 3, dano: 25, salto: 0.7 }, // terceira marca estoura; o especial fica com 70% a cada salto
  bigorna: { acertos: 2, dano: 1.8 },        // martelo pegando 2: proximo golpe mais forte e empurra
  abrigo: 0.08,                              // Aurora: quem esta ligado toma menos dano
  embalo: { voo: 150, dano: 0.6 },           // Zenite: soco mais forte quanto mais voou
  cano: { alcance: 115, abre: 0.7, dano: 2, coice: 200 },      // Atirador: os dois canos de uma vez
  alvorada: { cura: 0.35, dura: 5.5, escudo: 0.19 }, // Aurora: cura e protege o time aos poucos, canalizando
  tempestade: { dura: 3, ritmo: 0.5, dano: 16 }, // Zeus: um trovao atras do outro
  friagem: 2.5,                              // Geada: tempo de lentidao por acerto
  queima: { teto: 4, dura: 4 },              // Brasa: queimaduras acumuladas
  nebula: { fura: 0.5, roubo: 0.3 },         // Nebula: parte da defesa ignorada e parte do dano que vira vida dela
  // Nebula: crava a lamina (erguer + descer), o campo puxa e depois explode
  gravidade: { erguer: 0.5, cravar: 0.2, dura: 2, raio: 105, puxa: 140, perto: 22, dano: 42 },
  // Yara: corre mais atras de ferido ou fujao; a lanca com cipo puxa (ela vai ate o inteiro, traz o ferido)
  cacada: { pressa: 1.35, alcance: 220, ferido: 0.5 },
  cipo: { prepara: 0.3, voo: 520, puxa: 440, alcance: 340, minimo: 55, dano: 22, impacto: 10, porPasso: 0.17, tonto: 0.5, junto: 24 },
  desvio: 0.2,                               // Mariposa: chance de escapar de um golpe
};
const pressa = u => (u.classe === 'estalo' ? 1 + PASSIVA.pressa * u.pilha : 1) * (u.ritmo > 0 ? u.ritmoForca : 1);
const texto = (s, u, valor) => s.efeitos.push({ tipo: 'esquiva', x: u.x, y: u.y - 46, t: 0.5, valor });

// como: '' golpe direto, 'dot' queimadura ou veneno, 'espinho' dano devolvido
// cura de fato (veneno corta pela metade); devolve quanto entrou
function curarVida(quem, alvo, valor) {
  const antes = alvo.vida;
  alvo.vida = Math.min(alvo.max, alvo.vida + valor * (alvo.estados.veneno ? 0.5 : 1));
  quem.curou += alvo.vida - antes;
  alvo.curado += alvo.vida - antes;
  return alvo.vida - antes;
}

// bonus do elo da Aurora, conforme o que a classe faz de melhor
const BONUS = 0.10;
const bonusDe = classe => TANQUES.includes(classe) ? 'defesa' : classe === 'mariposa' || classe === 'aurora' ? 'efeito' : 'dano';

// direcao (no chao) de onde veio o golpe; no super soco vale o rumo da disparada
function rumo(autor, alvo) {
  const de = autor.supersoco ? { x: autor.voa.x0, y: autor.voa.y0 } : autor;
  const x = alvo.x - de.x, y = alvo.y - de.y, d = Math.hypot(x, y);
  return d ? { x: x / d, y: y / d } : { x: autor.dir, y: 0 };
}

function ferir(s, alvo, dano, autor, como = '') {
  if (alvo.estado === 'morto' || FORA.includes(alvo.estado) && como !== 'preso' || alvo.escudo > 0 || s.vencedor !== null) return;
  if (!como && alvo.habs.has('esquiva') && s.rng() < 0.1) {
    s.efeitos.push({ tipo: 'esquiva', x: alvo.x, y: alvo.y - 30, t: 0.5, valor: 'esquivou' });
    return;
  }
  if (!como && alvo.classe === 'mariposa' && s.rng() < PASSIVA.desvio) { texto(s, alvo, 'desviou'); return; }
  dano *= (CLASSES[alvo.classe].armadura || 1) * autor.md;
  const semDefesa = dano / (CLASSES[alvo.classe].armadura || 1) * (autor.elo > 0 && bonusDe(autor.classe) === 'dano' ? 1 + BONUS : 1);
  // escudo do Baluarte: golpe pela frente perde forca
  if (!como && alvo.classe === 'baluarte' && (autor.x - alvo.x) * alvo.dir > 0) dano *= 0.7;
  if (autor.furia > 0) dano *= 1.6; // Kyrion em furia
  if (autor.brabo > 0) dano *= CARTA.dano; // carta vermelha
  if (alvo.estado === 'canalizar') dano *= 0.7; // Gepeto canalizando
  if (alvo.protegido > 0) dano *= 0.65;
  else if (alvo.bencao > 0) dano *= 1 - PASSIVA.alvorada.escudo; // nao soma com o escudo cheio
  if (autor.elo > 0 && bonusDe(autor.classe) === 'dano') dano *= 1 + BONUS;
  if (alvo.elo > 0 && bonusDe(alvo.classe) === 'defesa') dano *= 1 - BONUS;
  if ((alvo.classe === 'cerne' || alvo.classe === 'abissal') && autor.classe === 'brasa') dano *= 1.6; // fogo
  if (!como && autor.classe === 'vulto' && (autor.x - alvo.x) * alvo.dir < 0) { dano *= 2; texto(s, alvo, 'costas!'); }
  if (alvo.aura > 0) dano *= 1 - PASSIVA.aura.defesa;
  if (alvo.classe === 'colosso') dano *= 1 - PASSIVA.casca * Math.max(0, 1 - alvo.vida / alvo.max);
  if (alvo.elo > 0) dano *= 1 - PASSIVA.abrigo;
  if (!como && autor.classe === 'nebula') { // passiva: fura a defesa e rouba vida
    if (dano < semDefesa) dano += (semDefesa - dano) * PASSIVA.nebula.fura;
  }
  const efetivo = Math.min(dano, alvo.vida);
  const credito = autor.dono === null ? autor : s.unidades[autor.dono]; // o que o controlado faz conta para o Gepeto
  credito.dano += efetivo; alvo.sofrido += efetivo;
  if (!como && autor.classe === 'kyrion') curarVida(autor, autor, efetivo * 0.15);
  alvo.toques[autor.id] = s.agora;
  alvo.vida -= dano;
  s.efeitos.push({ tipo: 'dano', x: alvo.x, y: alvo.y - 30, t: 0.5, valor: Math.round(dano), de: como, quem: alvo.id, autor: autor.id, lado: Math.sign(alvo.x - autor.x) || 1 });
  if (!como && autor.habs.has('vampiro')) curarVida(autor, autor, efetivo * 0.3);
  if (!como && autor.classe === 'nebula') curarVida(autor, autor, efetivo * PASSIVA.nebula.roubo);
  if (!como && alvo.habs.has('espinhos')) ferir(s, autor, efetivo * 0.17 / alvo.md, alvo, 'espinho');
  for (const k of Object.keys(DOT))
    if (!como && alvo.vida > 0 && autor.habs.has(k)) alvo.estados[k] = { t: DOT[k].dura, prox: 0.5, autor: autor.id, n: alvo.estados[k]?.n };
  if (alvo.vida > 0) return;
  alvo.estado = 'morto';
  // tiro de espingarda que mata estoura o corpo (so muda o desenho)
  alvo.estouro = autor.estado === 'agarrao' || !como && (autor.classe === 'espingarda' || autor.supersoco || autor.estocada) ? rumo(autor, alvo) : null; // agarrao do Colosso tambem estoura
  alvo.torrado = como === 'feixe' || como === 'trovao'; // raio da Brasa e trovao do Zeus: vira po
  alvo.t = RENASCE;
  alvo.mortes++;
  if (credito.time !== alvo.time) credito.abates++; // abate causado por confusao nao conta para ninguem
  const teto = PASSIVA.pilha[autor.classe];
  if (teto && autor.time !== alvo.time && autor.pilha < teto) {
    autor.pilha++;
    texto(s, autor, { estalo: '+ rapido', rebite: '+ torre', abissal: '+ fome' }[autor.classe]);
  }
  if (autor.classe === 'vulto' && autor.time !== alvo.time) autor.oculto = true; // matou, some de novo
  if (alvo.refem !== null) soltar(s, alvo);
  // assistencia: quem feriu o abatido, ou curou quem abateu, nos ultimos segundos
  const ajudou = new Set([...Object.entries(alvo.toques), ...Object.entries(autor.ajudas)]
    .filter(([, quando]) => s.agora - quando <= JANELA_ASSIST).map(([id]) => +id));
  ajudou.delete(autor.id);
  for (const id of ajudou) if (s.unidades[id].time === autor.time) s.unidades[id].assist++;
  alvo.toques = {}; alvo.ajudas = {};
  s.placar[1 - alvo.time]++;
  s.avisos.push({ autor: autor.id, alvo: alvo.id, t: 3 });
  if (s.morteSubita) s.vencedor = 1 - alvo.time;
}

// de que lado a unidade esta lutando agora (confusa, ataca o proprio time)
// lado em que o lutador esta lutando agora: quem o Gepeto controla troca de lado
const lado_ = u => u.dono === null ? u.time : 1 - u.time;
const ladoDe = u => u.confuso > 0 ? 1 - lado_(u) : lado_(u);
const FORA = ['engolido', 'agarrado', 'voo', 'salto', 'mergulho']; // nao da para acertar
// agarrao do Colosso: puxa o pe, quatro batidas alternando frente e costas, solta
const AGARRAO = { pega: 0.3, golpe: 0.46, fim: 0.25, vezes: 4, dano: 18, area: 50, areaDano: 10 };
AGARRAO.dura = AGARRAO.pega + AGARRAO.golpe * AGARRAO.vezes + AGARRAO.fim;
// angulo do refem em volta do Colosso: 0 deitado na frente, PI deitado atras; cada golpe acelera ate o chao
function anguloAgarrao(passou) {
  const t = passou - AGARRAO.pega, i = Math.floor(t / AGARRAO.golpe);
  if (t <= 0 || i >= AGARRAO.vezes) return 0;
  const k = (t / AGARRAO.golpe - i) ** 2.2;
  return Math.PI * (i % 2 ? 1 - k : k);
}
function agarrar(s, u, dt) {
  const v = s.unidades[u.pega], passou = AGARRAO.dura - (u.t -= dt);
  if (v.estado !== 'agarrado') { u.estado = 'livre'; u.pega = null; return; }
  const th = anguloAgarrao(passou);
  v.x = Math.max(16, Math.min(ARENA.w - 16, u.x + u.dir * Math.cos(th) * 40));
  v.y = u.y;
  const devidas = Math.max(0, Math.min(AGARRAO.vezes, Math.floor((passou - AGARRAO.pega) / AGARRAO.golpe)));
  while (u.batidas < devidas && v.estado === 'agarrado') {
    const lado = u.batidas++ % 2 ? 1 : -1; // primeiro atras, depois na frente
    u.ponto = { x: Math.max(16, Math.min(ARENA.w - 16, u.x + u.dir * lado * 40)), y: u.y };
    v.x = u.ponto.x;
    anel(s, u.ponto.x, u.y, 34, '150,120,80');
    s.tremor = Math.max(s.tremor || 0, 0.15);
    if (u.habs.has('terremoto'))
      for (const w of inimigos(s, u)) if (dist(u.ponto, w) < AGARRAO.area) ferir(s, w, AGARRAO.areaDano, u);
    ferir(s, v, AGARRAO.dano, u, 'preso');
  }
  if (u.t <= 0 || v.estado === 'morto') {
    if (v.estado === 'agarrado') Object.assign(v, { estado: 'livre', atordoado: 0.6, jogado: { vx: u.dir * 240, vy: 0, t: 0.3 } });
    Object.assign(u, { estado: 'livre', pega: null, espera: 0.3 });
  }
}
const inimigos = (s, u) => s.unidades.filter(v => v !== u && lado_(v) !== ladoDe(u) && v.estado !== 'morto' && !FORA.includes(v.estado));
const aliados = (s, u) => s.unidades.filter(v => v !== u && lado_(v) === lado_(u) && v.estado !== 'morto' && !FORA.includes(v.estado));

// ---------- IA: cada funcao joga do seu jeito ----------
const FUNCAO_IA = {
  baluarte: 'tanque', colosso: 'tanque', abissal: 'tanque', // linha de frente
  cerne: 'muralha', zeus: 'muralha',                       // tanque atirador: uma camada atras, sem fugir
  zenite: 'lutador', bigorna: 'lutador', nebula: 'lutador', yara: 'lutador', kyrion: 'lutador', murion: 'lutador',
  vulto: 'assassino', estalo: 'assassino',
  espingarda: 'atirador', rebite: 'atirador', prisma: 'mago', brasa: 'mago', sol: 'mago', nox: 'mago',
  geada: 'controle', colmeia: 'controle', gepeto: 'controle',
  aurora: 'suporte', mariposa: 'suporte', moon: 'suporte',
  carrasco: 'lutador', flecha: 'atirador', cartomante: 'atirador', relojoeiro: 'controle', maestro: 'suporte', jardineira: 'suporte',
};
const DE_PERTO = ['tanque', 'lutador', 'assassino'];
const RETAGUARDA = ['atirador', 'mago', 'controle', 'suporte'];
// a partir de que distancia a retaguarda se sente ameacada, e quanto fica atras da linha de frente
const PERIGO = { atirador: 85, mago: 95, controle: 100, suporte: 130 };
const CAMADA = { muralha: 40, atirador: 55, mago: 65, controle: 70, suporte: 115 };
const perigoDe = u => Math.min(PERIGO[FUNCAO_IA[u.classe]] || 0, CLASSES[u.classe].alcance * 0.65);

const maisPerto = (u, lista) => lista.reduce((m, v) => !m || dist(u, v) < dist(u, m) ? v : m, null);
const centro = lista => ({ x: lista.reduce((t, v) => t + v.x, 0) / lista.length, y: lista.reduce((t, v) => t + v.y, 0) / lista.length });
const linhaDeFrente = (s, u) => aliados(s, u).filter(v => ['tanque', 'muralha', 'lutador'].includes(FUNCAO_IA[v.classe]));
// o inimigo esta em cima de alguem da nossa retaguarda?
const invadindo = (s, u, v) => s.unidades.some(f => f !== u && lado_(f) === lado_(u) && f.estado !== 'morto'
  && RETAGUARDA.includes(FUNCAO_IA[f.classe]) && dist(f, v) < 100);

function escolherAlvo(s, u) {
  // Vulto invisivel nao pode ser escolhido (se so sobrar ele, a luta nao trava)
  const todos = inimigos(s, u), aVista = todos.filter(v => !v.oculto);
  const vivos = aVista.length ? aVista : todos;
  const papel = FUNCAO_IA[u.classe], alcance = CLASSES[u.classe].alcance;
  let melhor = null, nota = Infinity;
  for (const v of vivos) {
    const d = dist(u, v), noAlcance = d <= alcance, ferido = v.vida / v.max;
    let n;
    if (papel === 'assassino') { // caca o mais fraco, onde estiver
      n = d * 0.35 + v.vida * 1.4;
      if (FRAGEIS.includes(v.classe)) n -= 90;
      if (ferido < 0.35) n -= 80;
    } else if (papel === 'lutador') { // bate em quem estiver na frente
      n = d + v.vida * 0.12;
      if (ferido < 0.3) n -= 50;
    } else if (papel === 'tanque' || papel === 'muralha') { // segura quem entra na retaguarda
      n = d + v.vida * 0.15;
      if (invadindo(s, u, v)) n -= papel === 'tanque' ? 130 : 70;
      if (papel === 'muralha' && noAlcance) n -= 60;
    } else if (papel === 'controle') { // olha o campo todo: invasor primeiro, depois quem mais causa dano
      n = d * 0.45 + v.vida * 0.2 - v.dano * 0.12;
      if (invadindo(s, u, v)) n -= 120;
      if (noAlcance) n -= 70;
    } else { // atirador, mago, suporte: quem da para acertar de onde esta, comecando pelo mais ferido
      n = d * 0.5 + v.vida * 0.7;
      if (noAlcance) n -= 100;
      if (d < perigoDe(u) + 20) n -= 60;
    }
    if (!visaoLivre(u, v)) n += 60;
    if (u.classe === 'carrasco' && ferido <= EXECUCAO.limite) n -= 400; // pronto para o machado
    if (v.escudo > 0) n += 200;
    if (papel !== 'assassino' && TANQUES.includes(v.classe) && d < 70) n -= 40; // o tanque chama atencao
    if (u.alvo === v.id) n -= 30;
    if (n < nota) { nota = n; melhor = v; }
  }
  return melhor;
}

// Para onde fugir: o ponto a volta com os inimigos mais longe, sem se encurralar e perto de quem protege.
function refugio(s, u) {
  if (s.agora < u.rotaAte && u.rota) return u.rota;
  const ini = inimigos(s, u), guarda = maisPerto(u, linhaDeFrente(s, u)), passo = 90;
  let melhor = null, nota = -Infinity;
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    const p = { x: Math.max(16, Math.min(ARENA.w - 16, u.x + Math.cos(a) * passo)), y: Math.max(46, Math.min(ARENA.h - 8, u.y + Math.sin(a) * passo)) };
    let n = Math.min(260, ...ini.map(v => dist(p, v)));
    n -= (passo - dist(u, p)) * 1.2; // bateu na borda
    n -= (Math.max(0, 70 - Math.min(p.x - 16, ARENA.w - 16 - p.x)) + Math.max(0, 70 - Math.min(p.y - 46, ARENA.h - 8 - p.y))) * 0.6;
    if (guarda) n -= dist(p, guarda) * 0.12;
    if (n > nota) { nota = n; melhor = p; }
  }
  u.rota = { x: melhor.x - u.x, y: melhor.y - u.y };
  u.rotaAte = s.agora + 0.2;
  return u.rota;
}

// Lugar na formacao: atras da linha de frente, do lado oposto ao inimigo.
function posto(s, u) {
  const frente = linhaDeFrente(s, u), ini = inimigos(s, u);
  if (!frente.length || !ini.length) return null;
  const a = centro(frente), e = centro(ini), d = dist(a, e) || 1, k = CAMADA[FUNCAO_IA[u.classe]] || 50;
  return { x: Math.max(16, Math.min(ARENA.w - 16, a.x + (a.x - e.x) / d * k)), y: Math.max(46, Math.min(ARENA.h - 8, a.y + (a.y - e.y) / d * k)) };
}
const irPara = (s, u, p, vel, dt) => mover(s, u, p.x - u.x, p.y - u.y, vel, dt);

const RITMO = 1.12; // todo mundo anda 12% mais rapido
function mover(s, u, dx, dy, vel, dt) {
  if (u.preso > 0) return;
  vel *= RITMO;
  // afasta dos aliados e contorna obstaculos
  for (const v of s.unidades) {
    if (v === u || v.estado === 'morto') continue;
    const d = dist(u, v);
    if (d < 20 && d > 0) { dx += (u.x - v.x) / d * 0.8; dy += (u.y - v.y) / d * 0.8; }
  }
  const solidos = OBSTACULOS;
  for (const o of solidos) {
    const d = dist(u, o), perto = o.r + 20;
    if (d < perto && d > 0) {
      const nx = (u.x - o.x) / d, ny = (u.y - o.y) / d;
      const lado = (-ny * dx + nx * dy) >= 0 ? 1 : -1;
      const f = (perto - d) / 20;
      dx += -ny * lado * f * 1.6 + nx * f;
      dy += nx * lado * f * 1.6 + ny * f;
    }
  }
  const n = Math.hypot(dx, dy);
  if (n < 0.05) return;
  // a direcao muda aos poucos, sem tranco
  const k = Math.min(1, dt * 12);
  u.hx = (u.hx || 0) + (dx / n - (u.hx || 0)) * k;
  u.hy = (u.hy || 0) + (dy / n - (u.hy || 0)) * k;
  if (u.classe === 'yara') { // passiva: dispara quando vai na direcao de um inimigo ferido ou recuando
    const z = PASSIVA.cacada, m = Math.hypot(u.hx, u.hy) || 1;
    u.cacando = inimigos(s, u).some(v => {
      const x = v.x - u.x, y = v.y - u.y, d = Math.hypot(x, y);
      if (!d || d > z.alcance || (x * u.hx + y * u.hy) / (d * m) < 0.7 || FORA.includes(v.estado)) return false;
      return v.vida < v.max * z.ferido || s.agora - v.pisou < 0.15 && ((v.hx || 0) * x + (v.hy || 0) * y) / d > 0.4;
    });
    if (u.cacando) vel *= z.pressa;
  }
  u.pisou = s.agora;
  if (u.lento > 0) vel *= 0.55;
  u.x += u.hx * vel * u.mg * dt;
  u.y += u.hy * vel * u.mg * dt;
  for (const o of solidos) {
    const d = dist(u, o), min = o.r + 7;
    if (d < min && d > 0) { u.x = o.x + (u.x - o.x) / d * min; u.y = o.y + (u.y - o.y) / d * min; }
  }
  u.x = Math.max(16, Math.min(ARENA.w - 16, u.x));
  u.y = Math.max(46, Math.min(ARENA.h - 8, u.y));
  u.andando += dt * vel * u.mg * Math.hypot(u.hx, u.hy);
  if (u.classe === 'zenite') u.voado = Math.min(PASSIVA.embalo.voo, u.voado + dt * vel * u.mg * Math.hypot(u.hx, u.hy));
}

const RECARGA_DASH = 5;
function rolar(u, dx, dy) {
  const n = Math.hypot(dx, dy) || 1;
  let dash = RECARGA_DASH; // todo mundo tem dash, com a mesma recarga
  if (u.habs.has('dash')) { u.cargas--; dash = 0.5; }
  Object.assign(u, { estado: 'rolar', t: 0.35, rx: dx / n, ry: dy / n, dash });
}
const podeRolar = u => u.preso <= 0 && u.dash <= 0 && (!u.habs.has('dash') || u.cargas > 0);

// Angulo da mira em graus (negativo = para cima); o lado fica em u.dir.
function apontar(u, alvo) {
  const dx = alvo.x - u.x, dy = alvo.y - u.y;
  if (Math.abs(dx) > 4) u.dir = dx >= 0 ? 1 : -1;
  u.ang = Math.atan2(dy, Math.abs(dx)) * 180 / Math.PI;
}

// afasta `v` de `u` sem atravessar a borda
function empurrar(u, v, forca) {
  const d = dist(u, v) || 1;
  v.x = Math.max(16, Math.min(ARENA.w - 16, v.x + (v.x - u.x) / d * forca));
  v.y = Math.max(46, Math.min(ARENA.h - 8, v.y + (v.y - u.y) / d * forca));
}
const anel = (s, x, y, r, cor) => s.efeitos.push({ tipo: 'anel', x, y, r, cor, t: 0.4 });

function curar_(s, u, quem, valor, salto) {
  const entrou = curarVida(u, quem, valor);
  if (entrou <= 0) return;
  quem.ajudas[u.id] = s.agora;
  s.efeitos.push({ tipo: 'cura', x: quem.x, y: quem.y - 30, t: 0.5, valor: '+' + Math.round(entrou), salto });
}

// solta quem o Abissal engoliu
function soltar(s, u) {
  const v = s.unidades[u.refem];
  u.refem = null;
  if (!v || v.estado !== 'engolido') return;
  v.estado = 'livre';
  v.x = Math.max(16, Math.min(ARENA.w - 16, u.x + u.dir * 24));
  v.y = u.y;
  u.cuspindo = 0.4;
  anel(s, v.x, v.y - 8, 26, '150,226,110');
  ferir(s, v, 26, u);
  if (v.estado !== 'morto') v.jogado = { vx: u.dir * 230, vy: 0, t: 0.3 }; // cuspido para longe
}

function bala(s, u, alvo, tipo, vel, dano, extra = {}) {
  const a = Math.atan2(alvo.y - u.y, alvo.x - u.x) + (s.rng() - 0.5) * 0.1;
  s.balas.push({ tipo, autor: u.id, x: u.x + Math.cos(a) * 12, y: u.y + Math.sin(a) * 12,
    vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, t: (CLASSES[u.classe].alcance + 40) / vel, dano, ...extra });
}

// Prisma: cada raio marca; a terceira marca estoura
function marcarPrisma(s, v, autor) {
  if (v.estado === 'morto' || FORA.includes(v.estado) || v.escudo > 0) return;
  if (++v.marcas < PASSIVA.prisma.marcas) return;
  v.marcas = 0;
  texto(s, v, 'prisma!');
  anel(s, v.x, v.y - 18, 24, '190,90,240');
  ferir(s, v, PASSIVA.prisma.dano, autor, 'marca');
}

// Zeus: cada raio que acerta marca; no terceiro cai um trovao no alvo
function marcarZeus(s, v, autor) {
  if (v.estado === 'morto' || FORA.includes(v.estado) || v.escudo > 0) return;
  if (++v.estatica < PASSIVA.zeus.marcas) return;
  v.estatica = 0;
  cairTrovao(s, v, autor, PASSIVA.zeus.dano);
}

function cairTrovao(s, v, autor, base) {
  s.raios.push({ x0: v.x, y0: v.y, x1: v.x, y1: v.y, t: 0.9, cor: 'trovao' });
  const z = PASSIVA.zeus, dano = base * (autor.habs.has('olimpo') ? 1.35 : 1), x = v.x, y = v.y;
  ferir(s, v, dano, autor, 'trovao');
  for (const w of inimigos(s, autor)) // a onda de impacto usa a mesma oval do desenho no chao
    if (w !== v && Math.hypot(w.x - x, (w.y - y) / z.achata) < z.area) ferir(s, w, dano * z.parte, autor, 'trovao');
}

const asas = v => v.estados.sangue && v.corteAzul > 0 ? ASAS.bonus : 1;

// golpe comum de cada um
function golpear(s, u, alvo) {
  u.golpes = (u.golpes || 0) + 1; // a ficha pisca o icone do auto-ataque
  const c = CLASSES[u.classe];
  u.oculto = false; // atacou, aparece
  if (u.classe === 'cerne') {
    const prende = u.pod <= 0; // de tempos em tempos as raizes seguram
    if (prende) u.pod = c.pod;
    s.raizes.push({ autor: u.id, alvo: alvo.id, x0: u.x + u.dir * 10, y0: u.y, x: u.x + u.dir * 10, y: u.y, prende, t: 0 });
  } else if (u.classe === 'mariposa') {
    bala(s, u, alvo, 'po', 190, c.dano);
  } else if (u.classe === 'geada') {
    bala(s, u, alvo, 'gelo', 240, c.dano);
  } else if (u.classe === 'brasa') {
    bala(s, u, alvo, 'fogo', 200, c.dano, { raio: u.habs.has('inferno') ? 40 : 28 });
  } else if (u.classe === 'zeus') {
    bala(s, u, alvo, 'trovao', 340, c.dano);
  } else if (u.classe === 'rebite') {
    bala(s, u, alvo, 'canhao', 320, c.dano);
  } else if (u.classe === 'colmeia') {
    bala(s, u, alvo, 'abelha', 210, c.dano);
  } else if (u.classe === 'sol') {
    bala(s, u, alvo, 'chama', 230, c.dano);
  } else if (u.classe === 'gepeto') {
    bala(s, u, alvo, 'revolver', 340, c.dano);
  } else if (u.classe === 'moon') {
    // dois raios ao mesmo tempo; com o circulo cheio, este ataque da o triplo e gasta as almas
    const cheio = (u.almas || 0) >= LUAR.almas;
    const outro = inimigos(s, u).filter(v => v !== alvo && !v.oculto && v.escudo <= 0 && dist(u, v) < c.alcance + 10 && visaoLivre(u, v))
      .sort((a, b) => dist(u, a) - dist(u, b))[0];
    if (cheio) { u.almas = 0; texto(s, u, 'triplo!'); s.tremor = Math.max(s.tremor || 0, 0.3); }
    else if (alvo.escudo <= 0) { // um tiro que acerta colhe uma alma
      u.almas = (u.almas || 0) + 1;
      s.efeitos.push({ tipo: 'alma', x: alvo.x, y: alvo.y - 22, quem: u.id, t: 0.45, valor: '' });
    }
    for (const v of outro ? [alvo, outro] : [alvo]) {
      s.raios.push({ x0: u.x + u.dir * CAJADO.x, y0: u.y + CAJADO.y, x1: v.x, y1: v.y - 22, t: 0.24, cor: 'luar', forte: cheio });
      ferir(s, v, c.dano * (cheio ? LUAR.triplo : 1), u, cheio ? 'forte' : '');
    }
  } else if (u.classe === 'flecha') {
    bala(s, u, alvo, 'flecha', 380, c.dano, { mao: ARCO[faixaMira(u.ang)], dir: u.dir });
  } else if (u.classe === 'cartomante') {
    bala(s, u, alvo, 'naipe', 270, c.dano, { mao: PONTA_CARTA[faixaMira(u.ang)], dir: u.dir });
  } else if (u.classe === 'relojoeiro') { // um tiro agora, o da outra pistola logo depois
    bala(s, u, alvo, 'pistola', 340, c.dano, { mao: BOCA_PISTOLA[faixaMira(u.ang)][0], dir: u.dir });
    u.segundo = true;
  } else if (u.classe === 'maestro') {
    bala(s, u, alvo, 'nota', 220, c.dano, { mao: [12, -26], dir: u.dir });
  } else if (u.classe === 'jardineira') { // raio verde saindo da flor
    const [px, py] = PONTA_FLOR[faixaMira(u.ang)];
    s.raios.push({ x0: u.x + u.dir * px, y0: u.y + py, x1: alvo.x, y1: alvo.y - 22, t: 0.24, cor: 'flor' });
    ferir(s, alvo, c.dano, u);
  } else if (u.classe === 'nox') {
    bala(s, u, alvo, 'eco', 240, c.dano);
  } else if (u.classe === 'prisma') {
    // o raio acerta na hora e se divide para os vizinhos
    s.raios.push({ x0: u.x + u.dir * 17, y0: u.y - 54, x1: alvo.x, y1: alvo.y - 22, t: 0.25, cor: 'prisma', quem: u.id }); // sai do cristal do cajado
    ferir(s, alvo, c.dano, u);
    marcarPrisma(s, alvo, u);
    inimigos(s, u).filter(v => v !== alvo && dist(v, alvo) < 90).sort((a, b) => dist(a, alvo) - dist(b, alvo))
      .slice(0, u.habs.has('refracao') ? 3 : 2).forEach((v, i) => {
        s.raios.push({ x0: alvo.x, y0: alvo.y - 22, x1: v.x, y1: v.y - 22, t: 0.25, cor: 'prisma' });
        ferir(s, v, c.dano * 0.6, u);
        marcarPrisma(s, v, u);
      });
  } else if (u.classe === 'espingarda') {
    // cone curto, dano cai com a distancia
    u.municao--;
    // passiva: conta os tiros seguidos no mesmo alvo; o quarto sai reforcado
    if (u.naMira !== alvo.id) { u.naMira = alvo.id; u.seguidos = 0; }
    const forte = u.seguidos >= PASSIVA.certeiro.seguidos;
    u.seguidos = forte ? 0 : u.seguidos + 1;
    if (forte) { texto(s, u, 'certeiro!'); s.tremor = Math.max(s.tremor || 0, 0.4); }
    const mira = Math.atan2(alvo.y - u.y, alvo.x - u.x);
    for (const v of inimigos(s, u)) {
      const d = dist(u, v);
      let desvio = Math.atan2(v.y - u.y, v.x - u.x) - mira;
      desvio = Math.atan2(Math.sin(desvio), Math.cos(desvio));
      if (d < c.alcance + 30 && Math.abs(desvio) < 0.3 && visaoLivre(u, v))
        ferir(s, v, c.dano * (d < 40 ? 1 : Math.max(0.35, 1 - (d - 40) / 90)) * (forte && v === alvo ? PASSIVA.certeiro.dano : 1), u);
    }
  } else if (u.classe === 'murion') {
    if (dist(u, alvo) >= c.alcance + 10) return;
    const azul = u.maca; // a espada desta batida
    ferir(s, alvo, c.dano * asas(alvo), u);
    if (alvo.estado === 'morto' || alvo.escudo > 0) return;
    if (azul) { alvo.lento = Math.max(alvo.lento, ASAS.lento); alvo.corteAzul = ASAS.lento; }
    else alvo.estados.sangue = { t: DOT.sangue.dura, prox: alvo.estados.sangue?.prox ?? 0.5, autor: u.id };
  } else if (dist(u, alvo) < c.alcance + 10) {
    const forte = u.forte; // Bigorna com o golpe carregado pelo martelo
    const embalo = u.classe === 'zenite' ? u.voado / PASSIVA.embalo.voo : 0;
    u.voado = 0;
    if (embalo > 0.5) { texto(s, u, 'embalo!'); anel(s, alvo.x, alvo.y - 18, 14 + 14 * embalo, '255,235,150'); }
    ferir(s, alvo, c.dano * (1 + PASSIVA.embalo.dano * embalo), u);
    if (forte) {
      u.forte = false;
      ferir(s, alvo, c.dano * (PASSIVA.bigorna.dano - 1), u, 'forte');
      texto(s, alvo, 'porrada!');
      const r = rumo(u, alvo);
      if (alvo.estado !== 'morto') Object.assign(alvo, { jogado: { vx: r.x * 260, vy: r.y * 260, t: 0.3 }, estado: 'livre' });
    }
  }
}

// Moon: cada ataque colhe uma alma (cheio, o proximo da o triplo); o especial o joga num outro canto
const CAJADO = { x: 27, y: -31 }; // ponta do cajado do Moon no quadro do disparo
const LUAR = { almas: 5, triplo: 3, dura: 0.8, margem: 40 };

// poderes: devolve true quando usou (o tempo de recarga comeca de novo)
const RITUAL = 1.7; // Kyrion cravando a katana
const CONTROLE = 12; // segundos que o Gepeto segura um inimigo
// o Nox so rouba o que consegue fazer: fora os que pedem o corpo ou a arma do dono (boca, martelo, lanca, katana, cano, lamina, bracos)
const ROUBAVEIS = ['yara', 'colosso', 'nebula', 'vulto', 'aurora', 'zeus', 'zenite', 'mariposa', 'baluarte', 'estalo', 'rebite', 'prisma', 'brasa', 'geada', 'colmeia', 'sol', 'gepeto', 'flecha', 'cartomante', 'relojoeiro', 'maestro', 'jardineira'];
const VOADORES = ['aurora', 'zeus', 'zenite', 'mariposa']; // com um destes guardado o Nox ja sai voando

// Murion: dispara para o alto e cai de ponta, com as duas espadas, no inimigo escolhido
const TALHO = { sobe: 0.6, cai: 0.3, fica: 0.6, alcance: 320, dano: 2, area: 0.5, raio: 90 };

// gesto de especial: o heroi para e a animacao corre; o efeito sai no meio
function gesto(u, nome, alvo, extra = {}) {
  Object.assign(u, { estado: 'especial', gesto: nome, t: GESTO[nome], dura: GESTO[nome], passo: 0, mirado: alvo ? alvo.id : null, jogado: null, ...extra });
  if (alvo && alvo !== u) u.dir = alvo.x >= u.x ? 1 : -1;
}

const PODERES = {
  // Carrasco: quem chega a 10% de vida ao alcance do machado morre na hora, e explode
  carrasco(s, u) {
    const v = inimigos(s, u).filter(v => v.vida <= v.max * EXECUCAO.limite && v.escudo <= 0 && !v.oculto && dist(u, v) <= EXECUCAO.alcance)
      .sort((a, b) => dist(u, a) - dist(u, b))[0];
    if (!v) return false;
    v.atordoado = Math.max(v.atordoado, GESTO.executar * EXECUCAO.golpe);
    gesto(u, 'executar', v);
    texto(s, v, 'sentenciado!');
    return true;
  },
  flecha(s, u, alvo) {
    if (dist(u, alvo) > CLASSES.flecha.alcance || !visaoLivre(u, alvo)) return false;
    gesto(u, 'rajada', alvo);
    apontar(u, alvo);
    texto(s, u, '5 flechas!');
    return true;
  },
  cartomante(s, u, alvo) {
    if (dist(u, alvo) > 240) return false;
    const carta = CARTAS[Math.floor(s.rng() * CARTAS.length)];
    gesto(u, 'cartada', alvo, { carta });
    texto(s, u, 'carta ' + carta + '!');
    return true;
  },
  relojoeiro(s, u, alvo) {
    if (dist(u, alvo) > 210) return false;
    gesto(u, 'relogio', alvo);
    return true;
  },
  maestro(s, u) {
    if (!inimigos(s, u).some(v => dist(u, v) < 280)) return false;
    gesto(u, 'tocar', null);
    texto(s, u, 'allegro!');
    return true;
  },
  jardineira(s, u, alvo) {
    if (dist(u, alvo) > 260) return false;
    gesto(u, 'plantar', alvo);
    return true;
  },
  murion(s, u) {
    const v = inimigos(s, u).filter(x => !x.oculto && x.escudo <= 0 && x.refem === null && dist(u, x) < TALHO.alcance)
      .sort((a, b) => a.vida - b.vida)[0]; // o mais perto de cair
    if (!v) return false;
    Object.assign(u, { estado: 'salto', t: TALHO.sobe, mirado: v.id, jogado: null, dir: v.x >= u.x ? 1 : -1 });
    texto(s, u, 'asas!');
    return true;
  },
  moon(s, u) {
    // um dos tres cantos em que ele nao esta, no sorteio
    const m = LUAR.margem, atual = (u.x > ARENA.w / 2 ? 1 : 0) + (u.y > ARENA.h / 2 ? 2 : 0);
    const livres = [0, 1, 2, 3].filter(k => k !== atual), k = livres[Math.floor(s.rng() * livres.length)];
    const canto = { x: k % 2 ? ARENA.w - m : m, y: k > 1 ? ARENA.h - m : m };
    Object.assign(u, { estado: 'teleporte', t: LUAR.dura, destino: canto, pulou: false, jogado: null });
    u.luar = LUAR.dura;
    texto(s, u, 'luar!');
    return true;
  },
  // Nox: carrega, rouba o especial de um inimigo, usa quando der e volta a carregar
  nox(s, u, alvo) {
    if (!u.copia) {
      const v = inimigos(s, u).filter(x => ROUBAVEIS.includes(x.classe) && !x.oculto && dist(u, x) < 240)
        .sort((a, b) => dist(u, a) - dist(u, b))[0];
      if (!v) return false;
      u.copia = v.classe; u.pod = 0.8; u.dir = v.x >= u.x ? 1 : -1;
      s.raios.push({ x0: v.x, y0: v.y - 22, x1: u.x, y1: u.y - 22, t: 0.45, cor: 2 });
      anel(s, v.x, v.y - 12, 24, '146,112,242');
      texto(s, u, 'roubou!');
      return true;
    }
    if (!PODERES[u.copia](s, u, alvo)) return false;
    u.copia = null; u.pod = CLASSES.nox.pod;
    return true;
  },
  kyrion(s, u, alvo) {
    if (dist(u, alvo) > 100) return false;
    u.vida = Math.max(1, u.vida * 0.85);
    Object.assign(u, { estado: 'sangrar', t: RITUAL, furia: RITUAL + 10 }); // 10s de furia depois de puxar a lamina
    texto(s, u, 'sangue!');
    anel(s, u.x, u.y, 34, '220,50,40');
    return true;
  },
  gepeto(s, u) {
    const soltos = inimigos(s, u).filter(v => v.dono === null);
    if (soltos.length < 2) return false; // o controlado precisa de em quem bater
    const v = soltos.filter(v => dist(u, v) < 260 && !v.oculto && v.escudo <= 0 && v.refem === null && v.estado !== 'agarrao' && v.estado !== 'canalizar')
      .sort((a, b) => b.dano - a.dano || b.vida - a.vida)[0];
    if (!v) return false;
    Object.assign(v, { dono: u.id, alvo: null, estado: 'livre', elos: [], raioEm: null });
    Object.assign(u, { estado: 'canalizar', t: CONTROLE, presa: v.id, dir: v.x >= u.x ? 1 : -1 });
    s.fios.push({ autor: u.id, alvo: v.id, nasceu: s.agora, soltou: null });
    texto(s, v, 'controlado!');
    return true;
  },
  // Yara: arremessa a lanca presa no cipo
  yara(s, u, alvo) {
    const z = PASSIVA.cipo, d = dist(u, alvo);
    if (d < z.minimo || d > z.alcance || alvo.escudo > 0 || FORA.includes(alvo.estado) || !visaoLivre(u, alvo)) return false;
    Object.assign(u, { estado: 'lancar', t: z.prepara, jogado: null, dir: alvo.x >= u.x ? 1 : -1,
      lanca: { alvo: alvo.id, fase: 'mira', x: u.x, y: u.y, t: 0 } });
    return true;
  },
  // Nebula: so crava com um inimigo perto o bastante para o campo pegar
  nebula(s, u) {
    const z = PASSIVA.gravidade;
    if (!inimigos(s, u).some(v => !FORA.includes(v.estado) && v.escudo <= 0 && dist(u, v) < z.raio * 0.8)) return false;
    Object.assign(u, { estado: 'cravar', t: z.erguer + z.cravar + z.dura, campo: false, jogado: null });
    return true;
  },
  // Atirador: descarrega os dois canos num cone largo, empurra e e jogado para tras ja recarregado
  espingarda(s, u, alvo) {
    const z = PASSIVA.cano;
    if (dist(u, alvo) > z.alcance - 20 || !visaoLivre(u, alvo)) return false;
    const mira = Math.atan2(alvo.y - u.y, alvo.x - u.x);
    for (const v of inimigos(s, u)) {
      const d = dist(u, v);
      let desvio = Math.atan2(v.y - u.y, v.x - u.x) - mira;
      desvio = Math.atan2(Math.sin(desvio), Math.cos(desvio));
      if (d > z.alcance || Math.abs(desvio) > z.abre || !visaoLivre(u, v)) continue;
      ferir(s, v, CLASSES.espingarda.dano * z.dano * Math.max(0.45, 1 - Math.max(0, d - 40) / 110), u);
      if (v.estado !== 'morto' && !FORA.includes(v.estado) && v.escudo <= 0)
        Object.assign(v, { jogado: { vx: Math.cos(mira) * 260, vy: Math.sin(mira) * 260, t: 0.3 }, estado: 'livre' });
    }
    s.raios.push({ x0: u.x, y0: u.y, x1: u.x + Math.cos(mira) * z.alcance, y1: u.y + Math.sin(mira) * z.alcance, abre: z.abre, t: 0.35, cor: 'chumbo' });
    s.tremor = 1;
    Object.assign(u, { estado: 'cano', t: 0.4, ang: mira * 180 / Math.PI, rx: -Math.cos(mira), ry: -Math.sin(mira), dir: alvo.x >= u.x ? 1 : -1 });
    u.ang = Math.atan2(alvo.y - u.y, Math.abs(alvo.x - u.x)) * 180 / Math.PI;
    return true;
  },
  // Aurora: clarao que liga raios a todo o time, cura e protege
  aurora(s, u) {
    const time = [u, ...aliados(s, u).filter(v => v !== u)].filter(v => v.estado !== 'morto' && !FORA.includes(v.estado));
    if (!time.some(v => v.vida < v.max * 0.8)) return false;
    Object.assign(u, { estado: 'alvorada', t: PASSIVA.alvorada.dura, pulso: 0.5, abencoados: time.map(v => v.id), elos: [], raioEm: null });
    return true;
  },
  // Zeus: tempestade, os trovoes caem um atras do outro
  zeus(s, u) {
    if (!inimigos(s, u).some(v => !FORA.includes(v.estado) && v.escudo <= 0)) return false;
    Object.assign(u, { estado: 'tempestade', t: PASSIVA.tempestade.dura, pulso: 0.45, vez: 0 });
    return true;
  },
  baluarte(s, u) {
    const perto = aliados(s, u).filter(v => dist(u, v) < 80);
    if (!inimigos(s, u).some(v => dist(u, v) < 120)) return false;
    for (const v of [u, ...perto]) v.protegido = 3;
    anel(s, u.x, u.y, 70, '240,190,70');
    return true;
  },
  colosso(s, u) {
    const presa = inimigos(s, u).filter(v => dist(u, v) < 48 && v.escudo <= 0 && v.refem === null && v.estado !== 'agarrao')
      .sort((a, b) => dist(u, a) - dist(u, b))[0];
    if (!presa) return false;
    Object.assign(presa, { estado: 'agarrado', jogado: null, elos: [], raioEm: null });
    Object.assign(u, { estado: 'agarrao', t: AGARRAO.dura, pega: presa.id, batidas: 0, ponto: null, atordoado: 0, jogado: null, dir: presa.x >= u.x ? 1 : -1 });
    return true;
  },
  abissal(s, u) {
    const presa = inimigos(s, u).find(v => dist(u, v) < 42 && v.escudo <= 0 && v.refem === null && v.estado !== 'agarrao');
    if (!presa) return false;
    Object.assign(presa, { estado: 'engolido', engole: 1.8 + PASSIVA.barriga.tempo * u.pilha, digere: 0.5 });
    presa.engoleTotal = presa.engole;
    u.refem = presa.id;
    Object.assign(u, { estado: 'engolir', t: BOTE, dir: presa.x >= u.x ? 1 : -1 });
    if (u.habs.has('faminto')) u.pod = -3;
    anel(s, u.x, u.y, 34, '112,76,148');
    return true;
  },
  zenite(s, u, alvo) {
    const d = dist(u, alvo);
    if (d < 60 || d > 260) return false;
    Object.assign(u, { estado: 'carregar', t: 0.45, mirado: alvo.id, dir: alvo.x >= u.x ? 1 : -1 });
    return true;
  },
  bigorna(s, u, alvo) {
    const d = dist(u, alvo);
    if (d < 45 || d > 170 || !visaoLivre(u, alvo)) return false;
    Object.assign(u, { estado: 'arremesso', t: 0.65, mirado: alvo.id, dir: alvo.x >= u.x ? 1 : -1 });
    return true;
  },
  vulto(s, u, alvo) {
    const d = dist(u, alvo);
    if (d < 55 || d > 220) return false;
    Object.assign(u, { estado: 'investida', t: 0.18, voa: { x0: u.x, y0: u.y, alvo: alvo.id } });
    return true;
  },
  estalo(s, u, alvo) { // corrente de socos: passa por todos os inimigos, cada soco mais forte que o anterior
    if (dist(u, alvo) > 230) return false;
    const fila = [alvo];
    let resto = inimigos(s, u).filter(v => v !== alvo && !FORA.includes(v.estado));
    while (resto.length) { // sempre pula para o mais perto de onde estiver
      const de = fila[fila.length - 1], prox = resto.reduce((a, b) => dist(de, b) < dist(de, a) ? b : a);
      fila.push(prox);
      resto = resto.filter(v => v !== prox);
    }
    Object.assign(u, { estado: 'combo', combo: { fila: fila.map(v => v.id), n: 0, fase: 'vai', x0: u.x, y0: u.y }, t: COMBO.vai });
    if (u.habs.has('tempestade')) u.pod = 6;
    return true;
  },
  rebite(s, u, alvo) {
    if (dist(u, alvo) > 200) return false;
    s.torretas = s.torretas.filter(t => t.autor !== u.id);
    const melhor = u.habs.has('torre2');
    s.torretas.push({ autor: u.id, x: u.x - u.dir * 6, y: u.y + 6, t: melhor ? 11 : 8, prox: 0.4, ritmo: melhor ? 0.6 : 0.85, nasceu: s.agora, ang: u.dir > 0 ? 0 : Math.PI, tiros: 0 });
    return true;
  },
  // Prisma: o raio salta de um inimigo para o mais perto dele ate pegar todos, a qualquer distancia
  prisma(s, u) {
    const faltam = inimigos(s, u).filter(v => !FORA.includes(v.estado));
    if (!faltam.length) return false;
    let de = { x: u.x + u.dir * 16, y: u.y };
    anel(s, u.x, u.y, 30, '190,90,240');
    for (let i = 0; faltam.length; i++) {
      faltam.sort((a, b) => dist(de, a) - dist(de, b));
      const v = faltam.shift();
      if (i === 0) u.dir = v.x >= u.x ? 1 : -1;
      s.raios.push({ x0: de.x, y0: de.y - (i ? 22 : 54), x1: v.x, y1: v.y - 22, t: 0.5, cor: 'prisma', forte: true, quem: i ? undefined : u.id });
      ferir(s, v, CLASSES.prisma.dano * (u.habs.has('refracao') ? 1.8 : 1.5) * PASSIVA.prisma.salto ** i, u);
      de = v;
    }
    u.espera = CLASSES.prisma.espera;
    return true;
  },
  brasa(s, u, alvo) {
    if (dist(u, alvo) > FEIXE.alcance - 40 || !visaoLivre(u, alvo)) return false;
    Object.assign(u, { estado: 'concentrar', t: FEIXE.carga, pulso: 0, mirado: alvo.id,
      ang: Math.atan2(alvo.y - u.y, alvo.x - u.x), dir: alvo.x >= u.x ? 1 : -1 });
    return true;
  },
  geada(s, u) {
    const alvo = inimigos(s, u).filter(v => dist(u, v) <= 200 && visaoLivre(u, v) && !(v.gelado > 0) && !v.oculto && v.escudo <= 0)
      .sort((a, b) => invadindo(s, u, b) - invadindo(s, u, a) || b.dano - a.dano)[0];
    if (!alvo) return false;
    Object.assign(u, { estado: 'gelar', t: BOLA.carga + BOLA.solta, mirado: alvo.id, jogou: false, dir: alvo.x >= u.x ? 1 : -1 });
    return true;
  },
  colmeia(s, u, alvo) {
    if (dist(u, alvo) > ENXAME.alcance || !visaoLivre(u, alvo)) return false;
    s.enxames.push({ autor: u.id, alvo: alvo.id, x: u.x + u.dir * 10, y: u.y, n: ENXAME.abelhas + (u.habs.has('rainha') ? 3 : 0), prox: 0.3,
      cansa: ENXAME.cansa, golpes: alvo.golpes || 0, grudou: false });
    u.dir = alvo.x >= u.x ? 1 : -1;
    return true;
  },
  sol(s, u, alvo) {
    if (dist(u, alvo) > CHAMA.alcance) return false;
    s.chamas.push({ autor: u.id, x: alvo.x, y: alvo.y, t: CHAMA.dura * (u.habs.has('solar') ? 1.4 : 1), prox: 0.2, r: CHAMA.raio });
    u.dir = alvo.x >= u.x ? 1 : -1;
    anel(s, alvo.x, alvo.y, CHAMA.raio, '255,150,40');
    return true;
  },
  mariposa(s, u) {
    const vitima = inimigos(s, u).filter(v => dist(u, v) < 140 && v.escudo <= 0 && v.confuso <= 0)
      .sort((a, b) => b.dano - a.dano)[0];
    if (!vitima) return false;
    Object.assign(vitima, { confuso: (u.habs.has('hipnose') ? 3.8 : 2.6) * (u.elo > 0 ? 1 + BONUS : 1), alvo: null, estado: 'livre' });
    anel(s, vitima.x, vitima.y, 26, '190,150,230');
    return true;
  },
};

function agir(s, u, dt) {
  const c = CLASSES[u.classe];
  u.espera -= dt; u.escudo -= dt; u.dash -= dt; u.pod -= dt; u.aura -= dt;
  if (u.classe === 'baluarte' && u.estado !== 'morto' && u.estado !== 'engolido')
    for (const v of aliados(s, u)) if (v !== u && dist(u, v) < PASSIVA.aura.raio) v.aura = 0.1;
  if (u.estado === 'morto') {
    u.elos = []; u.raioEm = null;
    u.t -= dt;
    if (u.t <= 0) nascer(u, s.rng);
    return;
  }
  for (const k of ['atordoado', 'lento', 'confuso', 'protegido', 'bencao', 'preso', 'cipos', 'elo', 'gelado', 'friagem', 'cuspindo', 'furia', 'recuo', 'luar', 'corteAzul', 'ritmo', 'brabo', 'tempo']) if (u[k] > 0) u[k] -= dt;
  // Nox voa enquanto guarda um especial de voo e ate terminar de usar
  if (u.classe === 'nox') u.noAr = VOADORES.includes(u.copia) || (u.noAr && !['livre', 'mirar', 'atacar', 'rolar'].includes(u.estado));
  if (u.estado === 'teleporte') { // no meio da animacao ele some e aparece no canto
    u.t -= dt;
    if (!u.pulou && u.t <= LUAR.dura / 2) {
      u.pulou = true;
      u.x = u.destino.x; u.y = u.destino.y;
      u.dir = u.x < ARENA.w / 2 ? 1 : -1; // aparece virado para o meio da arena
    }
    if (u.t <= 0) u.estado = 'livre';
    return;
  }
  if (u.estado === 'sangrar') { if ((u.t -= dt) <= 0) u.estado = 'livre'; return; }
  if (u.estado === 'canalizar') return; // parado no ar; quem solta os fios e o passo
  for (const [k, e] of Object.entries(u.estados)) {
    e.t -= dt; e.prox -= dt;
    if (e.prox <= 0) { e.prox += 0.5; ferir(s, u, DOT[k].dps * 0.5 * (e.n || 1), s.unidades[e.autor], 'dot'); }
    if (u.estado === 'morto') return;
    if (e.t <= 0) delete u.estados[k];
  }
  if (u.estado === 'engolido') { // quem manda o tempo e o proprio refem
    const barriga = s.unidades.find(v => v.refem === u.id);
    if (barriga && (u.digere -= dt) <= 0) { // digestao: dano enquanto esta dentro
      u.digere += 0.5;
      ferir(s, u, (PASSIVA.barriga.dps + PASSIVA.barriga.extra * barriga.pilha) * 0.5, barriga, 'preso');
      if (u.estado === 'morto') { barriga.refem = null; return; }
    }
    if ((u.engole -= dt) <= 0) {
      const dono = s.unidades.find(v => v.refem === u.id);
      if (dono) soltar(s, dono); else u.estado = 'livre';
    }
    return;
  }
  if (u.estado === 'agarrado') { // quem manda e quem segura; se ele sumiu, solta
    if (!s.unidades.some(d => d.estado === 'agarrao' && d.pega === u.id)) u.estado = 'livre';
    return;
  }
  if (u.estado === 'agarrao') { agarrar(s, u, dt); return; } // nada interrompe no meio do golpe
  if (u.habs.has('regen')) u.vida = Math.min(u.max, u.vida + 1.5 * dt);
  if (u.cargas < 2 && (u.recarregaDash += dt) >= RECARGA_DASH) { u.cargas++; u.recarregaDash = 0; }
  if (u.jogado) { // arrastado pelo soco: desliza freando ate parar ou bater numa pedra
    const j = u.jogado, freio = Math.max(0, j.t / 0.4);
    const x = Math.max(16, Math.min(ARENA.w - 16, u.x + j.vx * freio * dt));
    const y = Math.max(46, Math.min(ARENA.h - 8, u.y + j.vy * freio * dt));
    if (OBSTACULOS.some(o => dist({ x, y }, o) < o.r + 6)) j.t = 0;
    else { u.x = x; u.y = y; j.t -= dt; }
    if (j.t <= 0) u.jogado = null;
    return;
  }
  if (u.atordoado > 0) { u.elos = []; u.raioEm = null; return; }
  if (u.classe === 'abissal' && (u.baba = (u.baba || 0) - dt) <= 0) { // rastro de gosma
    u.baba = 0.7;
    s.pocas.push({ autor: u.id, x: u.x, y: u.y, t: 3.5, r: 20 });
  }
  if (u.estado === 'especial') {
    u.t -= dt;
    const p = 1 - u.t / u.dura;
    let na = u.mirado === null ? null : s.unidades[u.mirado];
    const caiu = !na || na.estado === 'morto' || FORA.includes(na.estado) || na.oculto;
    if (u.gesto === 'executar') {
      if (!u.passo && p >= EXECUCAO.golpe) {
        u.passo = 1;
        if (!caiu && dist(u, na) <= EXECUCAO.alcance + 20) {
          ferir(s, na, na.max * 20, u, 'forte');
          if (na.estado === 'morto') { na.estouro = rumo(u, na); s.efeitos.push({ tipo: 'boom', x: na.x, y: na.y - 20, t: 0.8, valor: '' }); anel(s, na.x, na.y - 14, 34, '230,60,50'); s.tremor = Math.max(s.tremor || 0, 0.7); }
        }
      }
    } else if (u.gesto === 'rajada') {
      if (caiu) { na = maisPerto(u, inimigos(s, u).filter(v => !v.oculto)); u.mirado = na ? na.id : null; }
      if (na) {
        apontar(u, na);
        while (u.passo < 5 && p >= 0.165 + u.passo * 0.14) {
          u.passo++;
          bala(s, u, na, 'flecha', 420, CLASSES.flecha.dano * 1.3, { t: 0.75, mao: ARCO[faixaMira(u.ang)], dir: u.dir });
        }
      }
    } else if (u.gesto === 'cartada') {
      if (!u.passo && p >= 0.56) {
        u.passo = 1;
        if (u.carta === 'roxa') {
          if (caiu) na = maisPerto(u, inimigos(s, u).filter(v => !v.oculto));
          if (na) {
            s.raios.push({ x0: u.x + u.dir * 16, y0: u.y - 40, x1: na.x, y1: na.y - 24, t: 0.35, cor: 'roxa' });
            ferir(s, na, CLASSES.cartomante.dano, u);
            if (na.estado !== 'morto' && na.escudo <= 0) { Object.assign(na, { atordoado: CARTA.para, preso: CARTA.para, estado: 'livre', jogado: null }); texto(s, na, 'paralisado!'); }
          }
        } else for (const v of [u, ...aliados(s, u).filter(v => dist(u, v) < CARTA.area)]) {
          if (u.carta === 'verde') curar_(s, u, v, v.max * CARTA.cura);
          if (u.carta === 'amarela') Object.assign(v, { ritmo: CARTA.dura, ritmoForca: CARTA.pressa });
          if (u.carta === 'vermelha') v.brabo = CARTA.dura;
          if (v !== u) v.ajudas[u.id] = s.agora;
          anel(s, v.x, v.y - 12, 18, { verde: '90,220,110', amarela: '250,210,60', vermelha: '240,80,60' }[u.carta]);
        }
      }
    } else if (u.gesto === 'relogio') {
      if (!u.passo && p >= RELOGIO.solta && na) {
        u.passo = 1;
        s.relogios.push({ autor: u.id, x: na.x, y: na.y, idade: 0, estourou: false });
      }
    } else if (u.gesto === 'tocar') {
      if (!u.passo && p >= 0.35) {
        u.passo = 1;
        for (const v of [u, ...aliados(s, u).filter(v => dist(u, v) < MUSICA.area)]) {
          Object.assign(v, { ritmo: MUSICA.dura, ritmoForca: MUSICA.pressa });
          if (v !== u) v.ajudas[u.id] = s.agora;
        }
        anel(s, u.x, u.y, MUSICA.area, '250,210,60');
      }
    } else if (u.gesto === 'plantar') {
      if (!u.passo && p >= 0.55) {
        u.passo = 1;
        const planta = (tipo, x, y) => { // wx, wy guardam o lugar no chao: a tela usa para deitar a area
          const px = Math.max(24, Math.min(ARENA.w - 24, x)), py = Math.max(54, Math.min(ARENA.h - 12, y));
          s.plantas.push({ autor: u.id, tipo, idade: 0, prox: 0.3, x: px, y: py, wx: px, wy: py });
        };
        const ferido = [u, ...aliados(s, u)].sort((a, b) => a.vida / a.max - b.vida / b.max)[0];
        planta('cura', ferido.x, ferido.y + 4);
        const perto = maisPerto(u, inimigos(s, u));
        if (perto) planta('veneno', perto.x, perto.y + 4);
        const minhas = s.plantas.filter(q => q.autor === u.id);
        for (const velha of minhas.slice(0, Math.max(0, minhas.length - PLANTA.maximo))) velha.idade = PLANTA.dura;
      }
    }
    if (u.t <= 0) { u.estado = 'livre'; u.gesto = null; u.espera = 0.25; u.pod = CLASSES[u.classe].pod; }
    return;
  }
  if (u.estado === 'combo') { combo(s, u, dt); return; }
  if (u.estado === 'investida') { // corre ate as costas do alvo
    u.t -= dt;
    const preso = s.unidades[u.voa.alvo], p = Math.min(1, 1 - u.t / 0.18), k = p * p * (3 - 2 * p);
    const fx = Math.max(16, Math.min(ARENA.w - 16, preso.x - preso.dir * 20));
    const curva = Math.sin(Math.PI * k) * 26; // contorna o alvo por um lado
    u.x = u.voa.x0 + (fx - u.voa.x0) * k;
    u.y = Math.max(46, Math.min(ARENA.h - 8, u.voa.y0 + (preso.y - u.voa.y0) * k - curva));
    if (u.t > 0) return;
    Object.assign(u, { estado: 'livre', dir: preso.x >= u.x ? 1 : -1, espera: 0 });
    return;
  }
  if (u.estado === 'arremesso') { // pega impulso, solta o martelo e termina o movimento
    u.t -= dt;
    const na = s.unidades[u.mirado];
    if (!u.sem) {
      if (na.estado !== 'morto') u.dir = na.x >= u.x ? 1 : -1;
      if (u.t <= 0.2) {
        const a = Math.atan2(na.y - u.y, na.x - u.x);
        u.sem = true;
        s.martelos.push({ autor: u.id, x: u.x, y: u.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, ida: 0.55, feridos: [] });
      }
    }
    if (u.t <= 0) u.estado = 'livre';
    return;
  }
  if (u.estado === 'concentrar') { // bracos para tras juntando fogo, ainda mirando
    u.t -= dt;
    const na = s.unidades[u.mirado];
    if (na.estado !== 'morto' && !FORA.includes(na.estado)) u.ang = Math.atan2(na.y - u.y, na.x - u.x);
    u.dir = Math.cos(u.ang) >= 0 ? 1 : -1;
    if (u.t <= 0) {
      u.estado = 'raio';
      u.t = u.dura = FEIXE.dura * (u.habs.has('inferno') ? 1.4 : 1);
      u.pulso = FEIXE.chega; // o dano comeca quando o raio chega
    }
    return;
  }
  if (u.estado === 'raio') { // parado, preso no inimigo escolhido
    u.t -= dt;
    let na = s.unidades[u.mirado];
    if (na.estado === 'morto' || FORA.includes(na.estado) || na.oculto) { // sumiu: passa para o mais perto
      na = inimigos(s, u).filter(v => !v.oculto && dist(u, v) < FEIXE.alcance).sort((a, b) => dist(u, a) - dist(u, b))[0];
      if (na) u.mirado = na.id;
    }
    if (na) {
      u.ang = Math.atan2(na.y - u.y, na.x - u.x);
      u.dir = na.x >= u.x ? 1 : -1;
      if ((u.pulso -= dt) <= 0) { u.pulso += 0.2; ferir(s, na, FEIXE.dps * 0.2, u, 'feixe'); }
    } else u.t = 0;
    if (u.t <= 0) { u.estado = 'livre'; u.pod = c.pod; } // o tempo conta a partir do fim do raio
    return;
  }
  if (u.estado === 'cano') { // o coice joga para tras
    u.t -= dt;
    const x = Math.max(16, Math.min(ARENA.w - 16, u.x + u.rx * PASSIVA.cano.coice * Math.max(0, u.t / 0.4) * dt * 2));
    const y = Math.max(46, Math.min(ARENA.h - 8, u.y + u.ry * PASSIVA.cano.coice * Math.max(0, u.t / 0.4) * dt * 2));
    if (!OBSTACULOS.some(o => dist({ x, y }, o) < o.r + 6)) { u.x = x; u.y = y; }
    if (u.t <= 0) Object.assign(u, { estado: 'livre', municao: c.pente, espera: 0.2, naMira: null, seguidos: 0 });
    return;
  }
  if (u.estado === 'alvorada') { // parada no ar, a cura e a defesa vao saindo aos poucos
    const z = PASSIVA.alvorada, vivos = u.abencoados.map(id => s.unidades[id]).filter(v => v.estado !== 'morto' && !FORA.includes(v.estado));
    const pulsa = (u.pulso -= dt) <= 0;
    if (pulsa) u.pulso += 0.5;
    for (const v of vivos) {
      v.bencao = 0.1;
      if (pulsa) curar_(s, u, v, v.max * z.cura * 0.5 / z.dura);
    }
    if ((u.t -= dt) <= 0) u.estado = 'livre';
    return;
  }
  if (u.estado === 'cravar') { // ergue, crava e fica presa a lamina ate o campo explodir
    const z = PASSIVA.gravidade, noCampo = () => inimigos(s, u).filter(v => !FORA.includes(v.estado) && v.escudo <= 0 && dist(u, v) < z.raio);
    u.t -= dt;
    if (u.t <= z.dura) {
      u.campo = true;
      for (const v of noCampo()) { // puxados para perto dela
        const d = dist(u, v);
        if (d <= z.perto) continue;
        const k = Math.min(d - z.perto, z.puxa * dt) / d;
        v.x += (u.x - v.x) * k; v.y += (u.y - v.y) * k;
      }
    }
    if (u.t <= 0) {
      for (const v of noCampo()) {
        ferir(s, v, z.dano, u);
        if (v.estado === 'morto') v.estouro = rumo(u, v); // quem morre no especial explode
      }
      anel(s, u.x, u.y, z.raio, '190,110,255');
      s.tremor = Math.max(s.tremor || 0, 0.6);
      Object.assign(u, { estado: 'livre', campo: false, espera: 0.3 });
    }
    return;
  }
  if (u.estado === 'lancar') { // prepara, a lanca voa ate o alvo e o cipo puxa um para o outro
    const z = PASSIVA.cipo, l = u.lanca, v = s.unidades[l.alvo];
    const fim = () => { u.estado = 'livre'; u.lanca = null; u.espera = 0.15; };
    if (v.estado === 'morto' || FORA.includes(v.estado)) return fim();
    u.dir = v.x >= u.x ? 1 : -1;
    if (l.fase === 'mira') {
      if ((u.t -= dt) <= 0) Object.assign(l, { fase: 'voa', x: u.x + u.dir * 10, y: u.y });
    } else if (l.fase === 'voa') {
      const d = Math.hypot(v.x - l.x, v.y - l.y), passo = z.voo * dt;
      if (d > passo + 6) { l.x += (v.x - l.x) / d * passo; l.y += (v.y - l.y) / d * passo; return; }
      const inteiro = v.vida >= v.max * 0.5; // vale a vida antes do golpe
      ferir(s, v, z.dano, u);
      if (v.estado === 'morto' || v.escudo > 0) return fim();
      Object.assign(l, { fase: 'puxa', vai: inteiro, x: v.x, y: v.y, t: 0, trajeto: 0 });
    } else {
      const quem = l.vai ? u : v, ate = l.vai ? v : u, d = dist(quem, ate), passo = Math.min(d - z.junto, z.puxa * dt);
      if (passo > 0) { quem.x += (ate.x - quem.x) / d * passo; quem.y += (ate.y - quem.y) / d * passo; l.trajeto += passo; }
      v.atordoado = Math.max(v.atordoado, 0.1); v.jogado = null;
      l.x = v.x; l.y = v.y;
      if (dist(u, v) <= z.junto + 2 || (l.t += dt) > 1.2) { // impacto na chegada: quanto mais longo o caminho, mais forte
        u.estocada = true; // quem morrer na chegada da lanca explode, indo ela ou vindo ele
        ferir(s, v, Math.round(z.impacto + l.trajeto * z.porPasso), u);
        const r = rumo(u, v);
        u.estocada = false;
        if (v.estado !== 'morto') {
          if (l.vai && v.escudo <= 0) // ela chegou e ele sobreviveu: e jogado para tras, como no super soco
            Object.assign(v, { jogado: { vx: r.x * 420, vy: r.y * 420, t: 0.4 }, atordoado: Math.max(v.atordoado, 0.7), estado: 'livre' });
          else v.atordoado = Math.max(v.atordoado, z.tonto);
        }
        anel(s, v.x, v.y - 12, 26, '150,220,110');
        s.tremor = Math.max(s.tremor || 0, 0.35);
        fim();
      }
    }
    return;
  }
  if (u.estado === 'tempestade') { // bracos erguidos, um trovao de cada vez, um inimigo de cada vez
    u.t -= dt;
    if ((u.pulso -= dt) <= 0) {
      u.pulso += PASSIVA.tempestade.ritmo;
      const vivos = inimigos(s, u).filter(v => !FORA.includes(v.estado) && v.escudo <= 0);
      if (vivos.length) { cairTrovao(s, vivos[u.vez++ % vivos.length], u, PASSIVA.tempestade.dano); s.tremor = Math.max(s.tremor || 0, 0.7); }
    }
    if (u.t <= 0) { u.estado = 'livre'; u.pod = c.pod; } // o tempo conta a partir do fim
    return;
  }
  if (u.estado === 'engolir') { // dando o bote
    if ((u.t -= dt) <= 0) u.estado = 'livre';
    return;
  }
  if (u.estado === 'gelar') { // junta a bola acima da cabeca e arremessa
    u.t -= dt;
    const na = s.unidades[u.mirado];
    if (na.estado !== 'morto') u.dir = na.x >= u.x ? 1 : -1;
    if (!u.jogou && u.t <= BOLA.solta) {
      u.jogou = true;
      s.gelos.push({ autor: u.id, alvo: na.id, x: u.x, y: u.y, alto: 62, t: 0 });
    }
    if (u.t <= 0) u.estado = 'livre';
    return;
  }
  if (u.estado === 'carregar') { // puxa o braco para tras
    u.t -= dt;
    const na = s.unidades[u.mirado];
    if (na.estado !== 'morto') u.dir = na.x >= u.x ? 1 : -1;
    if (u.t <= 0) Object.assign(u, { estado: 'disparada', t: 0.18, voa: { x0: u.x, y0: u.y, alvo: na.id } });
    return;
  }
  if (u.estado === 'disparada') { // voa reto ate a frente do alvo e solta o soco
    u.t -= dt;
    const na = s.unidades[u.voa.alvo], p = Math.min(1, 1 - u.t / 0.18), k = p * p;
    const fx = Math.max(16, Math.min(ARENA.w - 16, na.x - u.dir * 20));
    u.x = u.voa.x0 + (fx - u.voa.x0) * k;
    u.y = u.voa.y0 + (na.y - u.voa.y0) * k;
    if (u.t > 0) return;
    Object.assign(u, { estado: 'impacto', t: 0.4 });
    s.tremor = 1;
    const pega = u.habs.has('cometa') ? inimigos(s, u).filter(v => v !== na && dist(v, na) < 55) : [];
    u.supersoco = true; // quem morrer com este golpe explode
    if (na.estado !== 'morto' && !FORA.includes(na.estado)) {
      ferir(s, na, 48, u);
      if (na.estado !== 'morto') // a potencia do soco joga o alvo para tras
        {
        const r = rumo(Object.assign(u, { supersoco: true }), na);
        u.supersoco = false;
        Object.assign(na, { jogado: { vx: r.x * 420, vy: r.y * 420, t: 0.4 }, atordoado: 0.7, estado: 'livre' });
      }
    }
    u.supersoco = false;
    for (const v of pega) ferir(s, v, 22, u);
    return;
  }
  if (u.estado === 'salto') { // no alto; no fim do tempo mergulha
    u.t -= dt;
    if (u.t > 0) return;
    Object.assign(u, { estado: 'mergulho', t: TALHO.cai, ox: u.x, oy: u.y });
    return;
  }
  if (u.estado === 'mergulho') { // cai em cima do alvo, que ainda pode andar um pouco
    const v = s.unidades[u.mirado], vivo = v.estado !== 'morto' && !FORA.includes(v.estado);
    if (vivo) { u.dir = v.x >= u.ox ? 1 : -1; u.tx = v.x - u.dir * 24; u.ty = v.y; }
    else if (u.tx === undefined) { u.tx = u.ox; u.ty = u.oy; }
    u.t -= dt;
    const k = Math.min(1, 1 - u.t / TALHO.cai);
    u.x = u.ox + (u.tx - u.ox) * k; u.y = u.oy + (u.ty - u.oy) * k;
    if (u.t > 0) return;
    u.estado = 'talhado'; u.t = TALHO.fica; u.golpes = (u.golpes || 0) + 1;
    const cx = vivo ? v.x : u.x + u.dir * 24, cy = vivo ? v.y : u.y;
    const bomba = (w, dano) => { ferir(s, w, dano, u, 'forte'); if (w.estado === 'morto') w.estouro = rumo(u, w); }; // quem cai aqui explode
    let causado = c.dano * TALHO.dano; // se o alvo ja caiu, a area usa o golpe cheio
    if (vivo) {
      const antes = v.vida;
      bomba(v, c.dano * TALHO.dano * asas(v));
      causado = Math.max(0, antes - Math.max(0, v.vida));
    }
    for (const w of inimigos(s, u)) if (w !== v && Math.hypot(w.x - cx, w.y - cy) < TALHO.raio) bomba(w, causado * TALHO.area);
    anel(s, cx, cy - 6, TALHO.raio, '120,220,255');
    anel(s, cx, cy - 6, TALHO.raio * 0.6, '255,80,110');
    u.tx = undefined;
    s.tremor = Math.max(s.tremor || 0, 0.7);
    return;
  }
  if (u.estado === 'talhado') {
    u.t -= dt;
    if (u.t <= 0) { u.estado = 'livre'; u.espera = 0.3; u.pod = c.pod; }
    return;
  }
  if (u.estado === 'impacto') {
    u.t -= dt;
    if (u.t <= 0) { u.estado = 'livre'; u.espera = 0.3; }
    return;
  }
  const alvo = escolherAlvo(s, u);
  u.alvo = alvo ? alvo.id : null;
  if (u.estado === 'rolar') {
    u.t -= dt;
    mover(s, u, u.rx, u.ry, 190, dt);
    if (u.t <= 0) u.estado = 'livre';
    return;
  }
  if (u.estado === 'mirar' || u.estado === 'atacar') {
    u.t -= dt * pressa(u);
    if (u.estado === 'mirar') apontar(u, s.unidades[u.mirado]);
    if (u.estado === 'atacar' && u.segundo && u.t <= DEPOIS.relojoeiro * 0.6) {
      u.segundo = false;
      const mirado = s.unidades[u.mirado];
      if (mirado.estado !== 'morto' && !FORA.includes(mirado.estado)) bala(s, u, mirado, 'pistola', 340, CLASSES.relojoeiro.dano, { mao: BOCA_PISTOLA[faixaMira(u.ang)][1], dir: u.dir });
    }
    if (u.t > 0) return;
    if (u.estado === 'mirar') {
      const mirado = s.unidades[u.mirado];
      if (mirado.estado !== 'morto' && !FORA.includes(mirado.estado)) golpear(s, u, mirado);
      u.estado = 'atacar';
      u.t = DEPOIS[u.classe];
    } else {
      u.estado = 'livre';
      if (u.classe === 'baluarte' || u.classe === 'colosso' || u.classe === 'vulto' || u.classe === 'murion') u.maca = !u.maca; // um golpe de cada mao
      u.espera = Math.max(0.05, c.espera / u.mg - (DEPOIS[u.classe] - 0.2)) / pressa(u);
      if (c.pente && u.municao <= 0) { u.estado = 'recarregar'; u.t = c.recarga; }
    }
    return;
  }
  if (!alvo) return;
  const dx = alvo.x - u.x, dy = alvo.y - u.y, d = Math.hypot(dx, dy) || 1;
  if (Math.abs(dx) > 8) u.dir = dx >= 0 ? 1 : -1;
  const papel = FUNCAO_IA[u.classe], perto = DE_PERTO.includes(papel), atras = RETAGUARDA.includes(papel);
  const ameaca = maisPerto(u, inimigos(s, u)), da = ameaca ? dist(u, ameaca) : Infinity;
  const fugir = vel => { const r = refugio(s, u); return mover(s, u, r.x, r.y, vel, dt); };
  const dashFuga = () => { const r = refugio(s, u); return rolar(u, r.x, r.y); };

  if (u.estado === 'recarregar') { // recua enquanto recarrega
    if (podeRolar(u) && da < 60) { u.municao = c.pente; return dashFuga(); }
    u.t -= dt;
    fugir(c.vel * 0.8);
    if (u.t <= 0) { u.estado = 'livre'; u.municao = c.pente; }
    return;
  }
  if (u.classe === 'cerne') {
    const f = PASSIVA.folego;
    if (u.vida < u.max * f.comeca) u.folego = true;
    if (u.vida >= u.max * f.ate) u.folego = false;
    u.curando = false;
    if (u.folego) {
      if (da < 130) return podeRolar(u) && da < 50 ? dashFuga() : fugir(c.vel);
      u.curando = true;
      u.vida = Math.min(u.max, u.vida + u.max * f.cura * dt);
      return;
    }
  }
  // lutador ou assassino muito ferido: sai da briga uma vez, de preferencia na direcao de quem cura
  if ((papel === 'lutador' || papel === 'assassino') && !(u.furia > 0)) {
    if (u.vida > u.max * 0.5) u.recuou = false;
    else if (u.vida < u.max * 0.32 && !u.recuou && da < 80 && !(alvo.vida < u.vida && d < c.alcance + 60)) { // se da para finalizar, fica
      u.recuou = true; u.recuo = 1.5;
    }
    if (u.recuo > 0) {
      const cura = aliados(s, u).find(v => v.classe === 'aurora');
      const rumoCura = cura && dist(u, cura) > 60 ? { x: cura.x - u.x, y: cura.y - u.y } : null;
      // so vai direto no curandeiro se o caminho nao passar por cima de quem esta batendo
      const r = rumoCura && (rumoCura.x * (ameaca.x - u.x) + rumoCura.y * (ameaca.y - u.y)) <= 0 ? rumoCura : refugio(s, u);
      if (podeRolar(u) && da < 70) return rolar(u, r.x, r.y);
      return mover(s, u, r.x, r.y, c.vel, dt);
    }
  }
  if (c.pod && PODERES[u.classe] && u.preso <= 0 && u.pod <= 0 && u.confuso <= 0) {
    u.pod = c.pod;
    if (PODERES[u.classe](s, u, alvo)) { s.efeitos.push({ tipo: 'poder', quem: u.id, t: 0.3, valor: '' }); return; }
    u.pod = 0.3;
  }
  if (u.classe === 'aurora') {
    if (podeRolar(u) && da < 60) return dashFuga();
    return ligar(s, u, alvo, dt);
  }
  // com o agarrao ou o campo de gravidade guardado o Nox para de fugir e vai para cima
  const bote = u.classe === 'nox' && { colosso: 36, nebula: 70 }[u.copia];
  if (bote && d > bote) return mover(s, u, dx / d, dy / d, c.vel * 1.35, dt);

  const podeAcertar = d <= c.alcance && (CORPO_A_CORPO.includes(u.classe) || visaoLivre(u, alvo));
  const pronto = podeAcertar && u.espera <= 0 && (!u.sem || u.classe === 'gepeto');
  const atacar = () => { Object.assign(u, { estado: 'mirar', t: c.mira, carga: c.mira, mirado: alvo.id }); apontar(u, alvo); };

  if (atras && !bote) {
    if (podeRolar(u) && da < 62) return dashFuga(); // encostaram: salta para longe
    if (da < perigoDe(u)) return pronto && da > 45 ? atacar() : fugir(c.vel); // bate e volta
    if (pronto) return atacar();
    if (!podeAcertar) return mover(s, u, dx, dy, c.vel, dt);
    // esperando o proximo golpe: volta para o lugar, atras da linha de frente
    const p = posto(s, u);
    if (p && dist(u, p) > 25 && dist(p, alvo) <= c.alcance) return irPara(s, u, p, c.vel, dt);
    if (d < c.alcance * 0.6) fugir(c.vel * 0.7);
    return;
  }
  if (perto) {
    // dash: para finalizar quem esta caindo, ou para encostar
    if (podeRolar(u) && alvo.vida < alvo.max * 0.3 && d > c.alcance + 8 && d < 170) return rolar(u, dx, dy);
    if (podeRolar(u) && d > 70 && d < 150 && u.vida > u.max * 0.45) return rolar(u, dx, dy);
  }
  if (pronto) return atacar();
  if (podeAcertar) return;
  if (papel === 'muralha' && da < 220) { // nao passa na frente do tanque
    const tanque = maisPerto(u, aliados(s, u).filter(v => FUNCAO_IA[v.classe] === 'tanque'));
    const p = tanque && da < dist(tanque, maisPerto(tanque, inimigos(s, u)) || ameaca) && posto(s, u);
    if (p) return dist(u, p) > 20 ? irPara(s, u, p, c.vel, dt) : undefined;
  }
  if (papel === 'assassino' && d > 60) { // contorna a linha de frente para chegar no fraco
    let vx = dx / d, vy = dy / d;
    for (const v of inimigos(s, u)) {
      const e = dist(u, v);
      if (v !== alvo && e < 100 && e > 0 && ['tanque', 'muralha', 'lutador'].includes(FUNCAO_IA[v.classe])) {
        vx += (u.x - v.x) / e * (100 - e) / 60; vy += (u.y - v.y) / e * (100 - e) / 60;
      }
    }
    return mover(s, u, vx, vy, c.vel, dt);
  }
  mover(s, u, dx / d, dy / d, c.vel, dt);
}

// Aurora: raio continuo ligado em ate dois aliados (tres com o capacete lendario).
// Sem ninguem para ligar, o raio queima o inimigo.
function ligar(s, u, inimigo, dt) {
  const c = CLASSES[u.classe];
  const time = aliados(s, u).filter(v => v.classe !== 'aurora');
  const max = u.habs.has('salto') ? 3 : 2;
  // mantem quem ja esta ligado; completa com quem esta mais perto
  u.elos = u.confuso > 0 ? [] : u.elos.filter(id => time.some(v => v.id === id && dist(u, v) < c.alcance + 40));
  for (const v of time.filter(v => dist(u, v) < c.alcance && !u.elos.includes(v.id)).sort((a, b) => dist(u, a) - dist(u, b)))
    if (u.elos.length < max && u.confuso <= 0) u.elos.push(v.id);
  for (const id of u.elos) {
    s.unidades[id].elo = 0.1;
    s.unidades[id].ajudas[u.id] = s.agora;
  }
  u.raioEm = null;
  if (!time.length && dist(u, inimigo) < c.alcance && visaoLivre(u, inimigo)) {
    u.raioEm = inimigo.id;
    u.dir = inimigo.x >= u.x ? 1 : -1;
    if ((u.pulso = (u.pulso || 0) - dt) <= 0) {
      u.pulso = 0.25;
      ferir(s, inimigo, c.dano * 0.25, u, 'dot');
    }
  }
  const ameaca = maisPerto(u, inimigos(s, u));
  if (ameaca && dist(u, ameaca) < perigoDe(u)) { const r = refugio(s, u); return mover(s, u, r.x, r.y, c.vel, dt); }
  if (!time.length) {
    if (dist(u, inimigo) > c.alcance * 0.8) mover(s, u, inimigo.x - u.x, inimigo.y - u.y, c.vel, dt);
    return;
  }
  // fica atras de quem esta ligado, longe do inimigo
  const guia = u.elos.length ? u.elos.map(id => s.unidades[id]) : time;
  const g = centro(guia), e = ameaca || inimigo, m = dist(g, e) || 1;
  const p = { x: Math.max(16, Math.min(ARENA.w - 16, g.x + (g.x - e.x) / m * 75)), y: Math.max(46, Math.min(ARENA.h - 8, g.y + (g.y - e.y) / m * 75)) };
  if (u.elos.length && Math.abs(g.x - u.x) > 8) u.dir = g.x >= u.x ? 1 : -1;
  if (dist(u, p) > 35) irPara(s, u, p, c.vel, dt);
}

// projeteis, gosma, martelos, orbes e torretas
function andarCoisas(s, dt) {
  for (const b of s.balas) {
    b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    const autor = s.unidades[b.autor];
    const v = s.unidades.find(x => x.time !== autor.time && x.estado !== 'morto' && !FORA.includes(x.estado) && dist(b, x) < 10);
    const pedra = OBSTACULOS.some(o => dist(b, o) < o.r * 0.8);
    if (b.tipo === 'fogo' && (v || pedra || b.t <= 0)) { // explode em area
      anel(s, b.x, b.y, b.raio, '244,130,36');
      for (const x of inimigos(s, autor)) if (dist(b, x) < b.raio) {
        ferir(s, x, b.dano, autor);
        if (x.estado !== 'morto') { // cada bola de fogo soma uma queimadura
          const antes = x.estados.fogo;
          x.estados.fogo = { t: PASSIVA.queima.dura, prox: antes ? antes.prox : 0.5, autor: autor.id,
            n: Math.min(PASSIVA.queima.teto, (antes?.n || 0) + 1) };
        }
      }
      b.t = 0;
    } else if (v) {
      ferir(s, v, b.dano, autor);
      if (b.tipo === 'abelha' && v.estado !== 'morto' && v.escudo <= 0) // ferrao envenena
        v.estados.veneno = { t: DOT.veneno.dura, prox: v.estados.veneno?.prox ?? 0.5, autor: autor.id };
      if (b.tipo === 'trovao') marcarZeus(s, v, autor);
      if (b.tipo === 'gelo' && v.estado !== 'morto') { // no terceiro acerto congela
        v.lento = v.friagem = PASSIVA.friagem;
        v.frio++;
        const dura = autor.habs.has('nevasca') ? 1.5 : 1; // primeiro acerto marca, o segundo congela
        if (v.frio >= 2) Object.assign(v, { frio: 0, atordoado: dura, gelado: dura, estado: 'livre' });
      }
      b.t = 0;
    } else if (pedra) b.t = 0;
  }
  s.balas = s.balas.filter(b => b.t > 0);
  for (const e of s.enxames) {
    const v = s.unidades[e.alvo], autor = s.unidades[e.autor];
    if (v.estado === 'morto') { e.n = 0; continue; }
    if (FORA.includes(v.estado)) continue;
    const d = dist(e, v), anda = ENXAME.voo * dt;
    if (!e.grudou) {
      if (d > anda) { e.x += (v.x - e.x) / d * anda; e.y += (v.y - e.y) / d * anda; continue; }
      e.grudou = true; e.golpes = v.golpes || 0;
    }
    e.x = v.x; e.y = v.y;
    const bateu = (v.golpes || 0) - e.golpes; // cada golpe do alvo mata uma abelha
    e.golpes = v.golpes || 0;
    e.n -= bateu;
    if ((e.cansa -= dt) <= 0) { e.cansa += ENXAME.cansa; e.n--; }
    if ((e.prox -= dt) <= 0 && e.n > 0) { e.prox += 0.5; ferir(s, v, ENXAME.ferroada * e.n, autor, 'dot'); }
  }
  s.enxames = s.enxames.filter(e => e.n > 0);
  for (const f of s.chamas) {
    const autor = s.unidades[f.autor];
    f.t -= dt;
    if ((f.prox -= dt) > 0) continue;
    f.prox += 0.5;
    for (const v of inimigos(s, autor)) {
      if (FORA.includes(v.estado) || v.escudo > 0 || Math.hypot(v.x - f.x, (v.y - f.y) / 0.6) > f.r) continue;
      ferir(s, v, CHAMA.dano, autor, 'dot');
      if (v.estado !== 'morto') v.estados.fogo = { t: CHAMA.arde, prox: v.estados.fogo?.prox ?? 0.5, autor: autor.id, n: v.estados.fogo?.n };
    }
  }
  s.chamas = s.chamas.filter(f => f.t > 0);
  for (const r of s.relogios) { // o relogio gira, acelera e explode parando o tempo
    r.idade += dt;
    if (r.estourou || r.idade < RELOGIO.explode) continue;
    r.estourou = true;
    s.efeitos.push({ tipo: 'boom6', x: r.x, y: r.y, t: 0.2, valor: '' });
    const autor = s.unidades[r.autor];
    s.tremor = Math.max(s.tremor || 0, 0.6);
    for (const v of inimigos(s, autor)) {
      if (v.escudo > 0 || Math.hypot(v.x - r.x, (v.y - r.y) / 0.6) > RELOGIO.raio) continue;
      ferir(s, v, RELOGIO.dano, autor);
      if (v.estado !== 'morto') { Object.assign(v, { atordoado: RELOGIO.para, tempo: RELOGIO.para, estado: 'livre', jogado: null }); texto(s, v, 'parado!'); }
    }
  }
  s.relogios = s.relogios.filter(r => r.idade < RELOGIO.dura);
  for (const q of s.plantas) { // flor cura quem pisa; a carnivora envenena
    const autor = s.unidades[q.autor];
    q.idade += dt;
    if ((q.prox -= dt) > 0 || q.idade < 0.5) continue;
    q.prox += 0.5;
    const quem = q.tipo === 'cura' ? [autor, ...aliados(s, autor)].filter(v => v.estado !== 'morto') : inimigos(s, autor);
    for (const v of quem) {
      if (FORA.includes(v.estado) || Math.hypot(v.x - q.x, v.y - q.y) > PLANTA.raio) continue;
      if (q.tipo === 'cura') curar_(s, autor, v, PLANTA.cura);
      else if (v.escudo <= 0) {
        ferir(s, v, PLANTA.veneno * 0.5, autor, 'dot');
        if (v.estado !== 'morto') v.estados.veneno = { t: DOT.veneno.dura, prox: v.estados.veneno?.prox ?? 0.5, autor: autor.id };
      }
    }
  }
  s.plantas = s.plantas.filter(q => q.idade < PLANTA.dura);
  for (const b of s.gelos) { // bola de gelo persegue o alvo e congela
    const v = s.unidades[b.alvo], d = Math.hypot(v.x - b.x, v.y - b.y), anda = BOLA.vel * dt;
    b.t += dt;
    b.alto = Math.max(22, b.alto - 150 * dt);
    if (v.estado === 'morto' || FORA.includes(v.estado)) { b.fim = true; continue; }
    if (d > anda) { b.x += (v.x - b.x) / d * anda; b.y += (v.y - b.y) / d * anda; continue; }
    b.fim = true;
    if (v.escudo > 0) continue;
    ferir(s, v, BOLA.dano, s.unidades[b.autor]);
    if (v.estado !== 'morto') Object.assign(v, { lento: BOLA.congela + PASSIVA.friagem, friagem: BOLA.congela + PASSIVA.friagem, gelado: BOLA.congela, atordoado: BOLA.congela, estado: 'livre', jogado: null });
  }
  s.gelos = s.gelos.filter(b => !b.fim);
  for (const r of s.raizes) {
    const autor = s.unidades[r.autor], v = s.unidades[r.alvo];
    if (r.fim !== undefined) { r.fim -= dt; continue; } // ainda aparece um instante
    r.t += dt;
    if (v.estado === 'morto' || FORA.includes(v.estado)) { r.fim = 0.2; continue; }
    const d = dist(r, v), passo = 430 * dt;
    if (d > passo) { r.x += (v.x - r.x) / d * passo; r.y += (v.y - r.y) / d * passo; continue; }
    r.x = v.x; r.y = v.y; r.fim = 0.35;
    ferir(s, v, CLASSES.cerne.dano, autor);
    if (r.prende && v.estado !== 'morto') {
      v.preso = v.cipos = v.ciposTotal = autor.habs.has('raizes') ? 2.4 : 1.6;
      if (v.estado === 'rolar') v.estado = 'livre';
    }
  }
  s.raizes = s.raizes.filter(r => r.fim === undefined || r.fim > 0);
  for (const p of s.pocas) {
    p.t -= dt;
    for (const v of inimigos(s, s.unidades[p.autor])) if (dist(p, v) < p.r) v.lento = Math.max(v.lento, 0.25);
  }
  s.pocas = s.pocas.filter(p => p.t > 0);
  for (const m of s.martelos) {
    const autor = s.unidades[m.autor];
    if (autor.estado === 'morto') { m.fim = true; continue; }
    if ((m.ida -= dt) <= 0) { // volta para a mao
      if (!m.volta) { m.volta = true; m.feridos = []; }
      const d = dist(m, autor) || 1;
      m.vx = (autor.x - m.x) / d * 320; m.vy = (autor.y - m.y) / d * 320;
      if (d < 14) { m.fim = true; autor.sem = false; if (m.pegos?.size >= PASSIVA.bigorna.acertos) autor.forte = true; continue; }
    }
    m.x += m.vx * dt; m.y += m.vy * dt;
    for (const v of inimigos(s, autor)) if (!m.feridos.includes(v.id) && dist(m, v) < 16) {
      m.feridos.push(v.id);
      (m.pegos ||= new Set()).add(v.id);
      ferir(s, v, autor.habs.has('runa') ? 33 : 22, autor);
    }
  }
  s.martelos = s.martelos.filter(m => !m.fim);
  for (const o of s.orbes) {
    const autor = s.unidades[o.autor], quem = s.unidades[o.segue];
    o.t -= dt;
    if (quem.estado !== 'morto') { o.x = quem.x; o.y = quem.y; }
    if ((o.prox -= dt) > 0) continue;
    o.prox += 0.5;
    for (const v of [autor, ...aliados(s, autor)]) if (v.estado !== 'morto' && v.vida < v.max && dist(o, v) < 45) curar_(s, autor, v, 4);
    for (const v of inimigos(s, autor)) if (dist(o, v) < 28) ferir(s, v, 3, autor, 'dot');
  }
  s.orbes = s.orbes.filter(o => o.t > 0);
  for (const f of s.fios) { // os fios do Gepeto: soltam no tempo, ou se um dos dois cair
    if (f.soltou !== null) continue;
    const g = s.unidades[f.autor], v = s.unidades[f.alvo];
    g.t -= dt;
    const acabou = g.estado !== 'canalizar' || v.estado === 'morto' || g.t <= 0 || !inimigos(s, g).length;
    if (!acabou) continue;
    f.soltou = s.agora;
    Object.assign(v, { dono: null, alvo: null });
    g.presa = null; g.pod = CLASSES[g.classe].pod; // o Nox tambem pode ter roubado os fios
    if (g.estado === 'canalizar') g.estado = 'livre';
  }
  s.fios = s.fios.filter(f => f.soltou === null || s.agora - f.soltou < 0.5);
  for (const t of s.torretas) {
    const autor = s.unidades[t.autor];
    t.t -= dt;
    const v = inimigos(s, autor).filter(x => !x.oculto && dist(t, x) < 130 && visaoLivre(t, x)).sort((a, b) => dist(t, a) - dist(t, b))[0];
    if (v) t.ang = Math.atan2(v.y - t.y, v.x - t.x); // a cabeca acompanha o alvo entre um tiro e outro
    if ((t.prox -= dt) > 0 || !v) continue;
    t.tiros++;
    const nivel = autor.pilha; // passiva do Rebite: cada abate melhora a torreta
    const ritmo = t.ritmo / (1 + PASSIVA.torre.ritmo * nivel);
    t.prox += ritmo;
    if (t.prox < 0) t.prox = ritmo;
    const a = Math.atan2(v.y - t.y, v.x - t.x);
    s.balas.push({ tipo: 'torre', autor: t.autor, x: t.x, y: t.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0.6, dano: 6 * (1 + PASSIVA.torre.dano * nivel) });
  }
  s.torretas = s.torretas.filter(t => t.t > 0);
  for (const r of s.raios) r.t -= dt;
  s.raios = s.raios.filter(r => r.t > 0);
}

function passo(s, dt) {
  if (s.vencedor !== null) return;
  s.tempo -= dt;
  s.agora += dt;
  if (s.tempo <= 0) {
    s.tempo = 0;
    if (s.placar[0] !== s.placar[1]) { s.vencedor = s.placar[0] > s.placar[1] ? 0 : 1; return; }
    s.morteSubita = true;
  }
  // ordem alternada para nenhum time agir sempre primeiro
  s.vez = !s.vez;
  const ordem = s.vez ? s.unidades : [...s.unidades].reverse();
  for (const u of ordem) agir(s, u, dt);
  andarCoisas(s, dt);
  for (const lista of [s.efeitos, s.avisos]) for (const e of lista) e.t -= dt;
  s.efeitos = s.efeitos.filter(e => e.t > 0);
  s.avisos = s.avisos.filter(e => e.t > 0);
}

if (typeof module !== 'undefined')
  module.exports = { ARENA, OBSTACULOS, CLASSES, TIME_PADRAO, criarRodada, passo };
