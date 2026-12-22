// Links de afiliado da Amazon.com.br (Programa de Associados, tag sonarmusical-20).
// O produto do catálogo pode ter `amazon` no JSON: um ASIN (10 caracteres, página do
// produto), um texto de busca (página de resultados da Amazon com a tag; a comissão
// vale para o que a pessoa comprar nas 24 h seguintes) ou "nao" (sem botão). Livros sem o
// campo ganham uma busca curta automática por título e sobrenome do autor.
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

/** Partes do nome que a Amazon não acha (sobrenomes compostos e iniciais ficam de fora). */
const SUFIXO_NOME = /^(filho|júnior|junior|neto|sobrinho)$/i;

/**
 * Busca de livro curta: título principal (sem "Livro", parênteses, subtítulo depois de
 * dois-pontos, volume, opus ou parte) e o sobrenome do primeiro autor. Com o título e o
 * nome inteiros a Amazon costuma voltar "nenhum resultado".
 */
export function buscaLivro(nome: string): string {
  const semPrefixo = nome.replace(/^(Kit\s+livros?|Livro)\s+/i, '').replace(/\s*\([^)]*\)/g, '');
  const [tituloBruto, autorBruto = ''] = semPrefixo.split(/,\s+de\s+/i);
  const titulo = tituloBruto
    .replace(/:.*$/, '')
    .replace(/\s+vol\.?\s*\d+(\s+e\s+\d+)?/gi, '')
    .replace(/\s+op\.?\s*\d+/gi, '')
    .replace(/\s+\d+[ªº]\s+parte/gi, '')
    .replace(/\s+partes?\s+\d+(\s+e\s+\d+)?/gi, '');
  const nomes = autorBruto.split(/\s+e\s+/)[0].split(/\s+/).filter((t) => t && !/^\p{L}\.$/u.test(t));
  let sobrenome = nomes.at(-1) ?? '';
  if (nomes.length > 1 && SUFIXO_NOME.test(sobrenome)) sobrenome = `${nomes.at(-2)} ${sobrenome}`;
  // Sem autor, a editora entre parênteses ("(Usborne)", "(DK)") ajuda a achar o livro certo.
  if (!sobrenome) sobrenome = nome.match(/\(([^),]+)\)\s*$/)?.[1] ?? '';
  return `${titulo} ${sobrenome}`.replace(/\s+/g, ' ').trim();
}

/**
 * Marcas que a Amazon.com.br vende de fato. A busca automática dos produtos sem anúncio no
 * ML só sai para elas: marca pequena ou exclusiva do ML (Voik, Gope, Jair, Zaidan's,
 * kalimbas genéricas...) dava "nenhum resultado". Grafia como no nome do catálogo.
 */
const MARCAS_AMAZON = [
  'Akai', 'Alesis', 'Arturia', 'Audient', 'Audio-Technica', 'Behringer', 'Blackstar', 'Boss',
  'Casio', 'Caline', 'D\'Addario', 'Electro-Harmonix', 'Elixir', 'Epiphone', 'Ernie Ball',
  'Fender', 'Fishman', 'Focusrite', 'Giannini', 'Gibson', 'Hercules', 'Hotone', 'Ibanez',
  'Joyo', 'JBL', 'Kala', 'Korg', 'Line 6', 'M-Vave', 'Marshall', 'Mooer', 'Native Instruments',
  'Neumann', 'Novation', 'Numark', 'Pioneer', 'PreSonus', 'Rode', 'Roland', 'Samson',
  'Seymour Duncan', 'Shure', 'Squier', 'Sennheiser', 'Tagima', 'Takamine', 'Taylor',
  'TC Electronic', 'Vox', 'Yamaha', 'Zoom',
];

const PALAVRA_SOLTA = /^(com|para|de|do|da|em|e|sem)$/i;

/**
 * Busca por marca e modelo: a marca conhecida e até 3 palavras depois dela (para antes de
 * "com", "para"...). Sem marca da lista, devolve vazio e o produto fica sem botão da Amazon.
 */
export function buscaProduto(nome: string): string {
  const limpo = nome.replace(/\s*\([^)]*\)/g, '').replace(/,.*$/, '').replace(/\s+cor\s+.*$/i, '').replace(/\s+/g, ' ').trim();
  const baixo = limpo.toLowerCase();
  for (const marca of MARCAS_AMAZON) {
    const i = baixo.search(new RegExp(`(^|\\s)${marca.toLowerCase().replace(/[.*+?^${}()|[\]\\-]/g, '\\$&')}(\\s|$)`));
    if (i < 0) continue;
    const resto = limpo.slice(i).trim().split(' ').slice(marca.split(' ').length);
    const modelo: string[] = [];
    for (const t of resto) {
      if (PALAVRA_SOLTA.test(t) || modelo.length === 3) break;
      modelo.push(t);
    }
    return modelo.length ? `${marca} ${modelo.join(' ')}` : '';
  }
  return '';
}

/**
 * Link da Amazon. O campo `amazon` do JSON manda: ASIN vira página do produto, texto vira
 * busca e "nao" tira o botão (para quando a busca deu vazia). Sem o campo, livro ganha a
 * busca curta (buscaLivro) e, com `semAnuncioML` (anúncio do ML pausado ou encerrado), o
 * produto de marca vendida na Amazon ganha a busca por marca e modelo. Quando o anúncio
 * volta a `ativo` (a Action de preços confere 3x por dia), sai essa busca automática.
 */
export function linkAmazon(campo: string | undefined, nome: string, categoria?: string, semAnuncioML = false): LinkAmazon | undefined {
  const manual = campo?.trim();
  if (manual && /^n[aã]o$/i.test(manual)) return undefined;
  const valor = manual || (categoria === 'livro' ? buscaLivro(nome) : semAnuncioML ? buscaProduto(nome) : '');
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
