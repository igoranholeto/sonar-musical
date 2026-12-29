// Textos e listas das páginas /black-friday/ (geral e por categoria), calculados no
// build a partir das ofertas do dia.
import { NOMES_CATEGORIA, ORDEM_CATEGORIAS, fmtData, reais, type Oferta } from './ofertas';
import { emBlackFriday, proximaBlackFriday, ultimaBlackFriday, type EdicaoBlackFriday } from './temporada';

/** Categoria só ganha página própria com produtos suficientes para uma vitrine. */
export const MIN_PRODUTOS_CATEGORIA = 5;

/** Categorias com página própria fora de /black-friday/ (não ganham /black-friday/<cat>/). */
export const PAGINA_PROPRIA: Record<string, string> = { livro: '/livros/' };

export function categoriasComPagina(todas: Map<string, Oferta>): string[] {
  const n = new Map<string, number>();
  for (const o of todas.values()) if (o.categoria) n.set(o.categoria, (n.get(o.categoria) ?? 0) + 1);
  return ORDEM_CATEGORIAS.filter((c) => !PAGINA_PROPRIA[c] && (n.get(c) ?? 0) >= MIN_PRODUTOS_CATEGORIA);
}

/** Guias que mais citam produtos do grupo (para "leia o guia antes de comprar"). */
export function guiasDoGrupo(ofertas: Oferta[], limite = 6) {
  const cont = new Map<string, { slug: string; titulo: string; n: number }>();
  for (const o of ofertas) {
    for (const p of o.posts) {
      const g = cont.get(p.slug) ?? { slug: p.slug, titulo: p.titulo, n: 0 };
      g.n++;
      cont.set(p.slug, g);
    }
  }
  return [...cont.values()].sort((a, b) => b.n - a.n).slice(0, limite);
}

// ---------------------------------------------------------------------------------------
// Balanço da última Black Friday, calculado do histórico de preço (um ponto por mudança).
// Compara o menor preço entre a sexta e a Cyber Monday com o preço de uma semana antes.

const DIA = 86400000;
const isoDia = (d: Date) => d.toISOString().slice(0, 10);
const somaDias = (iso: string, n: number) => isoDia(new Date(new Date(`${iso}T12:00:00Z`).valueOf() + n * DIA));
const precoNoDia = (o: Oferta, dia: string) => {
  let p: number | undefined;
  for (const h of o.historico) if (isoDia(h.data) <= dia) p = h.preco;
  return p;
};

export interface QuedaBlackFriday {
  o: Oferta;
  antes: number;
  menor: number;
  em: Date;
  pct: number;
}

export interface BalancoBlackFriday {
  ed: EdicaoBlackFriday;
  /** Dia de referência ("uma semana antes"), AAAA-MM-DD. */
  referencia: string;
  /** Produtos que já acompanhávamos no dia de referência. */
  n: number;
  /** Ficaram pelo menos 3% mais baratos entre a sexta e a Cyber Monday. */
  baixaram: number;
  /** Subiram 3% ou mais nas três semanas antes e, na Black Friday, não ficaram abaixo do preço do começo. */
  maquiados: number;
  /** Base dos "maquiados": produtos que já acompanhávamos três semanas antes. */
  nBase: number;
  base: string;
  maiores: QuedaBlackFriday[];
}

export function balancoBlackFriday(ofertas: Oferta[], ed: EdicaoBlackFriday = ultimaBlackFriday): BalancoBlackFriday {
  const referencia = somaDias(ed.sextaIso, -7);
  const base = somaDias(ed.sextaIso, -21);
  const fim = somaDias(ed.cyberMondayIso, 1);
  const quedas: QuedaBlackFriday[] = [];
  let n = 0;
  let baixaram = 0;
  let maquiados = 0;
  let nBase = 0;
  for (const o of ofertas) {
    const antes = precoNoDia(o, referencia);
    if (antes === undefined) continue;
    n++;
    // Menor preço em vigor entre a sexta e a Cyber Monday.
    let menor = precoNoDia(o, ed.sextaIso)!;
    let em = new Date(`${ed.sextaIso}T12:00:00Z`);
    for (const h of o.historico) {
      const d = isoDia(h.data);
      if (d > ed.sextaIso && d < fim && h.preco < menor) {
        menor = h.preco;
        em = h.data;
      }
    }
    const pct = Math.round(((antes - menor) / antes) * 100);
    if (pct >= 3) {
      baixaram++;
      quedas.push({ o, antes, menor, em, pct });
    }
    const inicio = precoNoDia(o, base);
    if (inicio !== undefined) {
      nBase++;
      let pico = inicio;
      for (const h of o.historico) {
        const d = isoDia(h.data);
        if (d > base && d < ed.sextaIso) pico = Math.max(pico, h.preco);
      }
      if (pico >= inicio * 1.03 && menor >= inicio * 0.98) maquiados++;
    }
  }
  quedas.sort((a, b) => b.pct - a.pct || b.antes - b.menor - (a.antes - a.menor));
  return { ed, referencia, n, baixaram, maquiados, nBase, base, maiores: quedas.slice(0, 8) };
}

