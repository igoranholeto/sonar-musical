// Calendário das datas sazonais do site. Decide no build se a vitrine de ofertas
// (/black-friday/ e /black-friday/<categoria>/), o botão do menu, a caixa de links dos
// posts, o rodapé e as fichas falam de Black Friday ou de ofertas do ano todo.
//
// As URLs nunca mudam: /black-friday/ é a mesma página todo ano (é ela que acumula a
// posição no Google para "black friday <instrumento>"). Só o texto em volta da vitrine muda.
//
// O site é estático, então a troca vale a partir do primeiro deploy depois da data
// (a rotina diária de preços gera um por dia). Para testar outra data no build:
//   SONAR_HOJE=2026-12-01 npx astro build

const DIA = 86400000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const fmtDataLonga = (d: Date) =>
  d.toLocaleDateString('pt-BR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });

export interface EdicaoBlackFriday {
  ano: number;
  /** Sexta-feira da Black Friday, 00h de Brasília. */
  sexta: Date;
  /** Primeiro instante depois da Cyber Monday (segunda), 00h de Brasília. */
  fim: Date;
  /** A partir daqui o site entra no clima da Black Friday (textos, botão, contagem regressiva). */
  campanhaDesde: Date;
  /** Datas em AAAA-MM-DD (para comparar com o histórico de preço, que é por dia). */
  sextaIso: string;
  cyberMondayIso: string;
  /** "sexta, 27 de novembro" */
  sextaExtenso: string;
  /** "27 de novembro de 2026" */
  sextaLonga: string;
}

/** Black Friday = sexta depois da 4ª quinta-feira de novembro (Thanksgiving nos EUA). */
export function edicaoBlackFriday(ano: number): EdicaoBlackFriday {
  const diaSemana1 = new Date(Date.UTC(ano, 10, 1)).getUTCDay();
  const primeiraQuinta = 1 + ((4 - diaSemana1 + 7) % 7);
  const dia = primeiraQuinta + 21 + 1;
  const sexta = new Date(`${ano}-11-${String(dia).padStart(2, '0')}T00:00:00-03:00`);
  const fim = new Date(sexta.valueOf() + 4 * DIA);
  const meio = new Date(Date.UTC(ano, 10, dia, 12));
  return {
    ano,
    sexta,
    fim,
    campanhaDesde: new Date(`${ano}-10-15T00:00:00-03:00`),
    sextaIso: iso(meio),
    cyberMondayIso: iso(new Date(meio.valueOf() + 3 * DIA)),
    sextaExtenso: `sexta, ${fmtDataLonga(meio).replace(/ de \d{4}$/, '')}`,
    sextaLonga: fmtDataLonga(meio),
  };
}

const env = typeof process !== 'undefined' ? process.env.SONAR_HOJE : undefined;
/** "Hoje" do build (Brasília). SONAR_HOJE=AAAA-MM-DD simula outra data. */
export const HOJE = env ? new Date(`${env}T12:00:00-03:00`) : new Date();

const anoBrasilia = new Date(HOJE.valueOf() - 3 * 3600000).getUTCFullYear();
const desteAno = edicaoBlackFriday(anoBrasilia);

/** A próxima Black Friday que ainda não terminou (a deste ano, ou a do ano que vem). */
export const proximaBlackFriday = HOJE < desteAno.fim ? desteAno : edicaoBlackFriday(anoBrasilia + 1);
/** A última que já terminou (a do ano passado, ou a deste ano depois da Cyber Monday). */
export const ultimaBlackFriday = HOJE >= desteAno.fim ? desteAno : edicaoBlackFriday(anoBrasilia - 1);
/** Site no clima da Black Friday: de 15/10 até o fim da Cyber Monday. */
export const emBlackFriday = HOJE >= proximaBlackFriday.campanhaDesde;

/** Nome curto da vitrine no menu, no rodapé, na trilha de navegação e nas caixas de links. */
export const NOME_VITRINE = emBlackFriday ? 'Black Friday' : 'Ofertas';

// ---------------------------------------------------------------------------------------
// Presentes (/presentes/): a URL é a mesma o ano todo; o texto acompanha a data comemorativa
// da vez. Cada temporada vale do primeiro dia (00h de Brasília) até o fim do dia da data.

export type IdTemporadaPresente = 'natal' | 'namorados' | 'pais' | 'criancas' | 'ano';

export interface TemporadaPresente {
  id: IdTemporadaPresente;
  /** Título da página (até 70 caracteres). */
  titulo: string;
  h1: string;
  intro: string;
  /** Começo da meta description; a página completa com o número de produtos. */
  descricao: string;
  /** Posts que sobem para o topo da página nesta temporada (qualquer slug do blog). */
  destaque: string[];
  /** Nome curto para a home e a caixa dos posts ("Presentes de Natal"). */
  nome: string;
  /** Complemento de "de presente" nas páginas por instrumento ("de Natal"); vazio fora das datas. */
  ocasiao: string;
}

const diaBR = (ano: number, mes: number, dia: number) =>
  new Date(`${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}T00:00:00-03:00`);
/** Dia do mês do 2º domingo (Dia das Mães em maio, Dia dos Pais em agosto). */
const segundoDomingo = (ano: number, mes: number) => {
  const diaSemana1 = new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay();
  return 1 + ((7 - diaSemana1) % 7) + 7;
};

function temporadaPresente(): TemporadaPresente {
  const a = anoBrasilia;
  const entre = (inicio: Date, ultimoDia: Date) => HOJE >= inicio && HOJE.valueOf() < ultimoDia.valueOf() + DIA;
  const domingoPais = segundoDomingo(a, 8);

  if (entre(diaBR(a, 11, 1), diaBR(a, 12, 24)))
    return {
      id: 'natal',
      titulo: `Presentes de Natal para Músicos ${a}: Ideias por Instrumento e Preço`,
      h1: 'Presentes de Natal para músicos: ideias por instrumento, pessoa e preço',
      intro:
        'Ideias de presente de Natal para quem toca guitarra, violão, baixo, bateria ou teclado, canta ou produz música, separadas por instrumento, por pessoa e por orçamento. Mais abaixo, os produtos citados nesses guias com o preço de hoje no Mercado Livre e o histórico de preço de cada um.',
      descricao: 'Presentes de Natal para músicos por instrumento, pessoa e orçamento',
      destaque: ['presente-de-natal-para-musico', 'amigo-secreto-musico', 'presente-de-natal-para-guitarrista'],
      nome: 'Presentes de Natal',
      ocasiao: 'de Natal',
    };
  if (entre(diaBR(a, 5, 15), diaBR(a, 6, 12)))
    return {
      id: 'namorados',
      titulo: `Presente de Dia dos Namorados para Músico ${a}: Ideias e Preços`,
      h1: 'Presente de Dia dos Namorados para quem é músico',
      intro:
        'Ideias de presente de Dia dos Namorados para quem toca, canta ou produz música, separadas pelo que a pessoa toca e por orçamento. Mais abaixo, os produtos citados nesses guias com o preço de hoje no Mercado Livre e o histórico de preço de cada um.',
      descricao: 'Presente de Dia dos Namorados para músico pelo que a pessoa toca',
      destaque: ['presente-para-namorado-musico', 'presente-para-musico'],
      nome: 'Presentes de Dia dos Namorados',
      ocasiao: 'de Dia dos Namorados',
    };
  if (entre(diaBR(a, 7, 15), diaBR(a, 8, domingoPais)))
    return {
      id: 'pais',
      titulo: `Presente de Dia dos Pais para Músico ${a}: Ideias por Instrumento`,
      h1: 'Presente de Dia dos Pais para pai músico',
      intro:
        'Ideias de presente de Dia dos Pais para quem toca violão, guitarra, baixo, bateria ou teclado, separadas pelo instrumento e por orçamento. Mais abaixo, os produtos citados nesses guias com o preço de hoje no Mercado Livre e o histórico de preço de cada um.',
      descricao: 'Presente de Dia dos Pais para pai músico por instrumento e orçamento',
      destaque: ['presente-para-pai-musico', 'presente-para-quem-toca-violao'],
      nome: 'Presentes de Dia dos Pais',
      ocasiao: 'de Dia dos Pais',
    };
  if (entre(diaBR(a, 9, 15), diaBR(a, 10, 12)))
    return {
      id: 'criancas',
      titulo: `Presente de Dia das Crianças para Quem Gosta de Música (${a})`,
      h1: 'Presente de Dia das Crianças para quem gosta de música',
      intro:
        'Primeiro instrumento, teclado infantil, violão do tamanho certo e acessórios para quem está começando. Mais abaixo, os produtos citados nesses guias com o preço de hoje no Mercado Livre e o histórico de preço de cada um.',
      descricao: 'Presente de Dia das Crianças para quem gosta de música: primeiro instrumento e acessórios',
      destaque: ['instrumento-musical-para-crianca', 'melhor-teclado-infantil', 'melhor-violao-infantil'],
      nome: 'Presentes de Dia das Crianças',
      ocasiao: 'de Dia das Crianças',
    };
  return {
    id: 'ano',
    titulo: 'Presentes para Músicos: Ideias por Instrumento, Pessoa e Preço',
    h1: 'Presentes para músicos: ideias por instrumento, pessoa e preço',
    intro:
      'Ideias de presente para quem toca guitarra, violão, baixo, bateria ou teclado, canta ou produz música, separadas por instrumento, por pessoa e por orçamento. Mais abaixo, os produtos citados nesses guias com o preço de hoje no Mercado Livre e o histórico de preço de cada um.',
    descricao: 'Presentes para músicos por instrumento, pessoa e orçamento',
    destaque: ['presente-para-musico'],
    nome: 'Presentes para músicos',
    ocasiao: '',
  };
}

export const temporadaPresentes = temporadaPresente();
/** Botão do menu leva a /presentes/ de 01/12 a 24/12, quando a campanha da Black Friday já acabou. */
export const menuPresentes =
  temporadaPresentes.id === 'natal' && !emBlackFriday && HOJE >= diaBR(anoBrasilia, 12, 1);
