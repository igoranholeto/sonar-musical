// Páginas por instrumento (/guitarras/, /teclados/...): fonte única do menu, das páginas, da
// trilha dos posts e dos redirecionamentos de /categoria/. Sem import do Astro de propósito:
// scripts/teste-instrumentos.mjs lê este arquivo direto no Node.
//
// Marca com `guia` aponta para o post que já existe (página nova de marca disputaria a mesma
// busca). Marca sem guia aponta para a âncora dela na página do instrumento (#marca-<nome>).

import { GUIAS_MUSICA } from './guias-musica.ts';

export interface Grupo {
  nome: string;
  /** Slug do post que fala dessa marca ou desse tipo. */
  guia?: string;
  /** Como achar os produtos do grupo em "nome marca" (padrão: o nome do grupo). */
  re?: RegExp;
  /** Ou pela categoria do catálogo (home studio: interface, microfone...). */
  cat?: string;
}

export interface Instrumento {
  slug: string;
  /** Rótulo no menu, na trilha e no H1. */
  nome: string;
  /** "todas as guitarras": completa "Ver ...". */
  todos: string;
  /** Categorias do catálogo que entram na página. */
  categorias: string[];
  /** Categoria antiga do blog que virou esta página (301 de /categoria/<slug>/). */
  categoriaBlog?: string;
  /** Produto do catálogo que empresta a foto para o menu. */
  foto: string;
  titulo: string;
  descricao: string;
  h1: string;
  intro: string;
  gruposTitulo: 'Marcas' | 'Por tipo';
  grupos: Grupo[];
  /** Nomes dos grupos que aparecem no menu (até 5). */
  menuGrupos: string[];
  /** Guias do menu: [rótulo curto, caminho]. */
  menuGuias: [string, string][];
  /** Guias em destaque no topo da página (slugs, em ordem). */
  comece: string[];
  escolher: { titulo: string; texto: string; guia: string; rotulo: string }[];
  /** Ferramentas e cursos do site para esse instrumento. */
  links: [string, string][];
  faq: { question: string; answer: string }[];
}

