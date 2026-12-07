// Páginas /presentes/<categoria>/: vitrine de uma categoria do catálogo com o olhar de quem
// vai dar de presente. A URL é a mesma o ano todo; o título acompanha a data comemorativa
// (Natal, Dia dos Namorados, Dia dos Pais, Dia das Crianças) via temporadaPresentes.ocasiao.
//
// Cada entrada traz o nome usado no título, para quem é o presente, o guia de presente do
// blog que combina com a página e três cuidados para acertar no presente.

export interface PresenteCategoria {
  /** Categoria do catálogo (src/data/produtos/*.json). */
  cat: string;
  /** Nome no título e no H1 ("Violão", "Piano Digital"). */
  nome: string;
  /** Nome no plural, minúsculo, para o texto ("violões"). */
  plural: string;
  /** Nome feminino (guitarra, bateria): muda artigo e concordância no texto. */
  fem?: boolean;
  /** Para quem é o presente ("quem toca violão"). */
  quem: string;
  /** Guias do blog que combinam com a página, na ordem de importância (só os publicados aparecem). */
  guias: string[];
  /** Acessórios do kit pronto (ids do catálogo), somados ao instrumento para quem vai começar. */
  kit?: string[];
  /** Três cuidados para acertar no presente. */
  dicas: { titulo: string; texto: string }[];
}

