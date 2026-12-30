// Joga temporadas inteiras sem tela, com a mesma simulacao da arena.
const fs = require('fs'), assert = require('assert');
process.chdir(require('path').join(__dirname, '../src'));
const src = fs.readFileSync('sim.js', 'utf8') + fs.readFileSync('liga.js', 'utf8').replace(/if \(typeof module[\s\S]*$/, '');
new Function('assert', 'module', src.replace(/if \(typeof module[\s\S]*?;\n(?=\/\/ Regras da liga)/, '') + `
function partida(times, semente) {
  const rounds = [0, 0], abates = [0, 0];
  for (let n = 1; Math.max(...rounds) < 2; n++) {
    const s = criarRodada(semente + n, times);
    for (let t = 0; s.vencedor === null; t++) { assert(t < 60 * 200, 'round nao terminou'); passo(s, 1 / 60); }
    rounds[s.vencedor]++; abates[0] += s.placar[0]; abates[1] += s.placar[1];
  }
  return [rounds, abates];
}
for (const semente of [1, 2, 3]) {
  const e = novoJogo('Teste', semente * 977);
  assert.strictEqual(e.times.length, 20);
  assert.strictEqual(e.jogos.length, 19);
  const pares = new Set(e.jogos.flat().map(p => [...p].sort((a, b) => a - b).join()));
  assert.strictEqual(pares.size, 190, 'todos contra todos uma vez');
  // nas temporadas 2 e 3 do teste todos treinam pesado, para medir a evolucao
  const inicio = e.elenco.map(geral);
  if (semente > 1) e.elenco.map(ficha).forEach(l => l.intensidade = 'intenso');
  while (!acabou(e)) {
    const [r, a] = partida([titulares(e), e.times[adversario(e)].lutadores], semente * 100 + e.rodada);
    fecharRodada(e, r, a);
  }
  assert(e.times.every(t => t.j === 19 && t.pts === t.v * 3));
  assert.strictEqual(e.times.reduce((s, t) => s + t.v, 0), 190);
  console.log('temporada', semente, 'posicao', e.historico.posicao, 'vitorias', e.times[0].v, 'caixa', e.dinheiro, 'campeao', e.historico.campeao);
  console.log('  geral', inicio.join(' '), '->', e.elenco.map(geral).join(' '));
  assert(e.elenco.every((l, i) => geral(l) >= inicio[i]));
  e.dinheiro = Math.max(e.dinheiro, 5000);
  e.rodada = 0; // negocios so com a janela aberta
  const antes = e.dinheiro, alvo = [...e.mercado].sort((a, b) => preco(a) - preco(b))[0];
  assert.strictEqual(contratar(e, alvo.id), '');
  assert.strictEqual(e.dinheiro, antes - preco(alvo));
  escalar(e, alvo.id, e.titulares[0]);
  assert(e.titulares.includes(alvo.id) && titulares(e).length === 5);
  assert.notStrictEqual(vender(e, alvo.id), '', 'nao vende titular');
  proximaTemporada(e);
  assert(e.rodada === 0 && e.times.every(t => t.pts === 0));
  assert([...e.elenco, ...e.mercado, ...e.times.flatMap(t => t.lutadores || [])].every(l => !l.est), 'scout nao zerou na temporada nova');
}
console.log('liga ok');
`)(assert, undefined);

{ // draft: 4 times, 5 herois cada, sem repetir, serpente; depois a liga de turno e returno
  const L = require('../src/liga.js');
  const e = L.novoDraft('Atenas', 'Técnico', 7);
  const quem = [];
  while (e.draft) { quem.push(L.quemEscolhe(e)); if (L.escolherNoDraft(e, L.escolhaDoRival(e))) throw new Error('draft travou'); }
  const todos = e.times.map((t, i) => i ? t.lutadores : e.elenco);
  if (todos.some(t => t.length !== 5) || new Set(todos.flat().map(l => l.classe)).size !== 20) throw new Error('draft repetiu ou faltou heroi');
  if (quem[3] !== quem[4] || e.jogos.length !== 6 || e.times.length !== 4) throw new Error('ordem ou calendario errado');
  if (e.mercado.some(l => todos.flat().some(x => x.classe === l.classe))) throw new Error('mercado vendeu copia');
  e.elenco.pop();
  L.completar(e);
  const jogar = posicao => { e.historico = { posicao }; L.proximaTemporada(e); };
  const faixa = (lista, n, folga) => lista.every(l => Math.abs((l.forca + l.vida + l.agil) / 3 - L.centroLiga(n)) <= folga);
  const rivais = () => e.times.slice(1).flatMap(t => t.lutadores);
  const nova = L.novoDraft('A', 'B', 9);
  if (!faixa(nova.draft.pool, 0, 9)) throw new Error('entrada fora da faixa');
  const herois = () => e.times.slice(1).flatMap(t => t.lutadores.map(l => l.classe)).join();
  const antes = herois();
  jogar(4); if (e.liga !== L.LIGAS[0]) throw new Error('caiu abaixo da primeira liga');
  jogar(2); if (e.liga !== L.LIGAS[0]) throw new Error('na entrada so o campeao sobe');
  if (herois() !== antes) throw new Error('mudou sem trocar de liga');
  jogar(1); if (e.liga !== L.LIGAS[1]) throw new Error('nao subiu');
  if (!faixa(rivais(), 1, 6)) throw new Error('rivais fora da faixa'); 
  jogar(3); if (e.liga !== L.LIGAS[2] || e.times.length !== 6 || e.jogos.length !== 10) throw new Error('bronze deveria ter 6 times');
  if (e.times.some(t => t.lutadores.length !== (t === e.times[0] ? 0 : 5))) throw new Error('rival incompleto');
  jogar(3); if (e.liga !== L.LIGAS[3]) throw new Error('3o nao subiu');
  jogar(4); if (e.liga !== L.LIGAS[2]) throw new Error('4o nao caiu');
  jogar(6); if (e.liga !== L.LIGAS[1] || e.times.length !== 4 || e.jogos.length !== 6) throw new Error('nao voltou para 4 times');
  if (new Set([...e.elenco, ...e.times.slice(1).flatMap(t => t.lutadores)].map(l => l.classe)).size !== e.elenco.length + 15) throw new Error('heroi repetido na liga de 4');
  jogar(4); if (e.liga !== L.LIGAS[0]) throw new Error('4o da amadora nao caiu');
  if (new Set(e.times.map(t => t.nome)).size !== 4) throw new Error('nomes repetidos');
  console.log('draft ok');
}

{ // financas: o que vem de fora nunca passa do que as partidas pagam, mesmo perdendo todas
  const L = require('../src/liga.js'), assert = require('assert');
  for (const [placar, anos] of [[[2, 0], 1], [[0, 2], 1], [[2, 0], 2]]) {
    const e = L.novoDraft('A', 'B', 11);
    while (e.draft) L.escolherNoDraft(e, L.escolhaDoRival(e));
    const teto = L.tetoExtra(e), caixa = e.dinheiro, limite = L.limiteAplicar(e);
    L.assinar(e, 'tita');
    assert(e.dinheiro > caixa, 'contrato nao pagou');
    L.aplicar(e, 'poupanca', limite, anos);
    assert(L.aplicar(e, 'poupanca', 100, 1).includes('máximo'), 'passou do limite');
    const fora = e.titulares[0];
    L.enviarEvento(e, 'comercial', fora);
    assert(!e.titulares.map(id => id).length === false && e.fin.fora.id === fora, 'evento');
    let partidas = 0;
    while (e.rodada < e.jogos.length) { const r = L.fecharRodada(e, placar, [20, 10]); partidas += r.premio + r.bonus; }
    assert(e.fin.fora === null, 'nao voltou do evento');
    if (placar[0]) assert(e.fin.extra > teto - 40, 'bonus do patrocinador sumiu ' + e.fin.extra);
    assert(e.fin.extra <= teto && e.fin.anos[0].extra < partidas, 'equilibrio ' + e.fin.anos[0].extra + ' x ' + partidas);
    assert.strictEqual(e.fin.aplicacoes.length, anos === 2 ? 1 : 0, 'prazo da aplicacao');
    L.proximaTemporada(e);
    assert(e.fin.extra === 0 && e.fin.patro === null, 'ano novo');
  }
  console.log('financas ok');
}

{ // estante: cada temporada no podio soma um trofeu da liga disputada
  const L = require('../src/liga.js'), assert = require('assert');
  const e = L.novoDraft('A', 'B', 3);
  while (e.draft) L.escolherNoDraft(e, L.escolhaDoRival(e));
  const ano = () => { while (e.rodada < e.jogos.length) L.fecharRodada(e, [2, 0], [20, 10]); };
  ano(); assert.strictEqual(e.trofeus['0-0'], 1, 'sem trofeu');
  L.proximaTemporada(e); e.liga = L.LIGAS[0]; e.times.length = 4; e.jogos = e.jogos.slice(0, 6); ano();
  assert.strictEqual(e.trofeus['0-0'], 2, 'nao contou o segundo');
  console.log('estante ok');
}

{ // janela de transferencias: abre no comeco e no meio; fora dela nao ha negocio
  const L = require('../src/liga.js');
  const e = L.novoDraft('Atenas', 'Técnico', 11);
  while (e.draft) L.escolherNoDraft(e, L.escolhaDoRival(e));
  if (!L.janelaAtual(e)) throw new Error('janela devia abrir no comeco');
  const alvo = e.times[1].lutadores[0];
  e.dinheiro = 100000;
  if (!/aceitou/.test(L.propor(e, alvo.id, L.pedido(alvo), null))) throw new Error('proposta justa recusada');
  if (e.elenco.length !== 6 || e.times[1].lutadores.length !== 5) throw new Error('elencos errados na compra');
  const outro = e.times[2].lutadores.find(l => !e.elenco.some(m => m.classe === l.classe));
  const meu = e.elenco.find(l => !e.times[2].lutadores.some(m => m.classe === l.classe));
  const msg = L.propor(e, outro.id, L.pedido(outro), meu.id);
  if (!/aceitou/.test(msg) || e.elenco.length !== 6 || e.times[2].lutadores.length !== 5) throw new Error('troca errada ' + msg);
  if (e.titulares.length !== 5 || e.titulares.some(id => !e.elenco.some(l => l.id === id))) throw new Error('titulares quebrados');
  e.rodada = 2;
  if (L.janelaAtual(e) || !L.contratar(e, 0).includes('fechada') || !L.vender(e, 0).includes('fechada')) throw new Error('janela devia estar fechada');
  e.rodada = 3;
  if (!L.janelaAtual(e)) throw new Error('janela do meio nao abriu');
  L.gerarPropostas(e);
  for (const p of [...e.propostas]) if (!L.motivoContra(e, p) && L.negociar(e, p)) throw new Error('proposta recebida falhou');
  if (e.times.some((t, i) => i && t.lutadores.length !== 5) || e.titulares.length !== 5) throw new Error('times incompletos');
  console.log('janela ok');
}
