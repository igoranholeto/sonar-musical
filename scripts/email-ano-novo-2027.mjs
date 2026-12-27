// E-mail de ano novo 2027 da newsletter (lista #4 do Brevo, "Alertas Sonar").
// Preço, nota e histórico de cada produto saem do catálogo (src/data/produtos), então
// rode de novo depois da rotina de preços para o e-mail sair com os valores do dia.
//
//   node scripts/email-ano-novo-2027.mjs            grava a prévia em covers-src/_emails/ano-novo-2027.html
//   node scripts/email-ano-novo-2027.mjs --brevo    cria/atualiza o RASCUNHO da campanha no Brevo (não envia)
//
// Os contatos de teste ficam na lista "Testes internos", que entra como lista de exclusão:
// a campanha só vai para inscritos de verdade. As imagens (scripts/gen-email-ano-novo.mjs)
// precisam estar publicadas no site antes do envio.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { layout, botao, pilula, h2, p, divisor, rodapeBase, SITE, IMG, VERMELHO, TEXTO, SUAVE, BORDA, FONTE } from './lib/emails.mjs';
import { GUIAS } from './lib/email-ano-novo-guias.mjs';

const CAMPANHA = 'ano-novo-2027';
const NOME = 'Sonar | Ano novo 2027';
const ASSUNTO = 'Um plano de 4 semanas para tocar de verdade em 2027';
const PREHEADER = '15 minutos por dia, ferramentas grátis e 4 produtos que baixaram depois do Natal.';
const LISTA = 4;
const LISTA_TESTES = 'Testes internos';

const url = (path, conteudo) => `${SITE}${path}?utm_source=newsletter&utm_medium=email&utm_campaign=${CAMPANHA}${conteudo ? `&utm_content=${conteudo}` : ''}`;
const reais = (v) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`;
const nota = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1 });
const milhar = (n) => n.toLocaleString('pt-BR');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// --------------------------------------------------------------------------- dados
const BAIXOU = {
  'kit-violao-giannini-eletroacustico-aco': 'Violão de aço com saída para amplificador e capa. Serve para estudar em casa e para tocar ligado.',
  'yamaha-psr-e383': '61 teclas e 260 ritmos de acompanhamento. Um primeiro teclado que demora a ficar pequeno.',
  'nux-mg-300': 'Pedaleira compacta com efeitos e simulação de amplificador. Dá para estudar guitarra só com fone.',
  'akg-k92': 'Fone fechado com cabo de 3 metros, para tocar e gravar à noite sem acordar a casa.',
};
const SEMANAS = [
  ['Semana 1', 'Afine e aprenda três acordes', 'Antes de começar, grave um vídeo curto no celular. Depois escolha três acordes e monte cada um bem devagar.', [['/afinador/', 'Afinador online'], ['/acordes/', 'Dicionário de acordes']]],
  ['Semana 2', 'Troque de acorde sem parar', 'Ligue o metrônomo lento e troque um acorde por compasso. Só acelere quando sair limpo.', [['/metronomo/', 'Metrônomo']]],
  ['Semana 3', 'Toque uma música inteira', 'Pode ser simples, mas vá do começo ao fim. Errou, continue: parar vira vício.', [['/blog/musicas-faceis-para-violao-iniciante/', 'Músicas fáceis no violão']]],
  ['Semana 4', 'Grave e compare', 'Faça outro vídeo e assista ao lado do primeiro. A diferença anima mais que qualquer dica.', [['/blog/como-tocar-violao-para-iniciantes/', 'Guia para iniciantes']]],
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
  return { id, nome: j.nome, preco: j.preco, precoEm: j.precoEm, nota: j.nota, av: j.avaliacoes, pix: j.anuncio?.pix, media };
}

// --------------------------------------------------------------------------- blocos
const olho = (t) => `<p style="margin:0 0 6px;font-family:${FONTE};font-size:14px;font-weight:700;color:${VERMELHO}">${t}</p>`;

function coluna(miolo) {
  return `<!--[if mso]><td width="268" valign="top"><![endif]-->
<div style="display:inline-block;width:100%;max-width:268px;vertical-align:top;font-size:16px;text-align:left">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 6px 18px;font-family:${FONTE}">
${miolo}
  </td></tr></table>
</div>
<!--[if mso]></td><![endif]-->`;
}
function grade2(itens) {
  const linhas = [];
  for (let i = 0; i < itens.length; i += 2)
    linhas.push(`<!--[if mso]><table role="presentation" width="540" cellpadding="0" cellspacing="0" border="0"><tr><![endif]-->
<div style="font-size:0;text-align:center;margin:0 -6px">
${itens.slice(i, i + 2).join('\n')}
</div>
<!--[if mso]></tr></table><![endif]-->`);
  return linhas.join('\n');
}

function cartaoProduto(o, texto) {
  const href = url(`/produto/${o.id}/`, `baixou-${o.id}`);
  const abaixo = Math.round((1 - o.preco / o.media) * 100);
  return coluna(`<a href="${href}"><img src="${SITE}/images/email-produtos/${o.id}.jpg" width="200" alt="${esc(o.nome)}" style="display:block;width:100%;max-width:200px;height:auto;border:0;margin:0 auto 10px"></a>
