// E-mail de Natal 2026 da newsletter (lista #4 do Brevo, "Alertas Sonar").
// Preço, nota e histórico de cada produto saem do catálogo (src/data/produtos), então
// rode de novo depois da rotina de preços para o e-mail sair com os valores do dia.
//
//   node scripts/email-natal-2026.mjs            grava a prévia em covers-src/_emails/natal-2026.html
//   node scripts/email-natal-2026.mjs --brevo    cria/atualiza o RASCUNHO da campanha no Brevo (não envia)
//
// A arte do topo é public/images/email/natal-2026.png (scripts/gen-email-natal.mjs) e
// precisa estar publicada no site antes do envio.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { layout, botao, pilula, h2, p, divisor, rodapeBase, SITE, IMG, VERMELHO, TEXTO, SUAVE, BORDA, FONTE } from './lib/emails.mjs';

const CAMPANHA = 'natal-2026';
const NOME = 'Sonar | Natal 2026';
const ASSUNTO = '🎁 Presentes de Natal para quem toca (e o que baixou de preço)';
const PREHEADER = 'Ideias de R$ 25 a R$ 929, escolhidas pela nota de quem comprou.';
const LISTA = 4;

const url = (path, conteudo) => `${SITE}${path}?utm_source=newsletter&utm_medium=email&utm_campaign=${CAMPANHA}${conteudo ? `&utm_content=${conteudo}` : ''}`;
const reais = (v) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`;
const nota = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1 });
const milhar = (n) => n.toLocaleString('pt-BR');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// --------------------------------------------------------------------------- dados
const BAIXOU = {
  'elixir-nanoweb-14077-para-baixo': 'Encordoamento revestido para baixo de 4 cordas (45-105). O timbre de corda nova dura bem mais que o das cordas comuns.',
  'elixir-80-20-bronze-custom-light-011': 'Para violão de aço. Mesmo revestimento das Elixir de baixo: troca de corda bem menos frequente.',
  'behringer-um2': 'Interface USB para gravar voz, violão e guitarra no computador. A porta de entrada do home studio.',
  'escaleta-berto-32-teclas': 'Sopro com teclado: divertida para criança e ótima para aprender melodia de ouvido.',
};
const FAIXAS = [
  {
    titulo: 'Até R$ 100',
    guia: ['/blog/amigo-secreto-musico/', 'Ideias de amigo secreto'],
    itens: {
      'kit-50-palhetas-alice': 'Barato, útil e some rápido da gaveta: o clássico do amigo secreto.',
      'pandeiro-izzo-10': 'Mais de 11 mil avaliações. Bom para começar no samba e no pagode.',
      'boss-tu-02-afinador-clip': 'Afinador de clipe da Boss, para guitarra, violão, baixo e cavaquinho.',
    },
  },
  {
    titulo: 'De R$ 100 a R$ 300',
    guia: ['/blog/presente-para-musico/', 'Mais presentes para músico'],
    itens: {
      'kokko-kg-10-bluetooth': 'Amplificador de fone que pluga direto na guitarra, com Bluetooth para tocar junto com a música.',
      'shure-sv100': 'Microfone dinâmico de mão para cantar em casa, na igreja ou no karaokê.',
      'akg-k52': 'Fone fechado e confortável para estudar, gravar e ouvir música.',
    },
  },
  {
    titulo: 'De R$ 300 a R$ 1.000',
    guia: ['/blog/presente-de-natal-para-musico/', 'Guia de Natal para músico'],
    itens: {
      'm-vave-smk-25': 'Teclado controlador de 25 teclas para começar a produzir música no computador.',
      'sony-mdr-7506': 'O fone de estúdio clássico, usado há décadas em gravação.',
      'casio-ct-s300': 'Teclado de 61 teclas sensíveis ao toque, com modo de aula. Ótimo primeiro teclado.',
    },
  },
];
const PESSOAS = [
  ['presente-de-natal-para-guitarrista', 'Guitarrista'],
  ['presente-para-quem-toca-violao', 'Violão'],
  ['presente-para-baixista', 'Baixista'],
  ['presente-para-baterista', 'Baterista'],
  ['presente-para-tecladista', 'Tecladista'],
  ['presente-para-quem-toca-cavaquinho', 'Cavaquinho'],
  ['presente-para-cantor', 'Cantor ou cantora'],
  ['presente-para-dj', 'DJ'],
  ['presente-para-produtor-musical', 'Produtor musical'],
  ['presente-para-professor-de-musica', 'Professor de música'],
  ['presente-para-pai-musico', 'Pai músico'],
  ['presente-para-namorado-musico', 'Namorado músico'],
  ['presente-para-quem-esta-comecando-na-guitarra', 'Quem está começando'],
  ['amigo-secreto-musico', 'Amigo secreto'],
];

const HOJE = new Date();
function produto(id) {
  const j = JSON.parse(readFileSync(`src/data/produtos/${id}.json`, 'utf8'));
  if (j.anuncio?.status && j.anuncio.status !== 'ativo') throw new Error(`${id}: anúncio ${j.anuncio.status}`);
  // Média diária dos últimos 30 dias (o histórico guarda só os dias em que o preço mudou).
  const h = (j.historico || []).map((x) => [new Date(x.data), x.preco]).sort((a, b) => a[0] - b[0]);
  const dias = [];
  for (let d = 30; d >= 1; d--) {
    const t = new Date(HOJE - d * 864e5);
    let pr = null;
    for (const [dt, v] of h) if (dt <= t) pr = v;
    if (pr) dias.push(pr);
  }
  const media = dias.length >= 10 ? Math.round(dias.reduce((a, b) => a + b, 0) / dias.length) : null;
  return { id, nome: j.nome, preco: j.preco, precoEm: j.precoEm, nota: j.nota, av: j.avaliacoes, frete: j.anuncio?.freteGratis, pix: j.anuncio?.pix, media };
}

// --------------------------------------------------------------------------- blocos
const olho = (t, cor = VERMELHO) => `<p style="margin:0 0 6px;font-family:${FONTE};font-size:12px;font-weight:800;letter-spacing:2px;color:${cor}">${t}</p>`;
const estrelas = (o) =>
  `<span style="color:#b45309;font-weight:700">&#9733; ${nota(o.nota)}</span> <span style="color:${SUAVE}">· ${milhar(o.av)} avaliações</span>`;
