// Telas do jogo: inicio, sede (jogo, tabela, elenco, mercado), luta e resultado.
const CHAVE_SALVO = 'liga-da-arena';
let jogo = null, aba = 'jogo', recado = '', trocando = null;

const $ = id => document.getElementById(id);
const limpo = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function salvar() {
  try { localStorage.setItem(CHAVE_SALVO, JSON.stringify(jogo)); } catch (_) { recado = 'Este navegador não deixou salvar.'; }
}
function carregar() {
  try { return JSON.parse(localStorage.getItem(CHAVE_SALVO)); } catch (_) { return null; }
}

function mostrar(tela) {
  document.querySelectorAll('.tela').forEach(t => t.classList.toggle('visivel', t.id === tela));
  scrollTo(0, 0);
}

// cartao do heroi: a arte (moldura, cenario e boneco) vem de cromos.py e os textos entram por cima
function carta(l, botoes = '', destaque = false, rival = false) {
  const x = ORDEM_ICONES.indexOf(l.classe) * 100 / (ORDEM_ICONES.length - 1);
  return `<div class="carta cromo${destaque ? ' titular' : ''}">
    <div class="arte-cromo" style="background-position:${x}% 0">
      <b class="ovr">${geral(l)}<small>OVR</small></b>
      <b class="nome-cromo">${FUNCOES[l.classe]}</b><span class="classe-cromo">${PAPEL[l.classe]}</span>
      ${[['Força', l.forca], ['Vida', l.vida], ['Agilidade', l.agil]].map(([n, v], i) => `<span class="linha-cromo l${i}">${n}<b>${v}</b></span>`).join('')}
      <span class="salario-cromo">${rival ? '' : `Salário $${salario(l.base || l)}`}</span>
    </div>${botoes}</div>`;
}

// retrato: o primeiro quadro parado da folha de sprites
function retratos() {
  document.querySelectorAll('canvas[data-classe]').forEach(c => {
    const [linha] = META.anim[c.dataset.classe].parado;
    const [f, sx, sy] = recorte(+c.dataset.time || 0, linha, 0);
    const pintar = () => {
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      // recorta do tamanho do canvas, com os pes encostados embaixo
      x.drawImage(f, sx + META.peX - c.width / 2 + 2, sy + META.peY + 1 - c.height, c.width, c.height, 0, 0, c.width, c.height);
    };
    if (f.complete) pintar(); else f.addEventListener('load', pintar, { once: true });
  });
}

function telaInicio() {
  mostrar('inicio');
  menu.abrir();
}

// luta solta, sem mexer no campeonato: dois times sorteados entre os herois
function lutaDeTeste() {
  const todas = Object.keys(FUNCOES).sort(() => Math.random() - 0.5);
  const time = lista => lista.map(c => ({ classe: c, nome: FUNCOES[c] }));
  pausar(false);
  ajustarArena(true);
  iniciarLuta({ times: [time(todas.slice(0, 5)), time(todas.slice(5, 10))], nomes: ['Time A', 'Time B'],
    semente: Date.now() % 1000000, aoTerminar: () => telaInicio() });
  mostrar('luta');
}

function fimDeLiga() {
  const atual = LIGAS.indexOf(jogo.liga || LIGAS[0]), novo = destino(jogo);
  if (novo === atual) return `Você continua na <b>${LIGAS[atual]}</b>.`;
  return novo > atual ? `Subiu! Ano que vem na <b>${LIGAS[novo]}</b>.` : `Rebaixado para a <b>${LIGAS[novo]}</b>.`;
}

function abaJogo() {
  if (acabou(jogo)) {
    return `<div class="fim-temporada"><h2>Fim da temporada ${jogo.temporada}</h2>
      <p>Campeão: <b>${limpo(jogo.historico.campeao)}</b>. Seu time terminou em ${jogo.historico.posicao}º.</p>${jogo.times.length <= 6 ? `<p>${fimDeLiga()}</p>` : ''}
      <button class="principal" data-acao="temporada">Próxima temporada</button></div>`;
  }
  const r = jogo.times[adversario(jogo)], meus = titulares(jogo);
  const folha = jogo.elenco.reduce((s, l) => s + salario(l), 0);
  return `<div class="confronto"><div><h2>Rodada ${jogo.rodada + 1} de ${jogo.jogos.length}: ${limpo(jogo.times[0].nome)} x ${limpo(r.nome)}</h2>
    <p>Overall ${limpo(jogo.times[0].nome)}: ${Math.round(forcaTime(meus))} · Overall ${limpo(r.nome)}: ${Math.round(forcaTime(r.lutadores))}<br>
    <small>Vitória paga $${premios(jogo)[0]}, derrota $${premios(jogo)[1]}. Salários desta rodada: $${folha}.</small></p></div>
    <p class="acoes-jogo"><button data-acao="simular">Simular resultado</button>
    <button class="principal" data-acao="lutar">Assistir à luta</button></p></div>
    <h2>Seu time</h2><div class="time"><div class="cartas">${meus.map(l => carta(l, '', true)).join('')}</div>${numeros(0, meus)}</div>
    <h2>Time adversário</h2><div class="time"><div class="cartas">${r.lutadores.map(l => carta(l, '', false, true)).join('')}</div>${numeros(adversario(jogo), r.lutadores)}</div>`;
}

// quadro de numeros ao lado dos cartoes
function numeros(i, lista) {
  const t = jogo.times[i], posicao = classificacao(jogo).findIndex(x => x.i === i) + 1;
  const soma = f => lista.reduce((s, l) => s + f(l), 0);
  const topo = f => lista.reduce((a, b) => f(b) > f(a) ? b : a);
  const matador = topo(l => l.est?.abates || 0), craque = topo(geral);
  const linha = (nome, valor) => `<span>${nome}</span><b>${valor}</b>`;
  return `<div class="numeros-time">
    ${linha('Posição', `${posicao}º`)}
    ${linha('Vitórias · Derrotas', `${t.v} · ${t.d}`)}
    ${linha('Overall somado', `${soma(geral)} · média ${Math.round(soma(geral) / lista.length)}`)}
    ${linha('Força somada', soma(l => l.forca))}
    ${linha('Vida somada', soma(l => l.vida))}
    ${linha('Agilidade somada', soma(l => l.agil))}
    ${linha('Destaque', `${FUNCOES[craque.classe]} (${geral(craque)})`)}
    ${linha('Mais abates', matador.est?.abates ? `${FUNCOES[matador.classe]} (${matador.est.abates})` : '—')}
  </div>`;
}