<p style="margin:0 0 4px;font-size:16px;line-height:1.3;font-weight:800"><a href="${href}" style="color:${TEXTO};text-decoration:none">${esc(o.nome)}</a></p>
<p style="margin:0 0 6px;font-size:13px;line-height:1.5;color:${SUAVE}"><span style="color:#b45309;font-weight:700">&#9733; ${nota(o.nota)}</span> em ${milhar(o.av)} avaliações</p>
<p style="margin:0 0 8px;font-size:14px;line-height:1.5;color:${SUAVE}">${texto}</p>
<p style="margin:0;font-size:24px;line-height:1.2;font-weight:800;color:${VERMELHO}">${reais(o.preco)}${o.pix ? ` <span style="font-size:13px;font-weight:700;color:${SUAVE}">no Pix</span>` : ''}</p>
<p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#166534"><strong>${abaixo}% abaixo</strong> da média de 30 dias (${reais(o.media)})</p>
<a href="${href}" style="font-size:14px;font-weight:700;color:${VERMELHO};text-decoration:none">Ver o preço de hoje &rarr;</a>`);
}

function cartaoGuia(g) {
  const href = url(`/blog/${g.slug}/`, 'guia');
  return coluna(`<a href="${href}"><img src="${IMG}/guias/${g.slug}.jpg" width="252" alt="${esc(g.titulo)}" style="display:block;width:100%;height:auto;border:0;border-radius:10px"></a>
<p style="margin:12px 0 4px;font-size:16px;line-height:1.35;font-weight:800"><a href="${href}" style="color:${TEXTO};text-decoration:none">${g.titulo}</a></p>
<p style="margin:0;font-size:14px;line-height:1.5;color:${SUAVE}">${g.desc}</p>`);
}

const semana = ([quando, titulo, texto, links], i) => `<tr>
  <td width="92" valign="top" style="padding:16px 14px 16px 0;${i ? `border-top:1px solid ${BORDA};` : ''}font-family:${FONTE};font-size:14px;line-height:1.5;font-weight:800;color:${VERMELHO}">${quando}</td>
  <td valign="top" style="padding:16px 0;${i ? `border-top:1px solid ${BORDA};` : ''}font-family:${FONTE}">
    <p style="margin:0 0 4px;font-size:17px;line-height:1.35;font-weight:800;color:${TEXTO}">${titulo}</p>
    <p style="margin:0 0 6px;font-size:15px;line-height:1.55;color:${SUAVE}">${texto}</p>
    <p style="margin:0;font-size:14px;line-height:1.6">${links.map(([h, r]) => `<a href="${url(h, 'plano')}" style="color:${VERMELHO};font-weight:700;text-decoration:none">${r} &rarr;</a>`).join(' &nbsp; ')}</p>
  </td>
</tr>`;

// --------------------------------------------------------------------------- e-mail
const baixou = Object.entries(BAIXOU).map(([id, t]) => [produto(id), t]);
for (const [o] of baixou) if (!o.media || o.preco > o.media * 0.93) console.warn(`AVISO: ${o.id} não está 7% abaixo da média de 30 dias (${o.preco} x ${o.media}). Troque o produto.`);
const conferido = baixou.map(([o]) => o.precoEm).sort()[0].split('-').reverse().join('/');

const corpo = [
  `<p style="margin:0 0 14px;font-size:17px">Oi! Todo janeiro muita gente promete voltar a tocar, e em fevereiro o instrumento já virou cabide. Quase nunca é falta de talento, é falta de um plano pequeno o bastante para caber no dia.</p>`,
  p('Então fiz um: <strong>4 semanas, 15 minutos por dia</strong>, usando só coisa grátis do site. Foi pensado no violão, mas serve para guitarra, cavaquinho e ukulele.', 'margin-bottom:22px'),
  h2('O plano de 4 semanas', 'margin-bottom:4px'),
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${SEMANAS.map(semana).join('\n')}</table>`,
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">${botao(url('/ferramentas/', 'botao-ferramentas'), 'Abrir as ferramentas grátis', { margem: '12px auto 0', alinhar: 'center' })}</td></tr></table>`,
  divisor,
  h2('O que baixou depois do Natal', 'margin-bottom:6px'),
  p('Comparei o preço de hoje com a média dos últimos 30 dias. Estes quatro caíram mesmo:', `font-size:15px;color:${SUAVE};margin-bottom:20px`),
  grade2(baixou.map(([o, t]) => cartaoProduto(o, t))),
  p(`Preços conferidos no Mercado Livre em ${conferido}. Eles mudam rápido, então confira o valor no anúncio antes de comprar.`, `font-size:13px;color:${SUAVE};margin:0`),
  divisor,
  h2('Vai comprar o primeiro instrumento?', 'margin-bottom:16px'),
  grade2(GUIAS.map(cartaoGuia)),
  divisor,
  h2('Prefere ter um professor?', 'margin-bottom:6px'),
  p('Separei cursos e e-books com nota 4,5 ou mais dos alunos, de violão a produção musical. Os baratinhos começam em R$ 40.', `font-size:15px;color:${SUAVE};margin-bottom:14px`),
  `<div>${[['/cursos/violao/', 'Violão'], ['/cursos/guitarra/', 'Guitarra'], ['/cursos/piano-e-teclado/', 'Piano e teclado'], ['/cursos/canto/', 'Canto'], ['/cursos/cavaquinho/', 'Cavaquinho'], ['/ebooks/', 'E-books']].map(([h, r]) => pilula(url(h, 'cursos'), r)).join('\n')}</div>`,
  divisor,
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#141416" style="border-radius:12px;padding:26px 24px;font-family:${FONTE}">
  <p style="margin:0 0 8px;font-size:20px;line-height:1.3;font-weight:800;color:#ffffff">O que você quer tocar em 2027?</p>
  <p style="margin:0;font-size:15px;line-height:1.6;color:#d4d4d8">Responda este e-mail com o instrumento e a música. Leio todas as respostas, e as dúvidas mais comuns viram guia no site.</p>
