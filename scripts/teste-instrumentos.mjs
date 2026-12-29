// Confere src/data/instrumentos.ts (menu e páginas por instrumento) contra o que existe no
// site: guias citados, caminhos do menu, foto, grupos com produto e tamanho de título e
// descrição. Também mostra em que página cada post cai.
// Uso: node scripts/teste-instrumentos.mjs [--posts]   (precisa de Node 22.18 ou mais novo)
import fs from 'node:fs';
import { INSTRUMENTOS, casaGrupo, instrumentosDoPost, instrumentoDaCategoriaBlog, secaoDoGuia } from '../src/data/instrumentos.ts';

const erros = [];
const posts = new Map(
  fs.readdirSync('src/data/blog').filter((f) => f.endsWith('.mdx')).map((f) => {
    const t = fs.readFileSync(`src/data/blog/${f}`, 'utf8');
    return [f.slice(0, -4), { data: new Date(t.match(/^pubDate:\s*"?([^"\r\n]+)/m)[1]), categoria: t.match(/^category:\s*"?([^"\r\n]+)/m)[1].trim() }];
  }),
);
const produtos = fs.readdirSync('src/data/produtos').filter((f) => f.endsWith('.json')).map((f) => ({ id: f.slice(0, -5), ...JSON.parse(fs.readFileSync(`src/data/produtos/${f}`, 'utf8')) }));
const publicado = (s) => posts.has(s) && posts.get(s).data <= new Date();
const cursos = fs.readFileSync('src/data/cursos-instrumentos.ts', 'utf8');
const afinadores = fs.readFileSync('src/data/afinadores.ts', 'utf8');
function existe(href) {
  const [sec, item] = href.split('#')[0].split('/').filter(Boolean);
  if (sec === 'blog') return publicado(item);
  if (INSTRUMENTOS.some((i) => i.slug === sec) && !item) return true;
  if (sec === 'cursos' && item) return cursos.includes(`slug: '${item}'`);
  if (sec === 'afinador' && item) return afinadores.includes(`slug: '${item}'`);
  return !item && (fs.existsSync(`src/pages/${sec}.astro`) || fs.existsSync(`src/pages/${sec}/index.astro`));
}

for (const i of INSTRUMENTOS) {
  const e = (m) => erros.push(`${i.slug}: ${m}`);
  if (i.titulo.length > 60) e(`título com ${i.titulo.length} caracteres`);
  if (i.descricao.length < 110 || i.descricao.length > 158) e(`descrição com ${i.descricao.length} caracteres`);
  if (fs.existsSync(`src/pages/${i.slug}.astro`) || fs.existsSync(`src/pages/${i.slug}/index.astro`)) e('já existe outra página nesse endereço');
  for (const s of [...i.comece, ...i.escolher.map((x) => x.guia), ...i.grupos.flatMap((g) => g.guia ?? [])]) if (!publicado(s)) e(`guia inexistente: ${s}`);
  for (const [, h] of [...i.menuGuias, ...i.links]) if (!existe(h)) e(`caminho inexistente: ${h}`);
  if (!fs.existsSync(`public/images/menu/${i.slug}.webp`)) e('sem a miniatura do menu (scripts/gen-menu-fotos.mjs)');
  for (const n of i.menuGrupos) if (!i.grupos.some((g) => g.nome === n)) e(`"${n}" está no menu, mas não em grupos`);
  const meus = produtos.filter((p) => i.categorias.includes(p.categoria));
  for (const g of i.grupos) {
    const n = meus.filter((p) => casaGrupo(g, { ...p, marca: (p.ficha ?? []).find(([k]) => /^marca$/i.test(k))?.[1] })).length;
    if (!n) e(`grupo "${g.nome}" sem nenhum produto`);
    if (!g.guia && n < 2) e(`grupo "${g.nome}" sem guia e com ${n} produto(s)`);
  }
}
if (/—|testamos/.test(fs.readFileSync('src/data/instrumentos.ts', 'utf8'))) erros.push('travessão ou "testamos" no texto');

const por = new Map(INSTRUMENTOS.map((i) => [i.slug, []]));
const sem = [];
for (const [s, p] of posts) {
  const donos = instrumentosDoPost(s);
  if (donos[0]) por.get(donos[0]).push(s);
  else sem.push(s);
  // Post de categoria que virou página de instrumento precisa aparecer em alguma delas.
  if (!donos.length && instrumentoDaCategoriaBlog(p.categoria)) erros.push(`post sem página: ${s} (${p.categoria})`);
}
for (const [s, l] of por) {
  const c = {};
  for (const x of l) c[secaoDoGuia(x)] = (c[secaoDoGuia(x)] ?? 0) + 1;
  console.log(`${s.padEnd(16)} ${String(l.length).padStart(3)} posts`, JSON.stringify(c));
  if (process.argv.includes('--posts')) console.log('   ', l.join(' '));
}
console.log(`sem instrumento: ${sem.length}${process.argv.includes('--posts') ? `\n    ${sem.join(' ')}` : ''}`);
if (erros.length) {
  console.error(`\n${erros.length} problema(s):\n${erros.join('\n')}`);
  process.exit(1);
}
console.log('Páginas por instrumento OK.');
