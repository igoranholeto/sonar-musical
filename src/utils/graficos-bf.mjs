// Gráficos do estudo da Black Friday 2026 (SVG puro, sem JS). Cada função devolve
// { svg, alt }: o mesmo SVG entra no post (cores pelas variáveis do tema, ver
// GraficoEstudo.astro) e vira PNG para a imprensa (scripts/estudo-bf-2026.mjs embute
// PALETA_PNG e grava a fonte no rodapé). As cores saem das classes g-*.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pc = (v, casas = 1) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas })}%`;
const reais = (v) => `R$ ${Math.round(v).toLocaleString('pt-BR')}`;
const ddmm = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const svg = (w, h, alt, corpo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}" font-family="Inter, Arial, Helvetica, sans-serif">${corpo}</svg>`;

export const PALETA_PNG = {
  fundo: '#ffffff',
  texto: '#0a0a0a',
  sub: '#5b5b63',
  grade: '#e5e5e5',
  marca: '#d32f3c',
  neutro: '#b4b4bb',
  verde: '#15803d',
};

// CSS das classes para o PNG (no site, o mesmo mapeamento usa as variáveis do tema).
export const cssPng = (p = PALETA_PNG) => `
  .g-texto{fill:${p.texto}} .g-sub{fill:${p.sub}} .g-grade{stroke:${p.grade}}
  .g-marca{fill:${p.marca}} .g-neutro{fill:${p.neutro}} .g-verde{fill:${p.verde}} .g-cinza{fill:${p.sub}}
  .g-linha{fill:none;stroke:${p.marca}} .g-linha-neutra{fill:none;stroke:${p.sub}}
  .g-area{fill:${p.marca};opacity:.08}`;

/** Barras duplas por categoria: desconto exibido no anúncio x desconto real (medianas). */
export function anunciadoVsReal(linhas) {
  const W = 720;
  const L = 150;
  const R = 56;
  const alt = 30;
  const top = 46;
  const H = top + linhas.length * alt + 16;
  const max = Math.max(...linhas.map((l) => l.anunciado), 10);
  const x = (v) => L + (Math.max(v, 0) / max) * (W - L - R);
  let c = `<rect x="${L}" y="6" width="12" height="12" class="g-neutro"/><text x="${L + 18}" y="16" font-size="13" class="g-sub">Desconto exibido no anúncio</text>`;
  c += `<rect x="${L + 220}" y="6" width="12" height="12" class="g-marca"/><text x="${L + 238}" y="16" font-size="13" class="g-sub">Desconto real (contra 05 a 16/11)</text>`;
  linhas.forEach((l, i) => {
    const y = top + i * alt;
    c += `<text x="${L - 10}" y="${y + 14}" text-anchor="end" font-size="13" class="g-texto">${esc(l.rotulo)}</text>`;
    c += `<rect x="${L}" y="${y}" width="${(x(l.anunciado) - L).toFixed(1)}" height="10" rx="2" class="g-neutro"/>`;
    c += `<text x="${(x(l.anunciado) + 6).toFixed(1)}" y="${y + 9}" font-size="11" class="g-sub">${pc(l.anunciado, 0)}</text>`;
    c += `<rect x="${L}" y="${y + 12}" width="${Math.max(x(l.real) - L, 1.5).toFixed(1)}" height="10" rx="2" class="g-marca"/>`;
    c += `<text x="${(Math.max(x(l.real), L + 1.5) + 6).toFixed(1)}" y="${y + 21}" font-size="11" font-weight="700" class="g-texto">${pc(l.real)}</text>`;
  });
  return {
    svg: svg(W, H, `Desconto exibido no anúncio contra desconto real na Black Friday, mediana por categoria: ${linhas.map((l) => `${l.rotulo} ${pc(l.anunciado, 0)} contra ${pc(l.real)}`).join('; ')}`, c),
    alt: 'Desconto exibido no anúncio contra desconto real, por categoria',
  };
}

