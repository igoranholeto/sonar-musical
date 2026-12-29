// Fonte externa de um fato, escrita colada nele nos textos de src/data/bandas-historia/:
//   "Nightmare estreou em primeiro lugar nos EUA. [[Billboard|https://www.billboard.com/...]]"
const MARCA = /\s*\[\[([^\]|]+)\|(https?:\/\/[^\]\s]+)\]\]/g;

const escapar = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Só o texto, para schema, meta e quiz. */
export const semFonte = (texto: string) => texto.replace(MARCA, '');

/** HTML do texto com cada fonte virando um link pequeno logo depois do fato. */
export function comFonte(texto: string): string {
  let html = '';
  let fim = 0;
  for (const m of texto.matchAll(MARCA)) {
    html += escapar(texto.slice(fim, m.index));
    html += ` <a class="fonte" href="${escapar(m[2])}" target="_blank" rel="noopener"><span class="sr-only">Fonte: </span>${escapar(m[1])}<span class="sr-only"> (abre em outra aba)</span></a>`;
    fim = m.index + m[0].length;
  }
  return html + escapar(texto.slice(fim));
}