export const INSTRUMENTOS: Instrumento[] = [
  {
    slug: 'guitarras',
    nome: 'Guitarras',
    todos: 'todas as guitarras',
    categorias: ['guitarra'],
    categoriaBlog: 'Guitarras',
    foto: 'fender-player-ii-stratocaster',
    titulo: 'Guitarras: Marcas, Preços de Hoje e Guias para Escolher',
    descricao: 'Guitarras por marca, faixa de preço e estilo: os modelos que indicamos com o preço de hoje e os guias para escolher sem errar.',
    h1: 'Guitarras',
    intro: 'Da primeira guitarra à importada que você namora há anos: escolha pela marca, pelo bolso ou pelo som que quer tirar.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Fender', guia: 'guitarra-fender-guia-completo', re: /^(?!.*squier).*\bfender\b/i },
      { nome: 'Gibson', guia: 'guitarra-gibson-guia-completo' },
      { nome: 'Giannini', guia: 'guitarra-giannini-vale-a-pena' },
      { nome: 'Schecter', guia: 'guitarra-schecter-guia-completo' },
      { nome: 'Tagima', guia: 'guitarra-tagima-e-boa' },
      { nome: 'Ibanez', guia: 'guitarra-ibanez-guia-completo' },
      { nome: 'Epiphone', guia: 'guitarra-epiphone-e-boa' },
      { nome: 'Squier', guia: 'squier-affinity-vale-a-pena' },
      { nome: 'Strinberg', guia: 'guitarra-strinberg-guia-completo' },
      { nome: 'Yamaha', guia: 'guitarra-yamaha-guia-completo' },
      { nome: 'Jackson', guia: 'guitarra-jackson-guia-completo' },
      { nome: 'Cort', guia: 'guitarra-cort-e-boa' },
      { nome: 'PRS', guia: 'guitarra-prs-guia-completo' },
      { nome: 'Gretsch', guia: 'guitarra-gretsch-e-boa' },
      { nome: 'Michael', guia: 'guitarra-michael-e-boa' },
      { nome: 'SX', guia: 'guitarra-sx-e-boa' },
    ],
    menuGrupos: ['Fender', 'Gibson', 'Giannini', 'Schecter', 'Tagima'],
    menuGuias: [
      ['Melhor para iniciante', '/blog/melhores-guitarras-eletricas-para-iniciantes-2026/'],
      ['Até R$ 1.000', '/blog/melhor-guitarra-ate-1000-reais/'],
      ['Até R$ 2.000', '/blog/melhor-guitarra-ate-2000-reais/'],
      ['Qual guitarra é pra você?', '/qual-guitarra/'],
    ],
    comece: [
      'melhores-guitarras-eletricas-para-iniciantes-2026',
      'melhor-guitarra-custo-beneficio',
      'melhor-guitarra-ate-1000-reais',
      'melhor-guitarra-ate-2000-reais',
      'melhor-guitarra-ate-3000-reais',
      'melhores-marcas-de-guitarra',
    ],
    escolher: [
      { titulo: 'O formato decide boa parte do som', texto: 'Stratocaster e Telecaster soam mais claras e estaladas; Les Paul e SG soam mais encorpadas e sustentam a nota por mais tempo. Comece pelo som das músicas que você quer tocar.', guia: 'tipos-de-guitarra-eletrica', rotulo: 'Tipos de guitarra elétrica' },
      { titulo: 'Captador simples ou humbucker', texto: 'O single coil tem brilho e pega um pouco de ruído. O humbucker cancela esse ruído e aguenta melhor a distorção. Quem toca de tudo costuma se dar bem com a configuração HSS, que traz os dois.', guia: 'single-coil-vs-humbucker', rotulo: 'Single coil ou humbucker' },
      { titulo: 'Reserve dinheiro para o resto do kit', texto: 'Guitarra elétrica precisa de amplificador ou interface, cabo, correia e afinador. Vale mais uma guitarra um pouco mais simples com o kit completo do que uma cara tocada desligada.', guia: 'quanto-custa-montar-setup-de-guitarra', rotulo: 'Quanto custa montar o setup' },
    ],
    links: [
      ['Afinador de guitarra', '/afinador/guitarra/'],
      ['Curso de guitarra online', '/cursos/guitarra/'],
      ['Qual guitarra é pra você?', '/qual-guitarra/'],
      ['Upgrade de guitarra', '/upgrade-de-guitarra/'],
      ['Tablaturas', '/tablaturas/'],
    ],
    faq: [
      { question: 'Qual guitarra comprar para começar?', answer: 'Uma Stratocaster de marca com assistência no Brasil, como Tagima, Strinberg, Squier ou Yamaha, atende quase todo iniciante: é leve, confortável e tem timbres variados. Se você já sabe que quer tocar rock pesado, procure um modelo com humbucker na ponte.' },
      { question: 'Guitarra nacional é boa?', answer: 'Sim. Marcas brasileiras como Tagima, Giannini e Strinberg têm modelos de entrada e intermediários bem avaliados por quem comprou. A diferença para as importadas aparece mais em captadores, tarraxas e acabamento do que em tocabilidade, e uma boa regulagem reduz essa distância.' },
      { question: 'Preciso de amplificador logo no começo?', answer: 'Para praticar, dá para usar um mini amplificador, um amplificador de fone ou uma interface de áudio com simulador no computador. O amplificador maior faz falta quando você começa a tocar com outras pessoas.' },
    ],
  },
  {
    slug: 'violoes',
    nome: 'Violões',
    todos: 'todos os violões',
    categorias: ['violao'],
    categoriaBlog: 'Violões',
    foto: 'takamine-gd11mce',
    titulo: 'Violões: Marcas, Preços de Hoje e Guias para Escolher',
    descricao: 'Violões de nylon e aço por marca e faixa de preço: os modelos que indicamos com o preço de hoje e os guias para escolher o seu.',
    h1: 'Violões',
    intro: 'Nylon ou aço, acústico ou eletroacústico, primeiro violão ou o de palco: aqui você filtra pela marca e pelo bolso.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Yamaha', guia: 'violao-yamaha-e-bom' },
      { nome: 'Giannini', guia: 'violao-giannini-e-bom' },
      { nome: 'Takamine', guia: 'violao-takamine-e-bom' },
      { nome: 'Tagima', guia: 'violao-tagima-e-bom' },
      { nome: 'Strinberg', guia: 'violao-strinberg-e-bom' },
      { nome: 'Fender', guia: 'violao-fender-e-bom' },
      { nome: 'Taylor', guia: 'violao-taylor-vale-a-pena' },
      { nome: 'Eagle', guia: 'violao-eagle-e-bom' },
      { nome: 'Rozini', guia: 'violao-rozini-e-bom' },
      { nome: 'Crafter', guia: 'violao-crafter-e-bom' },
      { nome: 'Michael', guia: 'violao-michael-e-bom' },
      { nome: 'Vogga', guia: 'violao-vogga-e-bom' },
    ],
    menuGrupos: ['Yamaha', 'Giannini', 'Takamine', 'Tagima', 'Strinberg'],
    menuGuias: [
      ['Melhor para iniciante', '/blog/melhor-violao-para-iniciante/'],
      ['Barato e bom', '/blog/violao-barato-e-bom/'],
      ['Eletroacústico até R$ 1.000', '/blog/melhor-violao-eletroacustico-ate-1000-reais/'],
      ['Melhores marcas', '/blog/melhores-marcas-de-violao/'],
    ],
    comece: [
      'melhor-violao-para-iniciante',
      'violao-barato-e-bom',
      'melhor-violao-custo-beneficio',
      'melhor-violao-ate-1000-reais',
      'melhor-violao-eletroacustico-ate-1000-reais',
      'melhores-marcas-de-violao',
    ],
    escolher: [
      { titulo: 'Nylon ou aço', texto: 'Nylon é mais macio para os dedos e combina com MPB, samba e erudito. Aço tem mais volume e brilho e combina com sertanejo, folk, gospel e rock. A escolha é pelo repertório, não pela dificuldade.', guia: 'violao-nylon-ou-aco', rotulo: 'Nylon ou aço: como decidir' },
      { titulo: 'Só pague pela captação se for ligar', texto: 'O eletroacústico serve para igreja, palco e gravação. Se o violão vai ficar em casa, um acústico do mesmo preço costuma ter madeira e acabamento melhores.', guia: 'violao-acustico-ou-eletroacustico', rotulo: 'Acústico ou eletroacústico' },
      { titulo: 'O tamanho importa para criança', texto: 'Um violão adulto obriga a criança a esticar o braço e desanima. Até uns 11 ou 12 anos, os tamanhos 1/2 e 3/4 são mais confortáveis.', guia: 'tamanho-de-violao-para-crianca', rotulo: 'Tamanho por idade' },
    ],
    links: [
      ['Afinador de violão', '/afinador/'],
      ['Músicas passo a passo', '/tablaturas/#musicas'],
      ['Dicionário de acordes', '/acordes/'],
      ['Curso de violão online', '/cursos/violao/'],
      ['Metrônomo online', '/metronomo/'],
    ],
    faq: [
      { question: 'Qual o melhor violão para quem está começando?', answer: 'Um violão de nylon de marca conhecida, como Yamaha, Giannini ou Tagima, costuma ser o começo mais confortável: a corda machuca menos e o braço é mais largo, o que facilita montar os acordes. Se você quer tocar sertanejo ou rock, pode começar direto no aço.' },
      { question: 'Violão com tampo maciço vale a pena?', answer: 'Vale para quem já toca e quer mais volume e riqueza de som: a madeira maciça vibra melhor e o timbre melhora com os anos. Para o primeiro violão, o tampo laminado resolve, custa menos e sofre menos com mudança de clima.' },
      { question: 'De quanto em quanto tempo troco as cordas?', answer: 'Quem toca todo dia costuma trocar a cada um a três meses. O sinal é o som apagado, a corda escurecida ou o violão que não segura a afinação.' },
    ],
  },
  {
    slug: 'teclados',
    nome: 'Teclados e pianos',
    todos: 'todos os teclados e pianos',
    categorias: ['teclado', 'piano'],
    foto: 'yamaha-psr-e383',
    titulo: 'Teclados e Pianos Digitais: Marcas, Preços e Guias',
    descricao: 'Teclados, pianos digitais e acordeons por marca e faixa de preço: os modelos que indicamos com o preço de hoje e os guias para escolher.',
    h1: 'Teclados e pianos digitais',
    intro: 'Teclado arranjador, piano digital de 88 teclas, sintetizador ou acordeon: veja o que muda entre eles antes de olhar o preço.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Yamaha', guia: 'teclado-yamaha-psr-qual-comprar' },
      { nome: 'Casio', guia: 'casio-ct-s300-e-bom' },
      { nome: 'Roland', guia: 'roland-e-x50-e-bom' },
      { nome: 'Korg' },
      { nome: 'Tomate', guia: 'piano-digital-tomate-e-bom' },
      { nome: 'Todeschini', guia: 'melhores-marcas-de-acordeon' },
    ],
    menuGrupos: ['Yamaha', 'Casio', 'Roland', 'Korg', 'Tomate'],
    menuGuias: [
      ['Melhor para iniciante', '/blog/melhor-teclado-para-iniciantes/'],
      ['Até R$ 1.000', '/blog/melhor-teclado-ate-1000-reais/'],
      ['Melhor piano digital', '/blog/melhor-piano-digital/'],
      ['Yamaha ou Casio?', '/blog/teclado-yamaha-ou-casio/'],
    ],
    comece: [
      'melhor-teclado-para-iniciantes',
      'melhor-piano-digital',
      'melhor-teclado-ate-1000-reais',
      'melhor-teclado-ate-500-reais',
      'melhor-piano-digital-ate-3000-reais',
      'melhores-marcas-de-teclado-musical',
    ],
    escolher: [
      { titulo: 'Teclado ou piano digital', texto: 'O teclado tem ritmos, muitos timbres e teclas leves: bom para acompanhar e para tocar na igreja. O piano digital tem 88 teclas com peso, como o piano de verdade: bom para quem vai estudar piano.', guia: 'piano-digital-ou-teclado', rotulo: 'Piano digital ou teclado' },
      { titulo: 'Tecla sensitiva faz diferença no estudo', texto: 'Na tecla sensitiva, tocar mais forte soa mais alto. Sem ela, tudo sai no mesmo volume e o aluno não aprende a controlar a mão. É o primeiro item para conferir num teclado de entrada.', guia: 'melhor-teclado-para-iniciantes', rotulo: 'Teclados para iniciante' },
      { titulo: '61, 76 ou 88 teclas', texto: 'Com 61 dá para tocar quase todo repertório popular. As 76 ajudam quem divide o teclado entre baixo e melodia. As 88 são para piano clássico e para quem quer as duas mãos com folga.', guia: 'melhor-teclado-76-teclas', rotulo: 'Teclados de 76 teclas' },
    ],
    links: [
      ['Curso de piano e teclado', '/cursos/piano-e-teclado/'],
      ['Acordes de teclado', '/blog/acordes-de-teclado/'],
      ['Músicas passo a passo', '/tablaturas/#musicas'],
      ['Metrônomo online', '/metronomo/'],
      ['Presente para tecladista', '/blog/presente-para-tecladista/'],
    ],
    faq: [
      { question: 'Qual teclado comprar para aprender?', answer: 'Um teclado de 61 teclas sensitivas de Yamaha ou Casio é a escolha mais segura: as duas têm assistência no Brasil, função de lição e revenda fácil. Se a meta é piano, comece logo num piano digital de 88 teclas com peso.' },
      { question: 'Teclado de brinquedo serve para criança aprender?', answer: 'Serve para brincar e descobrir o som, não para aulas. Teclas menores e sem sensibilidade criam hábitos que depois precisam ser corrigidos. Para aula, o ideal é ter teclas de tamanho normal, mesmo num modelo simples.' },
      { question: 'Preciso comprar suporte e pedal separados?', answer: 'Quase sempre. A maioria dos teclados vem só com a fonte e o porta-partitura. O suporte coloca o teclado na altura certa, e o pedal de sustain faz falta assim que você sai das primeiras lições.' },
    ],
  },
  {
    slug: 'baterias',
    nome: 'Baterias e percussão',
    todos: 'todas as baterias e percussão',
    categorias: ['bateria', 'percussao'],
    foto: 'aroma-tdx-15s',
    titulo: 'Baterias Eletrônicas, Acústicas e Percussão: Guias e Preços',
    descricao: 'Baterias eletrônicas e acústicas, cajon, pandeiro e percussão: os modelos que indicamos com o preço de hoje e os guias para escolher.',
    h1: 'Baterias e percussão',
    intro: 'Eletrônica para tocar sem brigar com o vizinho, acústica para o palco, cajon e pandeiro para a roda: compare antes de comprar.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Aroma', guia: 'bateria-eletronica-aroma-e-boa' },
      { nome: 'Roland', guia: 'bateria-eletronica-roland-vale-a-pena' },
      { nome: 'Alesis', guia: 'alesis-nitro-max-e-boa' },
      { nome: 'Yamaha' },
      { nome: 'NUX', guia: 'nux-dm-210-e-boa' },
      { nome: 'Voik', guia: 'bateria-voik-e-boa' },
      { nome: 'Donner', guia: 'donner-ded-70-e-boa' },
      { nome: 'Nagano', guia: 'bateria-nagano-e-boa' },
      { nome: 'Luen', guia: 'melhores-marcas-de-pandeiro' },
      { nome: 'Gope', guia: 'melhor-surdo' },
      { nome: 'Contemporânea', guia: 'melhores-marcas-de-pandeiro', re: /contempor[âa]nea/i },
      { nome: 'FSA', guia: 'melhor-cajon' },
    ],
    menuGrupos: ['Aroma', 'Roland', 'Alesis', 'Yamaha', 'NUX'],
    menuGuias: [
      ['Eletrônica custo-benefício', '/blog/melhor-bateria-eletronica-custo-beneficio/'],
      ['Eletrônica até R$ 2.000', '/blog/melhor-bateria-eletronica-ate-2000-reais/'],
      ['Infantil', '/blog/melhor-bateria-infantil/'],
      ['Cajon', '/blog/melhor-cajon/'],
    ],
    comece: [
      'melhor-bateria-eletronica-custo-beneficio',
      'melhor-bateria-eletronica-ate-2000-reais',
      'melhor-bateria-eletronica-ate-3000-reais',
      'melhor-bateria-acustica-para-iniciante',
      'melhor-bateria-infantil',
      'melhores-marcas-de-bateria-eletronica',
    ],
    escolher: [
      { titulo: 'Eletrônica para apartamento', texto: 'Com fone, quase todo o som some. O que ainda incomoda o vizinho é a batida do pedal no chão, que um tapete grosso ou uma base de borracha ajuda a segurar.', guia: 'melhor-bateria-eletronica-custo-beneficio', rotulo: 'Eletrônicas com bom custo' },
      { titulo: 'Pele mesh ou borracha', texto: 'A pele mesh, de malha, é mais silenciosa e devolve a baqueta de um jeito mais parecido com a acústica. O pad de borracha custa menos e faz mais barulho. A caixa é a peça em que a mesh mais compensa.', guia: 'melhor-bateria-eletronica-ate-3000-reais', rotulo: 'Eletrônicas até R$ 3.000' },
      { titulo: 'Confira o que vem na caixa', texto: 'Banco, baquetas, fone e pedal nem sempre acompanham o kit. Some esses itens antes de comparar dois preços.', guia: 'melhor-banco-para-bateria', rotulo: 'Bancos para bateria' },
    ],
    links: [
      ['Curso de bateria online', '/blog/curso-de-bateria-online/'],
      ['Metrônomo online', '/metronomo/'],
      ['Presente para baterista', '/blog/presente-para-baterista/'],
      ['Como tocar pandeiro', '/blog/como-tocar-pandeiro/'],
    ],
    faq: [
      { question: 'Bateria eletrônica serve para aprender?', answer: 'Serve. A coordenação entre mãos e pés, a leitura e o tempo são os mesmos da acústica, e o fone deixa você treinar todo dia. O que muda é a dinâmica: vale tocar numa acústica de vez em quando para acostumar com a força da batida.' },
      { question: 'Qual bateria comprar para criança?', answer: 'Até uns 8 anos, uma bateria infantil com banco e pedal de verdade funciona bem. Dali em diante, uma eletrônica compacta acompanha o crescimento e faz menos barulho em casa.' },
      { question: 'Cajon substitui a bateria?', answer: 'Em som acústico, sim: o centro do tampo faz o papel do bumbo e a parte de cima, o da caixa. Para tocar com banda alta ou rock pesado, ele não tem volume nem variedade de sons.' },
    ],
  },
  {
    slug: 'baixos',
    nome: 'Baixos',
    todos: 'todos os baixos',
    categorias: ['baixo'],
    foto: 'strinberg-pbs40',
    titulo: 'Contrabaixos: Marcas, Preços de Hoje e Guias de Compra',
    descricao: 'Contrabaixos de 4 e 5 cordas por marca e faixa de preço: os modelos que indicamos com o preço de hoje e os guias para escolher.',
    h1: 'Contrabaixos',
    intro: 'Precision ou Jazz, 4 ou 5 cordas, ativo ou passivo: resolva essas três dúvidas e a lista de baixos encolhe rápido.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Strinberg', guia: 'baixo-strinberg-e-bom' },
      { nome: 'Tagima', guia: 'baixo-tagima-e-bom' },
      { nome: 'Ibanez', guia: 'baixo-ibanez-e-bom' },
      { nome: 'Fender', guia: 'baixo-fender-e-bom', re: /^(?!.*squier).*\bfender\b/i },
      { nome: 'Yamaha', guia: 'baixo-yamaha-e-bom' },
      { nome: 'Squier', guia: 'baixo-squier-e-bom' },
      { nome: 'Giannini' },
    ],
    menuGrupos: ['Strinberg', 'Tagima', 'Ibanez', 'Fender', 'Yamaha'],
    menuGuias: [
      ['Melhor para iniciante', '/blog/melhor-baixo-para-iniciante/'],
      ['Até R$ 1.000', '/blog/melhor-baixo-ate-1000-reais/'],
      ['5 cordas', '/blog/melhor-baixo-5-cordas/'],
      ['Amplificador para baixo', '/blog/melhor-amplificador-para-baixo/'],
    ],
    comece: [
      'melhor-baixo-para-iniciante',
      'melhor-baixo-ate-1000-reais',
      'melhor-baixo-ate-2000-reais',
      'melhor-baixo-5-cordas',
      'melhor-baixo-para-igreja',
      'melhores-marcas-de-baixo',
    ],
    escolher: [
      { titulo: 'Precision ou Jazz Bass', texto: 'O Precision tem um som direto e cheio, que segura a música sem esforço. O Jazz Bass tem braço mais fino e dois captadores, com mais opções de timbre.', guia: 'jazz-bass-vs-precision-bass', rotulo: 'Jazz Bass ou Precision' },
      { titulo: '4 ou 5 cordas', texto: 'Comece com 4 se o repertório é rock, pop ou samba. A quinta corda, um Si grave, faz falta em gospel, sertanejo atual e metal, mas alarga o braço.', guia: 'baixo-4-ou-5-cordas', rotulo: '4 ou 5 cordas' },
      { titulo: 'Ativo ou passivo', texto: 'O ativo usa bateria e tem equalização no próprio baixo, com sinal mais forte. O passivo é mais simples, não acaba no meio do show e tem um som mais orgânico.', guia: 'baixo-ativo-ou-passivo', rotulo: 'Ativo ou passivo' },
    ],
    links: [
      ['Afinador de baixo', '/afinador/baixo/'],
      ['Notas do baixo', '/blog/notas-do-baixo/'],
      ['Metrônomo online', '/metronomo/'],
      ['Presente para baixista', '/blog/presente-para-baixista/'],
    ],
    faq: [
      { question: 'Baixo é mais fácil que guitarra?', answer: 'As primeiras músicas costumam sair mais rápido, porque quase sempre se toca uma nota por vez. Em compensação, as cordas são mais grossas e o tempo precisa ser firme: o baixo é quem segura a banda junto com a bateria.' },
      { question: 'Posso ligar o baixo num amplificador de guitarra?', answer: 'Em volume baixo, para estudar, dá. Em volume alto, os graves do baixo podem danificar o alto-falante, que não foi feito para eles. Para ensaio, use um amplificador próprio para baixo.' },
      { question: 'Baixo de escala curta é só para criança?', answer: 'Não. A escala curta aproxima os trastes e ajuda crianças, pessoas de mão pequena e guitarristas que estão migrando. O som tende a ser mais macio e com um pouco menos de definição no grave.' },
    ],
  },
  {
    slug: 'pedais',
    nome: 'Pedais e pedaleiras',
    todos: 'todos os pedais e pedaleiras',
    categorias: ['pedal', 'pedaleira'],
    categoriaBlog: 'Pedais',
    foto: 'boss-ds-1',
    titulo: 'Pedais e Pedaleiras: Marcas, Preços de Hoje e Guias',
    descricao: 'Pedais de efeito e pedaleiras por marca e faixa de preço: os modelos que indicamos com o preço de hoje e os guias para montar seu som.',
    h1: 'Pedais e pedaleiras',
    intro: 'Um pedal bom para o efeito que falta ou uma pedaleira que resolve tudo de uma vez: veja qual caminho gasta menos no seu caso.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Boss', guia: 'pedaleira-boss-guia-completo' },
      { nome: 'Zoom', guia: 'pedaleira-zoom-guia-completo' },
      { nome: 'NUX' },
      { nome: 'Valeton', guia: 'valeton-gp-200-vale-a-pena' },
      { nome: 'Fuhrmann' },
      { nome: 'Mooer' },
      { nome: 'M-Vave', guia: 'm-vave-cube-baby-e-boa' },
      { nome: 'Line 6', guia: 'line-6-hx-stomp-vale-a-pena' },
      { nome: 'Joyo' },
      { nome: 'Hotone' },
    ],
    menuGrupos: ['Boss', 'Zoom', 'NUX', 'Valeton', 'Fuhrmann'],
    menuGuias: [
      ['Pedaleira custo-benefício', '/blog/melhor-pedaleira-custo-beneficio/'],
      ['Pedaleira até R$ 1.000', '/blog/melhor-pedaleira-ate-1000-reais/'],
      ['Overdrive', '/blog/melhor-pedal-de-overdrive/'],
      ['Calculadora de fonte', '/calculadora-de-fonte-para-pedais/'],
    ],
    comece: [
      'melhor-pedaleira-custo-beneficio',
      'melhor-pedaleira-de-guitarra-2026',
      'melhor-pedaleira-ate-1000-reais',
      'melhor-pedaleira-ate-2000-reais',
      'melhor-pedal-de-overdrive',
      'pedais-e-pedaleiras-guia-completo',
    ],
    escolher: [
      { titulo: 'Pedal avulso ou pedaleira', texto: 'Quem usa um ou dois efeitos gasta menos com pedais avulsos. A partir de quatro, a pedaleira costuma sair mais barata e ainda traz simulação de amplificador e afinador.', guia: 'pedais-e-pedaleiras-guia-completo', rotulo: 'Guia de pedais e pedaleiras' },
      { titulo: 'Overdrive, distorção ou fuzz', texto: 'Overdrive imita o amplificador no limite, bom para blues e rock clássico. Distorção é mais cheia e constante, para rock pesado. Fuzz é áspero e exagerado, o som dos anos 60 e do stoner.', guia: 'distorcao-overdrive-fuzz-diferenca', rotulo: 'A diferença entre os três' },
      { titulo: 'A fonte também faz som', texto: 'Fonte errada gera ruído ou queima o pedal. Confira a voltagem, a polaridade e a corrente de cada um antes de ligar tudo na mesma.', guia: 'fonte-para-pedal', rotulo: 'Como escolher a fonte' },
    ],
    links: [
      ['Calculadora de fonte para pedais', '/calculadora-de-fonte-para-pedais/'],
      ['Como montar um pedalboard', '/blog/como-montar-pedalboard/'],
      ['Afinador de guitarra', '/afinador/guitarra/'],
    ],
    faq: [
      { question: 'Qual o primeiro pedal para comprar?', answer: 'Para rock e blues, um overdrive ou uma distorção muda mais o som do que qualquer outro efeito. Quem toca na igreja ou em casa com som limpo costuma aproveitar mais um delay ou um reverb.' },
      { question: 'Pedaleira precisa de amplificador?', answer: 'Não obrigatoriamente. As que têm simulação de amplificador e caixa podem ir direto no fone, na interface ou na mesa de som. Ligada na entrada normal de um amplificador, vale desligar a simulação de caixa para o som não ficar abafado.' },
      { question: 'Pedal de guitarra funciona no baixo?', answer: 'Funciona, mas muitos cortam o grave, principalmente os de distorção. Prefira modelos feitos para baixo ou com controle de mistura entre o som limpo e o efeito.' },
    ],
  },
  {
    slug: 'amplificadores',
    nome: 'Amplificadores',
    todos: 'todos os amplificadores',
    categorias: ['amplificador'],
    categoriaBlog: 'Amplificadores',
    foto: 'fender-blues-junior-iv',
    titulo: 'Amplificadores de Guitarra e Baixo: Marcas e Preços',
    descricao: 'Amplificadores de guitarra, baixo e violão por marca e faixa de preço: os modelos que indicamos com o preço de hoje e os guias de compra.',
    h1: 'Amplificadores',
    intro: 'Do mini para tocar no quarto ao valvulado de palco. A potência certa depende de onde você toca, não de quanto quer gastar.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Borne', guia: 'amplificador-borne-e-bom' },
      { nome: 'Meteoro', guia: 'amplificador-meteoro-e-bom' },
      { nome: 'Marshall', guia: 'amplificador-marshall-e-bom' },
      { nome: 'Fender', guia: 'amplificador-fender-e-bom' },
      { nome: 'Boss Katana', guia: 'boss-katana-vale-a-pena', re: /katana/i },
      { nome: 'Orange' },
      { nome: 'Vox' },
      { nome: 'Positive Grid', guia: 'spark-mini-e-bom' },
      { nome: 'Datrel', guia: 'amplificador-datrel-e-bom' },
    ],
    menuGrupos: ['Borne', 'Meteoro', 'Marshall', 'Fender', 'Boss Katana'],
    menuGuias: [
      ['Até R$ 500', '/blog/melhor-amplificador-de-guitarra-ate-500-reais/'],
      ['Até R$ 1.000', '/blog/melhor-amplificador-de-guitarra-ate-1000-reais/'],
      ['Mini amplificador', '/blog/melhor-mini-amplificador-de-guitarra-2026/'],
      ['Para baixo', '/blog/melhor-amplificador-para-baixo/'],
    ],
    comece: [
      'melhor-amplificador-de-guitarra-2026',
      'melhor-amplificador-de-guitarra-ate-500-reais',
      'melhor-amplificador-de-guitarra-ate-1000-reais',
      'melhor-mini-amplificador-de-guitarra-2026',
      'melhor-amplificador-para-baixo',
      'amplificador-para-violao',
    ],
    escolher: [
      { titulo: 'Quantos watts você precisa', texto: 'Para o quarto, 10 a 15 W transistorizados sobram. Para ensaiar com bateria, pense em 30 a 50 W transistorizados ou 15 W valvulados, que soam mais alto pelo mesmo número.', guia: 'amplificador-de-guitarra-guia-completo', rotulo: 'Guia de amplificadores' },
      { titulo: 'Valvulado, transistor ou modelagem', texto: 'O valvulado responde melhor à palhetada, pesa mais e pede manutenção. O transistorizado é leve e resistente. O de modelagem imita vários amplificadores e já vem com efeitos.', guia: 'amplificador-valvulado-ou-transistor', rotulo: 'Valvulado ou transistor' },
      { titulo: 'Cada instrumento tem o seu', texto: 'Amplificador de violão e de teclado busca som limpo e fiel. O de baixo aguenta grave. Usar o de guitarra nos outros funciona para quebrar um galho, não para o dia a dia.', guia: 'amplificador-para-violao', rotulo: 'Amplificador para violão' },
    ],
    links: [
      ['Simulador de amplificador online', '/blog/simulador-de-amplificador-online/'],
      ['Tocar guitarra com fone', '/blog/como-tocar-guitarra-com-fone/'],
      ['Quanto custa montar o setup', '/blog/quanto-custa-montar-setup-de-guitarra/'],
    ],
    faq: [
      { question: 'Qual amplificador comprar para tocar em casa?', answer: 'Um modelo de 10 a 20 W com saída de fone. A saída de fone vale mais que a potência: é ela que deixa você tocar à noite. Modelos de modelagem, como a linha Katana, da Boss, ainda trazem efeitos prontos.' },
      { question: 'Posso ligar o violão no amplificador de guitarra?', answer: 'Pode, mas o som sai mais fechado, porque o alto-falante de guitarra corta os agudos. Para igreja ou barzinho, um amplificador de violão ou uma caixa ativa soa mais natural.' },
      { question: 'Preciso de transformador para amplificador importado?', answer: 'Confira a etiqueta. Muitos modelos vendidos no Brasil são bivolt ou têm versão de 127 V e de 220 V. Se for só 120 V e a sua rede for 220 V, precisa de transformador com folga de potência.' },
    ],
  },
  {
    slug: 'home-studio',
    nome: 'Home studio e som',
    todos: 'todos os equipamentos de estúdio',
    categorias: ['interface', 'microfone', 'fone', 'estudio', 'controlador'],
    categoriaBlog: 'Home Studio',
    foto: 'focusrite-scarlett-solo-4-geracao',
    titulo: 'Home Studio: Interfaces, Microfones, Fones e Preços',
    descricao: 'Interfaces de áudio, microfones, fones, monitores e controladores: os modelos que indicamos com o preço de hoje e os guias para gravar em casa.',
    h1: 'Home studio e som',
    intro: 'O que comprar primeiro para gravar em casa, o que pode esperar e o que também serve para a igreja, o palco e a live.',
    gruposTitulo: 'Por tipo',
    grupos: [
      { nome: 'Interfaces de áudio', guia: 'melhor-interface-de-audio-custo-beneficio', cat: 'interface' },
      { nome: 'Microfones', guia: 'melhor-microfone-condensador', cat: 'microfone' },
      { nome: 'Fones', guia: 'melhor-fone-para-estudio', cat: 'fone' },
      { nome: 'Monitores de referência', guia: 'melhor-monitor-de-referencia', re: /monitor/i },
      { nome: 'Controladores MIDI e de DJ', guia: 'melhor-controlador-midi', cat: 'controlador' },
      { nome: 'Mesas de som', guia: 'melhor-mesa-de-som-pequena', re: /\bmesa\b/i },
      { nome: 'Caixas de som', guia: 'melhor-caixa-de-som-para-igreja', re: /\bcaixa\b/i },
    ],
    menuGrupos: ['Interfaces de áudio', 'Microfones', 'Fones', 'Monitores de referência', 'Controladores MIDI e de DJ'],
    menuGuias: [
      ['Kit para começar', '/blog/kit-home-studio-para-iniciante/'],
      ['Interface até R$ 500', '/blog/melhor-interface-de-audio-ate-500-reais/'],
      ['Microfone para cantar', '/blog/melhor-microfone-para-cantar/'],
      ['Mesa de som pequena', '/blog/melhor-mesa-de-som-pequena/'],
    ],
    comece: [
      'kit-home-studio-para-iniciante',
      'melhor-interface-de-audio-custo-beneficio',
      'melhor-microfone-condensador',
      'melhor-microfone-para-cantar',
      'melhor-fone-para-estudio',
      'melhor-monitor-de-referencia',
    ],
    escolher: [
      { titulo: 'A interface vem primeiro', texto: 'É ela que leva o som do instrumento e do microfone para o computador sem atraso. Uma entrada serve para quem grava sozinho; duas, para voz e violão ao mesmo tempo.', guia: 'melhor-interface-de-audio-custo-beneficio', rotulo: 'Interfaces com bom custo' },
      { titulo: 'Condensador ou dinâmico', texto: 'O condensador capta mais detalhe e também o ventilador e a rua. Em quarto sem tratamento, um dinâmico perto da boca costuma render uma gravação mais limpa.', guia: 'melhor-microfone-condensador', rotulo: 'Microfones condensadores' },
      { titulo: 'Fone antes do monitor', texto: 'Sem tratar o quarto, as paredes mudam o que você ouve no monitor. Um fone fechado resolve a gravação e a primeira mixagem gastando menos.', guia: 'melhor-fone-para-estudio', rotulo: 'Fones para estúdio' },
    ],
    links: [
      ['Como produzir música em casa', '/blog/como-produzir-musica-em-casa/'],
      ['DAWs grátis', '/blog/melhor-daw-gratuita/'],
      ['Plugins de guitarra grátis', '/blog/plugins-de-guitarra-gratis/'],
      ['Gravar guitarra no computador', '/blog/como-gravar-guitarra-no-computador/'],
    ],
    faq: [
      { question: 'O que preciso para gravar em casa?', answer: 'Computador, interface de áudio, um microfone, um fone fechado e um programa de gravação, que pode ser gratuito. Guitarra, baixo e teclado entram direto na interface, sem microfone.' },
      { question: 'Microfone USB ou XLR?', answer: 'O USB liga direto no computador e basta para podcast, live e voz falada. O XLR precisa de interface, mas deixa você trocar cada peça depois e gravar mais de uma fonte.' },
      { question: 'Dá para gravar bem sem tratamento acústico?', answer: 'Dá, com microfone perto da fonte, fone no lugar do monitor e um cômodo com cortina, tapete e cama, que absorvem o eco. Espuma fina na parede ajuda pouco no grave.' },
    ],
  },
  {
    slug: 'acessorios',
    nome: 'Acessórios',
    todos: 'todos os acessórios',
    categorias: ['acessorio', 'cordas'],
    categoriaBlog: 'Acessórios',
    foto: 'capotraste-bracadeira',
    titulo: 'Acessórios para Músicos: Cordas, Cabos, Capas e Preços',
    descricao: 'Cordas, cabos, palhetas, correias, suportes, capas e afinadores: os que indicamos com o preço de hoje e os guias para escolher cada um.',
    h1: 'Acessórios para músicos',
    intro: 'As peças baratas que mais mudam o dia a dia de quem toca: corda nova, cabo que não chia, suporte que não derruba o instrumento.',
    gruposTitulo: 'Por tipo',
    grupos: [
      { nome: 'Cordas', guia: 'melhores-cordas-de-guitarra-2026', cat: 'cordas' },
      { nome: 'Cabos', guia: 'cabo-de-guitarra', re: /\bcabo\b/i },
      { nome: 'Palhetas', guia: 'tipos-de-palheta-de-guitarra', re: /palheta/i },
      { nome: 'Correias', guia: 'melhor-correia-para-guitarra', re: /correia/i },
      { nome: 'Suportes', guia: 'suporte-para-guitarra', re: /suporte/i },
      { nome: 'Capas e bags', guia: 'melhor-capa-para-violao', re: /\b(capa|bag|case|estojo)\b/i },
      { nome: 'Afinadores', guia: 'melhor-afinador-de-violao', re: /afinador/i },
      { nome: 'Capotrastes', guia: 'capotraste', re: /capotraste/i },
      { nome: 'Estantes de partitura', guia: 'melhor-estante-de-partitura', re: /estante/i },
      { nome: 'Captadores', guia: 'melhores-captadores-de-guitarra-2026', re: /captador/i },
    ],
    menuGrupos: ['Cordas', 'Cabos', 'Palhetas', 'Correias', 'Suportes'],
    menuGuias: [
      ['Capas para violão', '/blog/melhor-capa-para-violao/'],
      ['Afinadores', '/blog/melhor-afinador-de-violao/'],
      ['Capotraste', '/blog/capotraste/'],
      ['Estante de partitura', '/blog/melhor-estante-de-partitura/'],
    ],
    comece: [
      'melhores-cordas-de-guitarra-2026',
      'melhor-corda-para-violao',
      'melhor-capa-para-violao',
      'melhor-suporte-para-violao',
      'melhor-afinador-de-violao',
      'melhor-correia-para-guitarra',
    ],
    escolher: [
      { titulo: 'Corda: o calibre muda a pegada', texto: 'Jogo mais fino é macio e fácil de dobrar; mais grosso tem mais corpo e segura melhor a afinação. Ao mudar muito de calibre, o instrumento pode precisar de regulagem.', guia: 'cordas-de-guitarra-009-ou-010', rotulo: 'Cordas 009 ou 010' },
      { titulo: 'Cabo ruim parece defeito na guitarra', texto: 'Chiado e falha ao mexer quase sempre vêm do cabo ou do plugue. Até 6 metros, um cabo de marca com boa blindagem resolve sem perder agudo.', guia: 'cabo-de-guitarra', rotulo: 'Como escolher o cabo' },
      { titulo: 'Suporte de parede ou de chão', texto: 'O de parede libera espaço e deixa o instrumento longe de criança e cachorro. O de chão vai para o ensaio. Os dois devem ter borracha macia, para não marcar o acabamento.', guia: 'suporte-para-guitarra', rotulo: 'Suportes para guitarra' },
    ],
    links: [
      ['Afinador online grátis', '/afinador/'],
      ['Acessórios para guitarra', '/blog/acessorios-para-guitarra/'],
      ['Presentes para músicos', '/presentes/'],
    ],
    faq: [
      { question: 'Quais acessórios comprar com o primeiro instrumento?', answer: 'Capa, afinador, um jogo de cordas reserva e palhetas. Para guitarra e baixo, some cabo e correia. Para teclado, suporte e pedal de sustain.' },
      { question: 'Afinador de celular basta?', answer: 'Em casa e em silêncio, sim. No ensaio ou na igreja, o afinador de clip funciona melhor, porque lê a vibração do instrumento e não o som do ambiente.' },
      { question: 'Capa simples protege o instrumento?', answer: 'A capa fina protege de poeira e risco. Para transporte, procure uma acolchoada, de pelo menos 10 mm. Para avião ou carro cheio, só o case rígido dá conta de pancada.' },
    ],
  },
  {
    slug: 'ukuleles',
    nome: 'Ukuleles',
    todos: 'todos os ukuleles',
    categorias: ['ukulele'],
    foto: 'malibu-23s-concert',
    titulo: 'Ukuleles: Tamanhos, Marcas, Preços de Hoje e Guias',
    descricao: 'Ukuleles soprano, concert e tenor por marca e faixa de preço: os modelos que indicamos com o preço de hoje e os guias para começar.',
    h1: 'Ukuleles',
    intro: 'Quatro cordas de nylon, acordes de um dedo só e preço baixo: o caminho mais curto entre comprar e tocar a primeira música.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Malibu', guia: 'melhores-marcas-de-ukulele' },
      { nome: 'Mahalo', guia: 'ukulele-mahalo-e-bom' },
      { nome: 'Shelby', guia: 'melhores-marcas-de-ukulele' },
      { nome: 'Tagima', guia: 'melhores-marcas-de-ukulele' },
      { nome: 'Makanu', guia: 'ukulele-makanu-e-bom' },
    ],
    menuGrupos: [],
    menuGuias: [],
    comece: ['melhor-ukulele-para-iniciante', 'melhor-ukulele-ate-300-reais', 'melhor-ukulele-ate-500-reais', 'melhores-marcas-de-ukulele', 'tipos-de-ukulele', 'acordes-de-ukulele-para-iniciantes'],
    escolher: [
      { titulo: 'Soprano, concert ou tenor', texto: 'O soprano é o menor e o do som clássico. O concert tem casas um pouco maiores e serve para quase todo adulto. O tenor tem mais corpo e agrada quem já toca violão.', guia: 'tipos-de-ukulele', rotulo: 'Tipos de ukulele' },
      { titulo: 'Fuja do ukulele de brinquedo', texto: 'Tarraxa de plástico que escorrega e traste mal colocado não deixam afinar. Um modelo simples de marca conhecida evita a frustração logo na primeira semana.', guia: 'melhor-ukulele-ate-300-reais', rotulo: 'Ukuleles até R$ 300' },
    ],
    links: [
      ['Afinador de ukulele', '/afinador/ukulele/'],
      ['Notas do ukulele', '/blog/notas-do-ukulele/'],
      ['Como afinar ukulele', '/blog/como-afinar-ukulele/'],
    ],
    faq: [
      { question: 'Qual tamanho de ukulele comprar?', answer: 'Concert para a maioria dos adultos e adolescentes. Soprano para criança pequena ou para quem quer o som havaiano tradicional. Tenor para mãos grandes e para quem vem do violão.' },
      { question: 'Ukulele é mais fácil que violão?', answer: 'Para começar, sim: são quatro cordas macias e vários acordes usam um ou dois dedos. Muita gente toca uma música inteira na primeira semana. A afinação é diferente, então os desenhos dos acordes não são os mesmos do violão.' },
      { question: 'Por que o ukulele novo desafina tanto?', answer: 'Corda de nylon nova estica por alguns dias. Afine várias vezes, puxe a corda de leve e ela estabiliza. Se continuar caindo depois de duas semanas, olhe as tarraxas.' },
    ],
  },
  {
    slug: 'cavaquinhos',
    nome: 'Cavaquinhos e bandolins',
    todos: 'todos os cavaquinhos e bandolins',
    categorias: ['cavaquinho', 'bandolim'],
    foto: 'giannini-cs-14n',
    titulo: 'Cavaquinhos, Bandolins e Banjos: Marcas, Preços e Guias',
    descricao: 'Cavaquinhos, bandolins e banjos por marca e faixa de preço: os modelos que indicamos com o preço de hoje e os guias para o samba e o choro.',
    h1: 'Cavaquinhos, bandolins e banjos',
    intro: 'O agudo que corta a roda de samba e o choro: veja o que separa um cavaquinho de estudo de um que segura a roda.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Giannini', guia: 'melhores-marcas-de-cavaquinho' },
      { nome: 'Rozini', guia: 'melhores-marcas-de-cavaquinho' },
      { nome: 'Marquês', guia: 'melhores-marcas-de-cavaquinho', re: /marqu[êe]s/i },
    ],
    menuGrupos: [],
    menuGuias: [],
    comece: ['melhor-cavaquinho-para-iniciante', 'melhor-cavaquinho-ate-500-reais', 'melhor-cavaquinho-ate-1000-reais', 'melhor-cavaquinho-eletrico', 'melhor-bandolim', 'melhor-banjo-para-iniciante'],
    escolher: [
      { titulo: 'Acústico ou elétrico', texto: 'Em casa e na aula, o acústico basta. Em roda com percussão ou em palco, o cavaquinho com captação evita que você precise bater na corda até quebrar.', guia: 'melhor-cavaquinho-eletrico', rotulo: 'Cavaquinhos elétricos' },
      { titulo: 'Cavaquinho, banjo ou bandolim', texto: 'O cavaquinho faz a levada do samba. O banjo soa mais alto e seco, muito usado no pagode. O bandolim tem oito cordas em pares e faz a melodia do choro.', guia: 'melhor-banjo-para-iniciante', rotulo: 'Banjos para iniciante' },
    ],
    links: [
      ['Afinador de cavaquinho', '/afinador/cavaquinho/'],
      ['Curso de cavaquinho online', '/cursos/cavaquinho/'],
      ['Acordes de cavaquinho', '/blog/acordes-de-cavaquinho-para-iniciantes/'],
    ],
    faq: [
      { question: 'Qual cavaquinho comprar para começar?', answer: 'Um acústico de Giannini ou Rozini da linha de entrada: as duas são marcas nacionais tradicionais, com peças fáceis de achar. Se a ideia é tocar em roda logo, veja a versão com captação do mesmo modelo.' },
      { question: 'Qual a afinação do cavaquinho?', answer: 'A mais usada no samba e no choro é Ré, Sol, Si, Ré, da corda mais grave para a mais aguda. Quem vem do violão às vezes usa Ré, Sol, Si, Mi, que repete as quatro primeiras cordas do violão.' },
      { question: 'Cavaquinho machuca os dedos?', answer: 'No começo, sim: a corda é de aço e fina. Sessões curtas de 15 minutos todo dia formam o calo em duas ou três semanas.' },
    ],
  },
  {
    slug: 'violas-caipiras',
    nome: 'Violas caipiras',
    todos: 'todas as violas caipiras',
    categorias: ['viola'],
    foto: 'giannini-vs-14-eq',
    titulo: 'Violas Caipiras: Marcas, Preços de Hoje e Guias',
    descricao: 'Violas caipiras de 10 cordas por marca e preço: os modelos que indicamos com o preço de hoje, afinações e guias para começar.',
    h1: 'Violas caipiras',
    intro: 'Dez cordas em cinco pares e uma afinação que já soa como acorde: o que olhar na hora de comprar a sua.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Giannini', guia: 'melhor-viola-caipira' },
      { nome: 'Rozini', guia: 'melhor-viola-caipira' },
      { nome: 'Strinberg', guia: 'melhor-viola-caipira-ate-1000-reais' },
    ],
    menuGrupos: [],
    menuGuias: [],
    comece: ['melhor-viola-caipira', 'melhor-viola-caipira-ate-1000-reais', 'diferenca-entre-viola-e-violao', 'quantas-cordas-tem-a-viola'],
    escolher: [
      { titulo: 'Viola não é violão com mais corda', texto: 'A viola tem dez cordas em cinco pares, caixa menor e afinações próprias, como a Cebolão. Os desenhos dos acordes do violão não funcionam nela.', guia: 'diferenca-entre-viola-e-violao', rotulo: 'Viola e violão: as diferenças' },
      { titulo: 'Com ou sem captação', texto: 'Para tocar em dupla, na igreja ou em festa, a eletroacústica compensa. Para estudar em casa, a acústica do mesmo preço costuma ter acabamento melhor.', guia: 'melhor-viola-caipira', rotulo: 'Melhores violas caipiras' },
    ],
    links: [
      ['Afinador de viola caipira', '/afinador/viola-caipira/'],
      ['Quantas cordas tem a viola', '/blog/quantas-cordas-tem-a-viola/'],
      ['Metrônomo online', '/metronomo/'],
    ],
    faq: [
      { question: 'Qual afinação usar na viola caipira?', answer: 'A Cebolão em Mi maior ou em Ré maior é a mais comum: as cordas soltas já formam um acorde. A Rio Abaixo, em Sol maior, também é bastante usada. Escolha uma e fique nela até pegar os primeiros ponteados.' },
      { question: 'Quem toca violão aprende viola rápido?', answer: 'A mão direita e o ritmo ajudam bastante. A mão esquerda recomeça, porque a afinação muda e as cordas são tocadas em pares.' },
      { question: 'Preciso trocar as dez cordas de uma vez?', answer: 'É o melhor. Corda nova ao lado de corda velha no mesmo par soa desigual e desafina em tempos diferentes.' },
    ],
  },
  {
    slug: 'violinos',
    nome: 'Violinos',
    todos: 'todos os violinos',
    categorias: ['violino'],
    foto: 'eagle-ve441',
    titulo: 'Violinos e Violoncelos: Marcas, Preços e Guias',
    descricao: 'Violinos acústicos, elétricos e violoncelos por marca e faixa de preço: os modelos que indicamos com o preço de hoje e os guias de compra.',
    h1: 'Violinos e violoncelos',
    intro: 'Tamanho certo, arco que não entorta e uma boa regulagem pesam mais do que a marca no primeiro violino.',
    gruposTitulo: 'Marcas',
    grupos: [
      { nome: 'Eagle', guia: 'violino-eagle-ve441-e-bom' },
      { nome: 'Michael', guia: 'melhores-marcas-de-violino' },
      { nome: 'Giannini', guia: 'melhores-marcas-de-violino' },
      { nome: 'Orquezz', guia: 'melhores-marcas-de-violino' },
      { nome: 'Hofma', guia: 'melhores-marcas-de-violino' },
    ],
    menuGrupos: [],
    menuGuias: [],
    comece: ['melhor-violino-para-iniciantes', 'melhor-violino-ate-1000-reais', 'melhor-violino-ate-2000-reais', 'melhores-marcas-de-violino', 'melhor-violino-eletrico', 'melhor-violoncelo-para-iniciante'],
    escolher: [
      { titulo: 'Tamanho vem antes da marca', texto: 'O 4/4 serve para adultos e para a maioria a partir dos 11 ou 12 anos. Criança usa os menores, de 1/8 a 3/4, conforme o comprimento do braço.', guia: 'melhor-violino-para-iniciantes', rotulo: 'Violinos para iniciante' },
      { titulo: 'Separe uma verba para a regulagem', texto: 'Violino de entrada costuma chegar com cavalete e cravelhas por ajustar. Uma visita ao luthier deixa o instrumento afinado e mais fácil de tocar.', guia: 'preco-de-violino', rotulo: 'Quanto custa um violino' },
    ],
    links: [
      ['Afinador online', '/afinador/'],
      ['Metrônomo online', '/metronomo/'],
      ['Como ler partitura', '/blog/como-ler-partitura/'],
    ],
    faq: [
      { question: 'Dá para aprender violino depois de adulto?', answer: 'Dá. O começo é mais lento do que no violão, porque não há trastes e o arco exige controle. Com aula semanal e prática curta todo dia, as primeiras melodias aparecem em poucos meses.' },
      { question: 'O que vem com o violino?', answer: 'Os kits de entrada trazem violino, arco, breu e estojo. Confira se há espaleira, que apoia o instrumento no ombro, porque ela costuma ser vendida à parte.' },
      { question: 'Violino elétrico serve para estudar?', answer: 'Serve para treinar com fone e tocar em palco. Para as primeiras aulas, o acústico é melhor, porque mostra se o arco e a afinação estão certos.' },
    ],
  },
  {
    slug: 'sopros',
    nome: 'Sopros',
    todos: 'todos os instrumentos de sopro',
    categorias: ['sopro'],
    foto: 'konig-sax-alto',
    titulo: 'Instrumentos de Sopro: Sax, Flauta, Gaita e Preços',
    descricao: 'Saxofone, flauta, clarinete, trompete e gaita: os modelos que indicamos com o preço de hoje e os guias para escolher o primeiro.',
    h1: 'Instrumentos de sopro',
    intro: 'Da gaita de bolso ao sax alto: veja qual cabe no bolso, no fôlego e na vaga que a banda da igreja ou da escola tem aberta.',
    gruposTitulo: 'Por tipo',
    grupos: [
      { nome: 'Saxofones', guia: 'melhor-saxofone-para-iniciante', re: /\bsax/i },
      { nome: 'Flautas', guia: 'melhor-flauta-transversal-para-iniciante', re: /flauta/i },
      { nome: 'Gaitas', guia: 'melhor-gaita-para-iniciante', re: /gaita/i },
      { nome: 'Clarinetes', guia: 'melhor-clarinete-para-iniciante', re: /clarinet/i },
      { nome: 'Trompetes', guia: 'melhor-trompete-para-iniciante', re: /trompete/i },
      { nome: 'Escaletas', guia: 'melhor-escaleta', re: /escaleta/i },
    ],
    menuGrupos: [],
    menuGuias: [],
    comece: ['saxofone-trompete-ou-flauta-transversal', 'melhor-saxofone-para-iniciante', 'melhor-flauta-transversal-para-iniciante', 'melhor-gaita-para-iniciante', 'melhor-clarinete-para-iniciante', 'melhor-trompete-para-iniciante'],
    escolher: [
      { titulo: 'Qual sai som mais rápido', texto: 'Gaita e flauta doce soam no primeiro dia. No sax, as notas vêm em poucas aulas. Flauta transversal e trompete pedem mais paciência, porque o som depende da posição dos lábios.', guia: 'saxofone-trompete-ou-flauta-transversal', rotulo: 'Sax, trompete ou flauta' },
      { titulo: 'Manutenção entra na conta', texto: 'Sax e clarinete usam palheta, que gasta, e sapatilhas, que um dia precisam de troca. Antes de comprar, veja se há um técnico de sopros na sua cidade.', guia: 'melhor-saxofone-para-iniciante', rotulo: 'Saxofones para iniciante' },
    ],
    links: [
      ['Como ler partitura', '/blog/como-ler-partitura/'],
      ['Metrônomo online', '/metronomo/'],
      ['Estantes de partitura', '/blog/melhor-estante-de-partitura/'],
    ],
    faq: [
      { question: 'Qual sax comprar para começar?', answer: 'O alto. Ele é mais leve que o tenor, pede menos ar e é o mais usado nas aulas, então há bastante material. O tenor vale para quem já tem esse som na cabeça e porte para carregar o peso.' },
      { question: 'Qual gaita comprar primeiro?', answer: 'Uma diatônica de dez furos em Dó. É a gaita do blues e do folk, e quase todo método para iniciante usa essa afinação.' },
      { question: 'Instrumento de sopro faz mal para os dentes?', answer: 'Não costuma fazer. Quem usa aparelho pode sentir incômodo no começo, principalmente em instrumentos de metal. Nesse caso, vale conversar com o dentista e com o professor.' },
    ],
  },
];

