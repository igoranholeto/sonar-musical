// O que as páginas de banda (/bandas/<slug>/ e /bandas/<slug>/equipamentos/) têm em comum:
// textos do integrante, discos da época de cada um e o produto do catálogo por trás de cada
// item do setup.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { carregarOfertas, reais, type Oferta } from './ofertas';
import { precoDeTexto, valorComissao } from './comissao';
import { slugify } from './generos';
import { semFonte } from './fontes';
import fotosBandas from '../data/fotos-bandas.json';

type Banda = CollectionEntry<'bandas'>;
type Historia = CollectionEntry<'historias'>['data'];
type IntegranteBanda = Banda['data']['integrantes'][number];
type ItemSetup = NonNullable<IntegranteBanda['setup'][number]['original']> & { obs?: string };

export interface Disco {
  nome: string;
  ano?: number;
  capa?: string;
  capaAlt?: string;
  href: string;
}

export interface ProdutoSetup {
  /** Modelo que o artista usa. */
  nome: string;
  /** Modelo do link, quando o original não é vendido no Brasil. */
  similar?: string;
  obs?: string;
  href?: string;
  preco?: string;
  pix?: boolean;
  valor?: number;
  imagem?: string;
  imagemAlt?: string;
  oferta?: Oferta;
}

export interface EquipamentoSetup {
  tipo: string;
  original?: ProdutoSetup;
  low?: ProdutoSetup;
  /** "Low cost" só quando custa menos mesmo; senão a etiqueta é "Alternativa". */
  maisBarato: boolean;
}

export type Integrante = Omit<IntegranteBanda, 'setup'> & {
  slug: string;
  grupo: 'atual' | 'apoio' | 'ex';
  sobre: string[];
  som: string[];
  curiosidades: string[];
  setup: EquipamentoSetup[];
  discos: Disco[];
};

/** "Os Beatles", não "os The Beatles": no plural o artigo em português toma o lugar do inglês. */
const semThe = (h: Historia, nome: string) => (h.preposicao === 'dos' ? nome.replace(/^The /, '') : nome);

/** "dos Titãs", "dos Beatles", "do Metallica", "de B.B. King". */
export const comPreposicao = (h: Historia, nome: string) => `${h.preposicao} ${semThe(h, nome)}`;

/** "os Titãs", "o Metallica", "a Legião Urbana", "B.B. King". */
export const comArtigo = (h: Historia, nome: string) => {
  const artigo = { de: '', do: 'o ', da: 'a ', dos: 'os ', das: 'as ' }[h.preposicao];
  return `${artigo}${semThe(h, nome)}`;
};

export async function historiaDaBanda(id: string): Promise<Historia> {
  const h = await getEntry('historias', id);
  if (!h) throw new Error(`Falta src/data/bandas-historia/${id}.yml (textos da página da banda)`);
  conferirQuiz(id, h.data);
  return h.data;
}

// A pessoa precisa conseguir responder o quiz só com a página: a `prova` de cada pergunta tem
// que estar escrita nela, palavra por palavra. Se um texto mudar e a prova sumir, o build avisa.
function conferirQuiz(id: string, h: Historia) {
  const pagina = [
    h.respostaIntegrantes,
    ...h.membros.flatMap((m) => [...m.sobre, ...m.curiosidades]),
    ...[...h.exIntegrantes, ...h.apoio].map((p) => p.nota ?? ''),
    ...h.linha.map((m) => m.texto),
    ...h.historia.flatMap((b) => b.texto),
    ...h.curiosidades,
  ]
    .map(semFonte)
    .join('\n');
  for (const q of h.quiz) {
    if (!pagina.includes(q.prova)) throw new Error(`${id}: a resposta de "${q.pergunta}" não está escrita na página`);
  }
}

export function discosDaBanda(banda: Banda): Disco[] {
  return banda.data.albuns.map((a) => ({
    nome: a.nome,
    ano: a.ano,
    capa: a.capa,
    capaAlt: a.capaAlt,
    href: `/bandas/${banda.id}/albuns/${slugify(a.nome)}/`,
  }));
}

/** "1981–1993 · 1999 – hoje" vira [[1981, 1993], [1999, Infinity]]. */
export function periodos(anos?: string): [number, number][] {
  return (anos ?? '')
    .split('·')
    .map((p) => p.match(/(\d{4})(?:\s*–\s*(\d{4}|hoje))?/))
    .filter((m) => !!m)
    .map((m) => [Number(m[1]), m[2] === 'hoje' ? Infinity : Number(m[2] ?? m[1])]);
}