const SCOUT = { todos: 'Todos', abates: 'Abates', mortes: 'Mortes', assist: 'Assistências', dano: 'Dano' };
let scout = 'todos';

function abaTabela() {
  const classe = i => (i === 0 ? 'meu' : '');
  const zona = pos => jogo.times.length > 6 ? '' : ['cai', '', 'sobe'][passoDe(jogo, pos) + 1];
  const geralLiga = classificacao(jogo).map((t, i) => `<tr class="${classe(t.i)} ${zona(i + 1)}"><td>${i + 1}</td><td class="nome">${limpo(t.nome)}</td>
    <td>${t.j}</td><td>${t.v}</td><td>${t.d}</td><td>${t.rj || 0}</td><td>${t.abt || 0}</td><td>${t.mor || 0}</td><td>${saldo(t) > 0 ? '+' : ''}${saldo(t)}</td><td><b>${t.pts}</b></td></tr>`).join('');
  const herois = jogo.times.flatMap((t, i) => (i === 0 ? jogo.elenco : t.lutadores).map(l => ({ l, i, time: t.nome, est: l.est || {} })));
  // media de 0 a 100: cada numero comparado com o maior da liga; morrer pouco conta a favor
  const maior = c => Math.max(1, ...herois.map(h => h.est[c] || 0));
  const teto = { abates: maior('abates'), mortes: maior('mortes'), assist: maior('assist'), dano: maior('dano') };
  const media = est => (est.abates || est.mortes || est.assist || est.dano)
    ? Math.round(25 * ((est.abates || 0) / teto.abates + (est.assist || 0) / teto.assist + (est.dano || 0) / teto.dano + 1 - (est.mortes || 0) / teto.mortes)) : 0;
  const colunas = scout === 'todos' ? ['abates', 'mortes', 'assist', 'dano'] : [scout];
  const valor = h => scout === 'todos' ? media(h.est) : h.est[scout] || 0;
  const titulos = colunas.map(c => `<th>${scout === 'todos' && c === 'assist' ? 'Assist.' : SCOUT[c]}</th>`).join('') + (scout === 'todos' ? '<th>Média</th>' : '');
  const melhores = herois.sort((a, b) => valor(b) - valor(a) || geral(b.l) - geral(a.l)).slice(0, 20)
    .map((h, n) => `<tr class="${classe(h.i)}"><td>${n + 1}</td><td class="nome">${FUNCOES[h.l.classe]}</td><td class="nome">${limpo(h.time)}</td>${
      colunas.map(c => `<td>${scout === 'todos' ? h.est[c] || 0 : `<b>${h.est[c] || 0}</b>`}</td>`).join('')}${
      scout === 'todos' ? `<td><b>${(media(h.est) / 10).toFixed(1).replace('.', ',')}</b></td>` : ''}</tr>`).join('');
  // briga pelo MVP: sempre pela media, seja qual for o filtro do scout
  const podio = [...herois].sort((a, b) => media(b.est) - media(a.est) || geral(b.l) - geral(a.l)).slice(0, 3).map((h, n) => `<article class="destaque lugar${n + 1}${h.i === 0 ? ' meu' : ''}">
    <canvas width="60" height="72" data-classe="${h.l.classe}" data-time="${h.i === 0 ? 0 : 1}"></canvas>
    <div><b>${n + 1}º ${FUNCOES[h.l.classe]}</b><small>${limpo(h.time)}</small>
    <strong>${(media(h.est) / 10).toFixed(1).replace('.', ',')} <em>média</em></strong>
    <small>${h.est.abates || 0} abates · ${h.est.mortes || 0} mortes · ${h.est.assist || 0} assist. · ${h.est.dano || 0} de dano</small></div></article>`).join('');
  return `<div class="metades">
    <section><div class="titulo-tabela"><h2>Classificação</h2></div>
      <table><tr><th>#</th><th class="nome">Time</th><th>J</th><th>V</th><th>D</th><th>Rounds</th><th>Abates</th><th>Mortes</th><th>Saldo</th><th>Pts</th></tr>${geralLiga}</table>${jogo.times.length <= 6 ? `<p class="zonas"><b class="sobe">▲</b> ${regra(nivelLiga(jogo)).sobem} sobe${regra(nivelLiga(jogo)).sobem > 1 ? 'm' : ''}${regra(nivelLiga(jogo)).caem ? ` · <b class="cai">▼</b> ${regra(nivelLiga(jogo)).caem} cai${regra(nivelLiga(jogo)).caem > 1 ? 'em' : ''}` : ' · ninguém cai'}</p>` : ''}</section>
    <section><div class="titulo-tabela"><h2>Scout</h2>${Object.entries(SCOUT).map(([k, n]) => `<button class="${k === scout ? 'ativo' : ''}" data-scout="${k}">${n}</button>`).join('')}</div>
      <table><tr><th>#</th><th class="nome">Herói</th><th class="nome">Time</th>${titulos}</tr>${melhores}</table></section>
  </div><h2 class="titulo-mvp">Briga pelo MVP</h2><div class="podio">${podio}</div>`;
}

let secao = 'livres', rivalVisto = 1, alvo = null, valorOferta = 1, trocaCom = null;
const nomeDe = l => FUNCOES[l.classe];
function textoJanela() {
  const agora = janelaAtual(jogo), prox = proximaJanela(jogo);
  if (agora) { const falta = agora[1] - jogo.rodada; return `<p class="janela aberta"><b>Janela aberta</b> · fecha depois de ${falta === 1 ? 'mais esta rodada' : `mais ${falta} rodadas`}</p>`; }
  return `<p class="janela"><b>Janela fechada</b> · ${prox ? `reabre na rodada ${prox[0] + 1}` : 'reabre no começo do próximo ano'}</p>`;
}

function abaMercado() {
  completar(jogo);
  const aberta = !!janelaAtual(jogo), propostas = aberta ? jogo.propostas || [] : [];
  const abas = [['livres', 'Sem time'], ['negociar', 'Negociar'], ['propostas', `Propostas${propostas.length ? ` (${propostas.length})` : ''}`], ['itens', 'Equipamentos']];
  const conteudo = { livres: mercadoLivres, negociar: mercadoNegociar, propostas: mercadoPropostas, itens: mercadoItens }[secao](aberta);
  return `<div class="mercado">${textoJanela()}<div class="sub-abas">${abas.map(([k, n]) => `<button class="${k === secao ? 'ativo' : ''}" data-secao="${k}">${n}</button>`).join('')}<small>Elenco: ${jogo.elenco.length} de ${ELENCO_MAX}</small></div>${conteudo}</div>`;
}

