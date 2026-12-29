// Verificador das regras editoriais do Sonar Musical. Falha (exit 1) quando encontra:
// - travessão (—) em posts e páginas de banda (usar vírgula ou dois-pontos);
// - "testamos", "testei", "nossos testes": o autor não tem os equipamentos;
// - AfiliadoCTA sem link meli.la ou com id que não existe no catálogo;
// - produto do catálogo com link fora do meli.la ou sem preço;
// - capa com foto (covers-src/_fullbleed_attrib.json) sem crédito em src/data/creditos.ts;
// - título > 70 ou description > 160 caracteres; capa local sem a miniatura WebP do card;
// - nota do Sonar (avaliacao do CTA) diferente para o mesmo produto em posts diferentes, ou
//   "Nossa nota" do texto diferente do rating do review (regra em lib/notas-redacao.mjs;
//   a nota dos compradores do ML, no catálogo, é outra coisa e não entra aqui).
// - texto alternativo de imagem ausente, curto (< 15 caracteres), genérico ("imagem", "foto")
//   ou nome de arquivo: imageAlt da capa, <img> dentro do MDX (também exige width/height),
//   fotoCapaAlt/fotoAlt/capaAlt das bandas e imagemAlt do catálogo. A busca de imagens, o
//   Google Lens e as IAs leem o alt para saber o que a foto mostra.
// - páginas de banda (src/data/bandas-historia): fonte fora do formato [[Veículo|https://...]] e
//   foto livre sem legenda, autor, licença ou arquivo (src/data/fotos-bandas.json). O quiz e a
//   linha do tempo são conferidos no build (src/utils/bandas.ts), que tem leitor de YAML.
// Uso: node scripts/lint-conteudo.mjs
import fs from 'node:fs';
import path from 'node:path';
import { coletarNotas, divergencias } from './lib/notas-redacao.mjs';
import { lerContas, problemasDoRegistro, semConta } from './lib/contas-preco.mjs';

const erros = [];
const err = (onde, msg) => erros.push(`${onde}: ${msg}`);
const ler = (p) => fs.readFileSync(p, 'utf8');

