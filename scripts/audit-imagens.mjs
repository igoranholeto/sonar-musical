#!/usr/bin/env node
// Auditoria de imagens no HTML gerado (dist/): alt, dimensões, carregamento e
// JSON-LD de imagem/produto. Serve para medir antes/depois de mexer em
// componentes de imagem e roda depois de `npx astro build`.
//
//   node scripts/audit-imagens.mjs            resumo
//   node scripts/audit-imagens.mjs --json f   grava o detalhe em f
//   node scripts/audit-imagens.mjs --exemplos lista exemplos de cada problema
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const exemplos = args.includes('--exemplos');

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === '_astro' || e.name === 'pagefind' || e.name === 'admin') continue;
      yield* walk(p);
    } else if (e.name.endsWith('.html')) yield p;
  }
}

function attrs(tag) {
  const out = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  const inner = tag.replace(/^<img\b/i, '').replace(/\/?>$/, '');
  let m;
  while ((m = re.exec(inner))) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return out;
}

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const GENERICO = /^(imagem|image|img|foto|photo|picture|capa|cover|thumbnail|thumb|banner|logo|icone|ícone|produto|undefined|null)\s*\d*$/i;
const ARQUIVO = /\.(jpe?g|png|webp|avif|gif|svg)$|^[a-z0-9]+(?:[-_][a-z0-9]+){2,}$/i;

const c = {
  paginas: 0, imgs: 0,
  semAlt: 0, altVazio: 0, altGenerico: 0, altCurto: 0, altDupNaPagina: 0,
  semDimensao: 0, semLoading: 0, lazyNoTopo: 0, semDecoding: 0,
  heroSemPreload: 0, preloadHero: 0, paginasComHero: 0,
  ldInvalido: 0, produtoSemImagem: 0, produtoImagemRelativa: 0, produtoSemNome: 0,
  produtoSemOfferReviewRating: 0, imageObjectSemUrl: 0, imageObjectRelativo: 0,
  metadadoSemContentUrl: 0, articleSemImagem: 0, imageObjectComLicenca: 0,
  licencaNaoUrl: 0, creatorSemNome: 0, medidaInvalida: 0, reviewSemNota: 0, reviewSemAutor: 0,
};
const ex = Object.fromEntries(Object.keys(c).map((k) => [k, []]));
const nota = (k, v) => { c[k]++; if (ex[k].length < 12) ex[k].push(v); };
const isAbs = (u) => typeof u === 'string' && /^https:\/\//.test(u);

function walkLd(node, page, fn, depth = 0) {
  if (!node || typeof node !== 'object' || depth > 12) return;
  if (Array.isArray(node)) return node.forEach((n) => walkLd(n, page, fn, depth + 1));
  fn(node);
  for (const v of Object.values(node)) walkLd(v, page, fn, depth + 1);
}
const types = (n) => [].concat(n['@type'] ?? []);