// ---------------------------------------------------------------------------------------
// Quedas de verdade dos últimos 7 dias. Comparar só com o preço anterior engana: o que sobe
// de R$ 247 para R$ 449 por uns dias e volta aparece como "-45%". Aqui o preço de hoje é
// comparado com o que o produto costumava custar (mediana diária) nos até 60 dias antes da queda.

export interface QuedaReal {
  o: Oferta;
  /** Preço de costume antes da queda. */
  normal: number;
  pct: number;
  em: Date;
}

export function quedasDaSemana(ofertas: Oferta[], hoje: Date): QuedaReal[] {
  const quedas: QuedaReal[] = [];
  for (const o of ofertas) {
    if (o.status !== 'ativo' || !o.variacao || o.variacao.reais <= 0) continue;
    if (hoje.valueOf() - o.variacao.em.valueOf() > 7 * DIA) continue;
    const queda = isoDia(o.variacao.em);
    const desde = isoDia(o.acompanhadoDesde);
    const dias: number[] = [];
    for (let i = 1; i <= 60; i++) {
      const dia = somaDias(queda, -i);
      if (dia < desde) break;
      dias.push(precoNoDia(o, dia)!);
    }
    if (dias.length < 14) continue; // histórico curto demais para saber o preço de costume
    const normal = dias.sort((a, b) => a - b)[Math.floor(dias.length / 2)];
    const pct = Math.round(((normal - o.preco) / normal) * 100);
    if (pct >= 5 && normal - o.preco >= 10) quedas.push({ o, normal, pct, em: o.variacao.em });
  }
  return quedas.sort((a, b) => b.pct - a.pct || b.normal - b.o.preco - (a.normal - a.o.preco));
}

const pctDe = (parte: number, total: number) => Math.round((parte / total) * 100);
const diaCurto = (isoAAAAMMDD: string) => fmtData(new Date(`${isoAAAAMMDD}T12:00:00Z`));

/** Uma frase com o resultado do balanço (para o FAQ e o texto da página). */
export function fraseBalanco(b: BalancoBlackFriday, oQue = 'produtos') {
  let t = `Dos ${b.n} ${oQue} que já acompanhávamos em ${diaCurto(b.referencia)}, ${b.baixaram} (${pctDe(b.baixaram, b.n)}%) ficaram pelo menos 3% mais baratos entre a sexta da Black Friday e a Cyber Monday; os outros ficaram no mesmo preço, baixaram menos ou subiram.`;
  if (b.maquiados > 0 && b.nBase >= 5)
    t += ` ${b.maquiados} de ${b.nBase} subiram de preço nas três semanas anteriores e, na Black Friday, não ficaram abaixo do preço de ${diaCurto(b.base)}.`;
  return t;
}

const lista = (itens: string[]) => (itens.length <= 1 ? itens.join('') : `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`);

