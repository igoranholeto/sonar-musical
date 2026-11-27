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
