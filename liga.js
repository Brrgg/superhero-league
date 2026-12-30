// Regras da liga: elenco, calendario, tabela, salarios e mercado. Sem tela.
const FUNCOES = { baluarte: 'Baluarte', colosso: 'Colosso', abissal: 'Abissal', cerne: 'Cerne', zenite: 'Zênite',
  bigorna: 'Bigorna', vulto: 'Vulto', estalo: 'Estalo', espingarda: 'Atirador', rebite: 'Rebite', prisma: 'Prisma',
  brasa: 'Brasa', geada: 'Geada', aurora: 'Aurora', mariposa: 'Mariposa', zeus: 'Zeus', nebula: 'Nebula', yara: 'Yara', colmeia: 'Colmeia', sol: 'Sol', nox: 'Nox', gepeto: 'Gepeto', kyrion: 'Kyrion', murion: 'Murion', moon: 'Moon',
  carrasco: 'Carrasco', flecha: 'Flecha-Sete', cartomante: 'Cartomante', relojoeiro: 'Relojoeiro', maestro: 'Maestro', jardineira: 'Jardineira' };
const PAPEL = { baluarte: 'Tanque', colosso: 'Tanque', abissal: 'Controlador', cerne: 'Tanque atirador', zenite: 'Lutador',
  bigorna: 'Lutador', vulto: 'Assassino', estalo: 'Assassino', espingarda: 'Atirador', rebite: 'Atirador', prisma: 'Mago',
  brasa: 'Mago', geada: 'Controlador', aurora: 'Suporte', mariposa: 'Suporte', zeus: 'Tanque atirador', nebula: 'Lutador', yara: 'Lutador', colmeia: 'Controlador', sol: 'Mago', nox: 'Mago', gepeto: 'Controlador', kyrion: 'Lutador', murion: 'Duelista', moon: 'Suporte',
  carrasco: 'Executor', flecha: 'Atirador', cartomante: 'Atirador', relojoeiro: 'Controlador', maestro: 'Suporte', jardineira: 'Suporte' };
const TODAS = Object.keys(FUNCOES);
const ORDEM = ['baluarte', 'zenite', 'espingarda', 'prisma', 'aurora'];
const TIMES = ['Corvos de Ferro', 'Lobos da Serra', 'Onças do Vale', 'Javalis Rubros', 'Falcões do Porto',
  'Serpentes do Brejo', 'Touros de Pedra', 'Ursos do Norte', 'Raposas Cinzentas', 'Gaviões da Vila',
  'Carcarás do Sertão', 'Tatus Blindados', 'Cães do Cais', 'Búfalos da Várzea', 'Morcegos da Mina',
  'Águias do Planalto', 'Jacarés da Lagoa', 'Bodes da Colina', 'Vespas Douradas'];
const TITULARES = 5, ELENCO_MAX = 10;
const PREMIO_VITORIA = 600, PREMIO_DERROTA = 250, DINHEIRO_INICIAL = 1500;

const limitar = v => Math.max(1, Math.min(100, Math.round(v)));
const geral = l => Math.round((l.forca + l.vida + l.agil) / 3);
const preco = l => Math.round((Math.pow(geral(l), 2) * 1.2 + 100) / 10) * 10;
const salario = l => Math.round(preco(l) * 0.06);
const venda = l => Math.round(preco(l) * 0.6 / 10) * 10;

// sorteio com estado salvo junto do jogo, para continuar igual depois de recarregar
function sorteio(e) {
  e.sorte = (Math.imul(e.sorte, 1664525) + 1013904223) >>> 0;
  return e.sorte / 4294967296;
}
const escolha = (e, lista) => lista[Math.floor(sorteio(e) * lista.length)];

function novoLutador(e, classe, nivel) {
  const var_ = () => limitar(nivel + (sorteio(e) - 0.5) * 16);
  const l = { id: ++e.ultimoId, nome: FUNCOES[classe], classe,
    forca: var_(), vida: var_(), agil: var_() };
  l.potencial = e.liga ? 100 : Math.min(95, geral(l) + 4 + Math.floor(sorteio(e) * 22));
  return l;
}

// ---------- equipamento ----------
const PECAS = { capacete: 'Capacete', peitoral: 'Peitoral', calca: 'Calça', bota: 'Bota' };
const RARIDADES = {
  comum: { nome: 'Comum', preco: 200 },
  raro: { nome: 'Raro', preco: 500 },
  lendario: { nome: 'Lendário', preco: 1400 },
};
// habilidades lendarias: a do capacete depende da classe, as outras servem a qualquer um
const HABILIDADES = {
  fogo: { nome: 'Bala de fogo', peca: 'capacete', classe: 'espingarda', texto: 'o tiro deixa o alvo queimando' },
  veneno: { nome: 'Chumbo venenoso', peca: 'capacete', classe: 'espingarda', texto: 'envenena e corta a cura pela metade' },
  espinhos: { nome: 'Espinhos', peca: 'capacete', classe: 'baluarte', texto: 'devolve parte do dano recebido' },
  terremoto: { nome: 'Terremoto', peca: 'capacete', classe: 'colosso', texto: 'cada batida do agarrão fere quem está perto' },
  faminto: { nome: 'Fome sem fim', peca: 'capacete', classe: 'abissal', texto: 'engole de novo mais cedo' },
  raizes: { nome: 'Raízes antigas', peca: 'capacete', classe: 'cerne', texto: 'as raízes prendem por mais tempo' },
  cometa: { nome: 'Cometa', peca: 'capacete', classe: 'zenite', texto: 'o super soco também acerta quem está perto do alvo' },
  runa: { nome: 'Runa de forja', peca: 'capacete', classe: 'bigorna', texto: 'o martelo arremessado bate mais forte' },
  vampiro: { nome: 'Sede de sangue', peca: 'capacete', classe: 'vulto', texto: 'cura parte do dano que causa' },
  tempestade: { nome: 'Tempestade', peca: 'capacete', classe: 'estalo', texto: 'a corrente de socos volta 4s mais cedo' },
  torre2: { nome: 'Torreta turbinada', peca: 'capacete', classe: 'rebite', texto: 'a torreta dura mais e atira mais rápido' },
  refracao: { nome: 'Refração', peca: 'capacete', classe: 'prisma', texto: 'o raio se divide em mais um' },
  inferno: { nome: 'Inferno', peca: 'capacete', classe: 'brasa', texto: 'explosão do tiro maior e raio de fogo mais longo' },
  nevasca: { nome: 'Nevasca', peca: 'capacete', classe: 'geada', texto: 'a marca completa congela por mais tempo' },
  salto: { nome: 'Terceiro elo', peca: 'capacete', classe: 'aurora', texto: 'liga o raio em um terceiro aliado' },
  olimpo: { nome: 'Olimpo', peca: 'capacete', classe: 'zeus', texto: 'o trovão cai mais forte' },
  hipnose: { nome: 'Hipnose', peca: 'capacete', classe: 'mariposa', texto: 'a confusão dura mais' },
  rainha: { nome: 'Abelha rainha', peca: 'capacete', classe: 'colmeia', texto: 'o enxame vem com mais abelhas' },
  solar: { nome: 'Coroa solar', peca: 'capacete', classe: 'sol', texto: 'a área de fogo dura mais' },
  regen: { nome: 'Regeneração', peca: 'peitoral', texto: 'recupera vida o tempo todo' },
  esquiva: { nome: 'Esquiva', peca: 'calca', texto: '10% de chance de não levar o golpe' },
  dash: { nome: 'Dash duplo', peca: 'bota', texto: 'duas rolagens seguidas' },
};
const MATERIAIS = { comum: ['de couro', 'de pano', 'batido'], raro: ['de aço', 'reforçado', 'de escamas'], lendario: ['do dragão', 'ancestral', 'do campeão'] };