function mercadoLivres(aberta) {
  return `<div class="cartas mercado">${jogo.mercado.map(l => carta(l, `
    <button data-acao="contratar" data-id="${l.id}" ${!aberta || jogo.dinheiro < preco(l) ? 'disabled' : ''}>Contratar $${preco(l)}</button>`)).join('') || `<p>${jogo.times.length === 4 ? 'Todos os heróis já têm time.' : 'Acabou. Volte na próxima rodada.'}</p>`}</div>`;
}

function mercadoNegociar(aberta) {
  rivalVisto = Math.min(rivalVisto, jogo.times.length - 1);
  const rival = jogo.times[rivalVisto], l = alvo && rival.lutadores.find(x => x.id === alvo);
  const times = `<div class="sub-abas times">${jogo.times.slice(1).map((t, i) => `<button class="${i + 1 === rivalVisto ? 'ativo' : ''}" data-rival="${i + 1}">${limpo(t.nome)}</button>`).join('')}</div>`;
  let oferta = '<p>Escolha um herói para mandar a proposta.</p>';
  if (l && aberta) {
    const valores = [0, preco(l), pedido(l)].map(v => Math.max(0, v - (trocaCom ? preco(jogo.elenco.find(x => x.id === trocaCom) || l) : 0)));
    oferta = `<div class="oferta"><h3>Proposta por ${nomeDe(l)} <small>vale $${preco(l)}</small></h3>
      <div><small>Herói na troca</small>${[{ id: 0 }, ...jogo.elenco].map(m => `<button class="${(trocaCom || 0) === m.id ? 'ativo' : ''}" data-troca="${m.id}">${m.id ? `${nomeDe(m)} $${preco(m)}` : 'Nenhum'}</button>`).join('')}</div>
      <div><small>Dinheiro</small>${valores.map((v, i) => `<button class="${valorOferta === i ? 'ativo' : ''}" data-oferta="${i}">$${v}</button>`).join('')}
      <button class="enviar" data-acao="propor" data-id="${l.id}" data-valor="${valores[valorOferta]}">Enviar proposta</button></div></div>`;
  }
  return `${times}<div class="cartas mercado">${rival.lutadores.map(x => carta(x, `<button data-alvo="${x.id}" ${aberta ? '' : 'disabled'}>${x.id === alvo ? 'Escolhido' : 'Negociar'}</button>`)).join('')}</div>${aberta ? oferta : ''}`;
}

function mercadoPropostas(aberta) {
  if (!aberta) return '<p>Os pedidos dos outros times chegam com a janela aberta.</p>';
  const linhas = (jogo.propostas || []).map(p => {
    const t = jogo.times[p.time], meu = jogo.elenco.find(l => l.id === p.dou), dele = t.lutadores.find(l => l.id === p.recebo);
    const dar = [meu && nomeDe(meu), p.dinheiro < 0 && `$${-p.dinheiro}`].filter(Boolean).join(' + ');
    const levar = [dele && nomeDe(dele), p.dinheiro > 0 && `$${p.dinheiro}`].filter(Boolean).join(' + ');
    const retrato = (l, meuTime) => l ? `<canvas width="40" height="50" data-classe="${l.classe}" data-time="${meuTime ? 0 : 1}"></canvas>` : '';
    const erro = motivoContra(jogo, p);
    return `<li class="proposta">${retrato(meu, true)}<div><b>${limpo(t.nome)}</b> ${p.contra ? 'fez uma contraproposta' : 'quer negociar'}<br><small>Você dá</small> ${dar || 'nada'} <small>e recebe</small> ${levar || 'nada'}${erro ? `<br><em>${erro}</em>` : ''}</div>${retrato(dele, false)}
      <button data-acao="aceitar" data-id="${p.id}" ${erro ? 'disabled' : ''}>Aceitar</button><button data-acao="recusar" data-id="${p.id}">Recusar</button></li>`;
  }).join('');
  return linhas ? `<ul class="propostas">${linhas}</ul>` : '<p>Nenhuma proposta agora. Volte na próxima rodada.</p>';
}

function mercadoItens() {
  return `<p class="nota">Equipamentos podem ser comprados o ano todo.</p><div class="cartas loja">${jogo.loja.map(i => cartaItem(i,
    `<button data-acao="comprar" data-id="${i.id}" ${jogo.dinheiro < RARIDADES[i.raridade].preco ? 'disabled' : ''}>Comprar $${RARIDADES[i.raridade].preco}</button>`, `Preço $${RARIDADES[i.raridade].preco}`)).join('') || '<p>Acabou. Volte na próxima rodada.</p>'}</div>`;
}

