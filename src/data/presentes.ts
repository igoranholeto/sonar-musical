// Organização dos guias de presente na página /presentes/. Os posts entram sozinhos pelo
// slug (RE_PRESENTE); este mapa só decide em que grupo cada um aparece e o rótulo curto.
// Post novo de presente que não estiver aqui aparece em "Mais ideias", então nada some.

export const RE_PRESENTE = /^(presente|presentes|melhores-presentes|amigo-secreto)(-|$)/;

export interface GrupoPresente {
  id: string;
  titulo: string;
  itens: { slug: string; rotulo: string }[];
}

export const GRUPOS_PRESENTE: GrupoPresente[] = [
  {
    id: 'instrumento',
    titulo: 'Por instrumento',
    itens: [
      { slug: 'melhores-presentes-para-guitarristas', rotulo: 'Guitarrista' },
      { slug: 'presente-de-natal-para-guitarrista', rotulo: 'Guitarrista no Natal' },
      { slug: 'presente-para-quem-toca-violao', rotulo: 'Quem toca violão' },
      { slug: 'presente-para-baixista', rotulo: 'Baixista' },
      { slug: 'presente-para-baterista', rotulo: 'Baterista' },
      { slug: 'presente-para-tecladista', rotulo: 'Tecladista' },
      { slug: 'presente-para-quem-toca-cavaquinho', rotulo: 'Quem toca cavaquinho' },
      { slug: 'presente-para-cantor', rotulo: 'Cantor ou cantora' },
      { slug: 'presente-para-dj', rotulo: 'DJ' },
      { slug: 'presente-para-produtor-musical', rotulo: 'Produtor musical' },
    ],
  },
  {
    id: 'pessoa',
    titulo: 'Por pessoa',
    itens: [
      { slug: 'presente-para-namorado-musico', rotulo: 'Namorado músico' },
      { slug: 'presente-para-pai-musico', rotulo: 'Pai músico' },
      { slug: 'presente-para-professor-de-musica', rotulo: 'Professor de música' },
      { slug: 'presente-para-quem-esta-comecando-na-guitarra', rotulo: 'Quem está começando na guitarra' },
    ],
  },
  {
    id: 'orcamento',
    titulo: 'Por orçamento e ocasião',
    itens: [
      { slug: 'amigo-secreto-musico', rotulo: 'Amigo secreto' },
      { slug: 'presente-de-natal-para-musico', rotulo: 'Natal para músico' },
      { slug: 'presente-para-musico', rotulo: 'Músico em geral, de baratinho a caprichado' },
    ],
  },
];
