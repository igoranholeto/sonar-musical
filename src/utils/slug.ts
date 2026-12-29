import { instrumentoDaCategoriaBlog } from '../data/instrumentos';

const COMBINING_DIACRITICS = new RegExp('[̀-ͯ]', 'g');

export function normalizeSearch(text: string): string {
  return text.normalize('NFD').replace(COMBINING_DIACRITICS, '').toLowerCase();
}

export function slugifyCategory(category: string): string {
  return normalizeSearch(category).replace(/\s+/g, '-');
}

/** Página da categoria do blog: as de instrumento (Guitarras, Violões...) moram em /guitarras/ etc. */
export function hrefCategoria(category: string): string {
  const hub = instrumentoDaCategoriaBlog(category);
  return hub ? `/${hub.slug}/` : `/categoria/${slugifyCategory(category)}/`;
}
