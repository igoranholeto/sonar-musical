// Mede o quanto os preços que o leitor vê no site estão defasados e se a atualização
// automática (Action precos-ml.yml) está funcionando. Roda logo depois de
// `check-afiliados.mjs --atualizar-precos`, comparando o site NO AR (antes desta rodada ser
// publicada) com o preço que o Mercado Livre mostra agora em cada link (og:title).
//
// Lê: https://sonarmusical.com.br/alertas/precos.json (preço e data de cada produto no site,
//     com o horário do último deploy em geradoEm), covers-src/_afiliados-check.json e
//     covers-src/_precos-rodada.json (gravados pelo check-afiliados).
// Uso: node scripts/monitor-precos.mjs [--md relatorio.md] [--tsv docs/monitor-precos.tsv]
//      [--github-output]  (escreve alerta, publicar e motivo em $GITHUB_OUTPUT)
//      [--site https://...] [--sem-site] (teste local sem consultar o site)
import fs from 'node:fs';
import { precoDoTitulo } from './lib/anuncio-ml.mjs';
import { fmtPreco } from './lib/precos-texto.mjs';

const arg = (n) => {
  const i = process.argv.indexOf(n);
  return i > 0 ? process.argv[i + 1] : null;
};
const SITE = arg('--site') ?? 'https://sonarmusical.com.br';

// Limites dos alertas. O intervalo normal entre deploys é de ~5 h de dia e ~13 h de
// madrugada (19h -> 8h), então 18 h sem deploy quer dizer que alguma rodada não publicou.
const LIMITE = {
  idadeDeployH: 18,
  verificarPct: 5, // ML não respondeu: se passar disso, a rodada não publica nada
  defasadosPct: 30, // % dos produtos ativos com mais de 5% de diferença
  diasSemConferir: 2, // produto ativo no site com precoEm mais velho que isso
};

const check = JSON.parse(fs.readFileSync('covers-src/_afiliados-check.json', 'utf8'));
const rodada = fs.existsSync('covers-src/_precos-rodada.json')
  ? JSON.parse(fs.readFileSync('covers-src/_precos-rodada.json', 'utf8'))
  : { conferidos: 0, mudaram: 0, suspeitos: [] };