const vendaItem = i => Math.round(RARIDADES[i.raridade].preco * 0.5);
const serve = (item, l) => !item.classe || item.classe === l.classe;

function novoItem(e, raridade, peca, classe) {
  peca ||= escolha(e, Object.keys(PECAS));
  const item = { id: ++e.ultimoId, peca, raridade, bonus: {}, nome: `${PECAS[peca]} ${escolha(e, MATERIAIS[raridade])}` };
  if (peca === 'calca' || peca === 'bota') item.nome = item.nome.replace(/(batid|reforçad)o$/, '$1a'); // concorda com a peça
  const attrs = ['forca', 'vida', 'agil'];
  const a = attrs.splice(Math.floor(sorteio(e) * 3), 1)[0];
  item.bonus[a] = { comum: 3, raro: 4, lendario: 6 }[raridade];
  if (raridade === 'raro') item.bonus[escolha(e, attrs)] = 3;
  if (raridade === 'lendario') {
    let habs = Object.keys(HABILIDADES).filter(h => HABILIDADES[h].peca === peca);
    if (classe && peca === 'capacete' && habs.some(h => HABILIDADES[h].classe === classe)) habs = habs.filter(h => HABILIDADES[h].classe === classe);
    item.hab = escolha(e, habs);
    item.classe = HABILIDADES[item.hab].classe;
  }
  return item;
}

function renovarLoja(e) {
  e.loja = Array.from({ length: 6 }, () => {
    const r = sorteio(e);
    return novoItem(e, r < 0.1 ? 'lendario' : r < 0.4 ? 'raro' : 'comum');
  });
}

// cinco herois diferentes
function sortearClasses(e) {
  const sobra = TODAS.slice();
  return Array.from({ length: 5 }, () => sobra.splice(Math.floor(sorteio(e) * sobra.length), 1)[0]);
}

// jogo salvo de antes dos herois: cada lutador antigo vira o heroi de papel parecido
const VIRA = { tanque: 'baluarte', espada: 'zenite', arco: 'prisma', curandeira: 'aurora', sineira: 'colosso',
  pipeira: 'mariposa', apicultor: 'geada', toupeiro: 'vulto', pernalta: 'estalo' };
function virarHerois(e) {
  if (e.herois) return;
  e.herois = true;
  const item = i => {
    if (!i?.classe || TODAS.includes(i.classe) && HABILIDADES[i.hab]?.classe === i.classe) return;
    const classe = VIRA[i.classe] || i.classe;
    const hab = Object.keys(HABILIDADES).find(h => HABILIDADES[h].classe === classe && HABILIDADES[h].peca === 'capacete');
    Object.assign(i, { classe, hab });
  };
  const lutador = l => { l.classe = VIRA[l.classe] || l.classe; Object.values(l.equip || {}).forEach(item); };
  e.elenco.forEach(lutador);
  e.times.slice(1).forEach(t => t.lutadores.forEach(lutador));
  (e.itens || []).forEach(item);
  renovarMercado(e);
  renovarLoja(e);
}

// jogos salvos antes dos equipamentos
// heroi que saiu do jogo: quem o tinha recebe um que esteja livre
function tirarRemovidos(e) {
  const fora = l => !FUNCOES[l.classe], d = e.draft;
  if (d) d.pool = d.pool.filter(l => !fora(l));
  e.mercado = (e.mercado || []).filter(l => !fora(l));
  for (const l of [...e.elenco, ...e.times.flatMap(t => t.lutadores), ...(d ? d.picks.flat() : [])]) {
    if (!fora(l)) continue;
    const livres = semTime(e);
    l.classe = livres[0] || TODAS.find(c => !e.elenco.some(x => x.classe === c));
    for (const [peca, item] of Object.entries(l.equip || {})) if (item.classe && item.classe !== l.classe) delete l.equip[peca];
  }
}

function completar(e) {
  tirarRemovidos(e);
  converterEscala(e);
  e.itens ||= [];
  virarHerois(e);
  if (!e.loja) renovarLoja(e);
  if (e.times.length === TIMES_DRAFT && !e.draft) { // jogo ja em andamento: tira as copias da vitrine
    const livres = semTime(e);
    e.mercado = e.mercado.filter(l => livres.includes(l.classe));
  }
  if (!e.propostas && !e.draft && e.times.length > 1) gerarPropostas(e); // jogo salvo de antes da janela
  if (!e.rodada && !e.draft && e.times.length > 1) zerarScout(e); // temporada sem rodada jogada: conserta jogo salvo com numeros do ano anterior
  if (e.mercadoDe !== 6) { renovarMercado(e); e.mercadoDe = 6; } // jogo salvo antigo tinha mais ofertas
  return e;
}

// o lutador como entra na arena: atributos com bonus e habilidades
function montar(l) {
  const m = { ...l, habs: [] };
  for (const item of Object.values(l.equip || {})) {
    for (const [a, v] of Object.entries(item.bonus)) m[a] += v;
    if (item.hab) m.habs.push(item.hab);
  }
  return m;
}

function comprar(e, id) {
  const item = e.loja.find(i => i.id === id);
  if (!item) return 'Esse item já saiu da loja.';
  const preco_ = RARIDADES[item.raridade].preco;
  if (e.dinheiro < preco_) return 'Dinheiro insuficiente.';
  e.dinheiro -= preco_;
  e.itens.push(item);
  e.loja = e.loja.filter(i => i.id !== id);
  return '';
}

function venderItem(e, id) {
  const item = e.itens.find(i => i.id === id);
  if (!item) return 'Item não encontrado.';
  e.dinheiro += vendaItem(item);
  e.itens = e.itens.filter(i => i.id !== id);
  return '';
}

// itemId 0 tira a peca; a que sai volta para o inventario
function equipar(e, lutadorId, peca, itemId) {
  const l = e.elenco.find(x => x.id === lutadorId);
  const item = e.itens.find(i => i.id === itemId);
  if (itemId && (!item || item.peca !== peca || !serve(item, l))) return 'Essa peça não serve nesse lutador.';
  l.equip ||= {};
  if (l.equip[peca]) e.itens.push(l.equip[peca]);
  delete l.equip[peca];
  if (item) {
    l.equip[peca] = item;
    e.itens = e.itens.filter(i => i !== item);
  }
  return '';
}

