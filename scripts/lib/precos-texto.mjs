// Leva o preço atual do catálogo (src/data/produtos) para o TEXTO dos posts.
//
// O CTA já mostra o preço do catálogo, mas o texto, as tabelas e o FAQ citam o preço do dia
// em que o post foi escrito. Quando o preço muda, o texto fica com o valor antigo. Este
// módulo troca, em cada post que cita o produto, os preços antigos dele (os valores do
// campo historico) pelo preço atual.
//
// Produtos de um post:
// - citados: têm CTA, barra de compra ou TopEscolhas no post;
// - mencionados: não têm CTA, mas o texto escreve o código do modelo (TD-02K, P-225, SX600)
//   e esse código é de um produto só do catálogo. O preço deles só é trocado logo depois do
//   código ("**P-225** (cerca de R$ 4.488)").
// Linhas de tabela (celulas) valem por si: o nome da 1ª célula casa com um produto só do
// catálogo e a célula de preço passa a ser o preço dele, mesmo sem CTA no post.
//
// Frase com data ("custava cerca de R$ 2.174 em 16/11/2026", "Em 16/11/2026 custava..."):
// se a frase tem uma data completa só e todos os preços dela são de produtos do post, os
// preços e a data andam juntos (a data vira a da consulta do catálogo). Frase com
// comparação no tempo ("caiu", "antes", "riscado", "hoje"), diferença ("R$ 500 a mais"),
// preço desconhecido ou mais de uma data fica como está e vai para revisão.
//
// Para não trocar o número errado:
// - o valor antigo só é trocado numa linha que cita o produto (modelo ou nome), ou, se o
//   valor não for redondo (ex.: R$ 1.899), em qualquer linha do post que cita o produto;
// - valores que também são preço (atual ou antigo) de OUTRO produto do mesmo post ficam
//   só são trocados quando o produto citado logo antes do preço, sem outro preço nem outro
//   nome em negrito no meio, é ele; os demais aparecem no relatório para revisão manual;
// - dentro do AfiliadoCTA o "Cerca de R$ ..." é sempre do produto daquele id;
// - limites de faixa ("até R$ 1.000", "abaixo de", "a partir de", "menos de", "mais de",
//   "acima de") e valores com centavos (R$ 92,99) não são tocados;
// - tabela com preço muito diferente do catálogo (mais de 25%) e que nunca foi preço do
//   produto vai para revisão: pode ser outra versão do produto.
// Preço colado ao nome do produto ("**P-145** (cerca de R$ 3.111)") que nunca esteve no
// historico também é trocado, até 25% de diferença: é post que nasceu com o preço errado ou
// de um horário que o catálogo não guardou. Acima disso vai para revisão.
// Diferenças em reais ("R$ 1.100 a mais que o P-45") e totais de kit são refeitos pela conta
// registrada em src/data/contas-precos.json (contas-preco.mjs).
// Se depois da troca todos os produtos do post estiverem com preço de hoje, a data de
// "preços conferidos/consultados no Mercado Livre em DD/MM/AAAA" também é atualizada.
//
// Uso pelos scripts: sincronizarPrecosTexto({ ids, aplicar }) devolve o relatório.
import fs from 'node:fs';
import path from 'node:path';
import { marcarAtualizado, precosCitados } from './data-atualizacao.mjs';
import { aplicarContas, cobertosPorConta, lerContas } from './contas-preco.mjs';

const CAT = 'src/data/produtos';
const BLOG = 'src/data/blog';

// Nomes que o texto usa e que não saem do nome do catálogo (id -> lista de termos).
const APELIDOS = {
  'kit-cavaquinho-giannini-cs14': ['Kit Giannini CS-14', 'kit Giannini CS-14'],
  'boss-tu-02-afinador-clip': ['TU-02'],
  'boss-tu-3-afinador-cromatico': ['TU-3'],
  'epiphone-les-paul-standard-50s': ['Les Paul Standard', "'50s", '50s'],
  'fender-player-ii-stratocaster': ['Player II'],
  'squier-affinity-stratocaster': ['Affinity'],
  'squier-affinity-stratocaster-preta': ['Affinity'],
  'jackson-dinky-minion-js1x': ['JS1X', 'Minion'],
  'jackson-js22-dinky': ['JS22'],
  'gretsch-electromatic': ['Electromatic', 'G5622'],
  'strinberg-flying-v': ['FVS450', 'Flying V'],
  'strinberg-sts100-stratocaster': ['STS100'],
  'giannini-start-n-14': ['N-14', 'N14'],
  'michael-go-play-vm15ny': ['Go Play', 'VM15NY'],
  'michael-galaxy-vm925dtc': ['Galaxy', 'VM925DTC'],
  'michael-gm385n': ['GM385', 'GM385N'],
  'yamaha-pacifica-012': ['Pacifica 012', 'PAC012'],
  'malibu-23s-concert': ['Malibu'],
  'shelby-su23m-concert': ['Shelby', 'SU23M'],
  'tagima-41k-soprano': ['41K'],
  'tagima-21k-soprano': ['21K'],
};