export const PRESENTES_CATEGORIAS: PresenteCategoria[] = [
  {
    cat: 'violao',
    kit: ['capa-violao-avs-simples', 'berto-afinador-clip', 'capotraste-bracadeira', 'giannini-genw-nylon'],
    nome: 'Violão',
    plural: 'violões',
    quem: 'quem toca ou quer aprender violão',
    guias: ['presente-para-quem-toca-violao', 'melhor-violao-para-iniciante', 'melhor-violao-infantil'],
    dicas: [
      {
        titulo: 'Nylon ou aço',
        texto:
          'O violão de nylon é mais macio nos dedos e o mais usado em MPB, samba e por quem está começando. O de aço (folk) tem som mais brilhante e é o do pop, do sertanejo e do rock. Na dúvida, pergunte que música a pessoa quer tocar.',
      },
      {
        titulo: 'Elétrico só se for usar',
        texto:
          'O violão elétrico (com captador e equalizador) liga na caixa de som. Só vale pagar a diferença se a pessoa vai tocar em público, na igreja ou gravar.',
      },
      {
        titulo: 'Tamanho e mão',
        texto:
          'Para criança de até uns 10 anos, violão 3/4 ou infantil. Para canhoto, procure o modelo canhoto: inverter as cordas de um violão destro exige ajuste de luthier.',
      },
    ],
  },
  {
    cat: 'guitarra',
    fem: true,
    kit: ['mackintec-maxx-15', 'cabo-santo-angelo-p10', 'correia-couro-duplo-cm504', 'berto-afinador-clip'],
    nome: 'Guitarra',
    plural: 'guitarras',
    quem: 'quem toca ou quer aprender guitarra',
    guias: ['presente-de-natal-para-guitarrista', 'presente-para-quem-esta-comecando-na-guitarra', 'melhor-guitarra-para-iniciante'],
    dicas: [
      {
        titulo: 'Guitarra sozinha não faz som',
        texto:
          'Ela precisa de amplificador (ou pedaleira com fone) e de um cabo. Se a pessoa ainda não tem, prefira um kit ou some um amplificador pequeno ao presente.',
      },
      {
        titulo: 'Para começar, o formato clássico',
        texto:
          'Stratocaster e Telecaster de entrada são a escolha mais segura para quem começa: braço confortável, som versátil e peças fáceis de achar.',
      },
      {
        titulo: 'Para quem já toca, acessório acerta mais',
        texto:
          'Guitarra é escolha pessoal (formato, captador, peso). Para quem já tem a sua, um pedal, uma correia boa ou um jogo de cordas costumam agradar mais do que outra guitarra escolhida por outra pessoa.',
      },
    ],
  },
  {
    cat: 'teclado',
    kit: ['suporte-teclado-ask-x10s', 'banqueta-saty-gtb15', 'pedal-sustain-dc-music'],
    nome: 'Teclado',
    plural: 'teclados',
    quem: 'quem toca ou quer aprender teclado',
    guias: ['presente-para-tecladista', 'melhor-teclado-para-iniciante', 'melhor-teclado-infantil'],
    dicas: [
      {
        titulo: 'Teclado ou piano digital',
        texto:
          'O teclado (61 teclas, com ritmos e timbres) é melhor para aprender músicas populares e brincar. O piano digital (88 teclas com peso) é para quem quer estudar piano de verdade.',
      },
      {
        titulo: 'Teclas sensitivas',
        texto:
          'Nas teclas sensitivas o volume muda com a força do toque. Para quem vai aprender, vale a diferença de preço.',
      },
      {
        titulo: 'Veja o que vem na caixa',
        texto:
          'Muitos teclados vêm sem suporte, sem banqueta e às vezes sem fonte. Os kits com suporte, banqueta e fone são práticos para presente.',
      },
    ],
  },
  {
    cat: 'piano',
    kit: ['suporte-teclado-ask-x10s', 'banqueta-saty-gtb15', 'pedal-sustain-dc-music'],
    nome: 'Piano Digital',
    plural: 'pianos digitais',
    quem: 'quem toca ou quer estudar piano',
    guias: ['presente-para-tecladista', 'melhor-piano-digital'],
    dicas: [
      {
        titulo: '88 teclas com peso',
        texto:
          'É o que imita o toque do piano acústico e o ponto principal para quem estuda. Teclas leves servem para brincar, não para o estudo de piano.',
      },
      {
        titulo: 'Com móvel ou portátil',
        texto:
          'O de móvel fica fixo na sala e já vem com pedais. O portátil precisa de suporte e banqueta, que muitas vezes são vendidos à parte.',
      },
      {
        titulo: 'Pedal e fone',
        texto:
          'Confira se vem pedal de sustain e se tem saída de fone: tocar de fone é o que permite estudar à noite sem incomodar ninguém.',
      },
    ],
  },
  {
    cat: 'ukulele',
    nome: 'Ukulele',
    plural: 'ukuleles',
    quem: 'quem quer começar a tocar',
    guias: ['presente-para-musico', 'melhor-ukulele'],
    dicas: [
      {
        titulo: 'Soprano ou concert',
        texto:
          'O soprano é o menor, o mais barato e tem o som clássico do ukulele. O concert tem braço um pouco maior e fica mais confortável em mãos de adulto.',
      },
      {
        titulo: 'Bom para quem nunca tocou',
        texto:
          'Quatro cordas de nylon e acordes simples: é um dos instrumentos mais fáceis para começar, por isso costuma acertar como primeiro instrumento.',
      },
      {
        titulo: 'Kit sai mais em conta',
        texto: 'Os kits com capa, afinador e palhetas costumam custar menos do que comprar cada item separado.',
      },
    ],
  },
  {
    cat: 'cavaquinho',
    kit: ['capa-cavaquinho-bonga-luxo', 'cordas-cavaquinho-sao-goncalo-kit-3', 'berto-afinador-clip'],
    nome: 'Cavaquinho',
    plural: 'cavaquinhos',
    quem: 'quem toca ou quer aprender cavaquinho',
    guias: ['presente-para-quem-toca-cavaquinho', 'melhor-cavaquinho-para-iniciante'],
    dicas: [
      {
        titulo: 'Acústico ou elétrico',
        texto:
          'O elétrico (com captador) liga na caixa de som e é o do pagode ao vivo. Para tocar em casa e na roda, o acústico basta.',
      },
      {
        titulo: 'Laminado para começar',
        texto:
          'Madeira maciça soa melhor, mas os laminados de entrada aguentam melhor calor e umidade e são uma boa compra para quem está começando.',
      },
      {
        titulo: 'Cordas de aço cansam os dedos',
        texto: 'No começo é normal doer. Um afinador e um jogo de cordas de reserva são bons complementos para o presente.',
      },
    ],
  },
  {
    cat: 'baixo',
    kit: ['sheldon-bss150', 'cabo-santo-angelo-p10', 'correia-basso-cla-13'],
    nome: 'Baixo',
    plural: 'baixos',
    quem: 'quem toca ou quer aprender contrabaixo',
    guias: ['presente-para-baixista', 'melhor-baixo-para-iniciante'],
    dicas: [
      {
        titulo: '4 cordas para começar',
        texto: 'O baixo de 4 cordas é o padrão para aprender. O de 5 cordas é para quem já toca e quer notas mais graves.',
      },
      {
        titulo: 'Precisa de amplificador de baixo',
        texto:
          'Amplificador de guitarra não aguenta o grave do baixo. Se a pessoa ainda não tem, procure um kit ou some um cubo de baixo pequeno.',
      },
      {
        titulo: 'Para quem já tem baixo',
        texto: 'Encordoamento novo, correia larga ou um afinador de pedal costumam agradar mais do que outro instrumento.',
      },
    ],
  },
  {
    cat: 'bateria',
    fem: true,
    nome: 'Bateria',
    plural: 'baterias',
    quem: 'quem toca ou quer aprender bateria',
    guias: ['presente-para-baterista', 'melhor-bateria-eletronica', 'melhor-bateria-infantil'],
    dicas: [
      {
        titulo: 'Eletrônica ou acústica',
        texto:
          'A eletrônica dá para tocar de fone, o que resolve o barulho em apartamento. A acústica precisa de espaço e de vizinhos tolerantes.',
      },
      {
        titulo: 'Confira o que vem no kit',
        texto: 'Banco, pedal do bumbo, baquetas e pratos nem sempre estão incluídos. Leia a lista do anúncio antes de comprar.',
      },
      {
        titulo: 'Para quem já tem bateria',
        texto: 'Baquetas, pad de estudo, banco melhor ou peles novas são presentes certeiros e bem mais baratos.',
      },
    ],
  },
  {
    cat: 'violino',
    nome: 'Violino',
    plural: 'violinos',
    quem: 'quem toca ou quer aprender violino',
    guias: ['melhor-violino-para-iniciante', 'presente-para-musico'],
    dicas: [
      {
        titulo: 'Tamanho certo',
        texto: 'O 4/4 é o de adulto. Criança usa 1/2 ou 3/4, conforme a idade e o comprimento do braço: na dúvida, pergunte ao professor.',
      },
      {
        titulo: 'Reserve um ajuste',
        texto:
          'Violinos de entrada costumam precisar de regulagem de cavalete e cordas num luthier. Vale guardar um pouco do orçamento para isso.',
      },
      {
        titulo: 'Estojo, arco e breu',
        texto: 'Confira se vêm no kit. Sem breu, o arco não tira som das cordas.',
      },
    ],
  },
  {
    cat: 'percussao',
    nome: 'Instrumento de Percussão',
    plural: 'instrumentos de percussão',
    quem: 'quem gosta de ritmo',
    guias: ['melhor-cajon', 'melhor-kalimba', 'melhor-xilofone-infantil', 'presente-para-musico'],
    dicas: [
      {
        titulo: 'Cajón para tocar em casa',
        texto: 'Acompanha violão em qualquer estilo e não precisa de amplificador. O modelo com esteira (som parecido com o da caixa) é o mais procurado.',
      },
      {
        titulo: 'Para quem não toca nada',
        texto: 'Kalimba, pandeiro e ganzá são baratos, fáceis de começar e divertidos para presentear quem nunca tocou um instrumento.',
      },
      {
        titulo: 'Tamanho e afinação',
        texto: 'Pandeiro, zabumba e atabaque mudam de som com o tamanho. Veja a medida no anúncio e prefira os de pele afinável.',
      },
    ],
  },
];

export const PRESENTE_POR_CATEGORIA = new Map(PRESENTES_CATEGORIAS.map((p) => [p.cat, p]));