/** Linha do preço médio do catálogo (índice, 100 = mediana de 05 a 16/11). */
export function indiceDiario(pontos, { destaque = '2026-11-27' } = {}) {
  const W = 720;
  const H = 280;
  const M = { t: 24, r: 20, b: 34, l: 48 };
  const vs = pontos.map((p) => p.v);
  const y0 = Math.min(96, Math.floor(Math.min(...vs)) - 0.5);
  const y1 = Math.max(102, Math.ceil(Math.max(...vs)) + 0.5);
  const t = (d) => Date.parse(d);
  const t0 = t(pontos[0].d);
  const t1 = t(pontos.at(-1).d);
  const x = (d) => M.l + ((t(d) - t0) / (t1 - t0)) * (W - M.l - M.r);
  const y = (v) => M.t + (1 - (v - y0) / (y1 - y0)) * (H - M.t - M.b);
  let c = '';
  for (let v = Math.ceil(y0); v <= y1; v += 1) {
    if (v % 2) continue;
    c += `<line x1="${M.l}" x2="${W - M.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="g-grade" stroke-dasharray="${v === 100 ? '' : '3 4'}" stroke-width="${v === 100 ? 1.5 : 1}"/>`;
    c += `<text x="${M.l - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="12" class="g-sub">${v}</text>`;
  }
  const d = pontos.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  c += `<path d="${d}" class="g-linha" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const p of pontos) c += `<circle cx="${x(p.d).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${p.d === destaque ? 5.5 : 3}" class="${p.d === destaque ? 'g-marca' : 'g-texto'}"/>`;
  const pd = pontos.find((p) => p.d === destaque);
  if (pd) {
    c += `<text x="${(x(pd.d) - 8).toFixed(1)}" y="${(y(pd.v) + 22).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" class="g-texto">Black Friday: ${pd.v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</text>`;
  }
  for (const p of pontos.filter((_, i) => (i % 3 === 0 && i < pontos.length - 2) || i === pontos.length - 1)) {
    c += `<text x="${x(p.d).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="12" class="g-sub">${ddmm(p.d)}</text>`;
  }
  return {
    svg: svg(W, H, `Preço médio dos produtos acompanhados por dia, em índice (100 = preço de 05 a 16/11): ${pontos.map((p) => `${ddmm(p.d)} ${p.v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}`).join(', ')}`, c),
    alt: 'Índice diário do preço médio do catálogo em novembro de 2026',
  };
}

/** Barras horizontais simples (ex.: % de produtos com queda real de 5% ou mais). */
export function barrasH(linhas, { sufixo = '%', titulo = '' } = {}) {
  const W = 720;
  const L = 150;
  const R = 60;
  const alt = 24;
  const top = titulo ? 30 : 6;
  const H = top + linhas.length * alt + 8;
  const max = Math.max(...linhas.map((l) => l.v), 1);
  const x = (v) => L + (Math.max(v, 0) / max) * (W - L - R);
  let c = titulo ? `<text x="${L}" y="16" font-size="13" class="g-sub">${esc(titulo)}</text>` : '';
  linhas.forEach((l, i) => {
    const y = top + i * alt;
    c += `<text x="${L - 10}" y="${y + 13}" text-anchor="end" font-size="13" class="g-texto">${esc(l.rotulo)}</text>`;
    c += `<rect x="${L}" y="${y + 2}" width="${Math.max(x(l.v) - L, 1.5).toFixed(1)}" height="14" rx="2" class="${l.destaque ? 'g-marca' : 'g-neutro'}"/>`;
    c += `<text x="${(Math.max(x(l.v), L + 1.5) + 6).toFixed(1)}" y="${y + 14}" font-size="12" font-weight="700" class="g-texto">${l.v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}${sufixo}</text>`;
  });
  return { svg: svg(W, H, `${titulo}: ${linhas.map((l) => `${l.rotulo} ${l.v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}${sufixo}`).join('; ')}`, c), alt: titulo };
}

/** Colunas por dia (ex.: em que dia caiu o menor preço da semana). */
export function colunasDia(colunas, { destaque = '2026-11-27', titulo = '' } = {}) {
  const W = 720;
  const H = 250;
  const M = { t: 30, r: 10, b: 44, l: 10 };
  const max = Math.max(...colunas.map((c) => c.v));
  const larg = (W - M.l - M.r) / colunas.length;
  const y = (v) => M.t + (1 - v / max) * (H - M.t - M.b);
  let c = '';
  colunas.forEach((col, i) => {
    const x0 = M.l + i * larg + larg * 0.18;
    const w = larg * 0.64;
    c += `<rect x="${x0.toFixed(1)}" y="${y(col.v).toFixed(1)}" width="${w.toFixed(1)}" height="${(H - M.b - y(col.v)).toFixed(1)}" rx="3" class="${col.d === destaque ? 'g-marca' : 'g-neutro'}"/>`;
    c += `<text x="${(x0 + w / 2).toFixed(1)}" y="${(y(col.v) - 8).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" class="g-texto">${pc(col.pct, 0)}</text>`;
    c += `<text x="${(x0 + w / 2).toFixed(1)}" y="${H - 24}" text-anchor="middle" font-size="12" class="g-texto">${esc(col.dia)}</text>`;
    c += `<text x="${(x0 + w / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" class="g-sub">${ddmm(col.d)}</text>`;
  });
  return { svg: svg(W, H, `${titulo}: ${colunas.map((col) => `${col.dia} ${ddmm(col.d)}, ${pc(col.pct, 0)}`).join('; ')}`, c), alt: titulo };
}