function abaTreino() {
  const elenco = [...jogo.elenco].map(ficha).sort((a, b) => jogo.titulares.includes(b.id) - jogo.titulares.includes(a.id));
  const nivel = nivelAcademia(jogo), proximo = ACADEMIA[nivel + 1];
  const chip = (acao, valor, rotulo, ativo, id = '', dica = '') => `<button class="${ativo ? 'ativo' : ''}" data-acao="${acao}" data-valor="${valor}" data-id="${id}" title="${dica}">${rotulo}</button>`;
  const dicaPlano = t => `${t.xp ? `${t.xp} XP` : 'Sem XP'} · energia ${t.energia > 0 ? '+' : ''}${t.energia}${t.custo ? ` · $${t.custo}` : ''}`;
  const carta_ = l => {
    const titular = jogo.titulares.includes(l.id), alvo = alvoTreino(l), xp = previsao(jogo, l);
    const falta = Math.max(1, Math.ceil((xpPonto(l[alvo]) - l.xp[alvo]) / Math.max(1, xp)));
    const linhas = Object.entries(ATRIBUTOS).map(([k, nome]) => `<button class="atributo${l.foco === k ? ' ativo' : ''}${alvo === k ? ' alvo' : ''}" data-acao="foco" data-valor="${k}" data-id="${l.id}">
      <span>${nome}${natural(l) === k ? ' <i title="Atributo natural: +20% de XP">★</i>' : ''}</span><b>${l[k]}</b><progress max="${xpPonto(l[k])}" value="${l.xp[k]}"></progress></button>`).join('');
    const energia = l.energia >= 60 ? 'alta' : l.energia >= 30 ? 'media' : 'baixa';
    return `<article class="treinando${titular ? ' titular' : ''}">
      <header><canvas width="40" height="50" data-classe="${l.classe}"></canvas><div><b>${FUNCOES[l.classe]}</b><small>${PAPEL[l.classe]}</small>
        <small>${l.ganhos ? `+${l.ganhos} no ano` : 'nada no ano ainda'}</small></div><strong>${geral(l)}<small>OVR</small></strong></header>
      <div class="energia ${energia}"><small>Energia ${l.energia} · aprende ${Math.round(disposicao(l) * 100)}%</small>${medidor(l.energia, 100)}</div>
      ${linhas}
      ${chip('foco', 'equilibrado', 'Equilibrado', l.foco === 'equilibrado', l.id, 'Treina sempre o atributo mais fraco')}
      <div class="planos">${Object.entries(TREINOS).map(([k, t]) => chip('intensidade', k, t.nome, l.intensidade === k, l.id, dicaPlano(t))).join('')}</div>
      <footer>${xp ? `<b>+${xp} XP</b> · ${ATRIBUTOS[alvo].toLowerCase()} sobe em ${falta} rodada${falta > 1 ? 's' : ''}` : 'Descansando: recupera energia'}</footer></article>`;
  };
  return `<div class="treinos">
    <section class="centro">
      <div><h3>Academia nível ${nivel}</h3><small>+${nivel * 10}% de XP · descanso +${nivel * 3} de energia</small>
        ${proximo ? `<button data-acao="academia" ${jogo.dinheiro >= proximo ? '' : 'disabled'}>Melhorar $${proximo}</button>` : '<em>nível máximo</em>'}</div>
      <div><h3>Todo o elenco</h3><small>muda a intensidade de todos</small><p>${Object.entries(TREINOS).map(([k, t]) => chip('todos', k, t.nome, elenco.every(l => l.intensidade === k), '', dicaPlano(t))).join('')}</p></div>
      <div><h3>$${custoTreino(jogo)} por rodada</h3><small>Sem dinheiro, o treino vira leve.</small></div>
      <ul>${Object.values(TREINOS).map(t => `<li><b>${t.nome}</b> ${dicaPlano(t)}</li>`).join('')}</ul>
    </section>
    <p class="regra">Clique num atributo para treinar. Cada ponto pede mais XP que o anterior. Cansado aprende menos: abaixo de 60 de energia rende 70%, abaixo de 30 rende 20%. Jogar dá +10 XP, vencer +5.</p>
    <div class="quadro-treino">${elenco.map(carta_).join('')}</div></div>`;
}

const descricao = i => Object.entries(i.bonus).map(([a, v]) => `+${v} ${ATRIBUTOS[a].toLowerCase()}`).join(', ');

// icone do item: a coluna e a peca, a linha e a raridade
function iconeItem(i) {
  if (!i) return '<i class="icone-item vazio"></i>';
  const x = Object.keys(PECAS).indexOf(i.peca) * 100 / 3, y = Object.keys(RARIDADES).indexOf(i.raridade) * 50;
  return `<i class="icone-item" style="background-position:${x}% ${y}%"></i>`;
}
// o que o item faz
const efeito = i => (i.hab ? `${HABILIDADES[i.hab].nome}: ${HABILIDADES[i.hab].texto}. ` : '') + descricao(i);

// carta de equipamento: mesma estrutura da carta de heroi, com a peca no lugar da foto
function cartaItem(i, botao, preco_, arrasta = false) {
  const x = Object.keys(PECAS).indexOf(i.peca) * 100 / 3, y = Object.keys(RARIDADES).indexOf(i.raridade) * 50;
  return `<div class="carta cromo item ${i.raridade}" ${arrasta ? `draggable="true" data-arrasta="${i.id}"` : ''}>
    <div class="arte-cromo arte-item" style="background-position:${x}% ${y}%">
      <b class="nome-cromo">${i.nome}</b><span class="classe-cromo">${RARIDADES[i.raridade].nome}</span>
      <span class="desc-cromo"><span>${efeito(i)}${i.classe ? ` (só ${FUNCOES[i.classe]})` : ''}</span></span>
      <span class="salario-cromo">${preco_}</span>
    </div>${botao}</div>`;
}

// uma vaga: o icone e, ao lado, o nome e embaixo o que faz
const vaga = (item, vazio, atributos, marca = '') => `<button class="vaga ${item ? item.raridade : ''} ${marca}" ${atributos}>${iconeItem(item)}<span>
  <b>${item ? item.nome : vazio}</b><small>${item ? efeito(item) : ''}</small></span></button>`;

let escolhendo = null; // { id, peca } enquanto a janela de escolha esta aberta

function janelaEscolha() {
  const l = escolhendo && jogo.elenco.find(x => x.id === escolhendo.id);
  if (!l) return '';
  const { peca } = escolhendo, atual = (l.equip || {})[peca];
  const guardados = jogo.itens.filter(i => i.peca === peca).sort((a, b) => serve(b, l) - serve(a, l));
  const cartas = [
    ...(atual ? [cartaItem(atual, '<button data-item="0">Tirar</button>', 'Equipado')] : []),
    ...guardados.map(i => cartaItem(i, `<button class="principal" data-item="${i.id}" ${serve(i, l) ? '' : 'disabled'}>${serve(i, l) ? 'Equipar' : `Só ${FUNCOES[i.classe]}`}</button>
      <button data-acao="vender-item" data-id="${i.id}">Vender $${vendaItem(i)}</button>`, `Vale $${vendaItem(i)}`))];
  // muitas cartas: encolhe para caber sem rolagem
  const n = cartas.length, colunas = n > 12 ? 8 : Math.min(n, 6), tamanho = n > 16 ? 105 : n > 6 ? 140 : 180;
  return `<div class="veu"><div class="escolha inventario"><h2>${PECAS[peca]} para ${FUNCOES[l.classe]}</h2>
    ${n ? `<div class="opcoes" style="--colunas:${colunas};--tamanho:${tamanho}px">${cartas.join('')}</div>`
      : '<p>Nenhum item desse tipo. Compre no Mercado.</p>'}<button data-fechar="1">Fechar</button></div></div>`;
}