export function faqGeral(todas: Map<string, Oferta>) {
  const ativos = [...todas.values()].filter((o) => o.status === 'ativo');
  const comDesc = ativos.filter((o) => o.desconto).sort((a, b) => b.desconto!.pct - a.desconto!.pct);
  const top = comDesc.slice(0, 3).map((o) => `${o.nome} (-${o.desconto!.pct}%)`);
  const bf = proximaBlackFriday;
  const bal = emBlackFriday ? undefined : balancoBlackFriday([...todas.values()]);
  const sazonais = emBlackFriday
    ? [
        {
          question: `Quando é a Black Friday ${bf.ano}?`,
          answer: `A Black Friday ${bf.ano} cai na ${bf.sextaExtenso}. No Mercado Livre as ofertas costumam começar alguns dias antes e seguir pelo fim de semana até a Cyber Monday, na segunda seguinte. Esta página é atualizada durante todo o período.`,
        },
        {
          question: 'Os descontos da Black Friday são reais?',
          answer:
            'Nem sempre. O preço riscado que o anúncio mostra é definido pelo vendedor, e há casos de preço que sobe antes da Black Friday para o desconto parecer maior. Por isso registramos o preço de cada produto a cada checagem: o aviso “Baixou R$ X” e o selo “Menor preço que registramos” vêm do nosso histórico, não do anúncio.',
        },
      ]
    : [
        {
          question: `Quando é a Black Friday ${bf.ano}?`,
          answer: `A Black Friday ${bf.ano} cai na ${bf.sextaExtenso} de ${bf.ano}, e a Cyber Monday na segunda seguinte. Até lá, esta página continua com o preço de hoje e o histórico de cada produto. Para não perder uma queda, ative o alerta de preço na ficha do produto que você quer.`,
        },
        ...(bal && bal.n >= 5
          ? [
              {
                question: `Os descontos da Black Friday ${bal.ed.ano} foram reais?`,
                answer: `Em parte. ${fraseBalanco(bal, 'instrumentos e equipamentos')} O preço riscado dos anúncios não serve de referência: o que vale é o histórico.`,
              },
            ]
          : []),
      ];
  // Na campanha, as perguntas da Black Friday abrem a lista; no resto do ano, fecham.
  return [
    ...(emBlackFriday ? sazonais : []),
    {
      question: 'Quais instrumentos estão com o maior desconto hoje?',
      answer: top.length
        ? `Na última checagem, os maiores descontos exibidos nos anúncios eram ${lista(top)}. Use a ordenação “Maior desconto” para ver a lista completa e confira o histórico na ficha de cada produto.`
        : 'Na última checagem nenhum anúncio exibia desconto. Use a ordenação “Menor preço” e acompanhe o histórico na ficha de cada produto.',
    },
    ...(emBlackFriday
      ? []
      : [
          {
            question: 'Como saber se o desconto é de verdade?',
            answer:
              'Compare o preço de hoje com o histórico, não com o preço riscado do anúncio, que é o vendedor quem define. A lista “O que baixou de verdade” desta página já faz isso: só entra o produto que está mais barato do que costumava custar nas semanas antes da queda. Quem subiu por uns dias e voltou ao preço normal fica de fora.',
          },
        ]),
    emBlackFriday
      ? {
          question: 'Vale a pena esperar a Black Friday para comprar instrumento?',
          answer:
            'Vale para quem não tem pressa e já sabe o modelo que quer: guitarras, violões, teclados e pedaleiras de marcas grandes costumam ter as melhores quedas nessa época. Se o preço de hoje já é o menor que registramos, esperar pode não compensar, porque o estoque das ofertas acaba rápido.',
        }
      : {
          question: 'Vale a pena esperar a próxima Black Friday para comprar instrumento?',
          answer:
            'Depende do produto. Se o preço de hoje já é o menor que registramos, não há motivo para esperar. Para o resto, ative o alerta de preço na ficha: você recebe um e-mail quando o preço baixar, em qualquer época do ano, sem esperar novembro.',
        },
    {
      question: 'Com que frequência os preços desta página são atualizados?',
      answer:
        `Os anúncios são conferidos todos os dias${emBlackFriday ? ', e com mais frequência na semana da Black Friday' : ''}. A data da última checagem aparece no topo da página e na ficha de cada produto. Mesmo assim, o preço pode mudar entre uma checagem e outra: o que vale é o que aparece no anúncio na hora da compra.`,
    },
    {
      question: 'O que acontece quando um anúncio acaba?',
      answer:
        'O produto continua na página, no fim da lista e marcado como “Esgotado” (anúncio pausado) ou “Anúncio encerrado”, com o último preço que vimos e um produto parecido da mesma categoria que está disponível. Quando encontramos um anúncio novo do mesmo modelo, o link é trocado.',
    },
    ...(emBlackFriday ? [] : sazonais),
  ];
}

