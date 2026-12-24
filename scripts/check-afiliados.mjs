// Verifica para onde cada link de afiliado meli.la do site leva de fato.
// O Mercado Livre manda o link curto para a página social do afiliado com o produto em
// destaque (URL com ref=). Quando o anúncio é encerrado, o mesmo link cai na página genérica
// de listas (/social/<id>/lists), e o leitor não encontra o produto. Quando é só pausado, a
// página abre normalmente, mas o primeiro card (o produto do link) traz "Anúncio pausado".
// INTERNACIONAL = Compra Internacional (selo CBT, "Envio de EUA/China"): o preço mostrado não
// inclui os impostos de importação, então o link tem de ser trocado por um anúncio nacional.
// Uso: node scripts/check-afiliados.mjs   (lista só os quebrados; --all mostra todos)
//      --md arquivo.md grava um relatório em Markdown (usado pelo GitHub Actions)
//      --atualizar-precos grava no catálogo o preço que o ML mostra hoje em cada link OK
//        (og:title) e corrige os preços antigos no texto dos posts (lib/precos-texto.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { sincronizarPrecosTexto, imprimirRelatorio, hojeISO, fmtPreco } from './lib/precos-texto.mjs';
import { destino, statusDoDestino, precoDoTitulo, montarAnuncio } from './lib/anuncio-ml.mjs';

const links = new Map(); // url -> { produtos:Set, onde:Set, ids:Set }

function add(url, produto, onde, id) {
  if (!links.has(url)) links.set(url, { produtos: new Set(), onde: new Set(), ids: new Set() });
  const l = links.get(url);
  if (produto) l.produtos.add(produto);
  if (id) l.ids.add(id);
  l.onde.add(onde);
}

// Catálogo: src/data/produtos/<id>.json. Os posts citam o produto por <AfiliadoCTA id="..." />.
const CAT = 'src/data/produtos';
const catalogo = new Map();
for (const f of fs.readdirSync(CAT).filter((f) => f.endsWith('.json'))) {
  catalogo.set(f.replace(/\.json$/, ''), JSON.parse(fs.readFileSync(path.join(CAT, f), 'utf8')));
}
const usados = new Set();
for (const f of fs.readdirSync('src/data/blog').filter((f) => /\.mdx?$/.test(f))) {
  const t = fs.readFileSync(path.join('src/data/blog', f), 'utf8');
  const onde = `blog/${f.replace(/\.mdx?$/, '')}`;
  for (const c of t.match(/<AfiliadoCTA[\s\S]*?\/>/g) ?? []) {
    const id = c.match(/\bid="([^"]+)"/)?.[1];
    const url = c.match(/\burl="([^"]+)"/)?.[1] ?? catalogo.get(id)?.meli;
    if (id && !catalogo.has(id)) console.log(`ERRO\t${onde}: produto "${id}" não existe no catálogo`);
    if (id) usados.add(id);
    if (url?.includes('meli.la')) add(url, c.match(/produto="([^"]+)"/)?.[1] ?? catalogo.get(id)?.nome, onde, id);
  }
}
// Produtos do catálogo que nenhum post usa também são checados (podem voltar a ser usados).
for (const [id, p] of catalogo) if (!usados.has(id)) add(p.meli, p.nome, '(catálogo, sem uso)', id);

// Bandas: urlAfiliado no frontmatter (nome do item fica na linha "nome:" anterior)
for (const f of fs.readdirSync('src/data/bandas').filter((f) => /\.mdx?$/.test(f))) {
  const lines = fs.readFileSync(path.join('src/data/bandas', f), 'utf8').split('\n');
  lines.forEach((ln, i) => {
    const url = ln.match(/urlAfiliado:\s*(https:\/\/meli\.la\/\S+)/)?.[1];
    if (!url) return;
    // nome do item: mesmo bloco YAML (mesma indentação), antes ou depois da URL
    const ind = ln.match(/^\s*/)[0].length;
    let nome;
    for (const j of [i - 1, i - 2, i - 3, i - 4, i + 1, i + 2, i + 3]) {
      const m = lines[j]?.match(/^(\s*)(?:- )?nome:\s*(.+?)\s*$/);
      if (m && m[1].length + (lines[j].includes('- nome') ? 2 : 0) === ind) { nome = m[2]; break; }
    }
    add(url, nome, `bandas/${f.replace(/\.mdx?$/, '')}`);
  });
}

// 4 links por vez (um por um levava mais de 20 min com ~1.500 links). O que não vier OK é
// conferido de novo, um por um, para uma falha de rede não passar por anúncio encerrado.
const PARALELOS = 4;
const entradas = [...links];
const resultado = new Array(entradas.length);
async function checar(i) {
  const [url, l] = entradas[i];
  const d = await destino(url);
  const { fim, titulo, card } = d;
  const status = statusDoDestino(d);
  resultado[i] = { status, url, produtos: [...l.produtos].join(' / '), ids: [...l.ids], ml: status === 'OK' || status === 'PAUSADO' || status === 'INTERNACIONAL' ? titulo : '', origem: d.internacional || undefined, card, fim, onde: [...l.onde] };
}
let proximo = 0;
await Promise.all(Array.from({ length: PARALELOS }, async () => {
  while (proximo < entradas.length) await checar(proximo++);
}));
for (let i = 0; i < resultado.length; i++) if (resultado[i].status !== 'OK') await checar(i);