const foto = (o, largura) => `${SITE}/images/email-produtos/${o.id}.jpg`;

function cartaoBaixou(o, texto) {
  const href = url(`/produto/${o.id}/`, `baixou-${o.id}`);
  const abaixo = Math.round((1 - o.preco / o.media) * 100);
  return `<!--[if mso]><td width="264" valign="top"><![endif]-->
<div style="display:inline-block;width:100%;max-width:264px;vertical-align:top;font-size:16px;text-align:left">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 6px 14px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${BORDA};border-radius:12px">
      <tr><td align="center" bgcolor="#ffffff" style="padding:14px 14px 4px;border-radius:12px 12px 0 0">
        <a href="${href}"><img src="${foto(o)}" width="200" alt="${esc(o.nome)}" style="display:block;width:100%;max-width:200px;height:auto;border:0"></a>
      </td></tr>
      <tr><td style="padding:6px 16px 16px;font-family:${FONTE}">
        <p style="margin:0 0 8px"><span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#dcfce7;color:#166534;font-size:12px;font-weight:800">${abaixo}% abaixo da média do mês</span></p>
        <p style="margin:0 0 4px;font-size:16px;line-height:1.3;font-weight:800"><a href="${href}" style="color:${TEXTO};text-decoration:none">${esc(o.nome)}</a></p>
        <p style="margin:0 0 6px;font-size:13px;line-height:1.5">${estrelas(o)}</p>
        <p style="margin:0 0 8px;font-size:14px;line-height:1.5;color:${SUAVE}">${texto}</p>
        <p style="margin:0 0 2px;font-size:24px;line-height:1.2;font-weight:800;color:${VERMELHO}">${reais(o.preco)}${o.pix ? ' <span style="font-size:13px;font-weight:700;color:' + SUAVE + '">no Pix</span>' : ''}</p>
        <p style="margin:0 0 12px;font-size:13px;color:${SUAVE}">Média dos últimos 30 dias: <s>${reais(o.media)}</s></p>
        <a href="${href}" style="font-size:14px;font-weight:700;color:${VERMELHO};text-decoration:none">Ver o preço de hoje &rarr;</a>
      </td></tr>
    </table>
  </td></tr></table>
</div>
<!--[if mso]></td><![endif]-->`;
}

function grade2(itens) {
  const linhas = [];
  for (let i = 0; i < itens.length; i += 2)
    linhas.push(`<!--[if mso]><table role="presentation" width="528" cellpadding="0" cellspacing="0" border="0"><tr><![endif]-->
<div style="font-size:0;text-align:center;margin:0 -6px">
${itens.slice(i, i + 2).join('\n')}
</div>
<!--[if mso]></tr></table><![endif]-->`);
  return linhas.join('\n');
}