async function produtosPorLink(): Promise<Map<string, Oferta>> {
  return new Map([...(await carregarOfertas()).values()].map((o) => [o.meli, o]));
}

// O preço vem do catálogo, que a Action confere 3x por dia; o do frontmatter só vale para
// item sem produto cadastrado.
function resolverItem(item: ItemSetup | undefined, porLink: Map<string, Oferta>): ProdutoSetup | undefined {
  if (!item) return undefined;
  const o = item.urlAfiliado ? porLink.get(item.urlAfiliado) : undefined;
  const ativo = o?.status === 'ativo';
  const preco = ativo ? reais(o.preco) : o ? undefined : item.preco;
  return {
    nome: item.nome,
    similar: item.similar,
    obs: item.obs,
    href: item.urlAfiliado,
    preco,
    pix: ativo && o.pix,
    valor: o?.valorClique ?? valorComissao(precoDeTexto(preco)),
    imagem: o?.imagem,
    imagemAlt: o?.imagemAlt,
    oferta: o,
  };
}

export async function integrantesDaBanda(banda: Banda, h: Historia): Promise<Integrante[]> {
  const porLink = await produtosPorLink();
  const discos = discosDaBanda(banda);
  const textos = new Map(h.membros.map((m) => [m.nome, m]));
  const sobra = h.membros.filter((m) => !banda.data.integrantes.some((i) => i.nome === m.nome));
  if (sobra.length) throw new Error(`${banda.id}: perfil sem integrante no arquivo da banda: ${sobra.map((m) => m.nome).join(', ')}`);

  return banda.data.integrantes.map((m) => {
    const t = textos.get(m.nome);
    if (!t) throw new Error(`${banda.id}: falta o texto de "${m.nome}" em bandas-historia`);
    const epoca = periodos(m.anos);
    return {
      ...m,
      slug: slugify(m.nome),
      grupo: t.grupo,
      sobre: t.sobre,
      som: t.som,
      curiosidades: t.curiosidades,
      setup: m.setup.map((s) => {
        const original = resolverItem(s.original, porLink);
        const low = resolverItem(s.low, porLink);
        const [po, pl] = [original?.oferta?.preco, low?.oferta?.preco];
        return { tipo: s.tipo, original, low, maisBarato: !po || !pl || pl < po };
      }),
      discos: discos.filter((d) => d.ano && epoca.some(([de, ate]) => d.ano! >= de && d.ano! <= ate)),
    };
  });
}

/**
 * Momentos da linha do tempo. A imagem precisa ter a ver com o texto: entra a foto livre escolhida
 * para aquele momento (com legenda e crédito), a capa do disco citado ou a foto da pessoa citada.
 * Sem nenhuma delas, o momento fica só com o vinil e o ano.
 */
/** Fotos livres dos momentos e dos integrantes. O crédito também sai em /creditos/. */
export interface FotoBanda {
  banda: string;
  bandaNome: string;
  src: string;
  alt: string;
  legenda: string;
  autor: string;
  licenca: string;
  licencaUrl?: string;
  fonteUrl: string;
}
const FOTOS = fotosBandas as Record<string, FotoBanda>;

export function momentosDaBanda(banda: Banda, h: Historia) {
  const { albuns, integrantes } = banda.data;
  return h.linha.map((m, i) => {
    if (i && m.ano < h.linha[i - 1].ano) throw new Error(`${banda.id}: linha do tempo fora de ordem em ${m.ano}`);
    const disco = m.album ? albuns.find((a) => a.nome === m.album) : undefined;
    const pessoa = m.foto ? integrantes.find((p) => p.nome === m.foto) : undefined;
    if (m.album && !disco) throw new Error(`${banda.id}: a linha do tempo cita o álbum "${m.album}", que não está no arquivo da banda`);
    if (m.foto && !pessoa?.foto) throw new Error(`${banda.id}: a linha do tempo pede a foto de "${m.foto}", que não existe`);
    const cita = (alvo: string) => slugify(`${m.titulo} ${semFonte(m.texto)}`).includes(slugify(alvo));
    if (disco && !cita(disco.nome)) throw new Error(`${banda.id}: o momento de ${m.ano} mostra a capa de "${disco.nome}" sem citar o disco`);
    if (pessoa && !cita(pessoa.nome) && !cita(pessoa.nome.split(' ')[0])) throw new Error(`${banda.id}: o momento de ${m.ano} mostra "${pessoa.nome}" sem citar a pessoa`);
    const livre = m.imagem ? FOTOS[m.imagem] : undefined;
    if (m.imagem && livre?.banda !== banda.id) throw new Error(`${banda.id}: a foto "${m.imagem}" do momento de ${m.ano} não está em src/data/fotos-bandas.json`);
    if (livre) return { ano: m.ano, titulo: m.titulo, texto: m.texto, imagem: { src: livre.src, alt: livre.alt }, foto: livre };
    const imagem = disco?.capa
      ? { src: disco.capa, alt: disco.capaAlt || `Capa do álbum ${disco.nome}` }
      : pessoa?.foto
        ? { src: pessoa.foto, alt: pessoa.fotoAlt ?? pessoa.nome }
        : undefined;
    return { ano: m.ano, titulo: m.titulo, texto: m.texto, imagem, foto: undefined };
  });
}

