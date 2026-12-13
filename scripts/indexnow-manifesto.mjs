// Depois do build: grava dist/indexnow-conteudo.json, um hash do conteúdo de cada URL do
// sitemap (título, descrição e o <main> sem scripts nem atributos que mudam a cada build).
// A função de deploy (netlify/functions/deploy-succeeded.mts) compara esse manifesto com o
// do deploy anterior e manda ao IndexNow só as URLs cujo conteúdo mudou de fato: a Action
// de preços publica 3 vezes por dia e mexe em centenas de páginas, que antes não eram
// avisadas, e reenviar páginas iguais é o que o IndexNow pede para não fazer.
// Uso: node scripts/indexnow-manifesto.mjs [pasta-do-build]   (padrão: dist)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DIST = process.argv[2] ?? 'dist';
const SITE = 'https://sonarmusical.com.br';
const SAIDA = path.join(DIST, 'indexnow-conteudo.json');

// URLs indexáveis = as do sitemap (já sem noindex, redirects e páginas de sistema).
const urls = [];
for (const f of fs.readdirSync(DIST).filter((n) => /^sitemap-\d+\.xml$/.test(n))) {
  const xml = fs.readFileSync(path.join(DIST, f), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1]);
}
if (!urls.length) {
  console.error('indexnow-manifesto: sitemap não encontrado em', DIST);
  process.exit(1);
}

/** Texto que define o conteúdo da página, sem o que muda a cada build sem mudar nada. */
export function conteudoDaPagina(html) {
  const titulo = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
  const descricao = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? html;
  const limpo = main
    .replace(/<script\b[\s\S]*?<\/script>/g, '')
    .replace(/<style\b[\s\S]*?<\/style>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\sdata-astro-[\w-]+(="[^"]*")?/g, '')
    .replace(/<astro-island\b[^>]*>/g, '<astro-island>')
    .replace(/\s(uid|nonce)="[^"]*"/g, '')
    .replace(/\/_astro\/([\w.-]+?)\.[\w-]{8}\.(\w+)/g, '/_astro/$1.$2')
    .replace(/\s+/g, ' ');
  return `${titulo}\n${descricao}\n${limpo}`;
}

const manifesto = {};
let semArquivo = 0;
for (const url of urls) {
  const rel = decodeURI(new URL(url).pathname);
  const arquivo = path.join(DIST, rel.endsWith('/') ? `${rel}index.html` : rel);
  if (!fs.existsSync(arquivo)) {
    semArquivo++;
    continue;
  }
  const html = fs.readFileSync(arquivo, 'utf8');
  manifesto[url.replace(SITE, '')] = createHash('sha1').update(conteudoDaPagina(html)).digest('hex').slice(0, 16);
}

fs.writeFileSync(SAIDA, JSON.stringify({ gerado: new Date().toISOString(), site: SITE, paginas: manifesto }));
console.log(`indexnow-manifesto: ${Object.keys(manifesto).length} URLs em ${SAIDA}${semArquivo ? ` (${semArquivo} sem arquivo)` : ''}`);