let site = null;
let erroSite = '';
if (!process.argv.includes('--sem-site')) {
  try {
    const r = await fetch(`${SITE}/alertas/precos.json`, { headers: { 'Cache-Control': 'no-cache' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    site = await r.json();
  } catch (e) {
    erroSite = String(e?.message ?? e);
  }
}

const agora = new Date();
const conta = (s) => check.filter((r) => r.status === s).length;
const status = { OK: conta('OK'), LISTA: conta('LISTA'), PAUSADO: conta('PAUSADO'), INTERNACIONAL: conta('INTERNACIONAL'), VERIFICAR: conta('VERIFICAR') };
const verificarPct = (100 * status.VERIFICAR) / Math.max(1, check.length);
const suspeitos = new Set(rodada.suspeitos.map((s) => s.id));

// Defasagem: preço no site agora x preço do ML agora, só produtos ativos com link OK.
const defasados = [];
let comparados = 0;
let semConferir = 0;
let idadeDeployH = null;
if (site) {
  idadeDeployH = (agora - new Date(site.geradoEm)) / 36e5;
  const ml = new Map();
  for (const r of check) if (r.status === 'OK') for (const id of r.ids ?? []) ml.set(id, precoDoTitulo(r.ml));
  const hojeMs = Date.parse(agora.toISOString().slice(0, 10));
  for (const [id, p] of Object.entries(site.produtos)) {
    if (p.s !== 'ativo') continue;
    if ((hojeMs - Date.parse(p.e)) / 864e5 > LIMITE.diasSemConferir) semConferir++;
    const atual = ml.get(id);
    if (!atual || suspeitos.has(id)) continue;
    comparados++;
    const dif = (p.p - atual) / atual;
    if (Math.abs(dif) > 0.05) defasados.push({ id, site: p.p, ml: atual, dif });
  }
  defasados.sort((a, b) => Math.abs(b.dif) - Math.abs(a.dif));
}
const pct = (n) => (comparados ? (100 * n) / comparados : 0);
const acima10 = defasados.filter((d) => Math.abs(d.dif) > 0.1).length;

const motivos = [];
if (erroSite) motivos.push(`não consegui ler ${SITE}/alertas/precos.json (${erroSite})`);
if (idadeDeployH != null && idadeDeployH > LIMITE.idadeDeployH) motivos.push(`o último deploy do site foi há ${idadeDeployH.toFixed(0)} h (limite ${LIMITE.idadeDeployH} h)`);
if (verificarPct > LIMITE.verificarPct) motivos.push(`${status.VERIFICAR} links (${verificarPct.toFixed(0)}%) sem resposta do ML: esta rodada não publica preços`);
if (pct(defasados.length) > LIMITE.defasadosPct) motivos.push(`${pct(defasados.length).toFixed(0)}% dos produtos com preço mais de 5% diferente do ML (limite ${LIMITE.defasadosPct}%)`);
if (semConferir) motivos.push(`${semConferir} produtos ativos no site com preço conferido há mais de ${LIMITE.diasSemConferir} dias`);
const publicar = verificarPct <= LIMITE.verificarPct;

const dataBR = agora.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
const md = [
  `### Preços do ML, rodada de ${dataBR}`,
  '',
  site
    ? `**Site antes desta rodada:** ${defasados.length} de ${comparados} produtos ativos (${pct(defasados.length).toFixed(1)}%) com preço mais de 5% diferente do ML; ${acima10} (${pct(acima10).toFixed(1)}%) com mais de 10%. Último deploy há ${idadeDeployH.toFixed(1)} h.`
    : `**Site:** não lido (${erroSite || 'teste local'}).`,
  `**Links:** ${check.length} conferidos: ${status.OK} OK, ${status.LISTA} encerrados, ${status.PAUSADO} pausados, ${status.INTERNACIONAL} internacionais, ${status.VERIFICAR} sem resposta.`,
  `**Esta rodada:** ${rodada.conferidos} preços conferidos, ${rodada.mudaram} mudaram, ${rodada.suspeitos.length} suspeitos não gravados. ${publicar ? 'Publica.' : '**Não publica** (ML não respondeu direito).'}`,
  '',
  motivos.length ? `**Alerta:**\n${motivos.map((m) => `- ${m}`).join('\n')}` : 'Sem alertas.',
  '',
  ...(rodada.suspeitos.length
    ? ['**Suspeitos (preço caiu à metade ou dobrou; conferir o link à mão):**', ...rodada.suspeitos.map((s) => `- \`${s.id}\`: ${fmtPreco(s.de)} → ${fmtPreco(s.para)} (${s.ml}) ${s.url}`), '']
    : []),
  ...(defasados.length
    ? ['**Maiores diferenças no site antes desta rodada:**', ...defasados.slice(0, 15).map((d) => `- \`${d.id}\`: site ${fmtPreco(d.site)}, ML ${fmtPreco(d.ml)} (${d.dif > 0 ? '+' : ''}${Math.round(d.dif * 100)}%)`)]
    : []),
].join('\n');
console.log(md);

const mdArq = arg('--md');
if (mdArq) fs.writeFileSync(mdArq, md + '\n');

// Histórico, uma linha por rodada, para comparar semana a semana.
const tsv = arg('--tsv');
if (tsv) {
  const cab = 'quando\tidade_deploy_h\tativos_comparados\tdefasados_5pct\tdefasados_10pct\tpct_5\tok\tencerrados\tpausados\tinternacionais\tsem_resposta\tmudaram\tsuspeitos\tpublicou\n';
  if (!fs.existsSync(tsv)) fs.writeFileSync(tsv, cab);
  const quando = agora.toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).slice(0, 16);
  fs.appendFileSync(tsv, [quando, idadeDeployH?.toFixed(1) ?? '', comparados, defasados.length, acima10, pct(defasados.length).toFixed(1), status.OK, status.LISTA, status.PAUSADO, status.INTERNACIONAL, status.VERIFICAR, rodada.mudaram, rodada.suspeitos.length, publicar ? 'sim' : 'não'].join('\t') + '\n');
}

if (process.argv.includes('--github-output') && process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `alerta=${motivos.length ? 1 : 0}\npublicar=${publicar ? 1 : 0}\n`);
}