// espaco de equipamento ao lado do heroi: clique para escolher ou arraste um item ate aqui
function espaco(l, p) {
  const item = (l.equip || {})[p];
  return `<button class="espaco${item ? ' cheio' : ''}" data-vaga="${p}" data-id="${l.id}" title="${item ? `${item.nome}: ${efeito(item)}` : PECAS[p]}">
    ${item ? iconeItem(item) : `<span>${PECAS[p]}</span>`}</button>`;
}

// elenco e equipamento na mesma tela
function abaElenco() {
  completar(jogo);
  const reservas = jogo.elenco.filter(l => !jogo.titulares.includes(l.id)), entra = reservas.find(l => l.id === trocando);
  const botoes = l => foraDeCombate(jogo, l.id) ? '<button disabled>Em evento</button>' : jogo.titulares.includes(l.id) ? (entra ? `<button data-acao="sai" data-id="${l.id}">Sai este</button>` : '')
    : `<button data-acao="entra" data-id="${l.id}">Escalar</button><button data-acao="vender" data-id="${l.id}" ${janelaAtual(jogo) ? '' : 'disabled title="Janela de transferências fechada"'}>Vender $${venda(l)}</button>`;
  const elenco = [...titulares(jogo), ...jogo.elenco.filter(l => !titulares(jogo).includes(l))];
  const cheias = elenco.map(l => `<div class="ficha-equip${jogo.titulares.includes(l.id) ? '' : ' reserva'}">
      <div class="cartas">${carta({ ...montar(l), base: l }, botoes(l), jogo.titulares.includes(l.id))}</div>
      <div class="espacos">${Object.keys(PECAS).map(p => espaco(l, p)).join('')}</div></div>`);
  const vagas = Array.from({ length: Math.max(0, ELENCO_MAX - elenco.length) }, () => `<div class="ficha-equip livre">
      <button class="heroi-livre" data-aba="mercado" title="Contratar no Mercado"><i></i><span>Adicione<br>um herói</span></button>
      <div class="espacos">${Object.keys(PECAS).map(() => '<div class="espaco-livre"></div>').join('')}</div></div>`);
  return `${entra ? `<p class="aviso">Escolha quem sai para ${FUNCOES[entra.classe]} entrar.</p>` : '<p><small>Clique num espaço do herói para abrir o inventário.</small></p>'}
    <div class="fichas-equip">${[...cheias, ...vagas].join('')}</div>`;
}


// ---------- Financas ----------
let enviando = null, prazo = 1; // evento esperando o heroi, e prazo escolhido no banco
const medidor = (valor, total) => `<span class="medidor"><i style="width:${Math.max(0, Math.min(100, valor / total * 100))}%"></i></span>`;

function abaFinancas() {
  const f = financas(jogo), teto = tetoExtra(jogo), aberta = naJanela(jogo), paga = fr => valorDe(jogo, fr);
  // o que missao ou evento ainda consegue pagar dentro do limite do ano
  const rende = fr => { const v = Math.min(paga(fr), sobraExtra(jogo)); return v ? `+$${v}` : 'limite'; };
  const heroi = id => { const l = jogo.elenco.find(x => x.id === id); return l ? FUNCOES[l.classe] : '—'; };
  const conta = (nome, valor, cor = '') => `<div class="conta ${cor}"><small>${nome}</small><b>${valor}</b></div>`;
  const historico = f.anos.map(a => {
    const maior = Math.max(...f.anos.flatMap(x => [x.partidas, x.extra]), 1);
    return `<div class="ano" title="Ano ${a.ano}: partidas $${a.partidas}, fora $${a.extra}"><i style="height:${a.partidas / maior * 34}px"></i><i class="fora" style="height:${Math.max(0, a.extra) / maior * 34}px"></i><small>${a.ano}</small></div>`;
  }).join('');
  const resumo = `<section class="fin-resumo">
    ${conta('Caixa', `$${jogo.dinheiro}`, 'ouro')}${conta('Partidas no ano', `+$${f.premios}`, 'mais')}${conta('Salários', `−$${f.salarios}`, 'menos')}${conta('Treino', `−$${f.treino}`, 'menos')}
    <div class="conta teto"><small>Renda extra do ano: $${f.extra} de $${teto}</small>${medidor(f.extra, teto)}<small>Fora das partidas há limite: ganhar jogos sempre paga mais.</small></div>
    ${historico ? `<div class="historico"><small>Partidas × fora</small><div>${historico}</div></div>` : ''}</section>`;

  const contratos = Object.entries(PATROCINIOS).filter(([k]) => !f.patro || k === f.patro).map(([k, p]) => `<div class="oferta${f.patro === k ? ' assinada' : ''}">
    <b>${p.nome}</b><small>${p.perfil}</small>
    <span>$${paga(p.fixo)} na assinatura</span><span>Meta: ${p.meta}</span>
    <span class="mais">Cumpriu: +$${paga(p.bonus)}</span><span class="${p.multa ? 'menos' : ''}">${p.multa ? `Falhou: −$${paga(p.multa)}` : 'Falhou: sem multa'}</span>
    ${f.patro === k ? `<em>Contrato do ano · vitórias: ${f.vitorias}</em>` : `<button data-acao="assinar" data-valor="${k}" ${aberta ? '' : 'disabled'}>${aberta ? 'Assinar' : 'Fechado'}</button>`}</div>`).join('');

  const missoes = Object.entries(MISSOES).map(([k, m]) => {
    const s = f.missoes[k] || { n: 0 }, travada = m.marca && !f.patro;
    const texto = m.texto.replace('{heroi}', f.patro ? heroi(f.garoto) : 'um herói escolhido');
    return `<li class="${s.feito ? 'feita' : ''}${travada ? ' travada' : ''}"><span><b>${m.nome}</b>${m.marca ? '<em>patrocinador</em>' : ''}<small>${travada ? 'Assine um patrocínio para liberar' : texto}</small></span>
      ${medidor(s.n, m.quanto)}<span class="premio">${s.feito ? 'Feita' : rende(m.paga)}</span></li>`;
  }).join('');

  const livres = jogo.elenco.filter(l => !foraDeCombate(jogo, l.id));
  const eventos = Object.entries(EVENTOS).map(([k, ev]) => {
    const meu = f.fora?.tipo === k, usado = f.eventos.includes(k) && !meu, curto = jogo.jogos.length - jogo.rodada < ev.rodadas;
    const estado = meu ? `<em>${heroi(f.fora.id)} volta em ${f.fora.falta} rodada${f.fora.falta > 1 ? 's' : ''}</em>`
      : `<button data-acao="evento" data-valor="${k}" ${usado || curto || f.fora || acabou(jogo) ? 'disabled' : ''}>${usado ? 'Já feito' : 'Enviar herói'}</button>`;
    const escolha = enviando === k && !f.fora ? `<div class="quem">${livres.map(l => `<button data-acao="enviar" data-id="${l.id}" data-valor="${k}">${FUNCOES[l.classe]}${jogo.titulares.includes(l.id) ? ' ★' : ''}</button>`).join('')}
      <small>★ titular. ${jogo.elenco.length > jogo.titulares.length ? 'Um reserva entra no lugar.' : 'Sem reserva: você joga com um a menos.'}</small></div>` : '';
    return `<li><span><b>${ev.nome}</b><small>Herói fora por ${ev.rodadas} rodada${ev.rodadas > 1 ? 's' : ''}</small></span><span class="premio">${rende(ev.paga)}</span>${estado}${escolha}</li>`;
  }).join('');

  const limite = limiteAplicar(jogo), usado = f.aplicacoes.reduce((s, x) => s + x.valor, 0), cabe = limite - usado;
  const banco = Object.entries(APLICACOES).map(([k, a]) => {
    const valores = [...new Set([100, 250, cabe])].filter(v => v > 0 && v <= cabe);
    return `<li><span><b>${a.nome}</b><small>${a.risco} · ${a.chance < 1 ? `${Math.round(a.chance * 100)}% de ` : ''}+${Math.round(a.sobe * 100)}% ao ano${a.chance < 1 ? `, senão ${Math.round(a.cai * 100)}%` : ''}</small></span>
      <span class="valores">${valores.map(v => `<button data-acao="aplicar" data-valor="${k}" data-id="${v}" ${aberta && v <= jogo.dinheiro ? '' : 'disabled'}>$${v}</button>`).join('') || '<small>Limite usado</small>'}</span></li>`;
  }).join('');
  const aplicado = f.aplicacoes.map(x => `<span>${APLICACOES[x.tipo].nome}: <b>$${x.atual}</b> · sai no fim ${x.anos > 1 ? 'do ano que vem' : 'deste ano'}</span>`).join('');

  return `<div class="financas">${resumo}
    <section class="fin-bloco"><h3>Patrocínio <small>${f.patro ? '' : aberta ? `escolha um até a rodada ${JANELA}` : 'volta no próximo ano'}</small></h3><div class="ofertas">${contratos}</div></section>
    <section class="fin-bloco"><h3>Missões <small>pagam na hora</small></h3><ul class="missoes">${missoes}</ul></section>
    <section class="fin-bloco"><h3>Eventos <small>dinheiro em troca do herói</small></h3><ul class="eventos">${eventos}</ul></section>
    <section class="fin-bloco"><h3>Banco <small>até $${limite} · rende por ano, paga no fim</small></h3>
      <p class="prazo">Prazo ${[1, 2].map(n => `<button class="${prazo === n ? 'ativo' : ''}" data-acao="prazo" data-valor="${n}">${n} ano${n > 1 ? 's' : ''}</button>`).join('')}</p>
      <ul class="banco">${banco}</ul>${aplicado ? `<p class="aplicado">${aplicado}</p>` : ''}</section></div>`;
}