// times mais fortes entram equipados
function equiparRival(e, l, nivel) {
  l.equip = {};
  if (nivel >= 58) l.equip.peitoral = novoItem(e, 'comum', 'peitoral');
  if (nivel >= 63) l.equip.capacete = novoItem(e, nivel >= 68 ? 'lendario' : 'raro', 'capacete', l.classe);
}

// ---------- treino ----------
const ATRIBUTOS = { forca: 'Força', vida: 'Vida', agil: 'Agilidade' };
// xp = experiencia por rodada; energia = quanto recupera (+) ou gasta (-)
const TREINOS = {
  descanso: { nome: 'Descanso', xp: 0, energia: 40, custo: 0 },
  leve: { nome: 'Leve', xp: 30, energia: 10, custo: 0 },
  normal: { nome: 'Normal', xp: 55, energia: -12, custo: 15 },
  intenso: { nome: 'Intenso', xp: 90, energia: -30, custo: 40 },
};
const XP_JOGO = 10, XP_VITORIA = 5; // quem entra em campo aprende jogando
const NATURAL = 1.2;               // bonus no atributo natural da funcao
const ACADEMIA = [0, 800, 1600, 3200]; // preco de cada nivel; cada um rende +10% de xp e +3 de energia
const nivelAcademia = e => e.academia || 0;
// atributo que a funcao aprende mais rapido
const natural = l => PAPEL[l.classe].startsWith('Tanque') ? 'vida' : /^(Lutador|Duelista)/.test(PAPEL[l.classe]) ? 'forca' : 'agil';
// cada ponto custa mais quanto mais alto o atributo
const xpPonto = valor => 55 + valor;
const disposicao = l => l.energia >= 60 ? 1 : l.energia >= 30 ? 0.7 : 0.2;

// jogos salvos antes do treino nao tem estes campos
function ficha(l) {
  l.foco ||= 'forca';
  l.intensidade ||= 'leve';
  l.xp ||= { forca: 0, vida: 0, agil: 0 };
  l.energia ??= 100;
  l.ganhos ||= 0;
  l.potencial ||= Math.min(95, geral(l) + 6 + (l.id * 7) % 18);
  return l;
}

// quanto mais perto do potencial, mais devagar
const ritmo = l => Math.max(0.15, Math.min(1, (ficha(l).potencial - geral(l)) / 14));
const custoTreino = e => e.elenco.reduce((s, l) => s + TREINOS[ficha(l).intensidade].custo, 0);
// atributo que vai receber o treino desta rodada ("equilibrado" reforca o mais fraco)
const alvoTreino = l => ficha(l).foco !== 'equilibrado' ? l.foco : Object.keys(ATRIBUTOS).reduce((a, b) => l[b] < l[a] ? b : a);
// quanto de xp o heroi ganha na proxima rodada com o plano atual
function previsao(e, l, intensidade = ficha(l).intensidade, ganhou = false) {
  const joga = e.titulares.includes(l.id) && e.fin?.fora?.id !== l.id, atributo = alvoTreino(l);
  const treino = TREINOS[intensidade].xp * disposicao(l) * (atributo === natural(l) ? NATURAL : 1) * (1 + 0.1 * nivelAcademia(e));
  return Math.round((treino + (joga ? XP_JOGO + (ganhou ? XP_VITORIA : 0) : 0)) * ritmo(l));
}

function treinar(e, ganhou) {
  const subiram = [];
  let custo = 0;
  for (const l of e.elenco) {
    ficha(l);
    let intensidade = l.intensidade;
    if (TREINOS[intensidade].custo > Math.max(0, e.dinheiro - custo)) intensidade = 'leve'; // sem caixa, treina leve
    const plano = TREINOS[intensidade], atributo = alvoTreino(l);
    custo += plano.custo;
    l.xp[atributo] += previsao(e, l, intensidade, ganhou);
    l.energia = Math.max(0, Math.min(100, l.energia + plano.energia + (plano.energia > 0 ? 3 * nivelAcademia(e) : 0)));
    const antes = l[atributo];
    while (l.xp[atributo] >= xpPonto(l[atributo]) && l[atributo] < 100) { l.xp[atributo] -= xpPonto(l[atributo]); l[atributo]++; l.ganhos++; }
    if (l[atributo] > antes) subiram.push({ nome: FUNCOES[l.classe], atributo: ATRIBUTOS[atributo], de: antes, valor: l[atributo] });
  }
  e.dinheiro -= custo;
  return { subiram, custo };
}

function melhorarAcademia(e) {
  const n = nivelAcademia(e) + 1;
  if (n >= ACADEMIA.length) return 'A academia já está no nível máximo.';
  if (e.dinheiro < ACADEMIA[n]) return 'Dinheiro insuficiente.';
  e.dinheiro -= ACADEMIA[n];
  e.academia = n;
  return `Academia no nível ${n}.`;
}

// os rivais tambem evoluem ao longo da temporada
function treinarRivais(e) {
  // nas ligas, o rival nao passa do teto da liga
  const teto = carreira(e) ? centroLiga(nivelLiga(e)) + 5 : 100;
  for (const t of e.times.slice(1)) for (const l of t.lutadores) {
    if (sorteio(e) < 0.45 && geral(l) < teto) { const a = escolha(e, Object.keys(ATRIBUTOS)); l[a] = limitar(l[a] + 1); }
  }
}

const titulares = (e, t = 0) => t === 0 ? e.titulares.filter(id => e.fin?.fora?.id !== id).map(id => e.elenco.find(l => l.id === id)) : e.times[t].lutadores;
const forcaTime = lista => lista.reduce((s, l) => s + geral(montar(l)) + (montar(l).habs.length * 3), 0) / lista.length;

// metodo do circulo: cada time enfrenta todos os outros uma vez
function calendario(n) {
  const giro = Array.from({ length: n - 1 }, (_, i) => i + 1), rodadas = [];
  for (let r = 0; r < n - 1; r++) {
    const fila = [0, ...giro];
    rodadas.push(Array.from({ length: n / 2 }, (_, i) => [fila[i], fila[n - 1 - i]]));
    giro.unshift(giro.pop());
  }
  return rodadas;
}

const zerar = t => Object.assign(t, { j: 0, v: 0, d: 0, pts: 0, sg: 0, rj: 0, abt: 0, mor: 0 });
const saldo = t => (t.abt || 0) - (t.mor || 0);

