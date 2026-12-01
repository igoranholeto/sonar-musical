// Estudo da Black Friday 2026: reconstrói o preço de cada produto do catálogo dia a dia a
// partir dos commits diários da rotina de preços (src/data/produtos em cada commit) e mede
// o desconto real (preço da semana da BF contra a mediana de antes) e o desconto anunciado
// (preço riscado e "% OFF" que o próprio anúncio exibia no dia da BF).
// Uso: node scripts/estudo-bf-2026.mjs   -> grava src/data/estudos/black-friday-2026.json
//                                           e public/dados/black-friday-2026/*.csv
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const DIR = 'src/data/produtos';
const INICIO = '2026-11-05';
const FIM = '2026-11-30';
// Janelas: "antes" = 05 a 16/11 (antes das pré-vendas da Black November do ML, que
// começaram em 17/11); "semana da BF" = 23 a 30/11 (segunda a Cyber Monday); BF = 27/11.
const ANTES = ['2026-11-05', '2026-11-16'];
const SEMANA = ['2026-11-23', '2026-11-30'];
const DIA_BF = '2026-11-27';
const CYBER = '2026-11-30';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });

// Último commit de cada dia que mexeu no catálogo (data do commit, não do autor: os
// cherry-picks feitos depois guardam a data do autor original e o catálogo de hoje).
const porDia = new Map();
for (const linha of git('log', '--format=%H %cd', '--date=format:%Y-%m-%d', `--since=${INICIO}T00:00`, '--', DIR).trim().split('\n')) {
  const [h, d] = linha.split(' ');
  if (d >= INICIO && d <= FIM && !porDia.has(d)) porDia.set(d, h); // log vem do mais novo
}
const dias = [...porDia.keys()].sort();

// Lê todos os JSONs de todos os commits de uma vez (git cat-file --batch).
const pedidos = [];
for (const d of dias) {
  const h = porDia.get(d);
  for (const f of git('ls-tree', '--name-only', `${h}:${DIR}`).trim().split('\n')) {
    if (f.endsWith('.json')) pedidos.push({ d, id: f.replace(/\.json$/, ''), ref: `${h}:${DIR}/${f}` });
  }
}
const saida = spawnSync('git', ['cat-file', '--batch'], { input: pedidos.map((p) => p.ref).join('\n') + '\n', maxBuffer: 1 << 30 }).stdout;
let pos = 0;
const snap = new Map(); // id -> Map(dia -> {preco, meli, anuncio, categoria, nome})
for (const p of pedidos) {
  const fimCab = saida.indexOf(10, pos);
  const cab = saida.subarray(pos, fimCab).toString();
  const tam = Number(cab.split(' ')[2]);
  const j = JSON.parse(saida.subarray(fimCab + 1, fimCab + 1 + tam).toString());
  pos = fimCab + 1 + tam + 1;
  const precoEm = String(j.precoEm).slice(0, 10);
  // Só conta o dia em que o preço foi conferido de fato naquele dia.
  if (precoEm !== p.d) continue;
  if (!snap.has(p.id)) snap.set(p.id, new Map());
  snap.get(p.id).set(p.d, { preco: j.preco, meli: j.meli, anuncio: j.anuncio, categoria: j.categoria, nome: j.nome, nota: j.nota, avaliacoes: j.avaliacoes });
}

const mediana = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const entre = (d, [a, b]) => d >= a && d <= b;
const r1 = (x) => Math.round(x * 10) / 10;