</td></tr></table>`,
  p(`Conhece alguém que ganhou um instrumento no Natal? Encaminhe este e-mail. Para receber os próximos, é só se inscrever em <a href="${url('/', 'encaminhado')}" style="color:${VERMELHO};font-weight:700;text-decoration:none">sonarmusical.com.br</a>.`, `font-size:15px;color:${SUAVE};margin:22px 0 0`),
  divisor,
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
  <td width="64" valign="middle" style="padding-right:14px"><img src="${IMG}/assinatura-igor.png" width="64" height="64" alt="Igor Anholeto" style="display:block;border:0;border-radius:50%"></td>
  <td valign="middle" style="font-family:${FONTE};font-size:15px;line-height:1.5;color:${TEXTO}">Feliz 2027 e bom som!<br><strong>Igor Anholeto</strong><br><span style="color:${SUAVE};font-size:14px">Sonar Musical</span></td>
</tr></table>`,
].join('\n');

const rodape = rodapeBase(true).replace('Os links para o Mercado Livre nos nossos guias são de afiliado', 'Os links para o Mercado Livre e para os cursos nas nossas páginas são de afiliado');
const html = layout({ preheader: PREHEADER, corpo, rodape }).replace(
  /(<tr><td bgcolor="#ffffff" style="padding:36px)/,
  `<tr><td bgcolor="#141416" style="line-height:0"><img src="${IMG}/ano-novo-2027.png" width="600" alt="2027, o ano de tocar de verdade" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>
    $1`,
);

mkdirSync('covers-src/_emails', { recursive: true });
writeFileSync('covers-src/_emails/ano-novo-2027.html', html);
// Prévia local: as imagens novas ainda podem não estar no ar.
writeFileSync('covers-src/_emails/ano-novo-2027-local.html', html.replaceAll(`${IMG}/`, '../../public/images/email/'));
console.log(`Prévia: covers-src/_emails/ano-novo-2027.html (${(html.length / 1024).toFixed(0)} KB), preços de ${conferido}`);
for (const [o] of baixou) console.log(`  baixou ${o.id}: ${o.preco} (média ${o.media})`);

if (process.argv.includes('--brevo')) {
  const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
  const chave = process.env.BREVO_API_KEY || env.match(/^\s*BREVO_API_KEY\s*=\s*(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
  if (!chave) throw new Error('BREVO_API_KEY não encontrada');
  const api = async (metodo, caminho, corpoReq) => {
    const r = await fetch(`https://api.brevo.com/v3${caminho}`, {
      method: metodo,
      headers: { 'api-key': chave, accept: 'application/json', ...(corpoReq ? { 'content-type': 'application/json' } : {}) },
      body: corpoReq ? JSON.stringify(corpoReq) : undefined,
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`Brevo ${metodo} ${caminho}: ${r.status} ${t.slice(0, 300)}`);
    return t ? JSON.parse(t) : {};
  };
  const { lists = [] } = await api('GET', '/contacts/lists?limit=50&offset=0');
  const testes = lists.find((l) => l.name === LISTA_TESTES);
  if (!testes) throw new Error(`Lista "${LISTA_TESTES}" não existe no Brevo: crie e ponha nela os contatos de teste.`);
  const dados = {
    name: NOME,
    subject: ASSUNTO,
    previewText: PREHEADER,
    sender: { name: 'Sonar Musical', email: 'oi@sonarmusical.com.br' },
    replyTo: 'oi@sonarmusical.com.br',
    htmlContent: html,
    recipients: { listIds: [LISTA], exclusionListIds: [testes.id] },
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