// ---------- Trofeus ----------
// desenho de trofeus.py: coluna = liga, linha = colocacao
const trofeu = (liga, lugar, classe = '') => `<i class="taca-liga ${classe}" style="background-position:${liga * 10}% ${lugar * 50}%" title="${LIGAS[liga]} · ${lugar + 1}º lugar"></i>`;
function abaTrofeus() {
  // todas as ligas na estante; o que ainda nao foi ganho fica so na silhueta
  const vaga = (liga, lugar, tamanho = '') => {
    const n = jogo.trofeus?.[`${liga}-${lugar}`] || 0;
    return `<span class="nicho">${trofeu(liga, lugar, `${tamanho}${n ? '' : ' sombra'}`)}${n > 1 ? `<b class="vezes">${n}x</b>` : ''}</span>`;
  };
  const figura = liga => `<figure>${vaga(liga, 1, 'menor')}${vaga(liga, 0)}${vaga(liga, 2, 'menor')}<figcaption>${LIGAS[liga]}</figcaption></figure>`;
  return `<div class="estante">${[[0, 4], [4, 8], [8, 11]].map(([a, b]) => `<div class="prateleira">${LIGAS.slice(a, b).map((_, i) => figura(a + i)).join('')}</div>`).join('')}</div>`;
}

// draft inicial: um heroi por vez, em serpente; os rivais escolhem sozinhos
let relogioDraft = 0;
// nome da liga no topo; ao passar o mouse, a escada inteira, da mais forte para a mais fraca
function seloLiga() {
  const atual = jogo.liga || LIGAS[0];
  return `<span class="liga-topo" tabindex="0">${atual}<ol class="escada">${[...LIGAS].reverse().map(n => `<li${n === atual ? ' class="atual"' : ''}>${n}</li>`).join('')}</ol></span>`;
}
// esquerda do topo: time e tecnico; depois, a liga e ha quantos anos o time existe
const topoTime = () => `<h2>${limpo(jogo.times[0].nome)}</h2>${jogo.tecnico ? `<small class="tecnico">Técnico ${limpo(jogo.tecnico)}</small>` : ''}<span>Ano ${jogo.temporada}</span>${seloLiga()}`;
function telaDraft() {
  const d = jogo.draft, vez = quemEscolhe(jogo), minha = vez === 0;
  const todos = [...d.pool, ...d.picks.flat()].sort((a, b) => TODAS.indexOf(a.classe) - TODAS.indexOf(b.classe));
  const dono = l => d.picks.findIndex(p => p.includes(l));
  const cartas = todos.map(l => dono(l) < 0
    ? `<div class="vaga-draft">${carta(l, minha ? `<button class="principal" data-draft="${l.id}">Escolher</button>` : '<button disabled>Aguarde</button>')}</div>`
    : `<div class="vaga-draft fora">${carta(l, `<button disabled>${limpo(jogo.times[dono(l)].nome)}</button>`, false, true)}</div>`).join('');
  const times = d.ordem.map(t => `<div class="time-draft${t === vez ? ' vez' : ''}${t === 0 ? ' meu' : ''}"><h3>${limpo(jogo.times[t].nome)}</h3>
    ${Array.from({ length: TITULARES }, (_, i) => d.picks[t][i] ? `<p><span><em>${PAPEL[d.picks[t][i].classe]}</em> · ${FUNCOES[d.picks[t][i].classe]}</span> <b>${geral(d.picks[t][i])}</b></p>` : '<p class="vazio">–</p>').join('')}</div>`).join('');
  const rolagem = document.querySelector('.cartas-draft')?.scrollTop || 0; // a tela e refeita a cada escolha
  $('sede').innerHTML = `<header class="topo-sede">${topoTime()}<span class="ouro">$${jogo.dinheiro}</span><button class="engrenagem-topo" data-config="1" title="Configurações" aria-label="Configurações">${menu.icone('engrenagem')}</button></header>
    <main class="quadro"><div class="miolo miolo-draft"><h2 class="titulo-draft">Draft · escolha ${d.vez + 1} de ${jogo.times.length * TITULARES} · ${minha ? 'sua vez' : `vez de ${limpo(jogo.times[vez].nome)}`}</h2>
    <div class="times-draft">${times}</div><div class="cartas-draft">${cartas}</div></div></main>`;
  mostrar('sede');
  caber();
  document.querySelector('.cartas-draft').scrollTop = rolagem;
  clearTimeout(relogioDraft);
  const este = jogo;
  if (!minha) relogioDraft = setTimeout(() => {
    if (jogo !== este || !jogo.draft || !$('sede').classList.contains('visivel')) return;
    escolher(escolhaDoRival(jogo));
  }, 800);
}
function escolher(id) {
  if (escolherNoDraft(jogo, id)) return;
  som.tocar('moeda');
  if (!jogo.draft) aba = 'elenco'; // draft encerrado: mostra o time base
  salvar(); telaSede();
}