// na liga do draft cada heroi e unico: o mercado so vende quem nao esta em time nenhum
function semTime(e) {
  const usados = new Set([...e.elenco, ...e.times.slice(1).flatMap(t => t.lutadores)].map(l => l.classe));
  return TODAS.filter(c => !usados.has(c));
}
function renovarMercado(e) {
  const unico = e.times.length === TIMES_DRAFT, sobra = unico ? semTime(e) : TODAS;
  const classes = unico ? [] : Array.from({ length: 6 }, () => escolha(e, sobra));
  while (unico && sobra.length && classes.length < 6) classes.push(...sobra.splice(Math.floor(sorteio(e) * sobra.length), 1));
  const nivel = () => carreira(e) ? centroLiga(nivelLiga(e)) - 4 + sorteio(e) * 10 : 42 + sorteio(e) * 38;
  e.mercado = classes.map(c => novoLutador(e, c, nivel()));
}

function sortearRivais(e) {
  const niveis = TIMES.map((_, i) => 47 + i * 1.25 + Math.min(12, (e.temporada - 1) * 2.5));
  for (let t = 1; t < e.times.length; t++) {
    const nivel = niveis.splice(Math.floor(sorteio(e) * niveis.length), 1)[0];
    e.times[t].lutadores = sortearClasses(e).map(c => novoLutador(e, c, nivel));
    for (const l of e.times[t].lutadores) equiparRival(e, l, nivel);
  }
}

function novoJogo(nomeTime, semente) {
  const e = { sorte: semente >>> 0 || 1, ultimoId: 0, temporada: 1, rodada: 0, dinheiro: DINHEIRO_INICIAL, historico: null, herois: true };
  e.elenco = ORDEM.map(c => novoLutador(e, c, 55));
  e.titulares = e.elenco.map(l => l.id);
  e.times = [nomeTime || 'Meu Time', ...TIMES].map(nome => zerar({ nome, lutadores: [] }));
  sortearRivais(e);
  e.jogos = calendario(e.times.length);
  renovarMercado(e);
  return completar(e);
}

// Jogo novo de verdade: liga inicial de 4 times e draft dos 20 herois, sem repetir.
const TIMES_DRAFT = 4;
// escada de ligas, da mais fraca para a mais forte; todo time novo comeca na primeira
const LIGAS = ['Liga de Entrada', 'Liga Amadora', 'Liga Bronze', 'Liga Prata', 'Liga Ouro', 'Liga Platina',
  'Liga Esmeralda', 'Liga Diamante', 'Liga Mestre', 'Liga dos Campeões', 'Liga das Lendas'];
// overall de cada liga: Entrada 10-20, sobe 8 por degrau, Lendas 90-100
const centroLiga = n => 15 + 8 * n;
// jogo salvo na escala antiga (todos perto de 55): traz para a faixa da liga
function converterEscala(e) {
  if (!carreira(e) || e.escala) return;
  const d = e.draft, ajuste = centroLiga(Math.max(0, LIGAS.indexOf(e.liga))) - 55;
  const todos = new Set([...e.elenco, ...e.mercado, ...e.times.flatMap(t => t.lutadores), ...(d ? [...d.pool, ...d.picks.flat()] : [])]);
  for (const l of todos) {
    for (const a of Object.keys(ATRIBUTOS)) l[a] = limitar(l[a] + ajuste);
    l.potencial = 100;
  }
  e.escala = 2;
}

function novoDraft(nomeTime, tecnico, semente) {
  const e = { sorte: semente >>> 0 || 1, ultimoId: 0, temporada: 1, rodada: 0, dinheiro: DINHEIRO_INICIAL, historico: null, herois: true,
    tecnico: tecnico || 'Técnico', liga: LIGAS[0], escala: 2, elenco: [], titulares: [] };
  const sobra = [...TIMES], tirar = lista => lista.splice(Math.floor(sorteio(e) * lista.length), 1)[0];
  const nomes = [nomeTime || 'Meu Time', ...Array.from({ length: TIMES_DRAFT - 1 }, () => tirar(sobra))];
  e.times = nomes.map(nome => zerar({ nome, lutadores: [] }));
  const lugares = nomes.map((_, i) => i);
  e.draft = { pool: TODAS.map(c => novoLutador(e, c, centroLiga(0))), ordem: nomes.map(() => tirar(lugares)), vez: 0, picks: nomes.map(() => []) };
  e.jogos = calendarioDuplo(TIMES_DRAFT);
  renovarMercado(e);
  return completar(e);
}
const calendarioDuplo = n => calendario(n).concat(calendario(n).map(r => r.map(([a, b]) => [b, a]))); // turno e returno
const totalEscolhas = e => e.times.length * TITULARES;
// ordem em serpente: quem escolhe por ultimo numa rodada abre a seguinte
function quemEscolhe(e) {
  const { ordem, vez } = e.draft, n = ordem.length, pos = vez % n;
  return ordem[Math.floor(vez / n) % 2 ? n - 1 - pos : pos];
}
// o rival pega o mais forte, dando preferencia ao que ainda falta no time (tanque primeiro)
function escolhaDoRival(e) {
  const tem = e.draft.picks[quemEscolhe(e)].map(l => PAPEL[l.classe]), tanque = tem.some(p => p.startsWith('Tanque'));
  const nota = l => geral(l) + (tem.includes(PAPEL[l.classe]) ? 0 : 6) + (!tanque && PAPEL[l.classe].startsWith('Tanque') ? 6 : 0);
  return e.draft.pool.reduce((a, b) => nota(b) > nota(a) ? b : a).id;
}
function escolherNoDraft(e, id) {
  const d = e.draft, i = d ? d.pool.findIndex(l => l.id === id) : -1;
  if (i < 0) return 'Esse herói já foi escolhido.';
  d.picks[quemEscolhe(e)].push(...d.pool.splice(i, 1));
  if (++d.vez < totalEscolhas(e)) return '';
  e.elenco = d.picks[0];
  e.titulares = e.elenco.map(l => l.id);
  for (let t = 1; t < e.times.length; t++) e.times[t].lutadores = d.picks[t];
  delete e.draft;
  renovarMercado(e);
  gerarPropostas(e);
  return '';
}

const acabou = e => e.rodada >= e.jogos.length;

function adversario(e) {
  const par = e.jogos[e.rodada].find(p => p.includes(0));
  return par[0] === 0 ? par[1] : par[0];
}

function classificacao(e) {
  return e.times.map((t, i) => ({ ...t, i })).sort((a, b) => b.pts - a.pts || b.sg - a.sg || saldo(b) - saldo(a) || a.nome.localeCompare(b.nome, 'pt'));
}

function registrar(e, a, b, rounds, abates) {
  [[a, 0, 1], [b, 1, 0]].forEach(([t, eu, outro]) => {
    const x = e.times[t], ganhou = rounds[eu] > rounds[outro];
    x.j++; x[ganhou ? 'v' : 'd']++; x.pts += ganhou ? 3 : 0;
    x.sg += rounds[eu] - rounds[outro]; x.rj = (x.rj || 0) + rounds[0] + rounds[1];
    x.abt = (x.abt || 0) + abates[eu]; x.mor = (x.mor || 0) + abates[outro];
  });
}

