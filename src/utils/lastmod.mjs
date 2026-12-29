import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

// Datas de publicação e de modificação de cada URL, a partir do histórico do git.
// Usadas no lastmod do sitemap E no datePublished/dateModified do JSON-LD e na data
// visível: as três precisam bater (o Ahrefs acusa "dateModified não atualizado depois de
// mudança de conteúdo" quando o texto muda e a data não). O build da Netlify tem o
// histórico completo; sem git as funções devolvem null e nada é inventado.

/**
 * Data do último e do primeiro commit de cada arquivo versionado, numa passada só pelo
 * git log (do mais recente para o mais antigo: o primeiro registro é o último commit,
 * o último registro é o commit que criou o arquivo).
 */
function gitDatesByFile() {
  const ultima = new Map();
  const primeira = new Map();
  let out;
  try {
    out = execSync('git log --pretty=format:@%cI --name-only', {
      encoding: 'utf8',
      maxBuffer: 128 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return { ultima, primeira };
  }
  let commitDate = null;
  for (const line of out.split('\n')) {
    if (line.startsWith('@')) commitDate = line.slice(1);
    else if (line && commitDate) {
      if (!ultima.has(line)) ultima.set(line, commitDate);
      primeira.set(line, commitDate);
    }
  }
  return { ultima, primeira };
}

/** Dados de que cada ferramenta depende (mudam o conteúdo da página). */
const DADOS_DA_PAGINA = {
  'qual-guitarra': ['src/data/quiz.ts'],
  'upgrade-de-guitarra': ['src/data/upgrades-guitarra.ts'],
  'calculadora-de-fonte-para-pedais': ['src/data/fontes-pedais.ts'],
};

/**
 * Arquivos-fonte que determinam o conteúdo de cada URL, o principal primeiro (é dele a
 * data de publicação). Páginas de álbum e de equipamentos vêm do markdown da banda.
 */
function fontesDe(pathname, ctx) {
  const [secao, item, sub] = pathname.split('/').filter(Boolean);

  if (!secao) return ['src/pages/index.astro'];
  if (secao === 'produto' && item) return [`src/data/produtos/${item}.json`];
  if (secao === 'bandas') return item ? [`src/data/bandas/${item}.md`] : ['src/pages/bandas/index.astro'];
  if (secao === 'blog') {
    if (!item) return ['src/pages/blog/index.astro'];
    const mdx = `src/data/blog/${item}.mdx`;
    return [mdx, ...ctx.produtosCitados(mdx)];
  }
  if (secao === 'categoria') return ['src/pages/categoria/[categoria].astro'];
  if (secao === 'autor') return ['src/pages/autor/[slug].astro'];
  if (secao === 'tablaturas') return ['src/data/tablaturas.ts'];
  if (secao === 'aprender') return [item ? `src/pages/aprender/${item}.astro` : 'src/pages/aprender/index.astro'];
  if (secao === 'afinador') return item ? ['src/data/afinadores.ts', 'src/pages/afinador/[instrumento].astro'] : ['src/pages/afinador.astro'];
  if (secao === 'dados' && item) return [`src/pages/${secao}/${item}.astro`, `src/data/estudos/${item}.json`];
  if (secao === 'black-friday') return ['src/components/ofertas/BlackFridayPagina.astro', ...ctx.produtosDaCategoria(item)];
  if (secao === 'presentes') {
    return item
      ? ['src/pages/presentes/[categoria].astro', 'src/data/presentes-categorias.ts', ...ctx.produtosDaCategoria(item)]
      : ctx.arquivosPresentes();
  }
  // Página por instrumento: o texto, o modelo da página e os preços do catálogo.
  const doHub = ctx.categoriasDoHub(secao);
  if (doHub) return ['src/data/instrumentos.ts', 'src/pages/[instrumento].astro', ...doHub.flatMap((c) => ctx.produtosDaCategoria(c))];
  void sub;
  return [`src/pages/${secao}.astro`, ...(DADOS_DA_PAGINA[secao] ?? [])];
}

/** Categoria de cada JSON do catálogo (as vitrines por categoria dependem deles). */
function categoriaPorProduto() {
  const map = new Map();
  try {
    for (const f of readdirSync('src/data/produtos')) {
      if (!f.endsWith('.json')) continue;
      const { categoria } = JSON.parse(readFileSync(`src/data/produtos/${f}`, 'utf8'));
      map.set(`src/data/produtos/${f}`, categoria ?? null);
    }
  } catch {
    // Sem catálogo: essas URLs ficam só com o arquivo da página.
  }
  return map;
}

/**
 * Produtos do catálogo citados num post (AfiliadoCTA, TopEscolhas, comparativos...): o
 * preço deles aparece no post, então a mudança de preço é mudança de conteúdo do post.
 */
function produtosCitadosEm(arquivo, ids) {
  try {
    const corpo = readFileSync(arquivo, 'utf8');
    const achados = new Set();
    for (const m of corpo.matchAll(/["']([a-z0-9]+(?:-[a-z0-9]+)*)["']/g)) if (ids.has(m[1])) achados.add(m[1]);
    return [...achados].map((id) => `src/data/produtos/${id}.json`);
  } catch {
    return [];
  }
}

/**
 * Arquivos que mudam o conteúdo de /presentes/: a página, o mapa dos grupos, os guias
 * de presente (mesma regra do slug de src/data/presentes.ts) e os produtos citados neles.
 */
const RE_PRESENTE = /^(presente|presentes|melhores-presentes|amigo-secreto)(-|$)/;
function arquivosPresentes(ids) {
  const arquivos = ['src/pages/presentes/index.astro', 'src/data/presentes.ts'];
  try {
    for (const f of readdirSync('src/data/blog')) {
      if (!f.endsWith('.mdx') || !RE_PRESENTE.test(f.slice(0, -4))) continue;
      arquivos.push(`src/data/blog/${f}`, ...produtosCitadosEm(`src/data/blog/${f}`, ids));
    }
  } catch {
    // Sem os posts: fica só com a página e o mapa.
  }
  return arquivos;
}

/** Categorias do catálogo de cada página por instrumento, lidas de src/data/instrumentos.ts. */
function categoriasPorHub() {
  const map = new Map();
  try {
    const t = readFileSync('src/data/instrumentos.ts', 'utf8');
    for (const m of t.matchAll(/^ {4}slug: '([a-z-]+)',[\s\S]*?^ {4}categorias: \[([^\]]*)\]/gm)) {
      map.set(m[1], [...m[2].matchAll(/'([^']+)'/g)].map((c) => c[1]));
    }
  } catch {
    // Sem o arquivo: cai na regra geral.
  }
  return map;
}

let estado = null;
function carregar() {
  if (estado) return estado;
  const { ultima, primeira } = gitDatesByFile();
  const categorias = categoriaPorProduto();
  const ids = new Set([...categorias.keys()].map((a) => a.replace(/^src\/data\/produtos\/|\.json$/g, '')));
  const hubs = categoriasPorHub();
  let presentes = null;
  const ctx = {
    produtosCitados: (arquivo) => produtosCitadosEm(arquivo, ids),
    produtosDaCategoria: (cat) => [...categorias].filter(([, c]) => !cat || c === cat).map(([a]) => a),
    categoriasDoHub: (secao) => hubs.get(secao),
    arquivosPresentes: () => (presentes ??= arquivosPresentes(ids)),
  };
  estado = { ultima, primeira, ctx };
  return estado;
}

const maisRecente = (datas) => datas.filter(Boolean).reduce((m, d) => (!m || Date.parse(d) > Date.parse(m) ? d : m), null);

/**
 * Datas da URL: `modificado` = último commit entre os arquivos que formam a página;
 * `publicado` = primeiro commit do arquivo principal; `principal` = último commit dele.
 * ISO 8601 ou null.
 */
export function datasDaPagina(pathname) {
  const { ultima, primeira, ctx } = carregar();
  const fontes = fontesDe(pathname, ctx);
  return {
    publicado: primeira.get(fontes[0]) ?? null,
    modificado: maisRecente(fontes.map((f) => ultima.get(f))),
    /** Último commit só do arquivo principal (o texto da página, sem os dados ligados a ela). */
    principal: ultima.get(fontes[0]) ?? null,
  };
}

/** `serialize` do @astrojs/sitemap que preenche lastmod com a mesma data do JSON-LD. */
export function lastmodSerializer() {
  return (item) => {
    const { modificado } = datasDaPagina(new URL(item.url).pathname);
    if (modificado) item.lastmod = modificado;
    return item;
  };
}