function telaSede() {
  if (jogo.draft) return telaDraft();
  menu.conferir(jogo); // toda mudanca redesenha a sede: e aqui que as conquistas sao vistas
  const posicao = classificacao(jogo).findIndex(t => t.i === 0) + 1;
  const conteudo = { jogo: abaJogo, tabela: abaTabela, elenco: abaElenco, treino: abaTreino, financas: abaFinancas, mercado: abaMercado, trofeus: abaTrofeus }[aba]();
  $('sede').innerHTML = `<header class="topo-sede">${topoTime()}<span>${posicao}º lugar</span><span class="ouro">$${jogo.dinheiro}</span><button class="engrenagem-topo" data-config="1" title="Configurações" aria-label="Configurações">${menu.icone('engrenagem')}</button></header>
    <nav>${[['jogo', 'Partida'], ['tabela', 'Tabela'], ['elenco', 'Elenco'], ['mercado', 'Mercado'], ['treino', 'Treino'], ['financas', 'Finanças'], ['trofeus', 'Troféus']]
      .map(([k, n]) => `<button class="${k === aba ? 'ativo' : ''}" data-aba="${k}">${n}</button>`).join('')}</nav>
    <main class="quadro"><div class="miolo">${recado ? `<p class="aviso">${recado}</p>` : ''}${conteudo}</div></main>`;
  if (aba === 'elenco') $('sede').insertAdjacentHTML('beforeend', janelaEscolha());
  const janela = document.querySelector('#sede .escolha');
  if (janela) janela.style.zoom = Math.min(1, innerHeight * 0.94 / janela.offsetHeight);
  recado = '';
  retratos();
  mostrar('sede');
}

function lutar(assistir) {
  const rival = jogo.times[adversario(jogo)];
  completar(jogo);
  pausar(false);
  ajustarArena(assistir);
  const escalados = [titulares(jogo), rival.lutadores];
  iniciarLuta({ times: [escalados[0].map(montar), rival.lutadores.map(montar)], nomes: [jogo.times[0].nome, rival.nome],
    semente: (jogo.sorte % 1000000) + jogo.rodada + 1,
    aoTerminar: (rounds, abates, porLutador) => {
      escalados.forEach((time, t) => time.forEach((l, v) => anotar(l, porLutador[t][v])));
      const r = fecharRodada(jogo, rounds, abates); salvar(); telaResultado(r); menu.fimDeLuta(r, jogo); } });
  if (assistir) mostrar('luta'); else pularLuta();
}

function telaResultado(r) {
  $('resultado').innerHTML = `<div class="quadro"><img class="letreiro" alt="${r.ganhou ? 'VITÓRIA' : 'DERROTA'}" src="${menu.letreiro(r.ganhou ? 'VITÓRIA' : 'DERROTA', r.ganhou ? ['#fff6c8', '#ffe07a', '#ffc23c', '#f09a24', '#d96a1e'] : ['#ffd0c8', '#f08a7a', '#d8473c', '#a02a2e', '#701c28'])}">
    <h2>${r.rounds[0]} x ${r.rounds[1]} contra ${limpo(r.rival)}</h2>
    <p>Abates: ${r.abates[0]} x ${r.abates[1]}</p>
    <p>Prêmio +$${r.premio} · salários −$${r.folha}${r.bonus ? ` · bônus da temporada +$${r.bonus}` : ''}${r.treino.custo ? ` · treino −$${r.treino.custo}` : ''}<br>Caixa: <b>$${jogo.dinheiro}</b></p>
    ${r.financas?.length ? `<h2>Finanças</h2><p>${r.financas.join('<br>')}</p>` : ''}
    ${r.trofeu ? `<h2>Troféu conquistado</h2>${trofeu(...r.trofeu, 'premiado')}` : ''}
    <h2>Treino da rodada</h2><p>${r.treino.subiram.map(s => `${limpo(s.nome)}: ${s.atributo} ${s.de} <b class="subiu">→ ${s.valor}</b>`).join('<br>') || 'Ninguém subiu desta vez.'}</p>
    <button class="principal" id="seguir">Continuar</button></div>`;
  $('seguir').onclick = () => { aba = acabou(jogo) ? 'jogo' : 'tabela'; telaSede(); };
  mostrar('resultado');
}

