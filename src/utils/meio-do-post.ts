// Acha o subtítulo do post onde o card de curso entra sem cortar uma seção: depois do
// primeiro terço, porque boa parte dos leitores não chega ao fim da página. Na tela isso dá
// perto da metade, já que os desenhos ocupam altura e quase não têm texto.
const ALVO = 0.33;
const MINIMO = 0.2;
const MAXIMO = 0.7;

const semTags = (html: string) =>
  html.replace(/<(style|script|svg)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').length;

/**
 * Divide o HTML do post em duas partes, no começo de um h2 do próprio texto.
 * `slugs` são os ids dos h2 escritos no post: título dentro de componente não vale, senão o
 * card cairia dentro da caixa dele. Sem lugar bom, devolve null.
 */
export function dividirNoMeio(html: string, slugs: string[]): [string, string] | null {
  const total = semTags(html);
  const cortes = slugs.map((s) => html.indexOf(`<h2 id="${s}"`)).filter((i) => i > 0);
  const candidatos = cortes.slice(1).map((pos, i) => {
    // Média entre o texto lido e as seções passadas: só o texto erra em post cheio de desenho.
    const fracao = (semTags(html.slice(0, pos)) / total + (i + 1) / cortes.length) / 2;
    // Seção anterior com botão de compra: outro card colado nela disputa o mesmo clique.
    const temCompra = /meli\.la|amzn\.to/.test(html.slice(cortes[i], pos));
    return { pos, fracao, nota: Math.abs(fracao - ALVO) + (temCompra ? 0.15 : 0) };
  });
  const melhor = candidatos
    .filter((c) => c.fracao >= MINIMO && c.fracao <= MAXIMO)
    .sort((a, b) => a.nota - b.nota)[0];
  return melhor ? [html.slice(0, melhor.pos), html.slice(melhor.pos)] : null;
}

/** Post que ensina algo. Guia de compra fica de fora: ali o card tiraria clique do produto. */
export function ehPostDeAprendizado(id: string, categoria: string): boolean {
  // "curso-de-x-online" já mostra a lista de cursos no começo do texto.
  return !id.startsWith('curso-de-') && ['Dicas para Iniciantes', 'Técnica e Teoria', 'Tutoriais'].includes(categoria);
}