const CAT = 'src/data/produtos';
const catalogo = new Map(
  fs.readdirSync(CAT).filter((f) => f.endsWith('.json')).map((f) => [f.replace(/\.json$/, ''), JSON.parse(ler(path.join(CAT, f)))]),
);
for (const [id, p] of catalogo) {
  if (!/^https:\/\/meli\.la\//.test(p.meli ?? '')) err(`produtos/${id}.json`, `link fora do meli.la: ${p.meli}`);
  if (!(p.preco > 0)) err(`produtos/${id}.json`, 'sem preço');
  // Instrumento na categoria errada aparece na vitrine errada da Black Friday (8 baixos
  // ficaram em "acessorio" até 16/11). O ML preenche "Tipo de baixo" na ficha de todo baixo.
  // ("Tipo de violão" e "Tipo de bateria" não servem: aparecem em capa e em microfone a pilha.)
  const tipoBaixo = (p.ficha ?? []).some(([k]) => k === 'Tipo de baixo');
  if (tipoBaixo && p.categoria !== 'baixo') err(`produtos/${id}.json`, `ficha diz "Tipo de baixo" mas a categoria é "${p.categoria}" (use "baixo")`);
  if (p.categoria === 'acessorio' && /\b(jazz bass|precision bass|baixo el[ée]trico|contrabaixo)\b/i.test(p.nome))
    err(`produtos/${id}.json`, `"${p.nome}" parece um baixo, mas está em "acessorio"`);
}

const linhaDe = (t, i) => t.slice(0, i).split('\n').length;

// Alt de imagem: devolve o problema ou null. vazio só é aceito quando a imagem é decorativa.
const ALT_GENERICO = /^(imagem|image|img|foto|photo|figura|capa|cover|banner|thumbnail|miniatura|produto|logo)( \d+)?$/i;
const ALT_ARQUIVO = /\.(jpe?g|png|webp|avif|gif|svg)\b|^[a-z0-9]+(?:[-_][a-z0-9]+){2,}$/i;
function problemaAlt(alt, { min = 15 } = {}) {
  if (alt == null) return 'sem texto alternativo';
  const a = alt.trim();
  if (!a) return 'texto alternativo vazio';
  if (ALT_GENERICO.test(a)) return `texto alternativo genérico ("${a}")`;
  if (ALT_ARQUIVO.test(a)) return `texto alternativo parece nome de arquivo ("${a}")`;
  if (a.length < min) return `texto alternativo curto demais ("${a}", mín. ${min} caracteres)`;
  // "david glimour", "kirk metallica": palavra-chave solta, não descrição.
  if (a === a.toLowerCase()) return `texto alternativo só com minúsculas, parece palavra-chave ("${a}")`;
  if (/\bsonar\b(?! musical)/i.test(a)) return `texto alternativo com "sonar" solto, parece nome de arquivo ("${a}")`;
  return null;
}
for (const [id, p] of catalogo) {
  // O alt do catálogo é opcional (o site monta "tipo + nome + cor"), mas, se escrito, não pode ser genérico.
  if (p.imagem && p.imagemAlt != null) {
    const prob = problemaAlt(p.imagemAlt, { min: 4 });
    if (prob) err(`produtos/${id}.json`, `imagemAlt: ${prob}`);
  }
}
const TESTE = /\b(testamos|testei|testado por nós|nos nossos testes|em nossos testes|nossos testes)\b/gi;

for (const [dir, ext] of [['src/data/blog', /\.mdx?$/], ['src/data/bandas', /\.mdx?$/]]) {
  for (const f of fs.readdirSync(dir).filter((f) => ext.test(f))) {
    const p = path.join(dir, f);
    const t = ler(p);
    for (const m of t.matchAll(/—/g)) err(`${p}:${linhaDe(t, m.index)}`, 'travessão (—)');
    if (dir.endsWith('blog')) {
      // Limites do Ahrefs (Site Audit): título > 70 e meta description > 160 caracteres.
      const titulo = t.match(/^title:\s*"(.*)"\s*$/m)?.[1] ?? '';
      const desc = t.match(/^description:\s*"(.*)"\s*$/m)?.[1] ?? '';
      if (titulo.length > 70) err(p, `título com ${titulo.length} caracteres (máx. 70)`);
      if (desc.length > 160) err(p, `description com ${desc.length} caracteres (máx. 160)`);
      // O preço do texto é trocado 3x por dia; a data na description ficava velha.
      if (/\b\d\d\/\d\d\b/.test(desc)) err(p, 'description com data fixa: use "preço do dia"');
      // Capa local precisa existir e ter a miniatura WebP (node scripts/gen-card-thumbs.mjs).
      const capa = t.match(/^image:\s*"(\/images\/blog\/[^"]+)"\s*$/m)?.[1];
      if (capa) {
        if (!fs.existsSync(`public${capa}`)) err(p, `capa não encontrada: public${capa}`);
        const card = `public/images/blog/cards/${path.basename(capa).replace(/\.(png|jpe?g|webp)$/i, '.webp')}`;
        if (!fs.existsSync(card)) err(p, `miniatura do card não gerada: ${card} (rode node scripts/gen-card-thumbs.mjs)`);
      }
      // Capa com alt descritivo; <img> no corpo com alt e medidas (sem medidas a página pula ao carregar).
      if (/^image:\s*\S/m.test(t)) {
        const alt = t.match(/^imageAlt:\s*"(.*)"\s*$/m)?.[1] ?? t.match(/^imageAlt:\s*(.+)$/m)?.[1];
        const prob = problemaAlt(alt);
        if (prob) err(p, `imageAlt da capa: ${prob}`);
      }
      for (const m of t.matchAll(/<img\b[^>]*>/g)) {
        const tag = m[0];
        const onde = `${p}:${linhaDe(t, m.index)}`;
        const alt = tag.match(/\balt=(?:"([^"]*)"|'([^']*)')/);
        const decorativa = /aria-hidden="true"|role="presentation"/.test(tag);
        if (!decorativa) {
          const prob = problemaAlt(alt ? (alt[1] ?? alt[2]) : null);
          if (prob) err(onde, `<img>: ${prob}`);
        } else if (!alt) err(onde, '<img> decorativa sem alt=""');
        if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) err(onde, '<img> sem width/height');
      }
      for (const m of t.matchAll(TESTE)) err(`${p}:${linhaDe(t, m.index)}`, `"${m[0]}" (o autor não testa os equipamentos)`);
      for (const m of t.matchAll(/<AfiliadoCTA\b[\s\S]*?\/>/g)) {
        const bloco = m[0];
        const id = bloco.match(/\bid="([^"]+)"/)?.[1];
        const url = bloco.match(/\burl="([^"]+)"/)?.[1];
        const onde = `${p}:${linhaDe(t, m.index)}`;
        if (id && !catalogo.has(id)) err(onde, `AfiliadoCTA com id "${id}" que não existe em ${CAT}`);
        if (!id && !url) err(onde, 'AfiliadoCTA sem id= e sem url=');
        if (url && !/^https:\/\/meli\.la\//.test(url)) err(onde, `AfiliadoCTA com link fora do meli.la: ${url}`);
      }
      // "Nossa nota: 4,5 de 5" no texto do review = rating do frontmatter.
      const rating = t.match(/^rating:\s*([\d.]+)/m)?.[1];
      for (const m of t.matchAll(/Nossa nota[^0-9\n]{0,40}?(\d),(\d) de 5/g)) {
        if (rating && Number(`${m[1]}.${m[2]}`) !== Number(rating)) err(`${p}:${linhaDe(t, m.index)}`, `"Nossa nota" ${m[1]},${m[2]} diferente do rating ${rating}`);
      }
    }
  }
}