const quebrados = resultado.filter((r) => r.status !== 'OK');
const mostrar = process.argv.includes('--all') ? resultado : quebrados;
for (const r of mostrar) {
  const ml = r.ml ? `\tML: ${r.ml}` : '';
  console.log(`${r.status}\t${r.url}\t${r.produtos}${ml}\t${r.onde.join(', ')}`);
}
console.log(`\n${resultado.length} links verificados: ${resultado.length - quebrados.length} OK, ${quebrados.length} quebrados ou a verificar.`);
fs.mkdirSync('covers-src', { recursive: true });
fs.writeFileSync('covers-src/_afiliados-check.json', JSON.stringify(resultado, null, 2));

// Preço do dia: o og:title termina em " - R$ 1.234" ou " - R$ 1.234,56".
// --trava-variacao (usado pela Action precos-ml.yml): preço que caiu para menos da metade
// ou mais que dobrou de uma checagem para outra não é gravado. Quase sempre é o link
// apontando para outro anúncio (Scarlett Solo "RED" de R$ 2.950 no lugar da de R$ 1.098);
// fica como SUSPEITO, com o preço e a data antigos, para conferir à mão.
if (process.argv.includes('--atualizar-precos')) {
  const hoje = hojeISO();
  const trava = process.argv.includes('--trava-variacao');
  const conferidos = [];
  const suspeitos = [];
  const antigos = {};
  let mudaram = 0;
  for (const r of resultado) {
    // Situação do anúncio (páginas /black-friday/ e /produto/<id>/). VERIFICAR é falha
    // passageira do ML, então não mexe no que já estava gravado.
    // INTERNACIONAL conta como encerrado: a ficha fica sem botão até o link ser trocado por
    // um anúncio nacional (o preço do anúncio importado não inclui os impostos).
    const situacao = { OK: 'ativo', PAUSADO: 'pausado', LISTA: 'encerrado', INTERNACIONAL: 'encerrado' }[r.status];
    if (!situacao) continue;
    const preco = r.status === 'OK' ? precoDoTitulo(r.ml) : 0;
    for (const id of r.ids) {
      const prod = catalogo.get(id);
      if (!prod) continue;
      const razao = preco > 0 && prod.preco > 0 ? preco / prod.preco : 1;
      if (trava && (razao < 0.5 || razao > 2)) {
        console.log(`SUSPEITO\t${id}: ${fmtPreco(prod.preco)} -> ${fmtPreco(preco)} (não gravado)\t${r.ml}`);
        suspeitos.push({ id, de: prod.preco, para: preco, ml: r.ml, url: r.url });
        continue;
      }
      if (preco > 0) {
        conferidos.push(id);
        if (Math.round(prod.preco) !== preco) {
          console.log(`preço\t${id}: ${fmtPreco(prod.preco)} -> ${fmtPreco(preco)}`);
          antigos[id] = [prod.preco];
          prod.historico = [...(prod.historico ?? []).filter((h) => h.data !== hoje), { data: hoje, preco }];
          prod.preco = preco;
          mudaram++;
        }
        prod.precoEm = hoje;
      }
      const anterior = prod.anuncio ?? {};
      prod.anuncio = montarAnuncio(prod, situacao, r.card, hoje);
      if (situacao !== 'ativo' && anterior.status === 'ativo') console.log(`anúncio\t${id}: ${situacao}`);
      fs.writeFileSync(path.join(CAT, `${id}.json`), JSON.stringify(prod, null, 2) + '\n');
    }
  }
  console.log(`\n${conferidos.length} preços conferidos, ${mudaram} mudaram${suspeitos.length ? `, ${suspeitos.length} suspeitos não gravados` : ''}.\n`);
  fs.writeFileSync('covers-src/_precos-rodada.json', JSON.stringify({ hoje, conferidos: conferidos.length, mudaram, suspeitos }, null, 2));
  imprimirRelatorio(sincronizarPrecosTexto({ ids: conferidos, aplicar: true, hoje, antigos }), true);
}

const mdIdx = process.argv.indexOf('--md');
if (mdIdx > 0) {
  const linhas = quebrados.map((r) => {
    const arquivo = r.ids.length ? r.ids.map((id) => `\`src/data/produtos/${id}.json\``).join(', ') : r.onde.join(', ');
    return `- **${r.status}** ${r.produtos || '(sem nome)'}: ${r.url} → ${arquivo}`;
  });
  const md = [
    `${resultado.length} links verificados: ${resultado.length - quebrados.length} OK, ${quebrados.length} quebrados ou a verificar.`,
    '',
    'LISTA = o anúncio saiu do ar e o link cai na vitrine genérica. PAUSADO = o link abre o produto, mas o anúncio está pausado e não dá para comprar. INTERNACIONAL = Compra Internacional: o preço não inclui os impostos de importação, trocar por um anúncio nacional. VERIFICAR = o ML não respondeu como esperado (pode ser bloqueio temporário).',
    'Para corrigir: gerar um link novo no painel de afiliados e trocar `meli` (e o preço) no arquivo do produto.',
    '',
    ...linhas,
  ].join('\n');
  fs.writeFileSync(process.argv[mdIdx + 1], md + '\n');
}
process.exitCode = quebrados.some((r) => ['LISTA', 'PAUSADO', 'INTERNACIONAL'].includes(r.status)) ? 1 : 0;
