// Contas de preço escritas no texto dos posts: diferenças ("cerca de R$ 940 a menos que o
// P-145") e totais de kit ("R$ 2.511"). O número continua escrito no texto (o FAQ, o
// llms-full.txt e a busca leem o texto puro), mas a conta fica registrada em
// src/data/contas-precos.json e é refeita com os preços do catálogo a cada atualização
// (precos-texto.mjs chama aplicarContas; a Action precos-ml.yml roda 3 vezes por dia).
//
// Registro, por post:
//   "yamaha-p-45-e-bom": [
//     { "frase": "Custa cerca de R$ # a menos que o P-145", "conta": "yamaha-p-145 - yamaha-p-45" }
//   ]
// - frase: pedaço do texto, com # no lugar do número da conta. Os outros preços e as datas da
//   frase casam com qualquer valor, porque a rotina também os atualiza.
// - conta: ids do catálogo com " + " e " - " (e "2*id"), ou um valor fixo ("id + 40").
//   Um id sozinho é o preço do produto, útil quando o texto o chama por um apelido que a rotina não reconhece.
//   "livre" quer dizer que não há conta: é estimativa ou preço de algo fora do catálogo.
//
// Diferença que zerou ou trocou de sinal ("a menos" virou "a mais") não tem conserto só no
// número: o texto fica como está e a frase vai para revisão (viradas).
import fs from 'node:fs';

export const ARQUIVO = 'src/data/contas-precos.json';
export const lerContas = () => (fs.existsSync(ARQUIVO) ? JSON.parse(fs.readFileSync(ARQUIVO, 'utf8')) : {});

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NUM = '\\d{1,3}(?:\\.\\d{3})*';
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const valor = (s) => Number(s.replace(/\D/g, ''));

// "R$ 940 a menos", "R$ 100 mais barato", "R$ 60 de diferença". "de R$ 400 a mais de R$ 5 mil"
// é faixa de preço, não diferença.
export const DIFERENCA = new RegExp(`R\\$\\s?(${NUM})(?:\\*\\*|</strong>)?\\s+(a mais(?!\\s+de\\s+(?:\\*\\*)?R\\$)|a menos(?!\\s+de\\s+(?:\\*\\*)?R\\$)|mais barat\\p{L}*|mais car\\p{L}*|de diferença)`, 'giu');
// As outras formas de dizer a mesma coisa: "a diferença de R$ 225", "economiza R$ 310",
// "R$ 600 acima da MG-400".
const APROX = '(?:cerca de |uns |quase |mais de |em torno de )?(?:\\*\\*)?';
const OUTRAS_DIFERENCAS = [
  new RegExp(`(?:diferença(?: hoje)?(?: é)? de|economiza\\p{L}*|economia de) ${APROX}R\\$\\s?(${NUM})(?!\\d|[.,]\\d)`, 'giu'),
  new RegExp(`R\\$\\s?(${NUM})(?:\\*\\*)?\\s+(?:acima|abaixo) d(?:[eoa]s?|um|uma)(?!\\p{L})`, 'giu'),
];
const DATA_COMPLETA = /\b\d{2}\/\d{2}\/\d{4}\b/;