export const INSTRUMENTO_POR_SLUG = new Map(INSTRUMENTOS.map((i) => [i.slug, i]));
const POR_CATEGORIA_BLOG = new Map(INSTRUMENTOS.filter((i) => i.categoriaBlog).map((i) => [i.categoriaBlog!, i]));
export const INSTRUMENTO_POR_CATEGORIA = new Map(INSTRUMENTOS.flatMap((i) => i.categorias.map((c) => [c, i] as const)));

/** Página do instrumento que substituiu a categoria do blog, se houver. */
export const instrumentoDaCategoriaBlog = (categoria: string): Instrumento | undefined => POR_CATEGORIA_BLOG.get(categoria);

export const slugGrupo = (nome: string) =>
  nome.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** O produto pertence à marca ou ao tipo? `marca` é a da ficha do anúncio. */
export function casaGrupo(g: Grupo, p: { nome: string; marca?: string | null; categoria?: string | null }): boolean {
  if (g.cat) return p.categoria === g.cat;
  const texto = `${p.nome} ${p.marca ?? ''}`;
  if (g.re) return g.re.test(texto);
  return new RegExp(`(^|[^a-z0-9])${g.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i').test(texto);
}

/** Link de uma marca ou tipo: o guia, quando existe; senão, a âncora na página do instrumento. */
export const hrefGrupo = (i: Instrumento, g: Grupo) => (g.guia ? `/blog/${g.guia}/` : `/${i.slug}/#marca-${slugGrupo(g.nome)}`);

// ---------------------------------------------------------------------------------------
// A que instrumento cada post pertence. A primeira regra que casa é a principal (trilha do
// post); as outras também listam o post. Posts de teoria e presentes gerais ficam sem.

const REGRAS: [string, RegExp][] = [
  ['acessorios', /^(capotraste|cabo-de-|acessorios-para-|cordas-de-|melhores-cordas|melhor-(corda|afinador|bag|capa|correia|suporte|estante|metronomo|pedestal)|suporte-para|tarraxa|tipos-de-(palheta|cabos)|como-pendurar|melhores-captadores)/],
  ['pedais', /pedal(?!-de-(?:bumbo|sustain))|pedaleira|pedais|^boss-(ds|gt|me)-|nux-mg|valeton|line-6|delay-vs-reverb|distorcao-overdrive|^m-vave-/],
  ['home-studio', /interface|microfone|home-studio|monitor-de|(^|-)fone|audio|scarlett|plugin|daw-|(^|-)vst|reaper|fl-studio|gravar|produz|produtor|producao|controlador|midi|mesa-de-som|caixa-de-som|soundcraft|yamaha-(mg|hs)|umc|behringer|at2020|shure|edifier|mdr-|hyperx|fifine|boya|kadosh|hollyland|akai|arturia|pioneer|(^|-)dj(-|$)|amplitube|guitar-rig|neural-dsp|neural-amp|ir-de-|odd-duck|humble-duck|teclas-de-volume/],
  ['amplificadores', /amplificador|katana|^borne-|frontman|blues-junior|rumble|spark-mini/],
  ['ukuleles', /ukulele/],
  ['cavaquinhos', /cavaquinho|bandolim|banjo/],
  ['violas-caipiras', /viola-caipira|tem-a-viola|entre-viola-e/],
  ['violinos', /violino|violoncelo/],
  ['baterias', /bateria|baterista|bumbo|cajon|pandeiro|tamborim|surdo|atabaque|triangulo|agogo|tanta-|repique|zabumba|berimbau|percuss|prato|baqueta|kalimba|xilofone|roland-td|alesis|donner|nux-dm|medeli/],
  ['sopros', /gaita|flauta|sax|trompete|clarinete|escaleta|^konig-/],
  ['teclados', /teclado|tecladista|pedal-de-sustain|piano|yamaha-(p-\d|psr)|^casio-|^roland-(e-x|xps)|acordeon|sintetizador|escaleta/],
  ['baixos', /(^|-)(contra)?baix(o|os|olao|ista)(-|$)|(jazz|precision)-bass|rumble/],
  ['violoes', /viol(ao|oes)|yamaha-(c40|apx)|f310|^takamine|sertanejo|capotraste/],
  ['guitarras', /guitarr|stratocaster|telecaster|les-paul|gibson|squier|epiphone|^tagima|^strinberg|^ibanez|^cort-|yamaha-(pacifica|revstar)|jackson|emg-|captador|single-coil|fret-buzz|power-chord/],
];

/** Slugs das páginas de instrumento de um post, a principal primeiro (vazio para teoria e afins). */
export function instrumentosDoPost(slug: string): string[] {
  const musica = GUIAS_MUSICA.find((g) => g.slug === slug);
  if (musica) return [musica.instrumento];
  return REGRAS.filter(([, re]) => re.test(slug)).map(([s]) => s);
}

/** Guias de compra cujo slug não segue o padrão "melhor-...", "...-e-bom". */
const COMPRA_SEM_PADRAO = new Set([
  'guitarra-canhota', 'guitarra-eletrica-profissional-guia-2026', 'guitarra-para-montar', 'guitarra-rosa', 'violao-3-4',
  'violao-eletrico', 'captador-para-violao', 'fonte-para-pedal', 'pedal-de-distorcao-para-guitarra', 'pedal-wah-wah',
  '5-pedais-boss-essenciais-para-guitarristas', 'amplificador-de-potencia-datrel', 'amplificador-para-violao', 'mesa-de-som-para-igreja',
  'acessorios-para-guitarra', 'acessorios-para-piano-digital', 'cabo-de-guitarra', 'capotraste', 'cordas-de-baixo', 'suporte-para-guitarra',
  'tarraxa-de-guitarra', 'baixo-fretless',
]);
const MODELO_SEM_PADRAO = new Set(['gibson-es-335', 'guitarra-jaguar', 'guitarra-jazzmaster']);

/** Em que parte da lista de guias o post entra. */
export function secaoDoGuia(slug: string): 'comprar' | 'modelos' | 'comparar' | 'musicas' | 'tocar' {
  if (GUIAS_MUSICA.some((g) => g.slug === slug)) return 'musicas';
  if (COMPRA_SEM_PADRAO.has(slug)) return 'comprar';
  if (MODELO_SEM_PADRAO.has(slug)) return 'modelos';
  if (/^como-/.test(slug)) return 'tocar';
  if (/(^|-)vs-|-ou-|^diferenca-/.test(slug)) return 'comparar';
  if (/^melhor(es)?-(?!musicas|biografias|livros)|^preco|^quanto-custa|^presente|barat[oa]s?|^kit-|-kit-|onde-comprar|-usada-/.test(slug)) return 'comprar';
  if (/-e-bo[am]$|-vale-a-pena|-guia-completo$|-review|^review-|-qual-comprar$|^m-vave/.test(slug)) return 'modelos';
  return 'tocar';
}