function linhaProduto(o, texto, ultimo) {
  const href = url(`/produto/${o.id}/`, `faixa-${o.id}`);
  return `<tr>
  <td width="104" valign="top" style="padding:14px 14px 14px 0;${ultimo ? '' : `border-bottom:1px solid ${BORDA};`}">
    <a href="${href}"><img src="${foto(o)}" width="104" alt="${esc(o.nome)}" style="display:block;width:104px;height:auto;border:0;border-radius:8px"></a>
  </td>
  <td valign="top" style="padding:14px 0;font-family:${FONTE};${ultimo ? '' : `border-bottom:1px solid ${BORDA};`}">
    <p style="margin:0 0 3px;font-size:16px;line-height:1.3;font-weight:800"><a href="${href}" style="color:${TEXTO};text-decoration:none">${esc(o.nome)}</a></p>
    <p style="margin:0 0 5px;font-size:13px;line-height:1.5">${estrelas(o)}</p>
    <p style="margin:0 0 6px;font-size:14px;line-height:1.5;color:${SUAVE}">${texto}</p>
    <p style="margin:0;font-size:15px;line-height:1.4"><strong style="font-size:18px;color:${VERMELHO}">${reais(o.preco)}</strong>${o.pix ? ` <span style="font-size:13px;color:${SUAVE}">no Pix</span>` : ''}${o.frete ? ` <span style="font-size:13px;color:#166534;font-weight:700">· frete grátis</span>` : ''} &nbsp;<a href="${href}" style="font-size:14px;font-weight:700;color:${VERMELHO};text-decoration:none">Ver &rarr;</a></p>
  </td>
</tr>`;
}

function faixa(f) {
  const prods = Object.entries(f.itens).map(([id, t]) => [produto(id), t]);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px">
  <tr><td style="padding:0 0 2px;font-family:${FONTE}"><span style="display:inline-block;padding:6px 14px;border-radius:999px;background:${TEXTO};color:#ffffff;font-size:13px;font-weight:800;letter-spacing:.5px">${f.titulo}</span></td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${prods.map(([o, t], i) => linhaProduto(o, t, i === prods.length - 1)).join('\n')}
</table>
<p style="margin:6px 0 28px;font-family:${FONTE};font-size:14px"><a href="${url(f.guia[0], 'guia-faixa')}" style="color:${VERMELHO};font-weight:700;text-decoration:none">${f.guia[1]} &rarr;</a></p>`;
}

// --------------------------------------------------------------------------- e-mail
const baixou = Object.entries(BAIXOU).map(([id, t]) => [produto(id), t]);
for (const [o] of baixou) {
  if (!o.media || o.preco > o.media * 0.95) console.warn(`AVISO: ${o.id} não está 5% abaixo da média de 30 dias (${o.preco} x ${o.media}). Troque o produto.`);
}
const todos = [...baixou.map(([o]) => o), ...FAIXAS.flatMap((f) => Object.keys(f.itens).map(produto))];
const conferido = todos.map((o) => o.precoEm).sort().at(-1).split('-').reverse().join('/');

const corpo = [
  `<p style="margin:0 0 14px;font-size:17px">Oi! O Natal está chegando e presente de músico costuma travar todo mundo: qual corda, qual afinador, qual fone? Separei aqui o que está bem avaliado por quem comprou e com preço bom <strong>hoje</strong>, sem chute.</p>`,
  p(`A Black Friday passou e muita coisa voltou a subir. Por isso, primeiro, os produtos dos nossos guias de presente que estão <strong>abaixo da média dos últimos 30 dias</strong>:`, 'margin-bottom:22px'),
  olho('BAIXOU DE VERDADE'),
  h2('Abaixo da média do mês', 'margin-bottom:16px'),
  grade2(baixou.map(([o, t]) => cartaoBaixou(o, t))),
  p(`Preços conferidos no Mercado Livre em ${conferido}. Eles mudam rápido: confira o valor no anúncio antes de comprar.`, `font-size:13px;color:${SUAVE};margin:4px 0 0`),
  divisor,
  olho('POR FAIXA DE PREÇO'),
  h2('Um presente certo para cada bolso', 'margin-bottom:6px'),
  p('Três ideias por faixa, todas com nota 4,8 ou mais e centenas (às vezes milhares) de avaliações.', `font-size:15px;color:${SUAVE};margin-bottom:22px`),
  ...FAIXAS.map(faixa),
  divisor,
  olho('POR QUEM VAI GANHAR'),
  h2('Sabe o instrumento, mas não o presente?', 'margin-bottom:6px'),
  p('Temos um guia para cada perfil, com ideias do baratinho ao caprichado:', `font-size:15px;color:${SUAVE};margin-bottom:16px`),
  `<div style="text-align:center;margin:0 -4px">${PESSOAS.map(([slug, rot]) => pilula(url(`/blog/${slug}/`, 'perfil'), rot)).join('\n')}</div>`,
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">${botao(url('/presentes/', 'botao-presentes'), 'Ver todos os presentes', { margem: '18px auto 0', alinhar: 'center' })}</td></tr></table>`,
  divisor,
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#141416" style="border-radius:12px;padding:26px 24px;font-family:${FONTE}">
  <p style="margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:2px;color:#ef4b57">DICA DE ENTREGA</p>
  <p style="margin:0 0 8px;font-size:20px;line-height:1.3;font-weight:800;color:#ffffff">Vai chegar antes do dia 24?</p>
  <p style="margin:0;font-size:15px;line-height:1.6;color:#d4d4d8">O prazo depende do vendedor e do seu CEP. No anúncio do Mercado Livre, informe o CEP e veja a data prevista antes de fechar a compra. Quanto antes você comprar, menos aperto.</p>
</td></tr></table>`,
  divisor,
  h2('Vai ganhar um instrumento?', 'text-align:center;margin-bottom:6px'),
  p('Nossas ferramentas grátis ajudam nos primeiros dias, sem instalar nada:', `font-size:15px;color:${SUAVE};text-align:center;margin-bottom:16px`),
  `<div style="text-align:center">${[
    pilula(url('/afinador/', 'ferramentas'), 'Afinador online'),
    pilula(url('/acordes/', 'ferramentas'), 'Dicionário de acordes'),
    pilula(url('/metronomo/', 'ferramentas'), 'Metrônomo'),
    pilula(url('/gerador-de-escalas/', 'ferramentas'), 'Gerador de escalas'),
  ].join('\n')}</div>`,
  divisor,
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
  <td width="64" valign="middle" style="padding-right:14px"><img src="${IMG}/assinatura-igor.png" width="64" height="64" alt="Igor Anholeto" style="display:block;border:0;border-radius:50%"></td>
  <td valign="middle" style="font-family:${FONTE};font-size:15px;line-height:1.5;color:${TEXTO}">Boas festas e bom som!<br><strong>Igor Anholeto</strong><br><span style="color:${SUAVE};font-size:14px">Sonar Musical</span></td>
</tr></table>`,
  p('Dúvida sobre algum presente? É só responder este e-mail.', `font-size:14px;color:${SUAVE};margin:18px 0 0`),
].join('\n');

