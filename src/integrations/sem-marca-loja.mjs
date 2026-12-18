// Tira o nome do Mercado Livre do texto das páginas de destino dos anúncios do
// Google Ads (lista em src/data/ads-landing.json). O link dos botões não muda:
// só o texto visível, os títulos, os aria-label/title/alt, as metas e o JSON-LD.
// Os outros scripts e o CSS ficam intactos.
//
// Roda no astro:build:done, sobre o HTML pronto em dist/. Também dá para rodar
// à mão num arquivo: node src/integrations/sem-marca-loja.mjs arquivo.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ML = 'Mercado\\s+Livre';

// Ordem importa: as frases específicas antes das genéricas.
const TROCAS = [
  [new RegExp(`Ver no ${ML}`, 'g'), 'Ver oferta'],
  [new RegExp(`Nota no (?:${ML}|ML)\\b`, 'g'), 'Nota dos compradores'],
  [new RegExp(`links de afiliado do ${ML} e da Amazon`, 'g'), 'links de afiliado de lojas parceiras'],
  [new RegExp(`links de afiliado do ${ML}`, 'g'), 'links de afiliado'],
  [new RegExp(`levam ao ${ML}`, 'g'), 'levam à loja'],
  [new RegExp(`avaliações no ${ML}`, 'g'), 'avaliações de compradores'],
  [new RegExp(`compradores do ${ML}`, 'g'), 'compradores'],
  [new RegExp(`mesma loja do ${ML}`, 'g'), 'mesma loja'],
  [new RegExp(`(mais vendid[oa]s?|mais avaliad[oa]s?) (?:no|do) ${ML}`, 'g'), '$1'],
  [new RegExp(`anúncios do ${ML}`, 'g'), 'anúncios da loja'],
  [new RegExp(`O ${ML} mostra`, 'g'), 'A loja mostra'],
  [new RegExp(`\\bno ${ML}`, 'g'), 'na loja'],
  [new RegExp(`\\bNo ${ML}`, 'g'), 'Na loja'],
  [new RegExp(`\\bdo ${ML}`, 'g'), 'da loja'],
  [new RegExp(`\\bao ${ML}`, 'g'), 'à loja'],
  [new RegExp(`\\bpelo ${ML}`, 'g'), 'pela loja'],
  [new RegExp(`\\bO ${ML}`, 'g'), 'A loja'],
  [new RegExp(`\\bo ${ML}`, 'g'), 'a loja'],
  [new RegExp(ML, 'g'), 'loja'],
  [/\bno ML\b/g, 'na loja'],
  [/\bdo ML\b/g, 'da loja'],
  [/\bML\b/g, 'loja'],
];

function trocar(texto) {
  let t = texto;
  for (const [re, por] of TROCAS) t = t.replace(re, por);
  return t;
}

/** Aplica as trocas no texto e em aria-label/title/alt, sem tocar em script/style nem em href. */
export function semMarcaLoja(html) {
  return html
    .split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/i)
    .map((parte, i) => {
      if (i % 2 === 1) {
        // JSON-LD: as trocas não mexem em aspas nem barras, então o JSON segue válido.
        return /^<script[^>]*application\/ld\+json/i.test(parte) ? trocar(parte) : parte;
      }
      return parte
        .split(/(<[^>]+>)/)
        .map((pedaco) => {
          if (!pedaco.startsWith('<')) return trocar(pedaco);
          return pedaco.replace(/\b(aria-label|title|alt|content)="([^"]*)"/g, (m, attr, val) =>
            attr === 'content' && !/Mercado\s+Livre/.test(val) ? m : `${attr}="${trocar(val)}"`,
          );
        })
        .join('');
    })
    .join('');
}

export default function semMarcaLojaIntegration() {
  return {
    name: 'sem-marca-loja',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        const lista = JSON.parse(fs.readFileSync(new URL('../data/ads-landing.json', import.meta.url), 'utf8')).paginas;
        let feitas = 0;
        for (const rota of lista) {
          const arq = path.join(raiz, rota, 'index.html');
          if (!fs.existsSync(arq)) {
            logger.warn(`página de anúncio não gerada: ${rota}`);
            continue;
          }
          const antes = fs.readFileSync(arq, 'utf8');
          const depois = semMarcaLoja(antes);
          if (depois !== antes) fs.writeFileSync(arq, depois);
          feitas++;
        }
        logger.info(`${feitas} páginas de anúncio sem o nome da loja`);
      },
    },
  };
}

// Uso à mão: node src/integrations/sem-marca-loja.mjs entrada.html [saida.html]
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [, , entrada, saida] = process.argv;
  const out = semMarcaLoja(fs.readFileSync(entrada, 'utf8'));
  if (saida) fs.writeFileSync(saida, out);
  else process.stdout.write(out);
}