// Numeros de cada lutador na temporada, para o scout: abates, mortes, assistencias e dano.
const ESTATISTICAS = ['abates', 'mortes', 'assist', 'dano'];
function anotar(l, s) {
  l.est ||= Object.fromEntries(ESTATISTICAS.map(c => [c, 0]));
  for (const c of ESTATISTICAS) l.est[c] += Math.round(s[c] || 0);
}
// Partida que voce nao disputa: reparte os abates e as mortes do time entre os lutadores (mais forte, mais abates).
function repartir(e, lutadores, abates, mortes) {
  const feitos = lutadores.map(() => ({ abates: 0, mortes: 0, assist: 0, dano: 0 }));
  const pesos = lutadores.map(l => Math.pow(geral(l), 3)), total = pesos.reduce((a, b) => a + b, 0);
  const escolher = () => { let x = sorteio(e) * total, i = 0; while (i < pesos.length - 1 && (x -= pesos[i]) > 0) i++; return i; };
  const outro = i => (i + 1 + Math.floor(sorteio(e) * (lutadores.length - 1))) % lutadores.length;
  for (let k = 0; k < abates; k++) {
    const i = escolher();
    feitos[i].abates++; feitos[outro(i)].assist++;
    feitos[i].dano += 90 + sorteio(e) * 90; feitos[outro(i)].dano += 40 + sorteio(e) * 60;
  }
  for (let k = 0; k < mortes; k++) feitos[Math.floor(sorteio(e) * lutadores.length)].mortes++;
  lutadores.forEach((l, i) => anotar(l, feitos[i]));
}

// Partida entre rivais: sorteada round a round pela diferenca de forca.
function resultadoRival(e, a, b) {
  const p = 1 / (1 + Math.pow(10, (forcaTime(e.times[b].lutadores) - forcaTime(e.times[a].lutadores)) / 14));
  const rounds = [0, 0], abates = [0, 0];
  while (Math.max(...rounds) < 2) {
    const v = sorteio(e) < p ? 0 : 1;
    rounds[v]++;
    abates[v] += 8 + Math.floor(sorteio(e) * 4);
    abates[1 - v] += 5 + Math.floor(sorteio(e) * 4);
  }
  registrar(e, a, b, rounds, abates);
  repartir(e, e.times[a].lutadores, abates[0], abates[1]);
  repartir(e, e.times[b].lutadores, abates[1], abates[0]);
}

// Fecha a rodada com o resultado da sua luta. rounds e abates: [seu, dele].
// liga mais alta paga mais, para cobrir os salarios
function premios(e) {
  const x = carreira(e) ? 1 + 0.25 * nivelLiga(e) : 1;
  return [PREMIO_VITORIA * x, PREMIO_DERROTA * x].map(Math.round);
}

function fecharRodada(e, rounds, abates) {
  const rival = adversario(e);
  for (const [a, b] of e.jogos[e.rodada]) {
    if (a === 0 || b === 0) registrar(e, 0, rival, rounds, abates);
    else resultadoRival(e, a, b);
  }
  const ganhou = rounds[0] > rounds[1];
  const premio = premios(e)[ganhou ? 0 : 1];
  const emCampo = titulares(e).map(l => l.id);
  const folha = e.elenco.reduce((s, l) => s + salario(l), 0);
  e.dinheiro += premio - folha;
  const treino = treinar(e, ganhou);
  treinarRivais(e);
  e.rodada++;
  completar(e);
  renovarMercado(e);
  renovarLoja(e);
  gerarPropostas(e);
  const resumo = { ganhou, rounds, abates, rival: e.times[rival].nome, premio, folha, bonus: 0, treino };
  if (acabou(e)) {
    const posicao = classificacao(e).findIndex(t => t.i === 0) + 1;
    resumo.bonus = carreira(e) ? (e.times.length === TIMES_DRAFT ? [3000, 1500, 800, 300] : [3000, 1500, 800, 500, 350, 250])[posicao - 1]
      : posicao === 1 ? 5000 : posicao <= 3 ? 2500 : posicao <= 10 ? 1000 : 300;
    e.dinheiro += resumo.bonus;
    e.historico = { posicao, campeao: classificacao(e)[0].nome };
    if (carreira(e) && posicao <= 3) { // trofeu vai para a estante: "liga-lugar" -> quantas vezes
      const chave = `${nivelLiga(e)}-${posicao - 1}`;
      (e.trofeus ||= {})[chave] = (e.trofeus[chave] || 0) + 1;
      resumo.trofeu = [nivelLiga(e), posicao - 1];
    }
  }
  resumo.financas = financasDaRodada(e, { ganhou, rounds, abates, premio, folha, bonus: resumo.bonus, emCampo,
    treino: treino.custo || 0, subiram: treino.subiram.length });
  return resumo;
}

// acesso por liga (as duas primeiras tem 4 times; da Bronze para cima, 6)
const regra = n => n === 0 ? { times: 4, sobem: 1, caem: 0 } : n === 1 ? { times: 4, sobem: 3, caem: 1 } : { times: 6, sobem: 3, caem: 3 };
// carreira = jogo do draft (o modo antigo tinha um time para cada nome)
const carreira = e => e.times.length <= 6;
const nivelLiga = e => Math.max(0, LIGAS.indexOf(e.liga));
// +1 sobe, -1 cai, 0 fica, para quem terminou nessa posicao (1 = campeao)
function passoDe(e, posicao) {
  const r = regra(nivelLiga(e));
  return posicao <= r.sobem ? 1 : posicao > e.times.length - r.caem ? -1 : 0;
}
const destino = e => Math.max(0, Math.min(LIGAS.length - 1, nivelLiga(e) + passoDe(e, e.historico.posicao)));
const nomeLivre = e => { const sobra = TIMES.filter(n => !e.times.some(t => t.nome === n)); return sobra[Math.floor(sorteio(e) * sobra.length)]; };
// heroi para um time rival: de preferencia um que ninguem usa
function heroiRival(e, time) {
  const meus = [...e.elenco, ...time.lutadores].map(l => l.classe), usados = [...meus, ...e.times.slice(1).flatMap(t => t.lutadores).map(l => l.classe)];
  const livres = TODAS.filter(c => !usados.includes(c));
  return escolha(e, livres.length ? livres : TODAS.filter(c => !meus.includes(c)));
}
// deixa a liga com o numero de times dela; na de 4 times os herois voltam a ser unicos
function ajustarTimes(e) {
  const n = nivelLiga(e), total = regra(n).times;
  e.times.length = Math.min(e.times.length, total);
  while (e.times.length < total) {
    const t = zerar({ nome: nomeLivre(e), lutadores: [] });
    e.times.push(t);
    while (t.lutadores.length < TITULARES) {
      const l = novoLutador(e, heroiRival(e, t), centroLiga(n) - 2);
      t.lutadores.push(l);
      equiparRival(e, l, centroLiga(n));
    }
  }
  if (total === TIMES_DRAFT) {
    const vistos = new Set(e.elenco.map(l => l.classe));
    for (const t of e.times.slice(1)) t.lutadores.forEach((l, i) => {
      if (vistos.has(l.classe)) {
        const livres = TODAS.filter(c => !vistos.has(c) && !e.times.slice(1).some(o => o.lutadores.some(x => x.classe === c)));
        if (livres.length) t.lutadores[i] = l = novoLutador(e, escolha(e, livres), centroLiga(n) - 2);
      }
      vistos.add(l.classe);
    });
  }
  e.jogos = calendarioDuplo(total);
}
// quem tomou o mesmo caminho vai junto; os outros sao trocados, e todos acompanham o nivel da liga
function mudarDeLiga(e) {
  const novo = destino(e);
  if (novo === nivelLiga(e)) return;
  const meu = passoDe(e, e.historico.posicao);
  const saem = classificacao(e).filter((t, pos) => t.i && passoDe(e, pos + 1) !== meu).map(t => t.i);
  for (const i of saem) e.times[i].nome = nomeLivre(e);
  for (const t of e.times.slice(1)) for (const l of t.lutadores)
    for (const a of Object.keys(ATRIBUTOS)) l[a] = limitar(centroLiga(novo) - 2 + (sorteio(e) - 0.5) * 7); // um pouco abaixo do centro: da para alcancar treinando
  e.liga = LIGAS[novo];
}