/** Barra empilhada única (ex.: Cyber Monday contra a sexta). */
export function empilhada(partes, { titulo = '' } = {}) {
  const W = 720;
  const H = 96;
  const total = partes.reduce((a, p) => a + p.v, 0);
  let x = 0;
  let c = '';
  partes.forEach((p, i) => {
    const w = (p.v / total) * W;
    c += `<rect x="${x.toFixed(1)}" y="10" width="${(w - 2).toFixed(1)}" height="40" rx="3" class="${p.classe}"/>`;
    c += `<text x="${(x + 8).toFixed(1)}" y="36" font-size="15" font-weight="700" fill="#fff">${pc((p.v / total) * 100, 0)}</text>`;
    // Legenda em colunas fixas: a fatia estreita não espreme o texto.
    const lx = i * (W / partes.length);
    c += `<rect x="${lx}" y="62" width="10" height="10" class="${p.classe}"/>`;
    c += `<text x="${lx + 16}" y="72" font-size="13" class="g-texto">${esc(p.rotulo)}</text>`;
    c += `<text x="${lx + 16}" y="90" font-size="12" class="g-sub">${p.v} produtos</text>`;
    x += w;
  });
  return { svg: svg(W, H, `${titulo}: ${partes.map((p) => `${p.rotulo} ${p.v} (${pc((p.v / total) * 100, 0)})`).join('; ')}`, c), alt: titulo };
}

/** Preço diário de um produto, com o preço de antes (tracejado) e o "de" do anúncio. */
export function casoProduto({ nome, serie, base, antesAnunciado, offAnunciado, destaque = '2026-11-27' }) {
  const W = 340;
  const H = 230;
  const M = { t: 66, r: 12, b: 26, l: 12 };
  const ds = Object.keys(serie).sort();
  const vs = ds.map((d) => serie[d]);
  const lo = Math.min(...vs, base) * 0.94;
  const hi = Math.max(...vs, base) * 1.06;
  const t = (d) => Date.parse(d);
  const x = (d) => M.l + ((t(d) - t(ds[0])) / (t(ds.at(-1)) - t(ds[0]))) * (W - M.l - M.r);
  const y = (v) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
  let c = `<text x="${M.l}" y="16" font-size="14" font-weight="700" class="g-texto">${esc(nome)}</text>`;
  if (antesAnunciado) c += `<text x="${M.l}" y="32" font-size="11.5" class="g-sub">Na BF, o anúncio dizia: de ${reais(antesAnunciado)}, ${offAnunciado}% OFF</text>`;
  c += `<line x1="${M.l}" x2="${W - M.r}" y1="${y(base).toFixed(1)}" y2="${y(base).toFixed(1)}" class="g-grade" stroke-dasharray="4 4" stroke-width="1.5"/>`;
  c += `<text x="${M.l}" y="48" font-size="11.5" class="g-sub">Tracejado: preço de 05 a 16/11, ${reais(base)}</text>`;
  const d = ds.map((dd, i) => `${i ? 'L' : 'M'}${x(dd).toFixed(1)},${y(serie[dd]).toFixed(1)}`).join(' ');
  c += `<path d="${d}" class="g-linha" stroke-width="2.2" stroke-linejoin="round"/>`;
  const pico = ds.reduce((a, dd) => (serie[dd] > serie[a] ? dd : a), ds[0]);
  c += `<circle cx="${x(pico).toFixed(1)}" cy="${y(serie[pico]).toFixed(1)}" r="3.5" class="g-texto"/>`;
  c += `<text x="${x(pico).toFixed(1)}" y="${(y(serie[pico]) - 7).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" class="g-texto">${reais(serie[pico])}</text>`;
  if (serie[destaque]) {
    c += `<circle cx="${x(destaque).toFixed(1)}" cy="${y(serie[destaque]).toFixed(1)}" r="5" class="g-marca"/>`;
    c += `<text x="${x(destaque).toFixed(1)}" y="${(y(serie[destaque]) + 17).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" class="g-texto">BF: ${reais(serie[destaque])}</text>`;
  }
  c += `<text x="${M.l}" y="${H - 6}" font-size="11" class="g-sub">${ddmm(ds[0])}</text><text x="${W - M.r}" y="${H - 6}" text-anchor="end" font-size="11" class="g-sub">${ddmm(ds.at(-1))}</text>`;
  return {
    svg: svg(W, H, `${nome}: preço de antes ${reais(base)}, pico de ${reais(serie[pico])} em ${ddmm(pico)}${serie[destaque] ? `, ${reais(serie[destaque])} na Black Friday` : ''}${antesAnunciado ? `, com o anúncio mostrando "de ${reais(antesAnunciado)}, ${offAnunciado}% OFF"` : ''}`, c),
    alt: `Preço diário de ${nome} em novembro de 2026`,
  };
}