for (const file of walk(DIST)) {
  const rel = '/' + path.relative(DIST, file).replace(/\\/g, '/').replace(/index\.html$/, '');
  const html = fs.readFileSync(file, 'utf8');
  if (/http-equiv="refresh"/i.test(html.slice(0, 600))) continue; // redirect
  c.paginas++;

  // Corta o <head> e scripts/templates para não contar imagens de <noscript> etc. duas vezes.
  const body = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<template\b[\s\S]*?<\/template>/gi, '');
  const imgs = body.match(/<img\b[^>]*>/gi) ?? [];
  const altsVistos = new Map();
  let i = 0;
  for (const tag of imgs) {
    const a = attrs(tag);
    // <img> sem src nem data-src é preenchido por script (lightbox): não é imagem da página.
    if (!a.src && !a['data-src']) continue;
    c.imgs++;
    const ref = `${rel} :: ${(a.src ?? a['data-src'] ?? '').slice(0, 90)}`;
    if (!('alt' in a)) nota('semAlt', ref);
    else {
      const alt = decode(a.alt).trim();
      const decorativo = a['aria-hidden'] === 'true' || a.role === 'presentation';
      if (alt === '') { if (!decorativo) nota('altVazio', ref); }
      else if (GENERICO.test(alt) || ARQUIVO.test(alt)) nota('altGenerico', `${ref} [${alt}]`);
      else if (alt.length < 8) nota('altCurto', `${ref} [${alt}]`);
      if (alt) {
        const prev = altsVistos.get(alt);
        if (prev && prev !== a.src) nota('altDupNaPagina', `${rel} [${alt}]`);
        altsVistos.set(alt, a.src);
      }
    }
    if (!a.width || !a.height) nota('semDimensao', ref);
    if (!a.loading) nota('semLoading', ref);
    if (a.loading === 'lazy' && a.fetchpriority === 'high') nota('lazyNoTopo', ref);
    if (a.loading === 'lazy' && !a.decoding) nota('semDecoding', ref);
    i++;
  }

  // Hero: a imagem com fetchpriority=high. Conta preload só se for <link rel="preload" as="image">
  // apontando para ela (o og:image tem a mesma URL e não vale).
  const hero = imgs.map(attrs).find((a) => a.fetchpriority === 'high');
  if (hero) {
    c.paginasComHero++;
    const head = html.slice(0, html.indexOf('</head>'));
    const links = (head.match(/<link\b[^>]*rel="preload"[^>]*>/gi) ?? []).map((l) => attrs(l.replace(/^<link/i, '<img')));
    const urlsHero = [hero.src, ...(hero.srcset ?? '').split(',').map((s) => s.trim().split(' ')[0])].filter(Boolean);
    const ok = links.some((l) => l.as === 'image' && (urlsHero.includes(l.href) || (l.imagesrcset ?? '').split(',').some((s) => urlsHero.includes(s.trim().split(' ')[0]))));
    if (ok) c.preloadHero++;
    else nota('heroSemPreload', rel);
  }

  // JSON-LD
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data;
    try { data = JSON.parse(m[1]); } catch { nota('ldInvalido', rel); continue; }
    walkLd(data, rel, (n) => {
      const t = types(n);
      if (t.includes('Product')) {
        if (!n.name) nota('produtoSemNome', rel);
        if (!n.image) nota('produtoSemImagem', `${rel} [${n.name}]`);
        else {
          const imgs = [].concat(n.image).map((x) => (typeof x === 'string' ? x : x.contentUrl ?? x.url));
          if (imgs.some((u) => !isAbs(u))) nota('produtoImagemRelativa', `${rel} [${imgs[0]}]`);
        }
        // Product só como referência (@id sem mais nada) não conta.
        const soRef = Object.keys(n).every((k) => ['@id', '@type', 'name', 'url'].includes(k));
        if (!soRef && !n.offers && !n.review && !n.aggregateRating) nota('produtoSemOfferReviewRating', `${rel} [${n.name}]`);
      }
      if (t.includes('ImageObject')) {
        const u = n.contentUrl ?? n.url;
        if (!u) nota('imageObjectSemUrl', rel);
        else if (!isAbs(u)) nota('imageObjectRelativo', `${rel} [${u}]`);
        const meta = n.creator || n.creditText || n.copyrightNotice || n.license;
        if (meta && !n.contentUrl) nota('metadadoSemContentUrl', rel);
        if (n.license || n.acquireLicensePage) c.imageObjectComLicenca++;
        // Metadados de imagem (Google): license e acquireLicensePage têm de ser URL; creator com name.
        for (const k of ['license', 'acquireLicensePage']) if (n[k] && !isAbs(n[k])) nota('licencaNaoUrl', `${rel} [${k}=${n[k]}]`);
        if (n.creator && ![].concat(n.creator).every((cr) => cr && cr.name)) nota('creatorSemNome', rel);
        if ((n.width && !(n.width > 0)) || (n.height && !(n.height > 0))) nota('medidaInvalida', rel);
      }
      if (t.includes('Review')) {
        // Snippet de review: reviewRating.ratingValue e author com name.
        if (!n.reviewRating?.ratingValue) nota('reviewSemNota', rel);
        const au = n.author;
        if (!au || (!au.name && !au['@id'])) nota('reviewSemAutor', rel);
      }
      if (t.includes('Article') || t.includes('BlogPosting')) {
        if (!n.image) nota('articleSemImagem', rel);
      }
    });
  }
}

console.log(JSON.stringify(c, null, 2));
if (exemplos) for (const [k, v] of Object.entries(ex)) if (v.length) console.log(`\n## ${k}\n` + v.join('\n'));
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ contagem: c, exemplos: ex }, null, 2));
