// Triagem de pautas: diz o que o blog já cobre, antes de escrever um post novo.
// Só lê os arquivos do site (e o sitemap público do concorrente). Não altera nada.
//
// Uso:
//   node scripts/pautas.mjs "piano digital usado" "piano digital vedo é bom"
//   node scripts/pautas.mjs --arquivo buscas.txt            (uma busca por linha)
//   node scripts/pautas.mjs --concorrente guiadaguitarra.com.br [--desde 2026-12-01]
//
// COBERTA  = um post ou uma ferramenta do site (/metronomo/, /afinador/) já tem todas as palavras da busca no título, no slug ou numa tag: atualizar, não criar.
// PARECIDA = a maior parte das palavras bate: abrir o post e o GSC antes de decidir.
// LIVRE    = nada parecido no blog nem nas ferramentas.
// É comparação de palavras, não de intenção: a decisão final é pela SERP e pelo GSC.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src');
const BLOG = path.join(SRC, 'data/blog');
const VAZIAS = new Set('a o as os um uma de do da dos das em no na nos nas para pra por com e ou que qual quais como ate sao ser vale pena review analise guia completo melhor melhores comprar reais r'.split(' '));
// Plural vira singular: violões/violão, digitais/digital, pianos/piano.
const singular = (p) => (p.length < 5 || /\d/.test(p) ? p : p.replace(/oes$/, 'ao').replace(/ais$/, 'al').replace(/eis$/, 'el').replace(/([aeiour])s$/, '$1'));

const palavras = (s) => [...new Set(
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/(\d)\.(\d{3})\b/g, '$1$2')
    // "P-45", "p 45" e "P45" são o mesmo modelo
    .replace(/\b([a-z]{1,4})[ -](\d+[a-z]*)\b/g, (t, a, b) => (VAZIAS.has(a) ? t : a + b))
    .split(/[^a-z0-9]+/)
    .filter((p) => p && !VAZIAS.has(p) && !/^20[2-3]\d$/.test(p))
    .map(singular),
)];

const posts = fs.readdirSync(BLOG).filter((f) => /\.mdx?$/.test(f)).map((f) => {
  const topo = fs.readFileSync(path.join(BLOG, f), 'utf8').split(/^---\s*$/m)[1] ?? '';
  const slug = f.replace(/\.mdx?$/, '');
  const titulo = topo.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? slug;
  const tags = [...(topo.match(/^tags:\s*\[(.*)\]/m)?.[1] ?? '').matchAll(/"([^"]+)"|'([^']+)'/g)].map((m) => m[1] ?? m[2]);
  return { slug, campos: [slug, titulo, ...tags].map((c) => new Set(palavras(c))) };
});