export function regexDaFrase(frase) {
  const fonte = frase
    .split(/(R\$\s?#|R\$\s?\d[\d.]*\d|R\$\s?\d|\b\d{2}\/\d{2}\/\d{4}\b|(?<![\p{L}\p{N}\-/.,])\d[\d.,]*\d(?![\p{L}\p{N}\-/]))/u)
    .map((p) => {
      if (/^R\$\s?#$/.test(p)) return `R\\$\\s?(?<n>${NUM})(?!\\d|[.,]\\d)`;
      if (/^R\$/.test(p)) return `R\\$\\s?${NUM}`;
      // Nota e número de avaliações ("4,9 em 1.053") também mudam com o tempo.
      if (/^\d[\d.,]*\d$/.test(p)) return '\\d[\\d.,]*\\d';
      if (DATA_COMPLETA.test(p)) return '\\d{2}/\\d{2}/\\d{4}';
      return esc(p).replace(/\s+/g, '\\s+');
    })
    .join('');
  return new RegExp(fonte, 'gd');
}

// "a - b + 2*c" -> [{ id: 'a', x: 1 }, { id: 'b', x: -1 }, { id: 'c', x: 2 }]
export function termosDaConta(conta) {
  const out = [];
  let sinal = 1;
  for (const t of conta.trim().split(/\s+/)) {
    if (t === '+' || t === '-') {
      sinal = t === '+' ? 1 : -1;
      continue;
    }
    if (/^\d+$/.test(t)) {
      out.push({ fixo: Number(t), x: sinal });
      continue;
    }
    const m = t.match(/^(?:(\d+)\*)?([a-z0-9][a-z0-9-]*)$/);
    if (!m) throw new Error(`conta inválida: "${conta}"`);
    out.push({ id: m[2], x: sinal * Number(m[1] ?? 1) });
  }
  return out;
}

export function calcular(conta, cat) {
  let total = 0;
  let maior = 0;
  for (const { id, x, fixo } of termosDaConta(conta)) {
    if (fixo) {
      total += x * fixo;
      continue;
    }
    const p = cat.get(id);
    if (!(p?.preco > 0)) return null;
    total += x * Math.round(p.preco);
    maior = Math.max(maior, Math.round(p.preco));
  }
  return { total, maior, diferenca: / - /.test(conta) };
}

// Número da diferença do jeito que o texto fala: redondo ("cerca de R$ 940") ou exato.
const passo = (n) => (n < 100 ? 5 : n < 1000 ? 10 : n < 5000 ? 50 : 100);
function escrever(total, antes, atual) {
  const s = passo(total);
  if (/\bquase\s*(?:\*\*|<strong>)?$/i.test(antes)) return Math.ceil(total / s) * s;
  if (/\bmais de\s*(?:\*\*|<strong>)?$/i.test(antes)) return Math.floor(total / s) * s;
  const redondo = atual % 5 === 0 || /\b(?:cerca de|uns|umas|em torno de|perto de|aproximadamente)\s*(?:\*\*|<strong>)?$/i.test(antes);
  return redondo ? Math.round(total / s) * s : total;
}

// Refaz as contas de um post. Devolve o texto novo e o que mudou.
export function aplicarContas(texto, contas, cat, passa = () => true, hoje = '') {
  const trocas = [];
  const viradas = [];
  let novo = texto;
  for (const { frase, conta } of contas ?? []) {
    if (conta === 'livre') continue;
    const c = calcular(conta, cat);
    if (!c || !termosDaConta(conta).some((t) => t.id && passa(t.id))) continue;
    // Do fim para o começo, para as posições continuarem valendo depois de cada troca.
    for (const m of [...novo.matchAll(regexDaFrase(frase))].reverse()) {
      const [ini, fim] = m.indices.groups.n;
      const atual = valor(m.groups.n);
      const linha = novo.slice(0, ini).split('\n').length;
      let certo = c.total;
      if (c.diferenca) {
        // Preços praticamente iguais também derrubam a frase: "R$ 10 a menos" não é argumento.
        if (c.total < Math.max(5, c.maior * 0.01)) {
          viradas.push({ linha, frase: m[0], conta, total: c.total });
          continue;
        }
        if (Math.abs(atual - c.total) <= Math.max(5, c.total * 0.05)) continue;
        const antes = novo.slice(Math.max(0, ini - 40), ini).replace(/R\$\s?$/, '');
        certo = escrever(c.total, antes, atual);
      } else if (/ \+ /.test(conta) && atual % 10 === 0 && /\b(?:cerca de|uns|em torno de|perto de)\s*(?:\*\*|<strong>)?R\$\s?$/i.test(novo.slice(Math.max(0, ini - 40), ini))) {
        // Total falado por alto ("em torno de R$ 1.370") continua redondo.
        certo = Math.round(c.total / 10) * 10;
      }
      if (certo === atual) continue;
      // "Preço no Mercado Livre em 09/12/2026: R$ 1.850": a data anda junto com o preço.
      const inicio = novo.slice(0, ini).replace(/(em )\d{2}\/\d{2}\/\d{4}(:\s*R\$\s?)$/, (m, a, b) => (hoje ? a + hoje + b : m));
      novo = inicio + fmt(certo) + novo.slice(fim);
      trocas.push({ linha, de: atual, para: certo, conta, ids: termosDaConta(conta).filter((t) => t.id).map((t) => t.id) });
    }
  }
  return { texto: novo, trocas, viradas };
}

// Frase da diferença com data completa ("custava R$ 280 a mais em 22/11/2026") é registro
// do passado e não precisa de conta.
function fraseEm(l, pos) {
  const ini = Math.max(...['. ', '? ', '! ', '"', '; '].map((s) => l.lastIndexOf(s, pos)), -1) + 1;
  const fins = ['. ', '? ', '! ', '."', '; '].map((s) => l.indexOf(s, pos)).filter((i) => i >= 0);
  return l.slice(ini, fins.length ? Math.min(...fins) + 1 : l.length);
}

// Diferenças do post que não têm conta registrada.
export function semConta(texto, contas) {
  const cobertos = new Set();
  for (const { frase } of contas ?? []) for (const m of texto.matchAll(regexDaFrase(frase))) cobertos.add(m.indices.groups.n[0]);
  const out = [];
  let base = 0;
  texto.split('\n').forEach((l, i) => {
    for (const m of [DIFERENCA, ...OUTRAS_DIFERENCAS].flatMap((re) => [...l.matchAll(re)])) {
      const pos = base + m.index + m[0].lastIndexOf(m[1]);
      const frase = fraseEm(l, m.index);
      if (!cobertos.has(pos) && !DATA_COMPLETA.test(frase)) out.push({ linha: i + 1, pos, valor: valor(m[1]), frase: frase.trim() });
    }
    base += l.length + 1;
  });
  return out;
}

// Posições dos números que têm conta (ou são livres): a troca comum de preços não mexe neles.
export function cobertosPorConta(texto, contas) {
  return (contas ?? []).flatMap(({ frase }) => [...texto.matchAll(regexDaFrase(frase))].map((m) => m.indices.groups.n));
}

// Problemas do registro: post, produto ou frase que não existe mais, e conta mal escrita.
// Não olha o valor: preço que mexe é trabalho da rotina, não motivo para barrar a publicação.
export function problemasDoRegistro(contas, cat, lerPost) {
  const out = [];
  for (const [slug, lista] of Object.entries(contas)) {
    const texto = lerPost(slug);
    if (texto == null) {
      out.push(`${slug}: post não existe`);
      continue;
    }
    for (const { frase, conta } of lista) {
      if ((frase.match(/R\$\s?#/g) ?? []).length !== 1) out.push(`${slug}: a frase precisa ter um "R$ #" só: "${frase}"`);
      else if (!regexDaFrase(frase).test(texto)) out.push(`${slug}: frase não encontrada no post: "${frase}"`);
      if (conta === 'livre') continue;
      try {
        for (const { id } of termosDaConta(conta)) if (id && !cat.has(id)) out.push(`${slug}: produto "${id}" não existe no catálogo`);
      } catch (e) {
        out.push(`${slug}: ${e.message}`);
      }
    }
  }
  return out;
}