export function textosCategoria(cat: string, ofertas: Oferta[]) {
  const nome = NOMES_CATEGORIA[cat];
  // Só a primeira letra em minúscula: "controladores MIDI e de DJ", não "midi e de dj".
  const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
  const plural = minuscula(nome.plural);
  const singular = minuscula(nome.singular);
  const ativos = ofertas.filter((o) => o.status === 'ativo');
  const precos = ativos.map((o) => o.preco).sort((a, b) => a - b);
  const maisBarato = ativos.reduce<Oferta | undefined>((m, o) => (!m || o.preco < m.preco ? o : m), undefined);
  const maiorDesc = ativos.filter((o) => o.desconto).sort((a, b) => b.desconto!.pct - a.desconto!.pct)[0];
  const maisAvaliado = ativos.filter((o) => o.avaliacoes).sort((a, b) => b.avaliacoes! - a.avaliacoes!)[0];
  const faixa = precos.length > 1 ? `de ${reais(precos[0])} a ${reais(precos.at(-1)!)}` : '';

  const bf = proximaBlackFriday;
  const bal = emBlackFriday ? undefined : balancoBlackFriday(ofertas);
  const opcoes = [
    `Ofertas de ${nome.plural} Hoje, com Histórico de Preço`,
    `Ofertas de ${nome.plural} Hoje: Preço e Histórico`,
    `Ofertas de ${nome.plural} Hoje`,
  ];
  const titulo = emBlackFriday ? `Black Friday de ${nome.plural} ${bf.ano}: Ofertas de Hoje` : opcoes.find((t) => t.length <= 60) ?? opcoes.at(-1)!;
  const descricao = emBlackFriday
    ? `${ofertas.length} ${plural} com preço de hoje no Mercado Livre${faixa ? `, ${faixa}` : ''}, preço riscado, % de desconto e histórico de preço. Atualizado na Black Friday ${bf.ano}.`
    : [faixa, ''].map((f) => `${ofertas.length} ${plural} com o preço de hoje no Mercado Livre${f ? ` (${f})` : ''}, o % de desconto e o histórico de cada um, para saber se a oferta é boa.`).find((t) => t.length <= 160) ?? '';
  const h1 = emBlackFriday ? `Black Friday de ${plural}: ofertas de hoje` : `Ofertas de ${plural} hoje, com histórico de preço`;
  const intro = `${ofertas.length} ${plural} com o preço de hoje no Mercado Livre${faixa ? ` (${faixa})` : ''}, a porcentagem de desconto e cada mudança de preço que registramos. A lista junta o que indicamos nos nossos guias e o que está entre os mais vendidos e bem avaliados.`;

  const faq = [
    maisBarato && {
      question: `Qual o modelo mais barato de ${singular} em oferta?`,
      answer: `Na última checagem, o mais barato desta lista era ${maisBarato.nome}, por ${reais(maisBarato.preco)} no Mercado Livre${maisBarato.desconto ? `, ${maisBarato.desconto.pct}% abaixo do preço riscado` : ''}. Ordene por “Menor preço” para ver os outros.`,
    },
    maiorDesc && {
      question: `Qual ${singular} está com o maior desconto?`,
      answer: `O maior desconto exibido era o de ${maiorDesc.nome}: de ${reais(maiorDesc.desconto!.de)} por ${reais(maiorDesc.preco)} (-${maiorDesc.desconto!.pct}%). Confira na ficha do produto se o preço já esteve mais baixo antes.`,
    },
    maisAvaliado && {
      question: `Qual o modelo de ${singular} mais bem avaliado da lista?`,
      answer: `O mais avaliado pelos compradores do Mercado Livre é ${maisAvaliado.nome}, com ${maisAvaliado.avaliacoes!.toLocaleString('pt-BR')} avaliações${maisAvaliado.nota ? ` e nota ${maisAvaliado.nota.toLocaleString('pt-BR')}` : ''}. Use “Melhor nota” ou “Mais avaliados” para comparar.`,
    },
    emBlackFriday
      ? {
          question: `Vale a pena comprar ${singular} na Black Friday?`,
          answer: `Vale quando o desconto é real. Olhe o aviso de mudança de preço e o selo “Menor preço que registramos” em cada card: eles vêm do histórico que guardamos, não do preço riscado do anúncio. Se ainda está em dúvida sobre o modelo, leia antes os guias listados nesta página.`,
        }
      : {
          question: `Vale a pena esperar a Black Friday para comprar ${singular}?`,
          answer: `${bal && bal.n >= 5 ? `Nem sempre. ${fraseBalanco(bal, plural)} ` : ''}A próxima Black Friday é na ${bf.sextaExtenso} de ${bf.ano}. Se o preço de hoje já é o menor que registramos, não vale esperar; para o resto, ative o alerta de preço na ficha e receba um e-mail quando baixar.`,
        },
  ].filter(Boolean) as { question: string; answer: string }[];

  return { titulo, descricao, h1, intro, faq };
}