const linhas = [];
for (const [id, serie] of snap) {
  const ds = [...serie.keys()].sort();
  const ultimo = serie.get(ds.at(-1));
  const antes = ds.filter((d) => entre(d, ANTES));
  const semana = ds.filter((d) => entre(d, SEMANA));
  if (antes.length < 2 || !semana.length) continue;
  // Link trocado no meio do caminho = outro anúncio, outro preço: fica de fora.
  const links = new Set(ds.filter((d) => entre(d, [ANTES[0], SEMANA[1]])).map((d) => serie.get(d).meli));
  if (links.size > 1) continue;
  // Anúncio fora do ar (pausado/encerrado) em algum dia da janela também sai.
  if (ds.some((d) => serie.get(d).anuncio && serie.get(d).anuncio.status !== 'ativo')) continue;
  const base = mediana(antes.map((d) => serie.get(d).preco));
  const minSemana = Math.min(...semana.map((d) => serie.get(d).preco));
  const diaMin = semana.find((d) => serie.get(d).preco === minSemana);
  const bf = serie.get(DIA_BF) ?? null;
  const cyber = serie.get(CYBER) ?? null;
  // Pico entre o fim da janela "antes" e a véspera da semana da BF (17 a 22/11).
  const meio = ds.filter((d) => d > ANTES[1] && d < SEMANA[0]).map((d) => serie.get(d).preco);
  const picoMeio = meio.length ? Math.max(...meio) : null;
  const anBF = bf?.anuncio;
  linhas.push({
    id,
    nome: ultimo.nome,
    categoria: ultimo.categoria ?? 'outros',
    base: r1(base),
    minSemana,
    diaMin,
    precoBF: bf?.preco ?? null,
    precoCyber: cyber?.preco ?? null,
    picoMeio,
    realSemana: r1(((base - minSemana) / base) * 100), // % de queda (positivo = mais barato)
    realBF: bf ? r1(((base - bf.preco) / base) * 100) : null,
    antesAnunciado: anBF?.antes ?? null,
    offAnunciado: anBF?.off ?? null,
    serie: Object.fromEntries(ds.map((d) => [d, serie.get(d).preco])),
  });
}

fs.mkdirSync('covers-src', { recursive: true });
fs.writeFileSync('covers-src/_estudo-bf-linhas.json', JSON.stringify(linhas, null, 1));
console.log(`dias com commit: ${dias.join(' ')}`);
console.log(`produtos com série: ${snap.size}; na amostra: ${linhas.length}`);

// ---------- resumo ----------
const NOMES = {
  guitarra: 'Guitarras', violao: 'Violões', baixo: 'Baixos', amplificador: 'Amplificadores', pedal: 'Pedais',
  pedaleira: 'Pedaleiras', teclado: 'Teclados', piano: 'Pianos digitais', bateria: 'Baterias', percussao: 'Percussão',
  sopro: 'Sopro', violino: 'Violinos', cavaquinho: 'Cavaquinhos', ukulele: 'Ukuleles', cordas: 'Cordas',
  interface: 'Interfaces de áudio', microfone: 'Microfones', fone: 'Fones', estudio: 'Estúdio', controlador: 'Controladores MIDI',
  acessorio: 'Acessórios', viola: 'Violas caipiras', bandolim: 'Bandolins',
};
const pct = (arr, f) => r1((arr.filter(f).length / arr.length) * 100);
const semFonte = (l) => l.realBF != null;
const B = linhas.filter(semFonte);
const A = B.filter((l) => l.offAnunciado);
const caiu = linhas.filter((l) => l.realSemana >= 2);
const C = linhas.filter((l) => l.precoBF != null && l.precoCyber != null);

const diasIdx = [...new Set(linhas.flatMap((l) => Object.keys(l.serie)))].sort();
const indice = diasIdx.map((d) => {
  const v = linhas.filter((l) => l.serie[d] != null).map((l) => (l.serie[d] / l.base) * 100);
  return { d, v: r1(v.reduce((a, b) => a + b, 0) / v.length), n: v.length };
}).filter((p) => p.n >= 100); // dias com amostra pequena (início de novembro) ficam de fora

const porCat = {};
for (const l of linhas) (porCat[l.categoria] ??= []).push(l);
const categorias = Object.entries(porCat)
  .filter(([, a]) => a.length >= 7)
  .map(([c, a]) => {
    const an = a.filter((l) => l.offAnunciado && l.realBF != null);
    return {
      categoria: c,
      rotulo: NOMES[c] ?? c,
      n: a.length,
      realSemana: r1(mediana(a.map((l) => l.realSemana))),
      realBF: r1(mediana(a.filter(semFonte).map((l) => l.realBF))),
      caiu5: pct(a, (l) => l.realSemana >= 5),
      maisCaroBF: pct(a.filter(semFonte), (l) => l.realBF <= -2),
      nAnunciado: an.length,
      anunciado: an.length ? mediana(an.map((l) => l.offAnunciado)) : null,
      realAnunciado: an.length ? r1(mediana(an.map((l) => l.realBF))) : null,
    };
  })
  .sort((a, b) => b.realSemana - a.realSemana);

const FAIXAS = [
  ['Até R$ 300', 0, 300],
  ['R$ 300 a 1.000', 300, 1000],
  ['R$ 1.000 a 3.000', 1000, 3000],
  ['Acima de R$ 3.000', 3000, Infinity],
];
const faixas = FAIXAS.map(([rotulo, a, b]) => {
  const f = linhas.filter((l) => l.base >= a && l.base < b);
  return { rotulo, n: f.length, realSemana: r1(mediana(f.map((l) => l.realSemana))), caiu5: pct(f, (l) => l.realSemana >= 5) };
});

