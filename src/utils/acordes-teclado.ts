// Monta um acorde de teclado a partir da cifra: teclas (0 = Dó da 1ª oitava, até 23) e o nome
// das notas com a grafia certa (Mi bemol em Cm, e não Ré sustenido). Usado no componente
// AcordesTeclado e no PDF para imprimir.
const LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const PT = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'];
const ACID: Record<string, string> = { '-2': ' dobrado bemol', '-1': ' bemol', '0': '', '1': ' sustenido', '2': ' dobrado sustenido' };

/** Sufixo da cifra -> nome e [grau (0 = tônica, 2 = terça...), semitons]. */
const TIPOS: Record<string, { nome: string; notas: [number, number][] }> = {
  '': { nome: 'maior', notas: [[0, 0], [2, 4], [4, 7]] },
  m: { nome: 'menor', notas: [[0, 0], [2, 3], [4, 7]] },
  '7': { nome: 'com sétima', notas: [[0, 0], [2, 4], [4, 7], [6, 10]] },
  m7: { nome: 'menor com sétima', notas: [[0, 0], [2, 3], [4, 7], [6, 10]] },
  '7M': { nome: 'com sétima maior', notas: [[0, 0], [2, 4], [4, 7], [6, 11]] },
  sus4: { nome: 'com quarta', notas: [[0, 0], [3, 5], [4, 7]] },
  dim: { nome: 'diminuto', notas: [[0, 0], [2, 3], [4, 6]] },
};

export interface AcordeTeclado {
  cifra: string;
  nome: string;
  notas: string[];
  teclas: number[];
}

/** Aceita inversão pelo baixo: "C/E" põe o Mi embaixo. `oitava: 1` desenha uma oitava acima. */
export function montarAcorde(cifra: string, oitava = 0): AcordeTeclado {
  const m = cifra.match(/^([A-G])([#b]?)(m7|7M|sus4|dim|m|7)?(?:\/([A-G][#b]?))?$/);
  if (!m) throw new Error(`Cifra de teclado não reconhecida: ${cifra}`);
  const [, letra, acid, tipo = '', baixo] = m;
  const li = LETRAS.indexOf(letra);
  const raiz = SEMI[li] + (acid === '#' ? 1 : acid === 'b' ? -1 : 0);
  let itens = TIPOS[tipo].notas.map(([grau, semi]) => {
    const l = (li + grau) % 7;
    const altura = raiz + semi;
    const natural = SEMI[l] + 12 * Math.floor((li + grau) / 7);
    const dif = altura - natural;
    return { nome: PT[l] + ACID[String(dif)], sigla: LETRAS[l] + (dif === 1 ? '#' : dif === -1 ? 'b' : ''), altura };
  });
  if (baixo) {
    const i = itens.findIndex((n) => n.sigla === baixo);
    if (i < 0) throw new Error(`O baixo de ${cifra} não faz parte do acorde`);
    itens = [...itens.slice(i), ...itens.slice(0, i).map((n) => ({ ...n, altura: n.altura + 12 }))];
  }
  const nomeRaiz = PT[li] + (acid === '#' ? ' sustenido' : acid === 'b' ? ' bemol' : '');
  return { cifra, nome: `${nomeRaiz} ${TIPOS[tipo].nome}`, notas: itens.map((n) => n.nome), teclas: itens.map((n) => n.altura + 12 * oitava) };
}