$('sede').onclick = e => {
  const b = e.target.closest('button');
  if (e.target.classList.contains('veu')) { escolhendo = null; return telaSede(); }
  if (!b) return;
  // contratar e comprar pedem um segundo clique; clicar em outro lugar desfaz
  for (const o of $('sede').querySelectorAll('button.certeza')) if (o !== b) { o.classList.remove('certeza'); o.textContent = o.dataset.texto; }
  if (['aceitar', 'contratar', 'comprar', 'assinar', 'enviar', 'aplicar', 'academia'].includes(b.dataset.acao) && !b.classList.contains('certeza')) {
    b.dataset.texto = b.textContent; b.textContent = 'Tem certeza?'; b.classList.add('certeza'); som.tocar('clique'); return;
  }
  if (b.dataset.config) return menu.configurar();
  if (b.dataset.draft) return jogo.draft && quemEscolhe(jogo) === 0 ? escolher(+b.dataset.draft) : undefined;
  if (b.dataset.fechar) { escolhendo = null; return telaSede(); }
  if (b.dataset.vaga) { escolhendo = { id: +b.dataset.id, peca: b.dataset.vaga }; return telaSede(); }
  if (b.dataset.item) {
    recado = equipar(jogo, escolhendo.id, escolhendo.peca, +b.dataset.item);
    escolhendo = null;
    salvar();
    return telaSede();
  }
  if (b.dataset.secao) { secao = b.dataset.secao; alvo = null; return telaSede(); }
  if (b.dataset.rival) { rivalVisto = +b.dataset.rival; alvo = null; return telaSede(); }
  if (b.dataset.alvo) { alvo = +b.dataset.alvo; trocaCom = null; valorOferta = 1; return telaSede(); }
  if (b.dataset.troca) { trocaCom = +b.dataset.troca || null; return telaSede(); }
  if (b.dataset.oferta) { valorOferta = +b.dataset.oferta; return telaSede(); }
  if (b.dataset.scout) { scout = b.dataset.scout; return telaSede(); }
  if (b.dataset.aba) { enviando = null; aba = b.dataset.aba; trocando = null; escolhendo = null; return telaSede(); }
  const id = +b.dataset.id;
  switch (b.dataset.acao) {
    case 'menu': return telaInicio();
    case 'lutar': return lutar(true);
    case 'simular': return lutar(false);
    case 'temporada': proximaTemporada(jogo); break;
    case 'contratar': recado = contratar(jogo, id) || (menu.feito('contratou', jogo), ''); break;
    case 'vender': recado = vender(jogo, id) || (menu.feito('vendeu', jogo), 'Vendido.'); break;
    case 'foco': case 'intensidade': jogo.elenco.find(l => l.id === id)[b.dataset.acao] = b.dataset.valor; break;
    case 'propor': recado = propor(jogo, id, +b.dataset.valor, trocaCom); if (jogo.elenco.some(l => l.id === id)) { alvo = null; menu.feito('trocou', jogo); } break;
    case 'aceitar': {
      const troca = jogo.propostas.find(p => p.id === id);
      recado = negociar(jogo, troca) || (menu.feito('trocou', jogo), 'Negócio fechado.'); break;
    }
    case 'recusar': recado = recusar(jogo, id); break;
    case 'comprar': recado = comprar(jogo, id) || (menu.feito('comprou', jogo), ''); break;
    case 'vender-item': recado = venderItem(jogo, id) || 'Item vendido.'; break;
    case 'assinar': recado = assinar(jogo, b.dataset.valor); break;
    case 'evento': enviando = enviando === b.dataset.valor ? null : b.dataset.valor; break;
    case 'enviar': recado = enviarEvento(jogo, b.dataset.valor, id); enviando = null; break;
    case 'aplicar': recado = aplicar(jogo, b.dataset.valor, id, prazo); break;
    case 'prazo': prazo = +b.dataset.valor; break;
    case 'academia': recado = melhorarAcademia(jogo); break;
    case 'todos': jogo.elenco.forEach(l => l.intensidade = b.dataset.valor); break;
    case 'entra': trocando = id; break;
    case 'sai': escalar(jogo, trocando, id); trocando = null; break;
    default: return;
  }
  salvar();
  telaSede();
};

// abandonar pede confirmacao e conta como derrota
const avisoAbandono = v => { document.getElementById('pausa-opcoes').hidden = v; document.getElementById('pausa-aviso').hidden = !v; };
document.getElementById('abandonar').onclick = () => avisoAbandono(true);
document.getElementById('cancelar-abandono').onclick = () => avisoAbandono(false);
document.getElementById('confirmar-abandono').onclick = abandonarLuta;

// engrenagem do canto: abre as mesmas configuracoes do menu
$('engrenagem').innerHTML = menu.icone('engrenagem');
$('engrenagem').onclick = () => menu.configurar();
addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.querySelector('.painel-fundo.solto')) { e.stopImmediatePropagation(); menu.configurar(); }
}, true);

telaInicio();

// Fora as cartas do draft, nenhuma tela tem barra de rolagem: a tela ou o painel que passa do monitor encolhe ate caber.
// Na sede o topo e as abas sao fixos; so o miolo muda de tamanho para ocupar o espaco que sobra.
// A luta ja nasce do tamanho da janela.
function caber() {
  const miolo = document.querySelector('#sede.visivel .miolo');
  if (miolo && !miolo.matches('.miolo-draft')) {
    const quadro = getComputedStyle(miolo.parentNode);
    const L = miolo.parentNode.clientWidth - parseFloat(quadro.paddingLeft) - parseFloat(quadro.paddingRight);
    const A = miolo.parentNode.clientHeight - parseFloat(quadro.paddingTop) - parseFloat(quadro.paddingBottom);
    const por = z => { miolo.style.zoom = z; miolo.style.width = L / z + 'px'; };
    let menor = 0.3, maior = 1.12;
    for (let i = 0; i < 9; i++) {
      const z = (menor + maior) / 2;
      por(z);
      if (miolo.offsetHeight * z <= A && miolo.scrollWidth <= miolo.clientWidth + 1) menor = z; else maior = z;
    }
    por(menor);
  }
  for (const el of document.querySelectorAll('#resultado.visivel > .quadro, #inicio.visivel .painel, .painel-fundo.solto .painel')) {
    el.style.zoom = '';
    const folga = el.matches('.painel') ? 16 : 0;
    const z = Math.min(1, (innerHeight - folga) / el.offsetHeight, (innerWidth - folga) / el.offsetWidth);
    if (z < 1) el.style.zoom = z;
  }
}
let vaiCaber = 0;
const pedirCaber = () => { vaiCaber ||= requestAnimationFrame(() => { vaiCaber = 0; caber(); }); };
new MutationObserver(mudancas => {
  if (mudancas.some(m => !m.target.closest?.('#luta'))) pedirCaber();
}).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
addEventListener('resize', pedirCaber);
document.fonts.ready.then(pedirCaber);
pedirCaber();