// Blocos "O que comprar para tocar..." (KitProdutos): o produto existe no catálogo e a frase
// não cita preço, que já sai do catálogo ao lado.
for (const dir of ['src/data/bandas', 'src/data/blog']) {
  for (const f of fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f))) {
    const p = path.join(dir, f);
    const t = ler(p).replace(/\r\n/g, '\n');
    const bloco = dir.endsWith('blog')
      ? (t.match(/<KitProdutos[\s\S]*?\/>/g) ?? []).join('\n')
      : (t.match(/^kit:\n(?:[ -].*\n)+/m)?.[0] ?? '');
    for (const m of bloco.matchAll(/\bid:\s*'?([a-z0-9-]+)/g)) {
      if (!fs.existsSync(`src/data/produtos/${m[1]}.json`)) err(p, `kit: "${m[1]}" não existe no catálogo`);
    }
    if (/R\$/.test(bloco)) err(p, 'kit: a frase cita preço (ele já aparece ao lado, vindo do catálogo)');
  }
}

// Bandas: foto de capa, fotos dos integrantes e capas de álbum com alt próprio.
for (const f of fs.readdirSync('src/data/bandas').filter((f) => /\.mdx?$/.test(f))) {
  const p = path.join('src/data/bandas', f);
  const t = ler(p);
  const fm = t.split(/^---\s*$/m)[1] ?? '';
  const val = (linha) => linha.replace(/^[^:]+:\s*/, '').replace(/^["']|["']\s*$/g, '');
  const linhas = fm.split('\n');
  const temCampo = (bloco, campo) => bloco.some((l) => new RegExp(`^\\s*${campo}:`).test(l));
  if (temCampo(linhas, 'fotoCapa')) {
    const l = linhas.find((l) => /^fotoCapaAlt:/.test(l));
    const prob = problemaAlt(l ? val(l) : null);
    if (prob) err(p, `fotoCapaAlt: ${prob}`);
  }
  // Itens de lista (integrantes e álbuns): cada "- nome:" abre um bloco.
  let bloco = [];
  const fecha = () => {
    if (temCampo(bloco, 'foto') && !temCampo(bloco, 'fotoAlt')) {
      const nome = bloco.find((l) => /nome:/.test(l));
      err(p, `integrante ${nome ? val(nome.replace(/^\s*-\s*/, '')) : '?'} com foto sem fotoAlt`);
    }
    for (const campo of ['fotoAlt', 'capaAlt']) {
      const l = bloco.find((x) => new RegExp(`^\\s*${campo}:`).test(x));
      if (l) {
        const prob = problemaAlt(val(l.trim()), { min: 20 });
        if (prob) err(p, `${campo}: ${prob}`);
      }
    }
    bloco = [];
  };
  for (const l of linhas) {
    if (/^  - /.test(l)) fecha();
    bloco.push(l);
  }
  fecha();
}

// Fotos livres das páginas de banda: arquivo, alt, legenda (o que a foto mostra) e crédito.
const fotosBandas = JSON.parse(ler('src/data/fotos-bandas.json'));
for (const [id, f] of Object.entries(fotosBandas)) {
  const onde = `src/data/fotos-bandas.json: ${id}`;
  if (!fs.existsSync(`public${f.src}`)) err(onde, `arquivo não encontrado: public${f.src}`);
  const prob = problemaAlt(f.alt, { min: 20 });
  if (prob) err(onde, prob);
  for (const campo of ['legenda', 'autor', 'licenca']) if (!f[campo]?.trim()) err(onde, `sem ${campo}`);
  if (!/^https:\/\//.test(f.fonteUrl ?? '')) err(onde, 'sem link para o arquivo original');
  if (/—/.test(`${f.alt}${f.legenda}`)) err(onde, 'travessão (—)');
}

// Textos das páginas de banda: sem o leitor de YAML, porque a Action roda este script sem npm ci.
for (const f of fs.readdirSync('src/data/bandas-historia').filter((f) => f.endsWith('.yml'))) {
  const p = `src/data/bandas-historia/${f}`;
  const t = ler(p);
  for (const m of t.matchAll(/—/g)) err(`${p}:${linhaDe(t, m.index)}`, 'travessão (—)');
  for (const m of t.matchAll(TESTE)) err(`${p}:${linhaDe(t, m.index)}`, `"${m[0]}" (o autor não testa os equipamentos)`);
  // Uma fonte pode quebrar de linha no arquivo, entre as palavras do nome do veículo.
  for (const m of t.matchAll(/\[\[[\s\S]*?\]\]/g)) {
    if (!/^\[\[[^|\]]+\|https?:\/\/[^\s\]]+\]\]$/.test(m[0].replace(/\s+/g, ' '))) err(`${p}:${linhaDe(t, m.index)}`, `fonte fora do formato [[Veículo|https://...]]: ${m[0].slice(0, 80)}`);
  }
}

// Uma nota do Sonar por produto em todo o site.
for (const d of divergencias(coletarNotas())) {
  err(`src/data/blog/${d.slug}.mdx:${d.linha}`, `nota do Sonar ${d.nota} para ${d.id}, que no site tem ${d.canonica} (rode node scripts/normalizar-notas.mjs --aplicar)`);
}

// "R$ X a mais/a menos" no texto precisa da conta registrada em src/data/contas-precos.json:
// é ela que mantém o número certo quando os preços mudam (lib/contas-preco.mjs). Aqui só se
// confere o registro, nunca o valor: preço que mexe é trabalho da rotina.
const contas = lerContas();
const lerPost = (slug) => (fs.existsSync(`src/data/blog/${slug}.mdx`) ? ler(`src/data/blog/${slug}.mdx`).replace(/\r\n/g, '\n') : null);
for (const p of problemasDoRegistro(contas, catalogo, lerPost)) err('src/data/contas-precos.json', p);
for (const f of fs.readdirSync('src/data/blog').filter((x) => x.endsWith('.mdx'))) {
  const slug = f.slice(0, -4);
  for (const x of semConta(lerPost(slug), contas[slug])) {
    err(`src/data/blog/${f}:${x.linha}`, `diferença de R$ ${x.valor} sem conta registrada (rode node scripts/contas-precos.mjs ${slug})`);
  }
}

// Capas com foto do Commons precisam de crédito: a URL de origem da foto tem de estar
// em src/data/creditos.ts (CREDITOS_CAPAS).
const attrib = 'covers-src/_fullbleed_attrib.json';
if (fs.existsSync(attrib)) {
  const creditos = ler('src/data/creditos.ts');
  for (const [slug, foto] of Object.entries(JSON.parse(ler(attrib)))) {
    if (!fs.existsSync(`src/data/blog/${slug}.mdx`) || !foto.source) continue;
    if (!creditos.includes(foto.source)) err(`blog/${slug}`, `capa com foto sem crédito em src/data/creditos.ts (${foto.source})`);
  }
}

if (erros.length) {
  console.log(erros.join('\n'));
  console.log(`\n${erros.length} problema(s) encontrado(s).`);
  process.exit(1);
}
console.log(`Conteúdo OK: ${catalogo.size} produtos no catálogo, nenhuma regra violada.`);
