// Confere que nada do catalogo do jogo fica sem traducao para o ingles.
const assert = require('assert'), fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '../src'));
const { Idioma, HEROIS_EN, GOLPES_EN } = require('../src/idioma.js');
const liga = fs.readFileSync('liga.js', 'utf8'), pagina = fs.readFileSync('template.html', 'utf8');
Idioma.atual = 'en';
const tr = Idioma.tr;

// golpes: todo heroi com descricao em portugues tem a mesma em ingles
const herois = [...new Set([...pagina.matchAll(/^(?:  |GOLPES\.)(\w+)(?:: | = )\[(?:'|null)/gm)].map(m => m[1]))];
assert(herois.length >= 30, 'poucos herois encontrados: ' + herois.length);
for (const h of herois) {
  assert(GOLPES_EN[h], 'sem golpes em ingles: ' + h);
  assert.strictEqual(GOLPES_EN[h].length, 3);
}

// nomes, textos e mensagens fixas das regras
const fixos = [...liga.matchAll(/(?:nome|texto|perfil|risco|meta): '([^']+)'|return '([^']+)'/g)].map(m => m[1] || m[2]);
const iguais = new Set(['Inferno', 'Normal', ...Object.values(HEROIS_EN)]);
const faltando = fixos.filter(t => !iguais.has(t) && tr(t) === t);
assert.deepStrictEqual(faltando, [], 'sem traducao: ' + faltando.join(' | '));

// frases com partes variaveis e nomes guardados no jogo salvo
assert.strictEqual(tr('Calça reforçada'), 'Reinforced Leggings');
assert.strictEqual(tr('3º lugar'), '3rd place');
assert.strictEqual(tr('Rodada 2: Corvos de Ferro venceu'), 'Round 2: Iron Crows wins');
assert.strictEqual(tr('MEU TIME'), 'MY TEAM');
assert.strictEqual(tr('Fundo dos Heróis:'), 'Hero fund:');
Idioma.atual = 'en';
const menu = fs.readFileSync('menu.js', 'utf8');
const conquistas = [...menu.matchAll(/\['\w+', '[fmdl]', '([^']+)', '([^']+)'/g)];
assert(conquistas.length >= 30, 'poucas conquistas: ' + conquistas.length);
for (const [, nome, desc] of conquistas) for (const t of [nome, desc]) assert.notStrictEqual(tr(t), t, 'conquista sem traducao: ' + t);

Idioma.atual = 'pt';
assert.strictEqual(tr('Novo jogo'), 'Novo jogo');
console.log('idioma ok');