// o scout e por temporada: cada liga nova comeca com os numeros de todo mundo zerados
function zerarScout(e) {
  for (const l of [...e.elenco, ...(e.mercado || []), ...e.times.flatMap(t => t.lutadores || [])]) delete l.est;
}

function proximaTemporada(e) {
  const eraCarreira = carreira(e);
  if (eraCarreira && e.historico) mudarDeLiga(e); // antes de zerar a tabela
  viraDeAno(e);
  e.temporada++; e.rodada = 0; e.historico = null;
  for (const l of e.elenco) Object.assign(ficha(l), { energia: 100, ganhos: 0 }); // ferias
  if (eraCarreira) ajustarTimes(e);
  e.times.forEach(zerar);
  zerarScout(e);
  if (!eraCarreira) sortearRivais(e); // na carreira cada rival segue com o seu time
  renovarMercado(e);
  gerarPropostas(e);
}

// ---------- Financas: patrocinio, missoes, eventos e investimento ----------
// Equilibrio: tudo que vem de fora das partidas tem teto. O teto (e o maior lucro de um ano de
// investimento) somados ficam abaixo do que as partidas pagam mesmo perdendo todas.
const redondo = (v, p = 10) => Math.round(v / p) * p;
const tetoExtra = e => redondo(0.3 * e.jogos.length * (premios(e)[0] + premios(e)[1]) / 2);
const limiteAplicar = e => redondo(tetoExtra(e) * 0.7, 50);
const JANELA = 2; // contratos e aplicacoes so nas primeiras rodadas do ano

// valores sao fracoes do teto
const PATROCINIOS = {
  padaria: { nome: 'Padaria Olimpo', perfil: 'Seguro', fixo: 0.2, bonus: 0.1, multa: 0, meta: 'Vencer 2 partidas no ano', ok: (e, f) => f.vitorias >= 2 },
  trovao: { nome: 'Energético Trovão', perfil: 'Ambicioso', fixo: 0.12, bonus: 0.32, multa: 0, meta: 'Terminar entre os 2 primeiros', ok: e => classificacao(e).findIndex(t => t.i === 0) < 2 },
  tita: { nome: 'Aços Titã', perfil: 'Arriscado', fixo: 0.3, bonus: 0.2, multa: 0.15, meta: 'Vencer 4 partidas no ano', ok: (e, f) => f.vitorias >= 4 },
};
// missoes: quanto = passos para cumprir; anda(r) = quanto a partida andou; seguida = zera quando falha
const MISSOES = {
  trinca: { nome: 'Embalado', texto: 'Vença 3 partidas seguidas', quanto: 3, paga: 0.12, seguida: true, anda: r => r.ganhou ? 1 : 0 },
  varrida: { nome: 'Sem dar chance', texto: 'Vença uma partida sem perder round', quanto: 1, paga: 0.08, anda: r => r.ganhou && r.rounds[1] === 0 ? 1 : 0 },
  artilharia: { nome: 'Artilharia', texto: 'Some 90 abates no ano', quanto: 90, paga: 0.09, anda: r => r.abates[0] },
  academia: { nome: 'Academia', texto: 'Suba 15 pontos no treino', quanto: 15, paga: 0.09, anda: r => r.subiram },
  // as do patrocinador so existem com contrato assinado
  garoto: { nome: 'Garoto-propaganda', texto: 'Vença 2 partidas com {heroi} em campo', quanto: 2, paga: 0.1, marca: true, anda: (r, f) => r.ganhou && r.emCampo.includes(f.garoto) ? 1 : 0 },
  muralha: { nome: 'Imagem limpa', texto: 'Vença sofrendo no máximo 16 abates', quanto: 1, paga: 0.08, marca: true, anda: r => r.ganhou && r.abates[1] <= 16 ? 1 : 0 },
};
const EVENTOS = {
  autografos: { nome: 'Sessão de autógrafos', rodadas: 1, paga: 0.07 },
  exibicao: { nome: 'Luta de exibição', rodadas: 2, paga: 0.16 },
  comercial: { nome: 'Comercial de TV', rodadas: 3, paga: 0.26 },
};
const APLICACOES = {
  poupanca: { nome: 'Cofre do Banco', risco: 'Sem risco', sobe: 0.08, cai: 0, chance: 1 },
  fundo: { nome: 'Fundo dos Heróis', risco: 'Risco médio', sobe: 0.2, cai: 0, chance: 0.7 },
  capas: { nome: 'Fábrica de Capas', risco: 'Risco alto', sobe: 0.55, cai: -0.3, chance: 0.55 },
};

function financas(e) {
  return e.fin ||= { vitorias: 0, premios: 0, salarios: 0, treino: 0, extra: 0, patro: null, garoto: null, missoes: {}, eventos: [], fora: null, aplicacoes: [], anos: [] };
}
// dinheiro de fora entra por aqui: nunca passa do teto do ano
// o bonus do patrocinador fica reservado no teto: missoes e eventos nao comem a meta
const sobraExtra = (e, reserva = PATROCINIOS[financas(e).patro]?.bonus || 0) => Math.max(0, tetoExtra(e) - financas(e).extra - (reserva ? valorDe(e, reserva) : 0));
function receberExtra(e, valor, reserva) {
  const f = financas(e), v = Math.min(Math.round(valor), sobraExtra(e, reserva));
  f.extra += v; e.dinheiro += v;
  return v;
}
const valorDe = (e, fracao) => redondo(tetoExtra(e) * fracao, 5);
const naJanela = e => e.rodada < JANELA && !acabou(e);
const foraDeCombate = (e, id) => financas(e).fora?.id === id;