const NOME_DIA = { '2026-11-23': 'seg', '2026-11-24': 'ter', '2026-11-25': 'qua', '2026-11-26': 'qui', '2026-11-27': 'sex (BF)', '2026-11-28': 'sáb', '2026-11-29': 'dom', '2026-11-30': 'seg (Cyber)' };
const diaMin = Object.keys(NOME_DIA).map((d) => {
  const v = caiu.filter((l) => l.diaMin === d).length;
  return { d, dia: NOME_DIA[d], v, pct: r1((v / caiu.length) * 100) };
});

// Subiu de 17 a 22/11 (5% ou mais acima do preço de antes) e chegou à BF no preço de antes
// (ou acima), com "% OFF" no anúncio.
const sobeDesce = A.filter((l) => l.picoMeio && l.picoMeio >= l.base * 1.05 && l.precoBF >= l.base * 0.97);
const CASOS = ['fender-standard-stratocaster', 'donner-ded-70', 'casio-sa-50', 'joyo-d-seed-ii'];
const casos = CASOS.map((id) => linhas.find((l) => l.id === id)).filter(Boolean)
  .map(({ id, nome, serie, base, antesAnunciado, offAnunciado, precoBF, picoMeio }) => ({ id, nome, serie, base, antesAnunciado, offAnunciado, precoBF, picoMeio }));

// Categorias com 8 ou mais produtos com "% OFF" no anúncio da BF, da maior queda real à menor.
const anuncVsReal = categorias
  .filter((c) => c.nAnunciado >= 8)
  .map((c) => ({ rotulo: c.rotulo, anunciado: c.anunciado, real: c.realAnunciado }))
  .sort((a, b) => b.real - a.real);

const resumo = {
  geradoEm: FIM,
  janelas: { antes: ANTES, semana: SEMANA, diaBF: DIA_BF, cyber: CYBER },
  checagens: dias.length,
  produtos: linhas.length,
  nCategorias: new Set(linhas.map((l) => l.categoria)).size,
  semana: {
    medianaReal: r1(mediana(linhas.map((l) => l.realSemana))),
    caiu5: pct(linhas, (l) => l.realSemana >= 5),
    caiu10: pct(linhas, (l) => l.realSemana >= 10),
    caiu20: pct(linhas, (l) => l.realSemana >= 20),
    igual: pct(linhas, (l) => Math.abs(l.realSemana) < 2),
    subiu: pct(linhas, (l) => l.realSemana <= -2),
  },
  bf: {
    n: B.length,
    indice: indice.find((p) => p.d === DIA_BF)?.v,
    medianaReal: r1(mediana(B.map((l) => l.realBF))),
    caiu5: pct(B, (l) => l.realBF >= 5),
    maisCaro: pct(B, (l) => l.realBF < 0),
    maisCaro2: pct(B, (l) => l.realBF <= -2),
  },
  anunciado: {
    n: A.length,
    pctComOff: pct(B, (l) => l.offAnunciado),
    medianaAnunciado: mediana(A.map((l) => l.offAnunciado)),
    medianaReal: r1(mediana(A.map((l) => l.realBF))),
    semQueda: A.filter((l) => l.realBF <= 0).length,
    pctSemQueda: pct(A, (l) => l.realBF <= 0),
    off20real5: A.filter((l) => l.offAnunciado >= 20 && l.realBF < 5).length,
  },
  sobeDesce: { n: sobeDesce.length, pct: pct(A, (l) => sobeDesce.includes(l)) },
  diaMin: { n: caiu.length, antesDaSexta: r1((caiu.filter((l) => l.diaMin < DIA_BF).length / caiu.length) * 100), dias: diaMin },
  cyber: {
    n: C.length,
    maisBarata: C.filter((l) => l.precoCyber < l.precoBF - 0.5).length,
    igual: C.filter((l) => Math.abs(l.precoCyber - l.precoBF) <= 0.5).length,
    maisCara: C.filter((l) => l.precoCyber > l.precoBF + 0.5).length,
  },
  indice,
  categorias,
  anuncVsReal,
  faixas,
  casos,
};
fs.mkdirSync('src/data/estudos', { recursive: true });
fs.writeFileSync('src/data/estudos/black-friday-2026.json', JSON.stringify(resumo, null, 1) + '\n');
console.log(JSON.stringify({ ...resumo, indice: undefined, categorias: undefined, casos: undefined, faixas }, null, 1));

