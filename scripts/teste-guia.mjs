// Teste das regras de netlify/lib/guia-core.mjs com Brevo e armazenamento falsos (nada sai).
// Uso: node scripts/teste-guia.mjs
import assert from 'node:assert/strict';
import { pedirGuia, MAX_DIA, MAX_EMAIL_DIA, MAX_IP_DIA, PAGINA_DO_PLANO } from '../netlify/lib/guia-core.mjs';

const novo = () => {
  const m = new Map();
  const envios = [];
  return {
    m,
    envios,
    store: { get: async (k) => m.get(k) ?? null, setJSON: async (k, v) => void m.set(k, v) },
    buscar: async (u, o) => (envios.push([u, JSON.parse(o.body)]), { ok: true, status: 201 }),
  };
};
const pedir = (a, extra = {}, dados = {}) =>
  pedirGuia({ store: a.store, buscar: a.buscar, chave: 'x', listas: [4, 10], modelo: 3, pais: 'BR', ip: '1.1.1.1', dados: { email: 'Ana@Exemplo.com ', js: '9000', ...dados }, ...extra });

let a = novo();
assert.deepEqual(await pedir(a), { ok: true });
assert.equal(a.envios.length, 1);
assert.deepEqual(a.envios[0][1], { email: 'ana@exemplo.com', includeListIds: [4, 10], templateId: 3, redirectionUrl: PAGINA_DO_PLANO });
assert.ok(![...a.m.keys(), ...a.m.values()].some((x) => JSON.stringify(x).includes('exemplo.com')), 'e-mail não pode ficar no armazenamento');
assert.ok([...a.m.keys()].every((k) => k.startsWith('ip/')) && [...a.m.values()].every((v) => v.dia), 'a limpeza diária precisa achar as chaves');

for (const [nome, d] of [['honeypot', { 'bot-field': 'x' }], ['sem js', { js: undefined }], ['rápido', { js: '300' }]]) {
  a = novo();
  const r = await pedir(a, {}, d);
  assert.ok(r.ok && r.robo && !a.envios.length && !a.m.size, nome);
}
a = novo();
assert.equal((await pedir(a, {}, { email: 'ana@exemplo' })).codigo, 'email');
assert.equal((await pedir(a, { pais: 'US' })).codigo, 'pais');
assert.equal((await pedir(a, { chave: '' })).codigo, 'envio');
assert.equal(a.envios.length, 0);
assert.ok((await pedir(a, { pais: undefined })).ok, 'sem geolocalização passa');

a = novo();
for (let i = 0; i < MAX_EMAIL_DIA; i++) assert.ok((await pedir(a, { ip: `2.2.2.${i}` })).ok);
assert.equal((await pedir(a, { ip: '3.3.3.3' })).codigo, 'limite-email');
a = novo();
for (let i = 0; i < MAX_IP_DIA; i++) assert.ok((await pedir(a, {}, { email: `p${i}@exemplo.com` })).ok);
assert.equal((await pedir(a, {}, { email: 'outra@exemplo.com' })).codigo, 'limite-ip');
a = novo();
for (let i = 0; i < MAX_DIA; i++) assert.ok((await pedir(a, { ip: `4.4.${i}.1` }, { email: `q${i}@exemplo.com` })).ok);
const erro = console.error;
console.error = () => {};
assert.equal((await pedir(a, { ip: '5.5.5.5' }, { email: 'fim@exemplo.com' })).codigo, 'limite-dia');
assert.equal(a.envios.length, MAX_DIA);
a = novo();
assert.equal((await pedir(a, { buscar: async () => ({ ok: false, status: 400, text: async () => 'x' }) })).codigo, 'envio');
console.error = erro;
console.log('teste-guia: tudo certo');