export interface PerguntaQuiz {
  pergunta: string;
  certa: string;
  erradas: string[];
  /** Frase da página que responde. */
  prova: string;
}

/** Quiz da página principal: as perguntas escritas à mão. */
export const quizDaBanda = (h: Historia): PerguntaQuiz[] => h.quiz.map((q) => ({ ...q, prova: semFonte(q.prova) }));

/**
 * Quiz da página de equipamentos. Toda resposta está nela: o setup de cada integrante e as
 * perguntas escritas à mão cuja prova aparece nos textos que essa página mostra.
 */
export async function quizDoSetup(h: Historia, membros: Integrante[], quantas = 6): Promise<PerguntaQuiz[]> {
  const todas = await getCollection('bandas');
  const visivel = membros.flatMap((m) => [...m.som, ...m.curiosidades, ...(m.setup.length ? [] : m.sobre)]).map(semFonte);
  const escritas = quizDaBanda(h).filter((q) => visivel.some((t) => t.includes(q.prova)));
  const doSetup = membros.flatMap((m) =>
    m.setup.slice(0, 1).flatMap((s): PerguntaQuiz[] => {
      if (!s.original) return [];
      const certa = s.original.nome;
      const usados = new Set(m.setup.filter((x) => x.tipo === s.tipo).map((x) => x.original?.nome));
      const opcoes = [...new Set(todas.flatMap((b) => b.data.integrantes.flatMap((i) => i.setup)).filter((x) => x.tipo === s.tipo).map((x) => x.original?.nome))]
        .filter((n): n is string => !!n && !usados.has(n));
      if (opcoes.length < 3) return [];
      // Sempre as mesmas opções a cada build, mas diferentes de um integrante para outro.
      const passo = [...m.nome].reduce((t, c) => t + c.charCodeAt(0), 0) % opcoes.length;
      return [{
        pergunta: `Qual ${s.tipo.toLowerCase()} está no setup original de ${m.nome}?`,
        certa,
        erradas: [0, 1, 2].map((k) => opcoes[(passo + k) % opcoes.length]),
        prova: `No setup de ${m.nome}, o original é ${certa}.`,
      }];
    })
  );
  const lista = [...doSetup.slice(0, Math.max(3, quantas - escritas.length)), ...escritas].slice(0, quantas);
  return lista.length >= 3 ? lista : [];
}

/** Data mais recente em que o preço de algum item da página foi conferido. */
export function precosConferidosEm(integrantes: Integrante[]): Date | undefined {
  const datas = integrantes
    .flatMap((m) => m.setup.flatMap((s) => [s.original?.oferta, s.low?.oferta]))
    .filter((o) => o?.status === 'ativo')
    .map((o) => o!.precoEm.getTime());
  return datas.length ? new Date(Math.max(...datas)) : undefined;
}

/** Outras bandas para continuar navegando: primeiro as do mesmo gênero. */
export async function outrasBandas(banda: Banda, quantas = 4): Promise<Banda[]> {
  const todas = (await getCollection('bandas')).filter((b) => b.id !== banda.id).sort((a, b) => a.id.localeCompare(b.id));
  // Gira a lista a partir da própria banda, para as sugestões não serem sempre as mesmas.
  const giro = todas.findIndex((b) => b.id > banda.id);
  const lista = giro > 0 ? [...todas.slice(giro), ...todas.slice(0, giro)] : todas;
  return [
    ...lista.filter((b) => b.data.genero === banda.data.genero),
    ...lista.filter((b) => b.data.genero !== banda.data.genero),
  ].slice(0, quantas);
}