// ---------- arquivos para a imprensa ----------
const OUT = 'public/dados/black-friday-2026';
fs.mkdirSync(OUT, { recursive: true });
// CSV no padrão do Excel em português: separador ";" e vírgula decimal.
const cel = (v) => (v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const csv = (cab, rows) => '﻿' + [cab, ...rows].map((r) => r.map(cel).join(';')).join('\r\n') + '\r\n';
const num = (v) => (v == null ? null : Number(v));
fs.writeFileSync(`${OUT}/resumo-por-produto.csv`, csv(
  ['id', 'produto', 'categoria', 'preco_antes_mediana_05a16nov', 'preco_bf_27nov', 'menor_preco_23a30nov', 'dia_menor_preco', 'preco_cyber_30nov', 'preco_riscado_no_anuncio_bf', 'desconto_exibido_bf_pct', 'desconto_real_bf_pct', 'desconto_real_semana_pct', 'ficha'],
  linhas.map((l) => [l.id, l.nome, NOMES[l.categoria] ?? l.categoria, num(l.base), num(l.precoBF), num(l.minSemana), l.diaMin, num(l.precoCyber), num(l.antesAnunciado), num(l.offAnunciado), num(l.realBF), num(l.realSemana), `https://sonarmusical.com.br/produto/${l.id}/`]),
));
fs.writeFileSync(`${OUT}/precos-diarios.csv`, csv(
  ['id', 'produto', 'categoria', 'data', 'preco'],
  linhas.flatMap((l) => Object.entries(l.serie).map(([d, p]) => [l.id, l.nome, NOMES[l.categoria] ?? l.categoria, d, num(p)])),
));
fs.writeFileSync(`${OUT}/resumo-por-categoria.csv`, csv(
  ['categoria', 'produtos', 'desconto_real_semana_mediana_pct', 'desconto_real_bf_mediana_pct', 'pct_com_queda_5_ou_mais', 'pct_mais_caro_na_bf', 'produtos_com_off_no_anuncio', 'desconto_exibido_mediana_pct', 'desconto_real_desses_mediana_pct'],
  categorias.map((c) => [c.rotulo, c.n, c.realSemana, c.realBF, c.caiu5, c.maisCaroBF, c.nAnunciado, c.anunciado, c.realAnunciado]),
));

// Gráficos em PNG com título e fonte gravados na imagem.
const g = await import('../src/utils/graficos-bf.mjs');
const sharp = (await import('sharp')).default;
const graficos = [
  ['1-desconto-exibido-x-real', 'Desconto exibido no anúncio x desconto real', `Mediana por categoria, ${A.length} produtos com "% OFF" no anúncio em 27/11/2026`, g.anunciadoVsReal(anuncVsReal)],
  ['2-indice-diario', 'Preço médio em novembro de 2026', `Índice: 100 = preço de 05 a 16/11. ${linhas.length} produtos acompanhados todo dia`, g.indiceDiario(indice)],
  ['3-queda-por-categoria', 'Onde o preço caiu de verdade', 'Produtos com queda real de 5% ou mais na semana da Black Friday (23 a 30/11)', g.barrasH(categorias.map((c) => ({ rotulo: c.rotulo, v: c.caiu5, destaque: c.caiu5 >= 60 })))],
  ['4-dia-do-menor-preco', 'Em que dia saiu o menor preço', `Entre os ${caiu.length} produtos que baixaram na semana da Black Friday`, g.colunasDia(diaMin)],
  ['5-cyber-monday', 'Cyber Monday x Black Friday', `Preço em 30/11 comparado com o de 27/11, ${C.length} produtos`, g.empilhada([
    { rotulo: 'Mais barato na Cyber', v: resumo.cyber.maisBarata, classe: 'g-verde' },
    { rotulo: 'Mesmo preço', v: resumo.cyber.igual, classe: 'g-cinza' },
    { rotulo: 'Mais caro na Cyber', v: resumo.cyber.maisCara, classe: 'g-marca' },
  ])],
  ['6-sobe-e-desce', 'Subiu antes, "caiu" na Black Friday', 'Preço diário de 4 produtos acompanhados, com o "de" que o anúncio mostrava na Black Friday', {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 490">${casos.map((c, i) => g.casoProduto(c).svg.replace('<svg ', `<svg x="${(i % 2) * 370}" y="${Math.floor(i / 2) * 255}" width="340" height="230" `)).join('')}</svg>`,
  }],
];
for (const [slug, titulo, sub, { svg: s }] of graficos) {
  const W = 760;
  const vb = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const [w, h] = [Number(vb[1]), Number(vb[2])];
  const H = 86 + h + 46;
  const inner = s.replace('<svg ', `<svg x="20" y="80" width="${w}" height="${h}" `);
  const full = `<svg xmlns="http://www.w3.org/2000/svg" width="${W + 20}" height="${H}" viewBox="0 0 ${W + 20} ${H}" font-family="Inter, Arial, Helvetica, sans-serif">
<style>${g.cssPng()}</style>
<rect width="100%" height="100%" fill="#ffffff"/>
<rect x="20" y="20" width="36" height="4" fill="#d32f3c"/>
<text x="20" y="48" font-size="22" font-weight="700" fill="#0a0a0a">${titulo.replace(/&/g, '&amp;')}</text>
<text x="20" y="68" font-size="13" fill="#5b5b63">${sub.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}</text>
${inner}
<line x1="20" x2="${W}" y1="${H - 36}" y2="${H - 36}" stroke="#e5e5e5"/>
<text x="20" y="${H - 14}" font-size="12" fill="#5b5b63">Fonte: Sonar Musical, levantamento Black Friday 2026 · sonarmusical.com.br/dados/black-friday-2026/ · CC BY 4.0</text>
</svg>`;
  await sharp(Buffer.from(full), { density: 192 }).png({ compressionLevel: 9 }).toFile(`${OUT}/grafico-${slug}.png`);
}
console.log(`CSV e ${graficos.length} gráficos em ${OUT}`);

// ---------- capa do post (arte própria, 1200x675) ----------
const SLUG_POST = 'black-friday-2026-instrumentos-desconto-real';
{
  const pts = indice;
  const x = (i) => 80 + (i / (pts.length - 1)) * 1040;
  const y = (v) => 600 - ((v - 96) / 6) * 90;
  const linha = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const iBF = pts.findIndex((p) => p.d === DIA_BF);
  const fmt = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const capa = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" font-family="Inter, Arial, Helvetica, sans-serif">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#141416"/><stop offset="1" stop-color="#09090a"/></linearGradient>
<radialGradient id="gl" cx="0.78" cy="0.3" r="0.6"><stop offset="0" stop-color="#e63946" stop-opacity="0.28"/><stop offset="1" stop-color="#09090a" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="675" fill="url(#bg)"/><rect width="1200" height="675" fill="url(#gl)"/>
<rect x="80" y="70" width="56" height="6" fill="#e63946"/>
<text x="80" y="118" font-size="26" font-weight="700" letter-spacing="3" fill="#b4b4bb">LEVANTAMENTO · BLACK FRIDAY 2026</text>
<text x="80" y="300" font-size="150" font-weight="800" fill="#6b6b75">${fmt(resumo.anunciado.medianaAnunciado)}%</text>
<line x1="72" y1="252" x2="370" y2="196" stroke="#e63946" stroke-width="10" stroke-linecap="round"/>
<text x="84" y="350" font-size="28" fill="#b4b4bb">desconto exibido no anúncio</text>
<text x="560" y="300" font-size="150" font-weight="800" fill="#ffffff">${fmt(resumo.anunciado.medianaReal)}%</text>
<text x="566" y="350" font-size="28" font-weight="700" fill="#ef4b57">desconto real</text>
<path d="${linha}" fill="none" stroke="#ef4b57" stroke-width="5" stroke-linejoin="round" opacity="0.9"/>
<line x1="80" x2="1120" y1="${y(100)}" y2="${y(100)}" stroke="#3a3a40" stroke-dasharray="6 8" stroke-width="2"/>
<circle cx="${x(iBF)}" cy="${y(pts[iBF].v)}" r="10" fill="#ef4b57"/>
<text x="80" y="460" font-size="26" fill="#d4d4d8">${linhas.length} instrumentos e equipamentos acompanhados todo dia no Mercado Livre</text>
</svg>`;
  await sharp(Buffer.from(capa)).png({ compressionLevel: 9 }).toFile(`public/images/blog/${SLUG_POST}.png`);
  console.log(`capa: public/images/blog/${SLUG_POST}.png`);
}
