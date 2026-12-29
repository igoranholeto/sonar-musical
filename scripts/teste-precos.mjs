// Testes das contas de preço (lib/contas-preco.mjs). Uso: node scripts/teste-precos.mjs
import assert from 'node:assert/strict';
import { aplicarContas, problemasDoRegistro, semConta } from './lib/contas-preco.mjs';

const cat = new Map(Object.entries({ p145: 3158, p45: 2159, x800: 1588, e383: 1594, fone: 223, suporte: 129 }).map(([id, preco]) => [id, { preco }]));
const uma = (texto, frase, conta) => aplicarContas(texto, [{ frase, conta }], cat);

// Diferença: arredonda como o texto fala e fica quieta quando a mudança é pequena.
assert.equal(uma('Custa cerca de R$ 500 a menos que o P-145.', 'cerca de R$ # a menos que o P-145', 'p145 - p45').texto, 'Custa cerca de R$ 1.000 a menos que o P-145.');
assert.equal(uma('uns R$ 980 a menos.', 'uns R$ # a menos', 'p145 - p45').trocas.length, 0);
assert.equal(uma('mais de R$ 500 a menos', 'mais de R$ # a menos', 'p145 - p45').texto, 'mais de R$ 990 a menos');
assert.equal(uma('sai R$ 512 mais caro', 'sai R$ # mais caro', 'p145 - p45').texto, 'sai R$ 999 mais caro');

// Preços que se encostaram ou se inverteram: não mexe no número e avisa.
for (const conta of ['e383 - x800', 'p45 - p145']) {
  const r = uma('por R$ 200 a mais', 'por R$ # a mais', conta);
  assert.equal(r.texto, 'por R$ 200 a mais');
  assert.equal(r.viradas.length, 1);
}

// Soma de kit é exata; falada por alto, continua redonda. Preço de um produto só também vale.
assert.equal(uma('| Kit | **R$ 2.000** |', '| Kit | **R$ #**', 'p45 + suporte + fone').texto, '| Kit | **R$ 2.511** |');
assert.equal(uma('em torno de R$ 2.000, com fone', 'em torno de R$ #, com fone', 'p45 + suporte + fone').texto, 'em torno de R$ 2.510, com fone');
assert.equal(uma('Preço em 01/12/2026: R$ 99', 'Preço em 01/12/2026: R$ #', 'suporte').texto, 'Preço em 01/12/2026: R$ 129');

// A frase continua casando depois que os outros preços, notas e datas dela mudam.
assert.equal(uma('O P-45 (R$ 1.999, nota 4,8 em 1.200) custa R$ 500 a menos em 02/12', 'O P-45 (R$ 2.159, nota 4,9 em 1.053) custa R$ # a menos', 'p145 - p45').trocas.length, 1);

// O lint acha a diferença sem conta, e só ela.
assert.deepEqual(semConta('Um texto.\nCusta R$ 300 a mais.', []).map((x) => [x.linha, x.valor]), [[2, 300]]);
assert.equal(semConta('Custa R$ 300 a mais.', [{ frase: 'Custa R$ # a mais', conta: 'livre' }]).length, 0);
assert.equal(semConta('Em 22/11/2026 custava R$ 280 a mais.', []).length, 0);
assert.equal(semConta('de R$ 400 a mais de R$ 5.000', []).length, 0);
assert.equal(problemasDoRegistro({ a: [{ frase: 'sumiu R$ #', conta: 'nada - p45' }] }, cat, () => 'outro texto').length, 2);

console.log('Contas de preço OK.');