function assinar(e, id) {
  const f = financas(e), p = PATROCINIOS[id];
  if (!p || f.patro) return 'Você já tem patrocinador este ano.';
  if (!naJanela(e)) return `Contratos só até a rodada ${JANELA}.`;
  f.patro = id;
  const time = titulares(e);
  f.garoto = time[Math.floor(sorteio(e) * time.length)].id;
  return `Contrato com ${p.nome}: +$${receberExtra(e, valorDe(e, p.fixo))}.`;
}

// o heroi fica fora por algumas rodadas; um reserva entra no lugar, se houver
function enviarEvento(e, tipo, id) {
  const f = financas(e), ev = EVENTOS[tipo], l = e.elenco.find(x => x.id === id);
  if (!ev || !l) return 'Evento indisponível.';
  if (f.fora) return 'Já há um herói em evento.';
  if (f.eventos.includes(tipo)) return 'Esse evento já aconteceu este ano.';
  if (e.jogos.length - e.rodada < ev.rodadas) return 'Não sobram rodadas suficientes.';
  let sub = null;
  if (e.titulares.includes(id)) {
    sub = e.elenco.find(x => !e.titulares.includes(x.id))?.id ?? null;
    if (sub !== null) escalar(e, sub, id);
  }
  f.fora = { id, tipo, falta: ev.rodadas, sub };
  f.eventos.push(tipo);
  return `${FUNCOES[l.classe]} saiu para o evento: +$${receberExtra(e, valorDe(e, ev.paga))}.`;
}

function aplicar(e, tipo, valor, anos) {
  const f = financas(e), a = APLICACOES[tipo], usado = f.aplicacoes.reduce((s, x) => s + x.valor, 0);
  if (!a) return 'Aplicação indisponível.';
  if (!naJanela(e)) return `Aplicações só até a rodada ${JANELA}.`;
  if (usado + valor > limiteAplicar(e)) return `O banco aceita no máximo $${limiteAplicar(e)} aplicados.`;
  if (valor > e.dinheiro) return 'Dinheiro insuficiente.';
  e.dinheiro -= valor;
  f.aplicacoes.push({ tipo, valor, atual: valor, anos });
  return `$${valor} aplicados em ${a.nome}.`;
}

// depois de cada partida; devolve as linhas que aparecem no resultado
function financasDaRodada(e, r) {
  const f = financas(e), linhas = [];
  f.premios += r.premio + r.bonus; f.salarios += r.folha; f.treino += r.treino;
  if (r.ganhou) f.vitorias++;
  for (const [k, m] of Object.entries(MISSOES)) {
    if (m.marca && !f.patro) continue;
    const s = f.missoes[k] ||= { n: 0, feito: false };
    if (s.feito) continue;
    const passo = m.anda(r, f);
    s.n = m.seguida && !passo ? 0 : Math.min(m.quanto, s.n + passo);
    if (s.n >= m.quanto) { s.feito = true; linhas.push(`Missão ${m.nome}: +$${receberExtra(e, valorDe(e, m.paga))}`); }
  }
  if (f.fora && --f.fora.falta <= 0) voltarDoEvento(e);
  if (!acabou(e)) return linhas;
  const p = PATROCINIOS[f.patro];
  if (p) {
    if (p.ok(e, f)) linhas.push(`${p.nome}, meta cumprida: +$${receberExtra(e, valorDe(e, p.bonus), 0)}`);
    else if (p.multa) { const m = valorDe(e, p.multa); e.dinheiro -= m; f.extra -= m; linhas.push(`${p.nome}, meta perdida: −$${m}`); }
  }
  let lucro = 0;
  f.aplicacoes = f.aplicacoes.filter(x => {
    const a = APLICACOES[x.tipo];
    x.atual = Math.round(x.atual * (1 + (sorteio(e) < a.chance ? a.sobe : a.cai)));
    if (--x.anos > 0) return true;
    e.dinheiro += x.atual; lucro += x.atual - x.valor;
    linhas.push(`${a.nome} venceu: voltou $${x.atual} (${x.atual >= x.valor ? '+' : '−'}$${Math.abs(x.atual - x.valor)})`);
    return false;
  });
  f.anos = [...f.anos, { ano: e.temporada, partidas: f.premios, extra: f.extra + lucro }].slice(-5);
  return linhas;
}
function voltarDoEvento(e) {
  const f = financas(e), { id, sub } = f.fora;
  if (sub !== null && e.titulares.includes(sub)) escalar(e, id, sub);
  f.fora = null;
}
// ano novo: zera contratos, missoes e contas; o dinheiro aplicado continua la
function viraDeAno(e) {
  if (financas(e).fora) voltarDoEvento(e);
  Object.assign(e.fin, { vitorias: 0, premios: 0, salarios: 0, treino: 0, extra: 0, patro: null, garoto: null, missoes: {}, eventos: [] });
}

// ---------- Janela de transferencias, como no futebol ----------
// Abre nas duas primeiras rodadas do ano e de novo no meio da temporada.
function janelas(e) {
  const n = e.jogos.length, meio = Math.floor(n / 2);
  return [[0, 2], [meio, meio + (n >= 10 ? 2 : 1)]];
}
const janelaAtual = e => e.draft || acabou(e) ? null : janelas(e).find(([a, b]) => e.rodada >= a && e.rodada < b) || null;
const proximaJanela = e => janelas(e).find(([a]) => a > e.rodada) || null;
const FECHADA = 'A janela de transferências está fechada.';

const tenho = (e, classe, fora) => e.elenco.some(l => l.classe === classe && l.id !== fora);
const donoRival = (e, id) => e.times.findIndex((t, i) => i && t.lutadores.some(l => l.id === id));
const rivalPorId = (e, id) => e.times[donoRival(e, id)]?.lutadores.find(l => l.id === id);

// p = { time, dou: meu heroi ou null, recebo: heroi do rival ou null, dinheiro: positivo entra no caixa }
function motivoContra(e, p) {
  if (!janelaAtual(e)) return FECHADA;
  const meu = p.dou && e.elenco.find(l => l.id === p.dou), dele = p.recebo && e.times[p.time].lutadores.find(l => l.id === p.recebo);
  if ((p.dou && !meu) || (p.recebo && !dele)) return 'Essa proposta não vale mais.';
  if (meu && foraDeCombate(e, meu.id)) return 'Ele está num evento.';
  if (dele && tenho(e, dele.classe, p.dou)) return `Você já tem ${FUNCOES[dele.classe]}.`;
  if (dele && !meu && e.elenco.length >= ELENCO_MAX) return `Elenco cheio (${ELENCO_MAX}). Venda alguém antes.`;
  if (meu && !dele && e.elenco.length <= TITULARES) return `Você precisa de pelo menos ${TITULARES} lutadores.`;
  if (p.dinheiro < 0 && e.dinheiro < -p.dinheiro) return 'Dinheiro insuficiente.';
  return '';
}

