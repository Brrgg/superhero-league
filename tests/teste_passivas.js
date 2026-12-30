// Cada passiva faz o que a descricao diz.
const fs = require('fs'), assert = require('assert');
process.chdir(require('path').join(__dirname, '../src'));
const tira = arq => fs.readFileSync(arq, 'utf8').replace(/\r?\nif \(typeof module[\s\S]*$/, '\n');
new Function('assert', tira('sim.js') + `
const nova = (t = [['baluarte', 'colosso', 'vulto', 'estalo', 'rebite'], ['abissal', 'cerne', 'prisma', 'geada', 'brasa']]) => criarRodada(1, t);
const de = (s, c) => s.unidades.find(u => u.classe === c);
const golpe = (s, alvo, autor) => { alvo.escudo = 0; const v = alvo.vida; ferir(s, alvo, 10, autor); const d = v - alvo.vida; return d; };
let s = nova(), p = de(s, 'prisma'), col = de(s, 'colosso'), vul = de(s, 'vulto'), bal = de(s, 'baluarte'), est = de(s, 'estalo');
p.x = col.x - 50; col.dir = 1;
const cheio = golpe(s, col, p);
col.vida = col.max * 0.1;
assert(golpe(s, col, p) < cheio * 0.7, 'colosso');
vul.x = p.x - 20; p.dir = 1; const costas = golpe(s, p, vul); p.dir = -1; assert(Math.abs(costas - 2 * golpe(s, p, vul)) < 0.01, 'vulto');
bal.x = est.x = 200; bal.y = est.y = 200; est.vida = est.max; passo(s, 1 / 60); assert(est.aura > 0, 'aura');
for (let i = 0; i < 9; i++) { const v = de(s, 'geada'); Object.assign(v, { estado: 'livre', vida: 1, escudo: 0 }); ferir(s, v, 50, est); }
assert(est.pilha === PASSIVA.pilha.estalo && pressa(est) > 1.39, 'estalo');
s = nova(); const cer = de(s, 'cerne'); cer.vida = cer.max * 0.2;
for (const u of s.unidades) if (u.time !== cer.time) { u.x = 700; u.atordoado = 99; }
cer.x = 40; // quem morre renasce sem atordoamento: atordoa de novo a cada quadro
for (let i = 0; i < 60 * 12; i++) { for (const u of s.unidades) if (u.time !== cer.time) u.atordoado = 99; passo(s, 1 / 60); }
assert(Math.abs(cer.vida / cer.max - 0.5) < 0.02 && !cer.folego, 'cerne ' + cer.vida / cer.max);
s = nova(); const abi = de(s, 'abissal'), pre = de(s, 'colosso');
abi.pilha = 2; abi.x = pre.x = 200; abi.y = pre.y = 200; pre.escudo = 0;
assert(PODERES.abissal(s, abi) && abi.refem !== null, 'engoliu');
const preso = s.unidades[abi.refem], antes = preso.vida;
assert(preso.engole > 2.3, 'tempo'); for (let i = 0; i < 60; i++) passo(s, 1 / 60); assert(preso.vida < antes, 'digestao');
s = nova([['mariposa'], ['prisma']]); const mar = de(s, 'mariposa'), pri = de(s, 'prisma');
let fugiu = 0; for (let i = 0; i < 1000; i++) { mar.vida = mar.max; if (!golpe(s, mar, pri)) fugiu++; }
assert(fugiu > 150 && fugiu < 250, 'mariposa ' + fugiu);
s = nova([['vulto'], ['prisma', 'geada']]); const v2 = de(s, 'vulto'), pr = de(s, 'prisma');
assert(v2.oculto, 'comeca invisivel');
pr.x = v2.x + 15; pr.y = v2.y; golpear(s, v2, pr); assert(!v2.oculto, 'atacou aparece');
pr.vida = 1; pr.escudo = 0; golpear(s, v2, pr); assert(v2.oculto, 'matou some');
s = nova([['cerne'], ['prisma']]); const ce = de(s, 'cerne'), al = de(s, 'prisma');
al.x = ce.x + 100; al.y = ce.y; al.escudo = 0; ce.pod = 0; golpear(s, ce, al); assert(s.raizes.length === 1 && al.vida === al.max, 'raiz do cerne');
s = nova([['espingarda'], ['colosso']]); const at = de(s, 'espingarda'), co = de(s, 'colosso');
const tiros = [];
for (let i = 0; i < 4; i++) { co.x = at.x + 20; co.y = at.y; co.escudo = 0; co.vida = co.max; golpear(s, at, co); tiros.push(co.max - co.vida); }
assert(Math.abs(tiros[3] / tiros[0] - 1.6) < 0.01 && tiros[1] === tiros[0] && at.seguidos === 0, 'certeiro ' + tiros);
s = nova([['baluarte'], ['colosso']]); const ba = de(s, 'baluarte'), ou = de(s, 'colosso');
ba.x = ou.x = 300; ou.x += 20; ba.y = ou.y = 200; const maos = [];
for (let i = 0; i < 60 * 8; i++) { ou.vida = ou.max; ou.atordoado = 9; ba.vida = ba.max; const antes = ba.estado; passo(s, 1 / 60); if (antes !== 'mirar' && ba.estado === 'mirar') maos.push(ba.maca); }
assert(maos.length > 2 && maos[0] !== maos[1] && maos[1] !== maos[2], 'alterna ' + maos);
s = nova([['geada'], ['colosso']]); const ge = de(s, 'geada'), cg = de(s, 'colosso');
ge.x = 200; cg.x = 320; ge.y = cg.y = 200; ge.pod = 0; let gelou = 0;
for (let i = 0; i < 180 && !gelou; i++) { cg.escudo = 0; cg.atordoado = cg.gelado > 0 ? cg.atordoado : 0.05; passo(s, 1 / 60); gelou = cg.gelado; }
assert(gelou > 1.9, 'bola de gelo ' + gelou);
s = nova([['espingarda'], ['colosso']]); const es = de(s, 'espingarda'), al2 = de(s, 'colosso');
al2.x = es.x = 300; es.y = 250; al2.y = 200; al2.vida = 1; al2.escudo = 0; ferir(s, al2, 50, es);
assert(al2.estouro && al2.estouro.y === -1 && al2.estouro.x === 0, 'direcao para cima');
s = nova([['geada'], ['colosso']]); const g2 = de(s, 'geada'), c2 = de(s, 'colosso'), marcas = [];
for (let i = 0; i < 2; i++) { g2.x = 200; c2.x = 212; g2.y = c2.y = 200; c2.escudo = 0; g2.pod = 99; g2.atordoado = c2.atordoado = 5;
  golpear(s, g2, c2); for (let k = 0; k < 8; k++) passo(s, 1 / 60); marcas.push([c2.frio, c2.gelado > 0]); }
assert(marcas[0][0] === 1 && !marcas[0][1] && marcas[1][0] === 0 && marcas[1][1], 'marca ' + marcas);
s = nova([['brasa'], ['colosso']]); const br = de(s, 'brasa'), c3 = de(s, 'colosso');
br.x = 200; c3.x = 320; br.y = c3.y = 200; br.pod = 0; c3.vida = 30;
for (let i = 0; i < 180 && c3.estado !== 'morto'; i++) { c3.escudo = 0; c3.atordoado = 0.1; br.atordoado = 0; passo(s, 1 / 60); }
assert(c3.estado === 'morto' && c3.torrado, 'cinzas ' + c3.vida);
s = nova([['brasa'], ['colosso']]); const br2 = de(s, 'brasa'), c4 = de(s, 'colosso');
const inicios = []; let eraAntes = '';
for (let i = 0; i < 60 * 40; i++) {
  br2.x = 200; c4.x = 320; br2.y = c4.y = 200; br2.vida = br2.max; c4.vida = c4.max; br2.atordoado = 0; s.tempo = 1; passo(s, 1 / 60);
  if (br2.estado !== eraAntes) { if (br2.estado === 'concentrar') inicios.push(i / 60); eraAntes = br2.estado; }
}
console.log('raio da brasa em', inicios.map(v => v.toFixed(1)).join(' '));
assert(inicios[0] >= 9.9 && inicios.slice(1).every((v, i) => v - inicios[i] >= 12.7), 'recarga do raio');
s = nova([['prisma'], ['colosso']]); let a5 = de(s, 'prisma'), v5 = de(s, 'colosso');
v5.escudo = 0; a5.x = 200; v5.x = 300; a5.y = v5.y = 200;
golpear(s, a5, v5); golpear(s, a5, v5); assert(v5.marcas === 2, 'marcas'); let vida = v5.vida; golpear(s, a5, v5);
assert(v5.marcas === 0 && vida - v5.vida > 30, 'estouro do prisma ' + (vida - v5.vida));
s = nova([['bigorna'], ['colosso']]); a5 = de(s, 'bigorna'); v5 = de(s, 'colosso');
v5.escudo = 0; a5.x = 200; v5.x = 222; a5.y = v5.y = 200; vida = v5.vida; golpear(s, a5, v5); const comum = vida - v5.vida;
a5.forte = true; vida = v5.vida; golpear(s, a5, v5);
assert(vida - v5.vida > comum * 1.6 && v5.jogado && !a5.forte, 'golpe forte do bigorna');
s = nova([['brasa'], ['colosso']]); a5 = de(s, 'brasa'); v5 = de(s, 'colosso');
for (let i = 0; i < 6; i++) { v5.escudo = 0; s.balas.push({ tipo: 'fogo', autor: a5.id, x: v5.x, y: v5.y, vx: 0, vy: 0, t: 1, dano: 1, raio: 28 }); andarCoisas(s, 0.001); }
assert(v5.estados.fogo.n === 4, 'queimaduras');
s = nova([['geada'], ['colosso']]); a5 = de(s, 'geada'); v5 = de(s, 'colosso'); v5.escudo = 0;
s.balas.push({ tipo: 'gelo', autor: a5.id, x: v5.x, y: v5.y, vx: 0, vy: 0, t: 1, dano: 1 }); andarCoisas(s, 0.001);
assert(v5.lento === 2.5 && v5.friagem === 2.5, 'friagem');
s = nova([['aurora'], ['colosso']]); a5 = de(s, 'aurora'); v5 = de(s, 'colosso');
v5.escudo = 0; vida = v5.vida; ferir(s, v5, 20, a5, 'dot'); const semElo = vida - v5.vida;
v5.vida = v5.max; v5.elo = 0.1; vida = v5.vida; ferir(s, v5, 20, a5, 'dot'); assert(vida - v5.vida < semElo, 'abrigo');
s = nova([['brasa'], ['colosso']]); const br3 = de(s, 'brasa'), c6 = de(s, 'colosso');
br3.x = 200; c6.x = 320; br3.y = c6.y = 200; br3.pod = 0; br3.atordoado = 0;
let queimou = 0;
for (let i = 0; i < 150; i++) { c6.escudo = 0; c6.atordoado = 0.1; br3.atordoado = 0; if (br3.estado === 'raio') { c6.y = 200 + 90 * Math.sin(i / 8); queimou++; } const v0 = c6.vida; passo(s, 1 / 60); }
assert(queimou > 60 && c6.sofrido > 45, 'raio preso no alvo ' + c6.sofrido);
s = nova([['prisma'], ['colosso', 'bigorna', 'geada']]); const prismaT = s.unidades[0];
prismaT.x = 20; prismaT.y = 60;
s.unidades.slice(1).forEach((v, i) => { v.x = 600 + i * 10; v.y = 100 + i * 120; v.escudo = 0; });
assert(PODERES.prisma(s, prismaT), 'especial da prisma');
const saltos = s.unidades.slice(1).map(v => v.sofrido).sort((x, y) => y - x);
assert(saltos[2] > 0 && saltos[0] > saltos[1] && saltos[1] > saltos[2], 'prisma acerta todos, mais fraco a cada salto ' + saltos);
s = nova([['abissal'], ['vulto']]); const ab = de(s, 'abissal'), presa = de(s, 'vulto');
ab.x = 200; presa.x = 225; ab.y = presa.y = 200; presa.escudo = 0; ab.pod = 0;
assert(PODERES.abissal(s, ab) && ab.estado === 'engolir' && presa.estado === 'engolido', 'bote');
for (let i = 0; i < 180 && presa.estado === 'engolido'; i++) passo(s, 1 / 60);
assert(presa.estado !== 'engolido' && ab.refem === null && presa.sofrido > 20, 'cuspida');
s = nova([['zeus'], ['colosso']]); const zs = de(s, 'zeus'), alvoZ = de(s, 'colosso'); alvoZ.escudo = 0;
for (let i = 0; i < 3; i++) { s.balas.push({ tipo: 'trovao', autor: zs.id, x: alvoZ.x, y: alvoZ.y, vx: 0, vy: 0, t: 1, dano: 1 }); andarCoisas(s, 0.001); }
assert(alvoZ.estatica === 0 && alvoZ.sofrido > 25 && s.raios.some(r => r.cor === 'trovao'), 'trovao do zeus');
s = nova([['zeus'], ['colosso']]); const zs2 = de(s, 'zeus'), alvoZ2 = de(s, 'colosso'); alvoZ2.escudo = 0; alvoZ2.estatica = 2; alvoZ2.vida = 20;
s.balas.push({ tipo: 'trovao', autor: zs2.id, x: alvoZ2.x, y: alvoZ2.y, vx: 0, vy: 0, t: 1, dano: 1 }); andarCoisas(s, 0.001);
assert(alvoZ2.estado === 'morto' && alvoZ2.torrado, 'po do trovao');
s = nova([['zeus'], ['colosso', 'bigorna', 'geada']]); const zs3 = s.unidades[0], [p1, p2, p3] = s.unidades.slice(1);
[p1, p2, p3].forEach(v => v.escudo = 0); p1.x = 300; p2.x = 340; p3.x = 520; p1.y = p2.y = p3.y = 200; p1.estatica = 2;
s.balas.push({ tipo: 'trovao', autor: zs3.id, x: p1.x - 0, y: p1.y - 0, vx: 0, vy: 0, t: 1, dano: 1 }); andarCoisas(s, 0.001);
assert(p1.sofrido > 25 && p2.sofrido > 8 && p2.sofrido < p1.sofrido && p3.sofrido === 0, 'onda do trovao ' + [p1.sofrido, p2.sofrido, p3.sofrido]);
// Zenite: soco mais forte depois de voar
s = nova([['zenite'], ['colosso']]); let za = de(s, 'zenite'), zv = de(s, 'colosso'); zv.escudo = 0; zv.x = 300; za.x = 280; za.y = zv.y = 200;
za.voado = 0; let v1 = zv.vida; golpear(s, za, zv); const fraco = v1 - zv.vida; za.voado = 150; v1 = zv.vida; golpear(s, za, zv);
assert(v1 - zv.vida > fraco * 1.5 && za.voado === 0, 'embalo ' + [fraco, v1 - zv.vida]);
// Atirador: cano duplo fere, empurra e recarrega
s = nova([['espingarda'], ['colosso']]); za = de(s, 'espingarda'); zv = de(s, 'colosso'); za.x = 200; zv.x = 250; za.y = zv.y = 90; zv.escudo = 0; za.municao = 0;
assert(PODERES.espingarda(s, za, zv) && zv.sofrido > 30 && zv.jogado, 'cano duplo');
for (let i = 0; i < 40; i++) agir(s, za, 1 / 60); assert(za.x < 190 && za.municao === 2, 'coice ' + za.x);
// Aurora: alvorada cura e protege o time
s = nova([['aurora', 'colosso', 'geada'], ['brasa']]); za = de(s, 'aurora'); zv = de(s, 'colosso'); zv.vida = zv.max * 0.4;
const antesA = zv.vida; assert(PODERES.aurora(s, za) && zv.vida === antesA, 'alvorada comeca sem curar de uma vez');
for (let i = 0; i < 60; i++) agir(s, za, 1 / 60); assert(za.estado === 'alvorada' && zv.vida < zv.max * 0.5 && de(s, 'geada').bencao > 0, 'diluida');
for (let i = 0; i < 300; i++) agir(s, za, 1 / 60); assert(za.estado === 'livre' && Math.abs(zv.vida - antesA - zv.max * 0.35) < zv.max * 0.04, 'cura total ' + (zv.vida - antesA));
// Estalo: a corrente soca todos os inimigos, cada vez mais forte, e termina longe
{
  const r = criarRodada(5, [['estalo', 'colosso', 'prisma', 'moon', 'brasa'], ['yara', 'kyrion', 'zeus', 'geada', 'aurora']]);
  const e = r.unidades[0], ini = r.unidades.slice(5);
  ini.forEach((v, i) => Object.assign(v, { x: 200 + i * 30, y: 150, habs: new Set(), escudo: 0, vida: 999, max: 999 }));
  Object.assign(e, { x: 120, y: 150, escudo: 0, habs: new Set() });
  assert(PODERES.estalo(r, e, ini[0]), 'corrente');
  for (let i = 0; i < 200 && e.estado === 'combo'; i++) combo(r, e, 1 / 60);
  const perdas = ini.map(v => 999 - v.vida);
  assert(e.estado === 'livre' && perdas.every((p, i) => p > 0 && (!i || p > perdas[i - 1])), 'cada soco mais forte ' + perdas);
  assert(Math.min(...ini.map(v => Math.hypot(v.x - e.x, v.y - e.y))) > 70, 'termina longe');
}

// Zeus: tempestade solta varios trovoes, um por vez
s = nova([['zeus'], ['colosso', 'bigorna', 'geada']]); za = de(s, 'zeus');
s.unidades.slice(1).forEach((v, i) => { v.escudo = 0; v.x = 300 + i * 120; v.y = 200; });
assert(PODERES.zeus(s, za), 'tempestade'); for (let i = 0; i < 200; i++) agir(s, za, 1 / 60);
assert(za.estado !== 'tempestade' && za.pod > 17 && s.unidades.slice(1).every(v => v.sofrido > 15), 'trovoes ' + s.unidades.slice(1).map(v => v.sofrido));
{ // agarrao do Colosso: quatro batidas e solta
  const s2 = criarRodada(7, [['colosso', 'geada'], ['brasa', 'rebite']].map(t => t.map(c => ({ classe: c, nome: c }))));
  const [c, , v] = s2.unidades;
  for (const u of s2.unidades) { u.escudo = 0; u.x = 100 + u.id * 150; u.y = 200; }
  v.x = c.x + 30; v.vida = v.max = 300;
  assert(PODERES.colosso(s2, c) && c.pega === v.id && v.estado === 'agarrado', 'agarra');
  const lados = [];
  for (let i = 0; i < 200 && c.estado === 'agarrao'; i++) {
    const antes = c.batidas; agir(s2, c, 1 / 60); agir(s2, v, 1 / 60);
    if (c.batidas > antes) lados.push(Math.sign(v.x - c.x) * c.dir);
  }
  assert(lados.join() === '-1,1,-1,1', 'lados ' + lados);
  assert(c.estado === 'livre' && v.estado === 'livre' && v.jogado && 300 - v.vida > 50, 'solta ' + (300 - v.vida));
}
{ // quem morre no agarrao explode
  const s3 = criarRodada(7, [['colosso'], ['brasa']]), [c, v] = s3.unidades;
  c.escudo = v.escudo = 0; c.x = 200; v.x = 230; c.y = v.y = 200; v.vida = 10;
  PODERES.colosso(s3, c);
  for (let i = 0; i < 200 && c.estado === 'agarrao'; i++) agir(s3, c, 1 / 60);
  assert(v.estado === 'morto' && v.estouro && c.estado === 'livre', 'explode no agarrao');
}
{
  const s = criarRodada(5, [['nebula'], ['colosso']]), [n, c] = s.unidades;
  c.escudo = 0; c.vida = c.max / 2; // casca grossa daria 20% de defesa
  const antes = c.vida;
  ferir(s, c, 20, n);
  if (Math.abs(antes - c.vida - 18 * n.md) > 0.5) throw new Error('nebula nao furou a defesa: ' + (antes - c.vida));
  n.vida = n.max / 2;
  ferir(s, c, 20, n);
  if (!(n.vida > n.max / 2 + 4)) throw new Error('nebula nao roubou vida: ' + n.vida);
}
{
  const s = criarRodada(6, [['nebula'], ['colosso']]), [n, c] = s.unidades;
  c.escudo = 0; n.escudo = 0; n.x = 300; n.y = 210; c.x = 380; c.y = 210; c.atordoado = 99;
  if (!PODERES.nebula(s, n)) throw new Error('nebula nao cravou');
  const antes = c.vida;
  for (let i = 0; i < 60 * 3 && n.estado === 'cravar'; i++) passo(s, 1 / 60);
  if (!(c.x < 340)) throw new Error('campo nao puxou: ' + c.x);
  if (!(c.vida < antes - 20) || n.estado !== 'livre') throw new Error('campo nao explodiu');
}
for (const [vida, ela] of [[1, true], [0.3, false]]) {
  const s = criarRodada(8, [['yara'], ['colosso']]), [y, c] = s.unidades;
  c.escudo = 0; y.escudo = 0; y.x = 280; y.y = 60; c.x = 420; c.y = 60; c.atordoado = 99; c.vida = c.max * vida;
  const x0 = y.x, x1 = c.x;
  if (!PODERES.yara(s, y, c)) throw new Error('yara nao lancou');
  for (let i = 0; i < 90 && y.estado === 'lancar'; i++) passo(s, 1 / 60);
  if (y.estado === 'lancar' || Math.hypot(y.x - c.x, y.y - c.y) > 40) throw new Error('cipo nao juntou');
  if (ela ? !(y.x - x0 > 80 && Math.abs(c.x - x1) < 20) : !(x1 - c.x > 80 && Math.abs(y.x - x0) < 20)) throw new Error('puxou o lado errado ' + [y.x, c.x]);
}
console.log('passivas ok');
`)(assert);
