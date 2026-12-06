import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

/**
 * Data do último commit de cada arquivo versionado, em uma única passada pelo
 * git log. O log vem do mais recente para o mais antigo, então o primeiro
 * registro de cada arquivo é o que vale.
 */
function gitDatesByFile() {
  const map = new Map();
  let out;
  try {
    out = execSync('git log --pretty=format:@%cI --name-only', {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    // Sem git (ou clone raso): o sitemap sai sem lastmod, que é melhor do que
    // sair com uma data inventada.
    return map;
  }

  let commitDate = null;
  for (const line of out.split('\n')) {
    if (line.startsWith('@')) commitDate = line.slice(1);
    else if (line && commitDate && !map.has(line)) map.set(line, commitDate);
  }
  return map;
}

/**
 * Arquivo-fonte que determina o conteúdo de cada URL. Páginas de álbum e de
 * equipamentos são geradas a partir do markdown da banda, então herdam a data
 * dele.
 */
function sourceFor(pathname) {
  const [secao, item] = pathname.split('/').filter(Boolean);

  if (!secao) return 'src/pages/index.astro';
  if (secao === 'bandas') return item ? `src/data/bandas/${item}.md` : 'src/pages/bandas/index.astro';
  if (secao === 'blog') return item ? `src/data/blog/${item}.mdx` : 'src/pages/blog/index.astro';
  if (secao === 'categoria') return 'src/pages/categoria/[categoria].astro';
  if (secao === 'autor') return 'src/pages/autor/[slug].astro';
  if (secao === 'tablaturas') return 'src/data/tablaturas.ts';
  if (secao === 'aprender') return item ? `src/pages/aprender/${item}.astro` : 'src/pages/aprender/index.astro';
  return `src/pages/${secao}.astro`;
}

/**
 * Categoria de cada JSON do catálogo. As páginas de Black Friday e as fichas
 * /produto/ são geradas desses arquivos, que a rotina diária de preços
 * commita quando o anúncio muda.
 */
function categoriaPorProduto() {
  const map = new Map();
  try {
    for (const f of readdirSync('src/data/produtos')) {
      if (!f.endsWith('.json')) continue;
      const { categoria } = JSON.parse(readFileSync(`src/data/produtos/${f}`, 'utf8'));
      map.set(`src/data/produtos/${f}`, categoria ?? null);
    }
  } catch {
    // Sem catálogo: essas URLs saem sem lastmod.
  }
  return map;
}

/** Commit mais recente entre os produtos (de uma categoria ou de todas). */
function maisRecente(dates, categorias, categoria) {
  let melhor = null;
  for (const [arquivo, cat] of categorias) {
    if (categoria && cat !== categoria) continue;
    const d = dates.get(arquivo);
    if (d && (!melhor || Date.parse(d) > Date.parse(melhor))) melhor = d;
  }
  return melhor;
}

/**
 * Arquivos que mudam o conteúdo de /presentes/: a página, o mapa dos grupos, os guias
 * de presente (mesma regra do slug de src/data/presentes.ts) e os produtos citados neles.
 */
const RE_PRESENTE = /^(presente|presentes|melhores-presentes|amigo-secreto)(-|$)/;
function arquivosPresentes() {
  const arquivos = ['src/pages/presentes/index.astro', 'src/data/presentes.ts'];
  try {
    for (const f of readdirSync('src/data/blog')) {
      if (!f.endsWith('.mdx') || !RE_PRESENTE.test(f.slice(0, -4))) continue;
      arquivos.push(`src/data/blog/${f}`);
      const corpo = readFileSync(`src/data/blog/${f}`, 'utf8');
      for (const bloco of corpo.match(/<AfiliadoCTA[\s\S]*?\/>/g) ?? []) {
        const id = bloco.match(/\bid=["']([^"']+)["']/)?.[1];
        if (id) arquivos.push(`src/data/produtos/${id}.json`);
      }
    }
  } catch {
    // Sem os posts: fica só com a página e o mapa.
  }
  return arquivos;
}

/** Data mais recente entre vários arquivos. */
function maisRecenteDe(dates, arquivos) {
  let melhor = null;
  for (const a of arquivos) {
    const d = dates.get(a);
    if (d && (!melhor || Date.parse(d) > Date.parse(melhor))) melhor = d;
  }
  return melhor;
}

/** `serialize` do @astrojs/sitemap que preenche lastmod a partir do histórico. */
export function lastmodSerializer() {
  const dates = gitDatesByFile();
  const categorias = categoriaPorProduto();
  const presentes = arquivosPresentes();

  return (item) => {
    const pathname = new URL(item.url).pathname;
    const [secao, slug] = pathname.split('/').filter(Boolean);
    let date;
    if (secao === 'produto' && slug) date = dates.get(`src/data/produtos/${slug}.json`);
    else if (secao === 'black-friday') date = maisRecente(dates, categorias, slug);
    else if (secao === 'presentes') date = slug ? maisRecente(dates, categorias, slug) : maisRecenteDe(dates, presentes);
    else date = dates.get(sourceFor(pathname));
    if (date) item.lastmod = date;
    return item;
  };
}