function negociar(e, p) {
  const erro = motivoContra(e, p);
  if (erro) return erro;
  const rival = e.times[p.time];
  const meu = p.dou && e.elenco.find(l => l.id === p.dou), dele = p.recebo && rival.lutadores.find(l => l.id === p.recebo);
  e.dinheiro += p.dinheiro;
  if (meu) {
    for (const peca of Object.keys(meu.equip || {})) equipar(e, meu.id, peca, 0);
    const titular = e.titulares.includes(meu.id);
    e.elenco = e.elenco.filter(l => l !== meu);
    if (titular) {
      const sobe = dele || e.elenco.filter(l => !e.titulares.includes(l.id) && !foraDeCombate(e, l.id)).sort((a, b) => geral(b) - geral(a))[0];
      e.titulares = e.titulares.map(id => id === meu.id ? sobe.id : id);
    }
  }
  if (dele) {
    e.elenco.push(dele);
    rival.lutadores = rival.lutadores.filter(l => l !== dele);
  }
  if (meu) rival.lutadores.push(meu);
  // o rival sempre fica com o time completo
  if (rival.lutadores.length > TITULARES) {
    const sai = rival.lutadores.filter(l => l !== meu).sort((a, b) => geral(a) - geral(b))[0];
    rival.lutadores = rival.lutadores.filter(l => l !== sai);
  }
  while (rival.lutadores.length < TITULARES) {
    const usados = new Set(rival.lutadores.map(l => l.classe));
    const c = semTime(e).find(x => !usados.has(x) && x !== dele?.classe) || TODAS.find(x => !usados.has(x) && x !== dele?.classe);
    rival.lutadores.push(novoLutador(e, c, centroLiga(Math.max(0, LIGAS.indexOf(e.liga)))));
  }
  e.mercado = e.mercado.filter(l => e.times.length > TIMES_DRAFT || semTime(e).includes(l.classe));
  e.propostas = (e.propostas || []).filter(x => x.id !== p.id && motivoContra(e, x) !== 'Essa proposta não vale mais.');
  return '';
}

const pedido = l => redondo(preco(l) * 1.25);

// voce manda a proposta: dinheiro que oferece e, se quiser, um heroi seu na troca
function propor(e, alvoId, valor, meuId) {
  const time = donoRival(e, alvoId), alvo = rivalPorId(e, alvoId);
  if (!alvo) return 'Ele não está mais nesse time.';
  const meu = meuId ? e.elenco.find(l => l.id === meuId) : null;
  const p = { time, dou: meu?.id || null, recebo: alvo.id, dinheiro: -valor };
  const erro = motivoContra(e, p);
  if (erro) return erro;
  const oferta = valor + (meu ? preco(meu) : 0), nome = e.times[time].nome;
  if (oferta >= pedido(alvo)) {
    negociar(e, p);
    return `${nome} aceitou! ${FUNCOES[alvo.classe]} é seu.`;
  }
  if (oferta >= preco(alvo) * 0.85) {
    const contra = { ...p, id: ++e.ultimoId, dinheiro: -redondo(pedido(alvo) - (meu ? preco(meu) : 0)), contra: true };
    e.propostas = [...(e.propostas || []).filter(x => !(x.contra && x.recebo === alvo.id)), contra];
    return `${nome} fez uma contraproposta: veja em Propostas.`;
  }
  return `${nome} recusou. Quer algo perto de $${pedido(alvo)}.`;
}

function recusar(e, id) {
  e.propostas = (e.propostas || []).filter(x => x.id !== id);
  return 'Proposta recusada.';
}

// pedidos dos outros times: chegam a cada rodada de janela aberta
function gerarPropostas(e) {
  e.propostas = [];
  if (!janelaAtual(e)) return;
  const sortear = lista => lista[Math.floor(sorteio(e) * lista.length)];
  const quantas = 1 + Math.floor(sorteio(e) * 2);
  for (let k = 0; k < quantas; k++) {
    const time = 1 + Math.floor(sorteio(e) * (e.times.length - 1));
    const meu = sortear(e.elenco.filter(l => !e.propostas.some(p => p.dou === l.id)));
    if (!meu || e.times[time].lutadores.some(l => l.classe === meu.classe)) continue;
    const soTroca = e.elenco.length <= TITULARES; // sem reserva, dinheiro puro nao da para aceitar
    const troco = (soTroca || sorteio(e) < 0.5) && sortear(e.times[time].lutadores.filter(l => !tenho(e, l.classe, meu.id)));
    if (soTroca && !troco) continue;
    const dinheiro = troco ? redondo(preco(meu) * 1.1 - preco(troco)) : redondo(preco(meu) * (1.05 + sorteio(e) * 0.35));
    e.propostas.push({ id: ++e.ultimoId, time, dou: meu.id, recebo: troco ? troco.id : null, dinheiro });
  }
}

// Devolvem '' quando deu certo, ou o motivo.
function contratar(e, id) {
  if (!janelaAtual(e)) return FECHADA;
  const l = e.mercado.find(x => x.id === id);
  if (!l) return 'Esse lutador já saiu do mercado.';
  if (e.elenco.length >= ELENCO_MAX) return `Elenco cheio (${ELENCO_MAX}). Venda alguém antes.`;
  if (e.dinheiro < preco(l)) return 'Dinheiro insuficiente.';
  e.dinheiro -= preco(l);
  e.elenco.push(l);
  e.mercado = e.mercado.filter(x => x.id !== id);
  return '';
}

function vender(e, id) {
  if (!janelaAtual(e)) return FECHADA;
  if (e.titulares.includes(id)) return 'Tire dos titulares antes de vender.';
  if (foraDeCombate(e, id)) return 'Ele está num evento.';
  if (e.elenco.length <= TITULARES) return `Você precisa de pelo menos ${TITULARES} lutadores.`;
  const l = e.elenco.find(x => x.id === id);
  for (const peca of Object.keys(l.equip || {})) equipar(e, id, peca, 0);
  e.dinheiro += venda(l);
  e.elenco = e.elenco.filter(x => x.id !== id);
  return '';
}

// Poe um reserva no lugar de um titular.
function escalar(e, entra, sai) {
  if (e.fin?.fora?.id === entra && e.fin.fora.falta > 0) return;
  e.titulares = e.titulares.map(id => id === sai ? entra : id);
}

if (typeof module !== 'undefined')
  module.exports = { LIGAS, regra, passoDe, centroLiga, premios, destino, regra, passoDe, novoDraft, quemEscolhe, escolhaDoRival, escolherNoDraft, anotar, novoJogo, fecharRodada, proximaTemporada, contratar, vender, escalar, adversario,
    classificacao, titulares, acabou, geral, preco, salario, ELENCO_MAX, ficha, custoTreino, completar, montar, comprar, equipar, venderItem, novoItem, PECAS, HABILIDADES,
    financas, TREINOS, ACADEMIA, previsao, xpPonto, melhorarAcademia, tetoExtra, sobraExtra, janelas, janelaAtual, proximaJanela, propor, negociar, recusar, motivoContra, pedido, gerarPropostas, limiteAplicar, assinar, enviarEvento, aplicar };