const MARCAS = /^(gibson|epiphone|fender|squier|tagima|strinberg|giannini|michael|yamaha|ibanez|jackson|cort|prs|gretsch|boss|eagle|takamine|taylor|crafter|rozini|memphis|condor|waldman|casio|roland|korg|vogga|kalani|kala|shelby|malibu|harmonics|vivace|alesis|donner|voik|snark|korg|d'addario|bertô)$/i;

export const fmtPreco = (n) => 'R$ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const hojeISO = () =>new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const dataBR = (iso) => iso.split('-').reverse().join('/');
const isoDe = (br) => br.split('/').reverse().join('-');
const inclui = (l, t) => l.toLowerCase().includes(t.toLowerCase());
const valorDe = (s) => Number(s.replace(/\D/g, ''));

export function lerCatalogo() {
  const cat = new Map();
  for (const f of fs.readdirSync(CAT).filter((f) => f.endsWith('.json'))) {
    cat.set(f.replace(/\.json$/, ''), JSON.parse(fs.readFileSync(path.join(CAT, f), 'utf8')));
  }
  return cat;
}

// Termos que identificam o produto numa linha: nome, nome sem a marca e códigos de modelo.
function termos(id, p) {
  const nome = String(p.nome ?? '').replace(/\(.*?\)/g, '').trim();
  const palavras = nome.split(/\s+/).filter(Boolean);
  const semMarca = palavras.filter((w, i) => !(i === 0 && MARCAS.test(w))).join(' ');
  // Década ("60s", "'50s") é linha de várias marcas, não código de modelo.
  const codigos = palavras.filter((w) => /\d/.test(w) && w.replace(/\W/g, '').length >= 3 && !/^\W*\d0s\W*$/i.test(w));
  return [...new Set([nome, semMarca, ...codigos, ...(APELIDOS[id] ?? [])].filter((t) => t && t.length >= 3))];
}

// Nome curto do texto: o começo do nome do catálogo, sem o tipo de instrumento, até onde ele
// já é único ("Cajón Wittler Custom Pro elétrico (51 cm)" vira "Wittler Custom Pro").
const TIPO = /^(?:kit|par|jogo|capa|bag|estojo|suporte|suportes|estante|corda|cordas|encordoamento|pedal|pedaleira|violão|viola|violino|guitarra|baixo|baixolão|contrabaixo|cavaquinho|ukulele|banjo|bandolim|teclado|piano|digital|controlador|controladora|bateria|eletrônica|infantil|baqueta|baquetas|pandeiro|pandeirola|cajón|cajon|triângulo|zabumba|gaita|flauta|doce|microfone|mic|fone|monitor|mesa|caixa|amplificador|cubo|interface|afinador|metrônomo|capotraste|slide|saxofone|sax|trompete|clarinete|acordeon|sanfona|kalimba|berimbau|de|da|do|para|com|\d+)$/i;
let curtos = null;
function nomesCurtos(cat) {
  if (curtos) return curtos;
  const limpos = [...cat].map(([id, p]) => {
    const ws = String(p.nome ?? '').replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
    while (ws.length > 2 && TIPO.test(ws[0])) ws.shift();
    return [id, ws, ` ${ws.join(' ').toLowerCase()} `];
  });
  curtos = new Map();
  for (const [id, ws] of limpos) {
    for (let n = 2; n <= ws.length; n++) {
      const c = ws.slice(0, n).join(' ').replace(/[,;:]$/, '');
      if (TIPO.test(ws[n - 1]) && !/\d/.test(ws[n - 1])) continue;
      if (limpos.some(([o, , nome]) => o !== id && nome.includes(` ${c.toLowerCase()} `))) continue;
      curtos.set(id, [...(curtos.get(id) ?? []), c]);
    }
  }
  return curtos;
}

// Código de modelo: uma palavra só, com letra e número (TD-02K, P-225, SX600, C40II).
const codigosDe = (id, p) => termos(id, p).filter((t) => !/\s/.test(t) && /\d/.test(t) && /[a-z]/i.test(t)).map((t) => t.toLowerCase());
// Palavras do texto, com hífen e apóstrofo dentro da palavra (TD-07DMK, '50s).
const tokens = (s) => new Set(s.toLowerCase().split(/[^\p{L}\p{N}'-]+/u).map((t) => t.replace(/^[-']+|[-']+$/g, '')).filter(Boolean));
// Palavras sem acento nem pontuação, para casar o nome da linha da tabela com o catálogo.
const palavrasDe = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function indexar(cat) {
  const palavras = new Map();
  const primeiras = new Set();
  const porCodigo = new Map();
  for (const [id, p] of cat) {
    const ws = palavrasDe(p.nome);
    palavras.set(id, new Set(ws));
    if (ws[0]) primeiras.add(ws[0]);
    for (const c of codigosDe(id, p)) porCodigo.set(c, [...new Set([...(porCodigo.get(c) ?? []), id])]);
  }
  // Só código que é de um produto só (o mesmo modelo em duas cores fica de fora).
  const codigos = new Map();
  for (const [c, dono] of porCodigo) if (dono.length === 1) codigos.set(dono[0], [...(codigos.get(dono[0]) ?? []), c]);
  // Produto da linha de tabela: todas as palavras do nome estão no nome do catálogo, um
  // produto só casa, e o nome tem código de modelo ou duas palavras que não são marca nem
  // tipo (1ª palavra de algum nome do catálogo). "Memphis (Tagima)" é marca, não produto.
  const daLinha = (nome) => {
    const ws = palavrasDe(nome);
    if (!ws.length) return null;
    const cands = [...palavras].filter(([, set]) => ws.every((w) => set.has(w)));
    if (cands.length !== 1) return null;
    const proprias = ws.filter((w) => !primeiras.has(w));
    return ws.some((w) => /\d/.test(w) && /[a-z]/.test(w)) || proprias.length >= 2 ? cands[0][0] : null;
  };
  return { codigos, daLinha };
}

// Ids citados no post: CTA, barra de compra e TopEscolhas.
export function idsDoPost(texto) {
  return [...new Set([...texto.matchAll(/\bid(?:="|: ")([a-z0-9-]+)"/g)].map((m) => m[1]))];
}

const LIMITE = /(até|abaixo de|acima de|a partir de|menos de|mais de|faixa d(?:e|os)|oscila em torno de|entre|diferença(?: é)? de|economiza\w*|economia de)\s*(?:uns\s*|cerca de\s*)?(?:\*\*|<strong>)?$/i;
// Faixa ("R$ 900–1.400", "de R$ 1.800 a R$ 2.500"): é estimativa, não o preço do anúncio.
const FAIXA_ANTES = /(?:[–-]|\ba)\s*(?:R\$\s*)?$/;
const FAIXA_DEPOIS = /^\s*(?:[–-]\s*(?:R\$\s*)?\d|a\s+R\$)/;
// "R$ 440 a menos" é diferença entre dois produtos, mesmo que 440 já tenha sido preço de um.
const DIFERENCA_DEPOIS = /^(?:\*\*|<\/strong>)?\s+(?:a mais|a menos|mais barat|mais car|de diferença|(?:acima|abaixo) d)/i;
// Entre o nome do produto e o preço dele só há fecho de negrito, parêntese, "cerca de"...
const COLADO = /^["']?(?:\*\*|<\/strong>)?\]?(?:\([^)\s]*\))?(?:\*\*|<\/strong>)?\s*(?:[,:(]\s*)?(?:(?:que\s+)?(?:custa|sai|fica|está|vale)\s+)?(?:hoje\s+)?(?:por\s+|em\s+)?(?:cerca de\s+|uns\s+)?(?:\*\*|<strong>)?$/i;
// Preço com data ou no passado ("Em 29/10 ela estava em R$ 870", "R$ 919 em 2 de novembro"):
// é registro histórico, fica como está e vai para revisão manual. Data com dois dígitos,
// para não confundir com tamanho de instrumento (3/4, 7/8).
const DATA = /\b(?:0[1-9]|[12]\d|3[01])\/(?:0[1-9]|1[0-2])\b|\b\d{1,2}º? de (?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/i;
const PASSADO = /\b(?:estava|esteve|custava|custavam|custou|saía|saíam|era de|chegou a|caiu|subiu|antes|ocupava|anúncio anterior)\b/i;
// "Preço no Mercado Livre em 06/11/2026: R$ 1.899": troca o preço e a data juntos.
const PRECO_DATADO = /(em )(\d{2}\/\d{2}\/\d{4})(:\s*)$/;
// Frase com data completa: só anda se não for comparação no tempo nem diferença de preço.
const DATA_COMPLETA = /\b(?:0[1-9]|[12]\d|3[01])\/(?:0[1-9]|1[0-2])\/20\d{2}\b/g;
const TEM_DATA_COMPLETA = new RegExp(DATA_COMPLETA.source);
const FRASE_FIXA = /(?<![\p{L}\p{N}])(?:hoje|agora|atualmente|caiu|subiu|baixou|chegou a|antes|riscad[oa]|desconto|promoç\p{L}*|diferença|a mais|a menos|mais barat\p{L}*|mais car\p{L}*|economiz\p{L}*)(?![\p{L}\p{N}])/iu;
const FIM_FRASE = /"|[.!?;](?=\s|$)/g;
// Rodapé da consulta ("Preços consultados no Mercado Livre em 19/11/2026", "Preços de
// 18/11/2026."): não faz do preço vizinho um registro histórico, e a data avança sozinha.
const RODAPE = /((?:conferidos?|consultados?) no Mercado Livre em |[Pp]reços (?:de|do Mercado Livre em) )(\d{2}\/\d{2}\/\d{4})/g;
const semRodape = (s) => s.replace(RODAPE, '');
const PRECO = /R\$\s?(\d{1,3}(?:\.\d{3})*)(?!\d|[.,]\d|\s+mil\b)/g;
// Valor que identifica o produto sozinho (não é número redondo nem preço pequeno genérico).
const distintivo = (v) => v >= 100 && v % 50 !== 0;

// "Cerca de R$ 750" nos destaques do CTA (sem data, diferença nem faixa ao lado).
const PRECO_NO_CTA = /([Cc]erca de )R\$ (\d{1,3}(?:\.\d{3})*)(?!\d|[.,]\d)(?!\s+(?:a mais|a menos|mais |acima|abaixo|ou |e |a R\$|cada|por |em |no ))/g;
// Entre o nome do produto e o preço dele não pode haver outro preço nem outro nome em negrito.
const OUTRO_NOME = /R\$|\*\*(?!\s*(?:R\$|cerca|nota|\d|[,.;:)(]|\s|$))/i;

function frases(l) {
  const out = [];
  let ini = 0;
  for (const m of l.matchAll(FIM_FRASE)) {
    if (m.index > ini) out.push([ini, m.index]);
    ini = m.index + m[0].length;
  }
  if (l.length > ini) out.push([ini, l.length]);
  return out;
}

// antigos: { id: [preços] } que já não estão no historico (o mesmo dia sobrescreve a entrada).
export function sincronizarPrecosTexto({ ids = null, posts = null, aplicar = false, hoje = hojeISO(), antigos = {} } = {}) {
  const cat = lerCatalogo();
  const ind = indexar(cat);
  const filtro = ids ? new Set(ids) : null;
  const passa = (id) => !filtro || filtro.has(id);
  const contas = lerContas();
  const relatorio = { fixos: [], trocas: [], ambiguos: [], faltando: [], datas: [], viradas: [], registros: 0, arquivos: [] };
  const arquivos = fs.readdirSync(BLOG).filter((f) => /\.mdx$/.test(f) && (!posts || posts.includes(f.replace(/\.mdx$/, ''))));

  // Valores (atuais e antigos) de cada produto, para achar ambiguidade. Atual inclui o
  // preço no cartão, que o texto às vezes cita ao lado do preço no Pix.
  const valoresCache = new Map();
  const valoresDe = (id) => {
    if (!valoresCache.has(id)) {
      const p = cat.get(id);
      valoresCache.set(id, new Set([p.preco, ...(p.historico ?? []).map((h) => h.preco), ...(antigos[id] ?? [])].filter((v) => v > 0).map(Math.round)));
    }
    return valoresCache.get(id);
  };
  const atuaisDe = (id) => new Set([cat.get(id).preco, cat.get(id).anuncio?.cartao].filter((v) => v > 0).map(Math.round));
  const termosCache = new Map();
  const termosDe = (o) => termosCache.get(o) ?? termosCache.set(o, [...new Set([...termos(o, cat.get(o)), ...(nomesCurtos(cat).get(o) ?? [])])]).get(o);

  for (const f of arquivos) {
    const file = path.join(BLOG, f);
    const original = fs.readFileSync(file, 'utf8');
    const slug = f.replace(/\.mdx$/, '');
    const citados = idsDoPost(original).filter((id) => cat.has(id));
    const tokensPost = tokens(original);
    const mencionados = [...ind.codigos].filter(([id, cs]) => !citados.includes(id) && cs.some((c) => tokensPost.has(c))).map(([id]) => id);
    const doPost = [...citados, ...mencionados];
    const alvo = citados.filter(passa);
    // Linha cita o produto: nome ou código para os citados; só o código para os mencionados.
    const cita = (id, texto) => (citados.includes(id) ? termosDe(id).some((t) => inclui(texto, t)) : (ind.codigos.get(id) ?? []).some((c) => tokens(texto).has(c)));
    const mudancas = new Map(); // `${id}|${de}` -> { id, de, para }
    const anota = (id, de) => mudancas.set(`${id}|${de}`, { id, de, para: Math.round(cat.get(id).preco) });

    let mudou = false;

    // Preço fixo no CTA (preco="A partir de R$ ...") sobrescreve o catálogo: sai, para a
    // caixa de compra mostrar o preço atual.
    const semFixo = original.replace(/<AfiliadoCTA\b[\s\S]*?\/>/g, (bloco) => {
      const id = bloco.match(/\bid="([^"]+)"/)?.[1];
      if (!alvo.includes(id) || !/\bpreco="/.test(bloco)) return bloco;
      relatorio.fixos.push(`${slug} [${id}] ${bloco.match(/\bpreco="([^"]*)"/)[1]} -> ${fmtPreco(cat.get(id).preco)} do catálogo`);
      mudou = true;
      return bloco.replace(/\s*\bpreco="[^"]*"/, '');
    });

    // Destaques do CTA: o preço é do produto do id, mesmo que outro produto do post já tenha
    // custado o mesmo. Anúncio fora do ar guarda o último preço e fica como está.
    const semVelhos = semFixo.replace(/<AfiliadoCTA\b[\s\S]*?\/>/g, (bloco) => {
      const id = bloco.match(/\bid="([^"]+)"/)?.[1];
      const p = cat.get(id);
      if (!alvo.includes(id) || !(p.preco > 0) || (p.anuncio && p.anuncio.status !== 'ativo')) return bloco;
      return bloco.replace(PRECO_NO_CTA, (m, a, v) => {
        const de = valorDe(v);
        if (atuaisDe(id).has(de)) return m;
        relatorio.trocas.push(`${slug} CTA [${id}] ${fmtPreco(de)} -> ${fmtPreco(p.preco)}`);
        anota(id, de);
        mudou = true;
        return a + fmtPreco(p.preco);
      });
    });

    // Dono do preço: o último produto do post citado antes dele na linha.
    const nomeAntes = (l, pos) => {
      let melhor = null;
      const antes = l.slice(0, pos).toLowerCase();
      for (const o of doPost) {
        for (const t of citados.includes(o) ? termosDe(o) : (ind.codigos.get(o) ?? [])) {
          const k = antes.lastIndexOf(t.toLowerCase());
          if (k < 0) continue;
          const fim = k + t.length;
          if (/[\p{L}\p{N}]/u.test(antes[fim] ?? '') || /[\p{L}\p{N}]/u.test(antes[k - 1] ?? '')) continue;
          if (!melhor || fim > melhor.fim || (fim === melhor.fim && t.length > melhor.tam)) melhor = { ids: new Set([o]), fim, tam: t.length };
          else if (fim === melhor.fim && t.length === melhor.tam) melhor.ids.add(o);
        }
      }
      if (!melhor || melhor.ids.size !== 1 || pos - melhor.fim > 200) return null;
      // O fecho do próprio negrito ("**P-225** (cerca de") não conta como outro nome.
      const meio = l.slice(melhor.fim, pos).replace(/^[^*]{0,40}\*\*/, '');
      return OUTRO_NOME.test(meio) ? null : { id: [...melhor.ids][0], fim: melhor.fim };
    };
    const donoAntes = (l, pos) => nomeAntes(l, pos)?.id ?? null;
    // Preço atual de algum produto do post: o número está certo, não é caso de revisão.
    const eAtual = (v) => doPost.some((o) => atuaisDe(o).has(v));

    // Dono da seção: o produto do título ("### 2. Cajon X") ou, se o título não diz, o único
    // botão de compra do trecho até o título seguinte. Desempata o preço sem nome por perto.
    // Botão da seção, quando ela tem um só.
    const botao = [];
    const donosDaSecao = (ls) => {
      const donos = new Array(ls.length).fill(null);
      let ini = 0;
      const fecha = (fim) => {
        const titulo = /^#{2,4}\s/.test(ls[ini] ?? '') ? ls[ini] : '';
        const noTitulo = citados.filter((id) => titulo && termosDe(id).some((x) => inclui(titulo, x)));
        const botoes = [...new Set([...ls.slice(ini, fim).join('\n').matchAll(/<AfiliadoCTA\b[^>]*?\bid="([^"]+)"/g)].map((m) => m[1]))];
        const soUm = titulo && botoes.length === 1 ? botoes[0] : null;
        const dono = noTitulo.length === 1 ? noTitulo[0] : !noTitulo.length || noTitulo.includes(soUm) ? soUm : null;
        for (let k = ini; k < fim; k++) {
          donos[k] = dono;
          botao[k] = soUm;
        }
      };
      ls.forEach((l, i) => {
        if (i && /^(?:#{2,4}\s|<FAQ\b|<ComparativoProdutos\b|<TopEscolhas\b)/.test(l)) {
          fecha(i);
          ini = i;
        }
      });
      fecha(ls.length);
      return donos;
    };
    // Análise de um produto só ("X é bom?"): o preço solto é do produto analisado.
    const analisado = original.match(/^reviewedName:\s*"?(.+?)"?\s*$/m)?.[1];
    const principal = (analisado && citados.find((id) => termosDe(id).some((x) => inclui(analisado, x)))) || null;
    // Preço sem nome por perto: vale o dono da seção (ou o produto analisado), desde que a
    // frase não cite outro produto do post antes dele.
    const donoDoTrecho = (l, i, pos) => {
      const id = secao[i] ?? principal;
      if (!id) return null;
      const [fa] = frases(l).find(([a, b]) => pos >= a && pos < b) ?? [0];
      const antes = l.slice(fa, pos);
      return doPost.some((o) => o !== id && cita(o, antes)) || /^\s*(?:\||\{ celulas)/.test(l) ? null : id;
    };
    let secao = [];

    // Linhas com o fim de linha original de cada uma (há arquivos com CRLF e LF misturados).
    const partes = semVelhos.split(/(\r?\n)/);
    let linhas = partes.filter((_, i) => i % 2 === 0);
    const quebras = partes.filter((_, i) => i % 2 === 1);

    secao = donosDaSecao(linhas);
    // Número com conta registrada não entra na troca comum: quem acerta é o passo 5. A marca
    // (caractere invisível no lugar do "R") sai antes dele.
    if (contas[slug]) {
      let junto = linhas.join('\n');
      for (const [ini] of cobertosPorConta(junto, contas[slug])) {
        const r = junto.lastIndexOf('R$', ini);
        junto = `${junto.slice(0, r)}\u0001${junto.slice(r + 1)}`;
      }
      linhas = junto.split('\n');
    }

    // 0. Ficha do produto ("- Preço no Mercado Livre em 09/12/2026: R$ 1.850"): o preço é o do
    // botão da seção, mesmo que o número escrito nunca tenha passado pelo catálogo.
    linhas = linhas.map((l, i) => {
      const m = l.match(/^(\s*[-*]\s+Preço no Mercado Livre em )\d{2}\/\d{2}\/\d{4}(:\s*)R\$ (\d{1,3}(?:\.\d{3})*)(?!\d|[.,]\d)/);
      const p = m && botao[i] && passa(botao[i]) ? cat.get(botao[i]) : null;
      const v = m && valorDe(m[3]);
      if (!(p?.preco > 0) || (p.anuncio && p.anuncio.status !== 'ativo') || atuaisDe(botao[i]).has(v)) return l;
      relatorio.trocas.push(`${slug}:${i + 1} [${botao[i]}] R$ ${m[3]} -> ${fmtPreco(p.preco)} (ficha da seção)`);
      anota(botao[i], v);
      mudou = true;
      return `${m[1]}${dataBR(hoje)}${m[2]}${fmtPreco(p.preco)}${l.slice(m[0].length)}`;
    });

    // 1. Frases com data completa: preço e data andam juntos quando a frase é só registro
    // da consulta ("custava cerca de R$ 2.174 em 16/11/2026").
    linhas = linhas.map((l, i) => {
      if (!/R\$/.test(l) || !TEM_DATA_COMPLETA.test(l)) return l;
      let out = l;
      for (const [a, b] of frases(l).reverse()) {
        const s = l.slice(a, b);
        const datas = s.match(DATA_COMPLETA);
        if (datas?.length !== 1 || DATA.test(s.replace(datas[0], '')) || FRASE_FIXA.test(s)) continue;
        const plano = [];
        let ok = true;
        for (const m of s.matchAll(PRECO)) {
          const antes = s.slice(0, m.index);
          if (LIMITE.test(antes) || FAIXA_ANTES.test(antes) || FAIXA_DEPOIS.test(s.slice(m.index + m[0].length))) { ok = false; break; }
          const v = valorDe(m[1]);
          const donos = doPost.filter((id) => (valoresDe(id).has(v) || atuaisDe(id).has(v)) && (cita(id, l) || (citados.includes(id) && distintivo(v))));
          // Mais de um candidato (ou nenhum): decide o nome colado ao preço.
          const nome = donos.length === 1 ? null : nomeAntes(l, a + m.index);
          const dono = donos.length === 1 ? donos[0] : nome && (valoresDe(nome.id).has(v) || COLADO.test(l.slice(nome.fim, a + m.index))) ? nome.id : null;
          const atual = dono && Math.round(cat.get(dono).preco);
          if (!dono || (!valoresDe(dono).has(v) && Math.abs(v - atual) / atual > 0.25)) { ok = false; break; }
          plano.push({ m, v, id: dono, velho: !atuaisDe(dono).has(v) });
        }
        const trocar = plano.filter((x) => x.velho);
        if (!ok || !trocar.length || !trocar.every((x) => passa(x.id))) continue;
        const consulta = [...new Set(plano.map((x) => cat.get(x.id).precoEm ?? ''))].sort()[0];
        if (!consulta) continue;
        const nova = dataBR(consulta > hoje ? hoje : consulta);
        if (isoDe(nova) <= isoDe(datas[0])) continue;
        let ns = s;
        for (const x of [...trocar].reverse()) {
          const novo = fmtPreco(cat.get(x.id).preco);
          ns = ns.slice(0, x.m.index) + novo + ns.slice(x.m.index + x.m[0].length);
          relatorio.trocas.push(`${slug}:${i + 1} [${x.id}] ${fmtPreco(x.v)} -> ${novo} (frase de ${datas[0]} -> ${nova})`);
          anota(x.id, x.v);
        }
        out = out.slice(0, a) + ns.replace(datas[0], nova) + out.slice(b);
        mudou = true;
      }
      return out;
    });

    // 2. Preços antigos de cada produto, linha a linha.
    for (const id of [...alvo, ...mencionados.filter(passa)]) {
      const menc = !citados.includes(id);
      const p = cat.get(id);
      const atual = Math.round(p.preco);
      const novo = fmtPreco(atual);
      // Preço no cartão também é atual: não vira "velho" só por estar no histórico.
      const velhos = [...valoresDe(id)].filter((v) => !atuaisDe(id).has(v));
      for (const v of velhos) {
        const outro = doPost.find((o) => o !== id && valoresDe(o).has(v));
        const velho = fmtPreco(v);
        const re = new RegExp(`${esc(velho)}(?![\\d.,]\\d|\\d)`, 'g');
        linhas = linhas.map((l, i) => {
          if (!l.includes(velho)) return l;
          const citaProduto = cita(id, l);
          if (menc && !citaProduto) return l;
          // Os destaques do CTA já saíram certos lá em cima, pelo id do próprio botão.
          if (/^\s*destaques=\{/.test(l)) return l;
          // O valor é o preço de hoje de outro produto que a linha também cita: já está certo.
          if (doPost.some((o) => o !== id && atuaisDe(o).has(v) && cita(o, l))) return l;
          if (!outro && !citaProduto && !distintivo(v)) return l;
          // Linha de tabela (uma linha = um produto) que nomeia outro produto do post e não
          // este: o valor era erro daquela linha (já houve Epiphone com o preço da Squier).
          // Fica para revisão. Em prosa não vale: o texto cita produtos por apelido curto
          // ("Debut", "Afterglow") e a regra virava falso alarme.
          const linhaTabela = /celulas:\s*\[/.test(l) || /^\s*\|/.test(l);
          if (!outro && !citaProduto && linhaTabela && citados.some((o) => o !== id && termosDe(o).some((t) => inclui(l, t)))) {
            relatorio.ambiguos.push(`${slug}:${i + 1} ${velho} de ${id} está numa linha de outro produto (atual ${novo})`);
            return l;
          }
          let datado = false;
          let n = l.replace(re, (m, pos) => {
            const antes = l.slice(0, pos);
            const depois = l.slice(pos + m.length);
            if (LIMITE.test(antes) || FAIXA_ANTES.test(antes) || FAIXA_DEPOIS.test(depois) || DIFERENCA_DEPOIS.test(depois)) return m;
            if (/\bentre\s+R\$\s*[\d.]+\s+e\s*$/i.test(antes) || (/\bentre\s*$/i.test(antes) && /^\s+e\s+R\$/.test(depois))) return m;
            // Registro com data ("Em 03/12/2026, a A custava X e a B, cerca de Y").
            const [fa, fb] = frases(l).find(([a, b]) => pos >= a && pos < b) ?? [0, l.length];
            const frase = semRodape(l.slice(fa, fb));
            if (DATA.test(frase) && PASSADO.test(frase)) {
              relatorio.registros++;
              return m;
            }
            const datadoAqui = PRECO_DATADO.test(antes);
            if (!datadoAqui && (DATA.test(semRodape(antes).slice(-60)) || DATA.test(semRodape(depois).slice(0, 40)) || PASSADO.test(antes.slice(-40)))) {
              relatorio.registros++;
              return m;
            }
            const dono = donoAntes(l, pos) ?? (donoDoTrecho(l, i, pos) === id ? id : null);
            if (dono !== id && (outro || dono)) {
              if (!eAtual(v)) relatorio.ambiguos.push(`${slug}:${i + 1} ${velho} pode ser de ${[id, dono ?? outro].sort().join(' ou de ')} (preço logo depois de ${dono ?? 'nenhum produto'})`);
              return m;
            }
            // Preço redondo ou baixo (R$ 27, R$ 550) se repete em produtos diferentes: citar o
            // produto na linha não basta, o preço tem de ser dele pelo nome ou pela seção.
            if (!dono && !distintivo(v)) {
              if (!eAtual(v)) relatorio.ambiguos.push(`${slug}:${i + 1} ${velho} já foi preço de ${id} (atual ${novo}), mas o texto não diz de quem é`);
              return m;
            }
            // Produto sem CTA: só o preço escrito logo depois do código dele.
            if (menc) {
              const cauda = antes.slice(-45).toLowerCase();
              const ultimo = Math.max(...ind.codigos.get(id).map((c) => {
                const k = cauda.lastIndexOf(c);
                return k >= 0 && !/[\p{L}\p{N}]/u.test(cauda[k + c.length] ?? '') ? k : -1;
              }));
              if (ultimo < 0 || /R\$/.test(cauda.slice(ultimo))) return m;
            }
            if (datadoAqui) datado = true;
            return novo;
          });
          if (datado) n = n.replace(new RegExp(`(em )\\d{2}/\\d{2}/\\d{4}(:\\s*${esc(novo)})`, 'g'), `$1${dataBR(hoje)}$2`);
          if (n !== l) {
            relatorio.trocas.push(`${slug}:${i + 1} [${id}] ${velho} -> ${novo}`);
            anota(id, v);
            mudou = true;
          }
          return n;
        });
      }
    }

    // 3. Tabelas: a linha cujo nome é de um produto só do catálogo leva o preço dele, com ou
    // sem CTA no post. Linha com data ou com mais de um preço fica como está.
    linhas = linhas.map((l, i) => {
      const m = l.match(/celulas:\s*\[(.*)\]/);
      if (!m || DATA.test(l)) return l;
      const cells = [...m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]);
      const precos = cells.map((c, k) => (k > 0 && /^R\$ [\d.]+$/.test(c) ? k : -1)).filter((k) => k > 0);
      if (precos.length !== 1) return l;
      const id = ind.daLinha(cells[0]);
      if (!id || !passa(id)) return l;
      const atual = Math.round(cat.get(id).preco);
      const v = valorDe(cells[precos[0]]);
      if (v === atual) return l;
      if (!valoresDe(id).has(v) && Math.abs(v - atual) / atual > 0.25) {
        relatorio.ambiguos.push(`${slug}:${i + 1} tabela "${cells[0]}" cita ${fmtPreco(v)} e o catálogo diz ${fmtPreco(atual)} [${id}]`);
        return l;
      }
      const velho = `"${cells[precos[0]]}"`;
      const pos = l.lastIndexOf(velho);
      relatorio.trocas.push(`${slug}:${i + 1} [${id}] tabela ${fmtPreco(v)} -> ${fmtPreco(atual)}`);
      anota(id, v);
      mudou = true;
      return l.slice(0, pos) + `"${fmtPreco(atual)}"` + l.slice(pos + velho.length);
    });

    // 3b. Tabela comparativa com um produto por coluna: a linha "Preço" segue a ordem das colunas.
    let colunas = null;
    linhas = linhas.map((l, i) => {
      const c = l.match(/^\s*colunas=\{\[(.*)\]\}/);
      if (c) colunas = [...c[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]);
      const m = l.match(/celulas:\s*\[\s*"Preço[^"]*",(.*)\]/);
      if (!m || !colunas || DATA.test(l)) return l;
      const cells = [...m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]);
      if (cells.length !== colunas.length - 1) return l;
      let pos = l.indexOf(m[1]);
      let out = l.slice(0, pos);
      cells.forEach((cell, k) => {
        const ini = l.indexOf(`"${cell}"`, pos);
        const coluna = colunas[k + 1];
        const nomeados = citados.filter((id) => codigosDe(id, cat.get(id)).some((x) => tokens(coluna).has(x)));
        const id = ind.daLinha(coluna) ?? (nomeados.length === 1 ? nomeados[0] : null);
        const p = id && cat.get(id);
        const v = cell.match(/^(?:[Cc]erca de )?R\$ ([\d.]+)$/)?.[1];
        let nova = cell;
        if (v && p?.preco > 0 && passa(id) && !atuaisDe(id).has(valorDe(v)) && (!p.anuncio || p.anuncio.status === 'ativo')) {
          const atual = Math.round(p.preco);
          if (valoresDe(id).has(valorDe(v)) || Math.abs(valorDe(v) - atual) / atual <= 0.25) {
            nova = cell.replace(/R\$ [\d.]+/, fmtPreco(atual));
            relatorio.trocas.push(`${slug}:${i + 1} [${id}] ${fmtPreco(valorDe(v))} -> ${fmtPreco(atual)} (coluna ${coluna})`);
            anota(id, valorDe(v));
            mudou = true;
          } else relatorio.ambiguos.push(`${slug}:${i + 1} ${fmtPreco(valorDe(v))} na coluna de ${id}, que no catálogo custa ${fmtPreco(atual)}`);
        }
        out += l.slice(pos, ini) + `"${nova}"`;
        pos = ini + cell.length + 2;
      });
      return out + l.slice(pos);
    });

    // 4. Preço colado ao nome que não está no histórico: a troca de cima só conhece os valores
    // que o catálogo já teve.
    linhas = linhas.map((l, i) => {
      if (!/R\$/.test(l) || /^\s*destaques=\{/.test(l)) return l;
      let out = l;
      for (const m of [...l.matchAll(PRECO)].reverse()) {
        const antes = l.slice(0, m.index);
        const depois = l.slice(m.index + m[0].length);
        if (FAIXA_DEPOIS.test(depois) || DIFERENCA_DEPOIS.test(depois)) continue;
        const nome = nomeAntes(l, m.index);
        if (!nome || !passa(nome.id) || !COLADO.test(l.slice(nome.fim, m.index))) continue;
        const p = cat.get(nome.id);
        const v = valorDe(m[1]);
        if (atuaisDe(nome.id).has(v) || !(p.preco > 0) || (p.anuncio && p.anuncio.status !== 'ativo')) continue;
        const [fa, fb] = frases(l).find(([a, b]) => m.index >= a && m.index < b) ?? [0, l.length];
        const frase = semRodape(l.slice(fa, fb));
        if (DATA.test(frase) || PASSADO.test(antes.slice(-40))) continue;
        const atual = Math.round(p.preco);
        if (Math.abs(v - atual) / atual > 0.25 && !valoresDe(nome.id).has(v)) {
          relatorio.ambiguos.push(`${slug}:${i + 1} ${fmtPreco(v)} logo depois de ${nome.id}, que no catálogo custa ${fmtPreco(atual)}`);
          continue;
        }
        out = out.slice(0, m.index) + fmtPreco(atual) + out.slice(m.index + m[0].length);
        relatorio.trocas.push(`${slug}:${i + 1} [${nome.id}] ${fmtPreco(v)} -> ${fmtPreco(atual)} (colado ao nome)`);
        anota(nome.id, v);
        mudou = true;
      }
      return out;
    });

    linhas = linhas.map((l) => l.replaceAll('\u0001', 'R'));

    // 5. Diferenças e totais de kit, pela conta registrada.
    if (contas[slug]) {
      const juntas = linhas.map((l, i) => l + (quebras[i] ?? '')).join('');
      const c = aplicarContas(juntas, contas[slug], cat, passa, dataBR(hoje));
      for (const x of c.trocas) {
        relatorio.trocas.push(`${slug}:${x.linha} conta ${fmtPreco(x.de)} -> ${fmtPreco(x.para)} (${x.conta})`);
        for (const id of x.ids) anota(id, x.de);
      }
      for (const x of c.viradas) relatorio.viradas.push(`${slug}:${x.linha} "${x.frase}" não vale mais: ${x.conta} = ${x.total < 0 ? '-' : ''}${fmtPreco(Math.abs(x.total))}`);
      if (c.trocas.length) {
        linhas = c.texto.split(/\r?\n/);
        mudou = true;
      }
    }

    // Data da consulta ("preços conferidos/consultados no Mercado Livre em DD/MM/AAAA"): passa
    // a ser a data do preço MAIS ANTIGO entre os produtos do post e os que mudaram no texto,
    // e só avança.
    if (mudou) {
      const datas = [...new Set([...citados, ...[...mudancas.values()].map((x) => x.id)])].map((id) => cat.get(id).precoEm).filter(Boolean).sort();
      const nova = datas[0] && dataBR(datas[0] > hoje ? hoje : datas[0]);
      if (nova) {
        linhas = linhas.map((l) => l.replace(RODAPE, (m, a, d) => {
          if (isoDe(d) >= isoDe(nova)) return m;
          relatorio.datas.push(`${slug}: ${d} -> ${nova}`);
          return a + nova;
        }));
      }
    }

    // Aviso que um passo seguinte resolveu (o preço já não está na linha) sai da lista.
    relatorio.ambiguos = relatorio.ambiguos.filter((a) => {
      const m = a.match(/^(\S+):(\d+) (?:tabela ".*" cita )?(R\$ [\d.]+)/);
      return !m || m[1] !== slug || new RegExp(`${esc(m[3])}(?![\\d.,]\\d|\\d)`).test(linhas[m[2] - 1] ?? '');
    });

    // "Qual o melhor violão até R$ 1.000?" respondido com um produto que passou do teto. Quando
    // a resposta já avisa ("oscila perto do teto"), está resolvido.
    linhas.forEach((l, i) => {
      const m = l.match(/question:\s*"Qual [^"]*até R\$ ([\d.]+)[^"]*"/) ?? null;
      const resposta = m && (l.includes('answer:') ? l.slice(l.indexOf('answer:')) : linhas[i + 1] ?? '');
      const p = resposta && resposta.match(/R\$ (\d{1,3}(?:\.\d{3})*)(?!\d|[.,]\d)/);
      if (p && valorDe(p[1]) > valorDe(m[1]) && !/\bteto\b|mas hoje/i.test(resposta)) relatorio.viradas.push(`${slug}:${i + 1} a pergunta diz até R$ ${m[1]} e a resposta indica um produto de ${p[0]}`);
    });

    // "Abaixo de R$ 3.000, a Hotone (cerca de R$ 3.217)": o produto passou do limite da frase.
    linhas.forEach((l, i) => {
      for (const [a, b] of frases(l)) {
        const s = l.slice(a, b);
        const m = s.match(/(?<!pouco )\b(?:abaixo|menos) de (?:\*\*|<strong>)?R\$ (\d{1,3}(?:\.\d{3})*)(?!\d|[.,]\d|\s+mil\b)/i);
        const p = m && s.slice(m.index + m[0].length).match(/(?:cerca de|por) (?:\*\*|<strong>)?R\$ (\d{1,3}(?:\.\d{3})*)(?!\d|[.,]\d|\s+mil\b)/);
        if (p && valorDe(p[1]) >= valorDe(m[1])) relatorio.viradas.push(`${slug}:${i + 1} a frase diz "${m[0]}" e o produto custa R$ ${p[1]}`);
      }
    });

    // O texto ainda cita um preço antigo do produto e não cita o atual: revisar à mão
    // (preço arredondado, valor ambíguo, linha sem o nome do produto...).
    const final = linhas.map((l, i) => l + (quebras[i] ?? '')).join('');
    let semContas = final;
    for (const [ini, fim] of cobertosPorConta(final, contas[slug])) semContas = semContas.slice(0, ini) + '#'.repeat(fim - ini) + semContas.slice(fim);
    for (const id of alvo) {
      const atual = fmtPreco(cat.get(id).preco);
      const antigos = [...valoresDe(id)].map(fmtPreco).filter((v) => v !== atual && v !== fmtPreco(cat.get(id).anuncio?.cartao ?? 0) && new RegExp(`${esc(v)}(?![\\d.,]\\d|\\d)`).test(semContas));
      if (antigos.length && !final.includes(atual)) relatorio.faltando.push(`${slug} [${id}] texto cita ${antigos.join(', ')} e não ${atual}`);
    }

    if (final !== original) {
      relatorio.arquivos.push(slug);
      // Um preço citado mudou: o conteúdo mudou, e o "Atualizado em" do post acompanha.
      // Só a data de consulta ou o preço fixo de um CTA, sem preço novo no texto, não conta.
      const gravar = precosCitados(final) !== precosCitados(original) ? marcarAtualizado(final, hoje) : final;
      if (aplicar) fs.writeFileSync(file, gravar);
    }
  }
  return relatorio;
}

export function imprimirRelatorio(r, aplicar) {
  for (const x of r.fixos) console.log(`  CTA     ${x}`);
  for (const t of r.trocas) console.log(`  troca   ${t}`);
  for (const d of r.datas) console.log(`  data    ${d}`);
  for (const v of r.viradas) console.log(`  VIROU   ${v}`);
  const revisar = [...new Set([...r.ambiguos, ...r.faltando])];
  for (const a of revisar) console.log(`  REVISAR ${a}`);
  if (r.viradas.length) console.log('\nVIROU: trocar o número não resolve, a frase deixou de ser verdade. Reescreva sem depender do preço do dia\n("na mesma faixa de preço", "oscila em torno do teto") e, se a conta sumir do texto, tire a linha de src/data/contas-precos.json.');
  if (revisar.length) console.log('\nREVISAR: a rotina não soube de quem é o preço. Corrija e registre o dono com node scripts/contas-precos.mjs --registrar (id sozinho na conta).');
  console.log(`\nPreços no texto: ${r.trocas.length} trocas e ${r.fixos.length} preços fixos de CTA removidos em ${r.arquivos.length} posts${aplicar ? '' : ' (simulação, use --aplicar)'}; ${r.viradas.length} contas que viraram e ${revisar.length} pontos para revisar à mão (${r.registros} preços com data ficaram como estão).`);
}