// Ferramentas também respondem busca. A lista sai de onde o site já a mantém.
const ler = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const tituloDaPagina = (href) => {
  const f = [`pages${href.slice(0, -1)}.astro`, `pages${href}index.astro`].find((x) => fs.existsSync(path.join(SRC, x)));
  return (f && ler(f).match(/(?:\btitle=|\btitulo = )(["'])(.+?)\1/)?.[2]) ?? '';
};
const ferramentas = [
  ...[...ler('pages/ferramentas.astro').matchAll(/href: '(\/[a-z-]+\/)',\s*nome: '([^']+)'/g)].map(([, href, nome]) => [href, nome, tituloDaPagina(href)]),
  ...[...ler('data/afinadores.ts').matchAll(/^ {4}slug: '([^']+)',[\s\S]*?^ {4}title: '([^']+)'/gm)].map(([, slug, titulo]) => [`/afinador/${slug}/`, titulo]),
];
if (!ferramentas.length) throw new Error('nenhuma ferramenta lida: o formato de ferramentas.astro mudou');
posts.push(...ferramentas.map(([slug, ...nomes]) => ({ slug, ferramenta: 1, campos: [slug, ...nomes].map((c) => new Set(palavras(c))) })));

function triar(busca) {
  const alvo = palavras(busca);
  if (!alvo.length) return { nivel: 'LIVRE', nota: 0 };
  // Ferramenta aparece antes no empate. Depois, slug pesa mais que título, e título mais que tag.
  const achados = posts.map((p) => {
    const notas = p.campos.map((c) => alvo.filter((x) => c.has(x)).length / alvo.length);
    const nota = Math.max(...notas), onde = notas.indexOf(nota);
    return { slug: p.slug, ferramenta: p.ferramenta ?? 0, nota, onde, extra: p.campos[onde].size, falta: alvo.filter((x) => !p.campos[onde].has(x)) };
  }).sort((a, b) => b.nota - a.nota || b.ferramenta - a.ferramenta || a.onde - b.onde || a.extra - b.extra);
  const { nota, falta } = achados[0];
  return {
    nota, falta,
    slugs: achados.filter((a) => a.nota === nota).slice(0, 3).map((a) => a.slug),
    nivel: nota === 1 ? 'COBERTA' : nota >= 0.6 ? 'PARECIDA' : 'LIVRE',
  };
}

async function baixar(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; pautas)' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}

async function sitemap(dominio) {
  const base = `https://${dominio.replace(/^https?:\/\//, '').replace(/\/.*$/, '')}`;
  const robots = await baixar(`${base}/robots.txt`).catch(() => '');
  const fila = [...robots.matchAll(/^sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  if (!fila.length) fila.push(`${base}/sitemap.xml`);
  const vistos = new Set(), paginas = new Map();
  while (fila.length && vistos.size < 30) {
    const url = fila.shift();
    if (vistos.has(url)) continue;
    vistos.add(url);
    const xml = await baixar(url);
    const indice = /<sitemapindex/i.test(xml);
    for (const [, bloco] of xml.matchAll(/<(?:url|sitemap)>([\s\S]*?)<\/(?:url|sitemap)>/gi)) {
      const loc = bloco.match(/<loc>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*<\/loc>/i)?.[1];
      if (!loc) continue;
      if (indice) fila.push(loc);
      else paginas.set(loc, bloco.match(/<lastmod>\s*(\d{4}-\d\d-\d\d)/i)?.[1] ?? '');
    }
  }
  if (!paginas.size) throw new Error(`nenhuma página no sitemap de ${dominio}`);
  return paginas;
}

const args = process.argv.slice(2);
const opcao = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const arquivo = opcao('--arquivo'), concorrente = opcao('--concorrente'), desde = opcao('--desde') ?? '';
let itens = args.map((busca) => ({ busca }));
if (arquivo) itens.push(...fs.readFileSync(arquivo, 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((busca) => ({ busca: busca.trim() })));
if (concorrente) {
  for (const [url, data] of await sitemap(concorrente)) {
    const slug = new URL(url).pathname.split('/').filter(Boolean).pop();
    if (slug && data >= desde) itens.push({ busca: decodeURIComponent(slug).replace(/-/g, ' '), data, url });
  }
}
if (!itens.length) { console.error('Informe buscas, --arquivo ou --concorrente (veja o topo do script).'); process.exit(1); }

const ordem = { LIVRE: 0, PARECIDA: 1, COBERTA: 2 };
const linhas = itens.map((i) => ({ ...i, ...triar(i.busca) }))
  .sort((a, b) => ordem[a.nivel] - ordem[b.nivel] || (b.data ?? '').localeCompare(a.data ?? ''));
for (const l of linhas) {
  if (concorrente && l.nivel === 'COBERTA') continue;
  console.log([l.nivel.padEnd(8), l.data, l.busca, l.nivel === 'LIVRE' ? null : `-> ${l.slugs.join(', ')}`, l.nivel === 'PARECIDA' ? `(falta: ${l.falta.join(' ')})` : null].filter(Boolean).join('  '));
}
const total = (n) => linhas.filter((l) => l.nivel === n).length;
console.log(`\n${linhas.length} buscas x ${posts.length - ferramentas.length} posts e ${ferramentas.length} ferramentas: ${total('LIVRE')} livres, ${total('PARECIDA')} parecidas, ${total('COBERTA')} cobertas`);
