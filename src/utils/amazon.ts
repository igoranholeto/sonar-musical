// Links de afiliado da Amazon.com.br (Programa de Associados, tag sonarmusical-20).
// O produto do catálogo pode ter `amazon` no JSON: um ASIN (10 caracteres, página do
// produto) ou um texto de busca (página de resultados da Amazon com a tag; a comissão
// vale para o que a pessoa comprar nas 24 h seguintes). Livros sem o campo ganham uma
// busca automática por título e autor.
// Regras do programa que valem aqui: nunca mostrar preço da Amazon (só a API deles pode
// fornecer preço), não usar estes links em e-mail, e manter a frase de divulgação
// (AVISO_AMAZON) perto dos links e nas páginas de política.

export const TAG_AMAZON = 'sonarmusical-20';

export const AVISO_AMAZON = 'Como Associado da Amazon, o Sonar ganha com compras qualificadas.';

/** Comissão da Amazon por categoria do catálogo (plano padrão, conferido em 09/12/2026). */
const TAXA_AMAZON: Record<string, number> = { livro: 0.1 };
const TAXA_AMAZON_PADRAO = 0.08;

const ASIN = /^[A-Z0-9]{10}$/;

export interface LinkAmazon {
  url: string;
  /** true = página do produto (ASIN conferido); false = resultados de busca. */
  produto: boolean;
}

/** Nome do livro sem "Livro ", sem parênteses e com ", de Autor" virando " Autor". */
function buscaLivro(nome: string): string {
  return nome
    .replace(/^Livro\s+/i, '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/,\s+de\s+/i, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Busca por marca e modelo: nome do catálogo sem parênteses, sem "cor ..." e sem o que vem depois da vírgula. */
export function buscaProduto(nome: string): string {
  return nome
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/,.*$/, '')
    .replace(/\s+cor\s+.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Link da Amazon. `semAnuncioML`: o anúncio do Mercado Livre está pausado ou encerrado; aí
 * todo produto ganha a busca por marca e modelo (sem tirar clique do ML, que não vende).
 * Quando o anúncio volta a `ativo` (a Action de preços confere 3x por dia), só fica o
 * link do campo `amazon` ou a busca dos livros, como antes.
 */
export function linkAmazon(campo: string | undefined, nome: string, categoria?: string, semAnuncioML = false): LinkAmazon | undefined {
  const valor = campo?.trim() || (categoria === 'livro' ? buscaLivro(nome) : semAnuncioML ? buscaProduto(nome) : '');
  if (!valor) return undefined;
  if (ASIN.test(valor)) return { url: `https://www.amazon.com.br/dp/${valor}?tag=${TAG_AMAZON}`, produto: true };
  const indice = categoria === 'livro' ? '&i=stripbooks' : '';
  return { url: `https://www.amazon.com.br/s?k=${encodeURIComponent(valor)}${indice}&tag=${TAG_AMAZON}`, produto: false };
}

/** Comissão estimada do clique para o GA, como no Mercado Livre (utils/comissao.ts). */
export function valorClique(preco: number | undefined, categoria?: string): number | undefined {
  if (!preco || !(preco > 0)) return undefined;
  const taxa = (categoria && TAXA_AMAZON[categoria]) || TAXA_AMAZON_PADRAO;
  return Math.round(preco * taxa * 100) / 100;
}

/** Página do Prime (bônus fixo por assinatura de teste, plano padrão: R$ 9). */
export const LINK_PRIME = `https://www.amazon.com.br/amazonprime?tag=${TAG_AMAZON}`;

export const LINK_KINDLE_UNLIMITED = `https://www.amazon.com.br/kindleunlimited?tag=${TAG_AMAZON}`;
