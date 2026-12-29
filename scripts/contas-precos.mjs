// Contas de preço do texto dos posts (lógica em lib/contas-preco.mjs, registro em
// src/data/contas-precos.json). O lint barra post com "R$ X a mais/a menos" sem conta.
//   node scripts/contas-precos.mjs [slug ...]         lista as diferenças sem conta, com os
//                                                     produtos do post e o preço de cada um
//   node scripts/contas-precos.mjs --registrar arq    grava contas; uma por linha, no formato
//                                                     slug|linha|número no texto|conta
//     yamaha-p-45-e-bom|58|940|yamaha-p-145 - yamaha-p-45
//     melhor-piano-digital|206|2511|yamaha-p-45-piano-digital + suporte-x + akg-k52
//     melhor-triangulo|44|39|triangulo-phx-25cm           (preço de um produto só)
//     violao-barato-e-bom|80|100|livre                    (estimativa, sem conta)
//   Depois rode node scripts/sincronizar-precos-texto.mjs --aplicar para acertar os números.
import fs from 'node:fs';
import { lerCatalogo, idsDoPost } from './lib/precos-texto.mjs';
import { ARQUIVO, lerContas, semConta, regexDaFrase, termosDaConta } from './lib/contas-preco.mjs';

const BLOG = 'src/data/blog';
const cat = lerCatalogo();
const contas = lerContas();
const ler = (slug) => fs.readFileSync(`${BLOG}/${slug}.mdx`, 'utf8').replace(/\r\n/g, '\n');

// Menor trecho em volta do número que aparece uma vez só no post.
function extrairFrase(texto, linha, valor) {
  const l = texto.split('\n')[linha - 1] ?? '';
  const num = String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const m = l.match(new RegExp(`R\\$ ${num.replace(/\./g, '\\.')}(?!\\d|[.,]\\d)`));
  if (!m) return null;
  const esq = l.slice(0, m.index).split(/(?<=\s)/);
  const dir = l.slice(m.index + m[0].length).split(/(?=\s)/);
  for (let n = 3; n <= 40; n++) {
    for (const [e, d] of [[n, Math.min(3, n)], [n, n]]) {
      const frase = `${esq.slice(-e).join('')}R$ #${dir.slice(0, d).join('')}`.trim();
      const re = regexDaFrase(frase);
      const casos = [...texto.matchAll(re)];
      if (casos.length === 1 && Number(casos[0].groups.n.replace(/\D/g, '')) === Number(valor)) return frase;
    }
  }
  return null;
}

const i = process.argv.indexOf('--registrar');
if (i > 0) {
  let novas = 0;
  const erros = [];
  for (const bruta of fs.readFileSync(process.argv[i + 1], 'utf8').split(/\r?\n/)) {
    if (!bruta.trim() || bruta.startsWith('#')) continue;
    const [slug, linha, valor, conta] = bruta.split('|').map((s) => s.trim());
    const texto = fs.existsSync(`${BLOG}/${slug}.mdx`) ? ler(slug) : null;
    if (texto == null) {
      erros.push(`post não existe: ${bruta}`);
      continue;
    }
    const ruins = conta === 'livre' ? [] : termosDaConta(conta).filter((t) => t.id && !cat.has(t.id));
    const frase = extrairFrase(texto, Number(linha), Number(valor));
    if (ruins.length || !frase) {
      erros.push(`${ruins.length ? `fora do catálogo: ${ruins.map((t) => t.id).join(', ')}` : 'número não encontrado na linha'}: ${bruta}`);
      continue;
    }
    contas[slug] = [...(contas[slug] ?? []).filter((c) => c.frase !== frase), { frase, conta }];
    novas++;
  }
  // Um registro por linha, em ordem alfabética, para o diff ficar legível.
  const corpo = Object.keys(contas).sort().map((s) => `  ${JSON.stringify(s)}: [\n${contas[s].map((c) => `    { "frase": ${JSON.stringify(c.frase)}, "conta": ${JSON.stringify(c.conta)} }`).join(',\n')}\n  ]`);
  fs.writeFileSync(ARQUIVO, `{\n${corpo.join(',\n')}\n}\n`);
  for (const e of erros) console.log(`ERRO ${e}`);
  console.log(`${novas} contas registradas em ${ARQUIVO}${erros.length ? `, ${erros.length} com erro` : ''}.`);
  process.exitCode = erros.length ? 1 : 0;
} else {
  const slugs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  let total = 0;
  for (const f of fs.readdirSync(BLOG).filter((f) => f.endsWith('.mdx'))) {
    const slug = f.replace(/\.mdx$/, '');
    if (slugs.length && !slugs.includes(slug)) continue;
    const texto = ler(slug);
    const faltam = semConta(texto, contas[slug]);
    if (!faltam.length) continue;
    total += faltam.length;
    console.log(`\n${slug}\n  produtos: ${idsDoPost(texto).filter((id) => cat.has(id)).map((id) => `${id}=${Math.round(cat.get(id).preco)}`).join(' ')}`);
    for (const x of faltam) console.log(`  ${slug}|${x.linha}|${x.valor}|   ${x.frase.slice(0, 220)}`);
  }
  console.log(`\n${total} diferenças sem conta registrada.`);
}
