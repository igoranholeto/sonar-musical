// Helpers da vertical de cursos e e-books da Hotmart (dados em src/data/infoprodutos.ts).
import { INFOPRODUTOS, type Infoproduto } from '../data/infoprodutos';
import { cursoInstrumentoPorTema, type CursoInstrumento } from '../data/cursos-instrumentos';

/** Hub /cursos/<slug>/ do tema do curso ou e-book. */
export const hubDoInfoproduto = (p: Infoproduto): CursoInstrumento | undefined => cursoInstrumentoPorTema(p.tema);

/** Página própria do curso ou e-book: /cursos/<hub>/<id>/. */
export const urlInfoproduto = (p: Infoproduto): string | undefined => {
  const hub = hubDoInfoproduto(p);
  return hub ? `/cursos/${hub.slug}/${p.id}/` : undefined;
};

/** Hotlink com a origem do clique (?src=), que aparece no relatório de vendas da Hotmart. */
export const comOrigem = (link: string, origem: string): string => `${link}${link.includes('?') ? '&' : '?'}src=${origem}`;

export const notaBR = (n: number): string => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Nota ponderada pelo volume (média bayesiana com 30 avaliações de peso 4,6): 5,0 com 10 avaliações não passa 4,9 com 1.500. */
export const notaPonderada = (p: Infoproduto): number => (p.nota * p.avaliacoes + 4.6 * 30) / (p.avaliacoes + 30);

/** Itens do tema: cursos antes dos e-books, cada grupo pelo número de avaliações. */
export const itensDoTema = (tema: string): Infoproduto[] =>
  INFOPRODUTOS.filter((p) => p.tema === tema).sort((a, b) =>
    a.tipo === b.tipo ? b.avaliacoes - a.avaliacoes : a.tipo === 'curso' ? -1 : 1,
  );

/** Slug do hub de cursos que o texto linka (o primeiro /cursos/<slug>/ encontrado). */
export const hubLinkadoNoTexto = (texto: string): CursoInstrumento | undefined => {
  const m = texto.match(/\/cursos\/([a-z-]+)\//);
  if (!m) return undefined;
  return INFOPRODUTOS_HUBS.get(m[1]);
};

const INFOPRODUTOS_HUBS = new Map(
  [...new Set(INFOPRODUTOS.map((p) => p.tema))]
    .map((t) => cursoInstrumentoPorTema(t))
    .filter((c): c is CursoInstrumento => !!c)
    .map((c) => [c.slug, c]),
);