let html = layout({ preheader: PREHEADER, corpo, rodape: rodapeBase(true) });
// Arte de Natal entre o cabeçalho e o corpo.
html = html.replace(
  /(<tr><td bgcolor="#ffffff" style="padding:36px)/,
  `<tr><td bgcolor="#141416" style="line-height:0"><a href="${url('/presentes/', 'arte-topo')}"><img src="${IMG}/natal-2026.png" width="600" alt="Natal 2026: presentes para quem toca" style="display:block;width:100%;max-width:600px;height:auto;border:0"></a></td></tr>
    $1`,
);

mkdirSync('covers-src/_emails', { recursive: true });
writeFileSync('covers-src/_emails/natal-2026.html', html);
// Prévia local: a arte ainda pode não estar no ar.
writeFileSync('covers-src/_emails/natal-2026-local.html', html.replace(`${IMG}/natal-2026.png`, '../../public/images/email/natal-2026.png'));
console.log(`Prévia: covers-src/_emails/natal-2026.html (${(html.length / 1024).toFixed(0)} KB), preços de ${conferido}`);
for (const [o] of baixou) console.log(`  baixou ${o.id}: ${o.preco} (média ${o.media})`);

if (process.argv.includes('--brevo')) {
  const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
  const chave = process.env.BREVO_API_KEY || env.match(/^\s*BREVO_API_KEY\s*=\s*(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
  if (!chave) throw new Error('BREVO_API_KEY não encontrada');
  const api = async (metodo, caminho, corpo) => {
    const r = await fetch(`https://api.brevo.com/v3${caminho}`, {
      method: metodo,
      headers: { 'api-key': chave, accept: 'application/json', ...(corpo ? { 'content-type': 'application/json' } : {}) },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`Brevo ${metodo} ${caminho}: ${r.status} ${t.slice(0, 300)}`);
    return t ? JSON.parse(t) : {};
  };
  const dados = {
    name: NOME,
    subject: ASSUNTO,
    previewText: PREHEADER,
    sender: { name: 'Sonar Musical', email: 'oi@sonarmusical.com.br' },
    replyTo: 'oi@sonarmusical.com.br',
    htmlContent: html,
    recipients: { listIds: [LISTA] },
  };
  const { campaigns = [] } = await api('GET', '/emailCampaigns?limit=100&status=draft');
  const existente = campaigns.find((c) => c.name === NOME);
  if (existente) {
    await api('PUT', `/emailCampaigns/${existente.id}`, dados);
    console.log(`Rascunho #${existente.id} atualizado no Brevo (não enviado).`);
  } else {
    const { id } = await api('POST', '/emailCampaigns', { ...dados, type: 'classic' });
    console.log(`Rascunho #${id} criado no Brevo (não enviado).`);
  }
}
