// Páginas /cursos/<slug>/: um hub de estudo por instrumento. Cruza os cursos e e-books da
// Hotmart (src/data/infoprodutos.ts, pelo `tema`), livros do catálogo (fichas /produto/), as
// ferramentas grátis do site e os guias do blog que linkam a página. O texto é nosso; nada
// aqui diz que fizemos os cursos. Quem entra numa trilha (nivel) é escolha editorial, com o
// motivo dito no texto.

export interface PassoTrilha {
  /** Rótulo do nível no seletor. */
  nivel: string;
  /** O que fazer nessa fase, em 1 ou 2 frases. */
  texto: string;
  /** id em INFOPRODUTOS (curso ou e-book). */
  curso?: string;
  /** id do livro no catálogo (src/data/produtos/livro-*.json). */
  livro?: string;
  ferramenta: { href: string; nome: string };
}

export interface CursoInstrumento {
  slug: string;
  /** Tema em INFOPRODUTOS (agrupa cursos e e-books). */
  tema: string;
  nome: string;
  /** "de violão", "de canto": o complemento do título. */
  de: string;
  titulo: string;
  h1: string;
  descricao: string;
  intro: string;
  trilha: PassoTrilha[];
  /** O que olhar antes de comprar um curso desse instrumento. */
  escolher: { titulo: string; texto: string }[];
  gratisOuPago: string;
  livros: string[];
  ferramentas: { href: string; nome: string; texto: string }[];
  /** Guia de compra do instrumento no blog. */
  guiaCompra?: { href: string; nome: string };
  faq: { question: string; answer: string }[];
}

const metronomo = { href: '/metronomo/', nome: 'Metrônomo online' };
const acordes = { href: '/acordes/', nome: 'Dicionário de acordes' };
const escalas = { href: '/gerador-de-escalas/', nome: 'Gerador de escalas' };
const jogo = { href: '/aprender/jogo/', nome: 'Jogo das notas' };

const garantia = {
  question: 'E se eu não gostar do curso?',
  answer: 'Todo produto da Hotmart tem garantia de pelo menos 7 dias. Dentro do prazo, você pede o reembolso pela própria Hotmart, sem precisar justificar. Use a primeira semana para ver se a didática do professor funciona para você.',
};

export const CURSOS_INSTRUMENTOS: CursoInstrumento[] = [
  {
    slug: 'violao',
    tema: 'Violão',
    nome: 'Violão',
    de: 'de violão',
    titulo: 'Curso de Violão Online: Qual Escolher e Como Estudar',
    h1: 'Curso de violão online',
    descricao: 'O curso de violão online mais bem avaliado na Hotmart, livros para estudar junto, ferramentas grátis e uma trilha do primeiro acorde ao dedilhado.',
    intro: 'Violão é o instrumento que mais gente tenta aprender sozinha, e também o que mais gente larga no segundo mês, quando os dedos doem e a pestana não sai. Um curso resolve a parte mais difícil de estudar sozinho: a ordem. Abaixo está o curso que selecionamos pela nota dos alunos, os livros que completam o estudo e uma trilha para cada fase.',
    trilha: [
      { nivel: 'Do zero', texto: 'Afinar, segurar o violão, os primeiros acordes abertos e as batidas mais comuns. Dez a vinte minutos por dia, todo dia, rendem mais que uma tarde no fim de semana.', curso: 'metodo-violao-100', livro: 'livro-primeiros-acordes-ao-violao', ferramenta: { href: '/afinador/', nome: 'Afinador online' } },
      { nivel: 'Já toco o básico', texto: 'Pestana, troca de acordes no tempo e dedilhados. É a fase em que o metrônomo faz mais diferença: devagar e limpo antes de rápido.', curso: 'metodo-violao-100', livro: 'livro-metodo-paulinho-nogueira-violao', ferramenta: metronomo },
      { nivel: 'Quero ir além', texto: 'Campo harmônico, leitura de partitura e repertório. Um método clássico dá a técnica de mão direita que a cifra não ensina.', livro: 'livro-iniciacao-ao-violao-vol-1-henrique-pinto', curso: 'ebook-caminhos-da-improvisacao', ferramenta: acordes },
    ],
    escolher: [
      { titulo: 'Ordem clara', texto: 'O curso precisa dizer o que estudar hoje e o que vem depois. Aula solta no YouTube ensina, mas não organiza.' },
      { titulo: 'Exercício, não só música', texto: 'Tocar música é a recompensa; o que faz a mão evoluir é exercício de troca de acordes, ritmo e dedilhado.' },
      { titulo: 'Professor que você entende', texto: 'Veja aulas gratuitas do professor no YouTube antes de comprar. Se a explicação não entra, o curso inteiro não vai entrar.' },
      { titulo: 'Acesso e suporte', texto: 'Acesso vitalício e um canal para tirar dúvidas valem mais que um número grande de aulas.' },
    ],
    gratisOuPago: 'Dá para aprender violão só com conteúdo grátis, e muita gente aprendeu assim. O problema é a ordem: no YouTube cada vídeo começa de um lugar diferente, e você passa mais tempo escolhendo o que estudar do que estudando. Um curso pago vale quando você já tentou sozinho, travou e quer um caminho do começo ao fim.',
    livros: ['livro-primeiros-acordes-ao-violao', 'livro-metodo-paulinho-nogueira-violao', 'livro-iniciacao-ao-violao-vol-1-henrique-pinto', 'livro-3250-acordes-para-violao', 'livro-harmonia-aplicada-violao-guitarra-nelson-faria'],
    ferramentas: [
      { href: '/afinador/', nome: 'Afinador online', texto: 'Afina o violão pelo microfone do celular ou do computador.' },
      { href: '/acordes/', nome: 'Dicionário de acordes', texto: 'Desenho de cada acorde no braço, com as variações.' },
      { href: '/metronomo/', nome: 'Metrônomo online', texto: 'Para estudar troca de acordes e batidas no tempo.' },
    ],
    guiaCompra: { href: '/blog/melhor-violao-para-iniciante/', nome: 'Melhor violão para iniciante' },
    faq: [
      { question: 'Quanto tempo leva para aprender violão?', answer: 'Com 20 a 30 minutos de estudo por dia, a maioria das pessoas toca músicas simples com acordes abertos em dois a três meses. Pestana e dedilhados mais limpos costumam levar de seis meses a um ano. O que mais pesa é a regularidade, não a duração de cada sessão.' },
      { question: 'Curso de violão online funciona?', answer: 'Funciona para quem estuda com constância. A vantagem do curso é dar a ordem do que estudar e mostrar a mão de perto. A desvantagem é ninguém corrigir sua postura ao vivo: grave um vídeo seu de vez em quando e compare com a aula.' },
      { question: 'Preciso saber ler partitura?', answer: 'Não para começar. A maioria dos cursos de violão popular usa cifra e tablatura. Partitura passa a fazer diferença no violão clássico e para quem quer tocar em grupo ou estudar harmonia a fundo.' },
      garantia,
    ],
  },
  {
    slug: 'guitarra',
    tema: 'Guitarra',
    nome: 'Guitarra',
    de: 'de guitarra',
    titulo: 'Curso de Guitarra Online: os Mais Bem Avaliados e Qual Escolher',
    h1: 'Curso de guitarra online',
    descricao: 'Os cursos de guitarra online mais bem avaliados na Hotmart, comparados por nível e preço, com livros, ferramentas grátis e uma trilha do primeiro power chord ao solo.',
    intro: 'Guitarra tem uma armadilha que o violão não tem: dá para passar anos tocando os mesmos riffs sem evoluir. Os cursos abaixo foram escolhidos pela nota e pelo volume de avaliações de alunos na Hotmart, e cada um serve a um ponto diferente do caminho. A trilha mostra qual faz sentido para você agora.',
    trilha: [
      { nivel: 'Do zero', texto: 'Postura, palheta alternada, power chords e os primeiros riffs. Estude com o amplificador baixo ou de fone e sempre com metrônomo.', curso: 'guitarra-intensiva', livro: 'livro-como-tocar-guitarra-passo-a-passo', ferramenta: metronomo },
      { nivel: 'Já toco o básico', texto: 'Pentatônica no braço todo, bends, vibrato e os primeiros solos. É a fase em que um curso focado em estilo rende mais.', curso: 'guitarra-rock-academy', livro: 'livro-metodo-moderno-de-guitarra-berklee', ferramenta: escalas },
      { nivel: 'Quero ir além', texto: 'Harmonia, improvisação sobre acordes e campo harmônico. Aqui a teoria deixa de ser chata porque explica o que você já toca.', curso: 'ebook-caminhos-da-improvisacao', livro: 'livro-harmonia-aplicada-violao-guitarra-nelson-faria', ferramenta: escalas },
    ],
    escolher: [
      { titulo: 'Estilo do professor', texto: 'Um curso de rock e um curso completo ensinam coisas diferentes. Escolha pelo som que você quer tirar.' },
      { titulo: 'Técnica com método', texto: 'Palheta alternada, legato e vibrato precisam de exercício guiado, com andamento marcado e progressão.' },
      { titulo: 'Material de apoio', texto: 'Tablaturas em PDF e backing tracks poupam horas e fazem o estudo render.' },
      { titulo: 'Tempo de mercado', texto: 'Professor que está há anos na Hotmart e tem muitas avaliações já passou pelo crivo de milhares de alunos.' },
    ],
    gratisOuPago: 'Para os primeiros riffs, o conteúdo grátis basta. O curso pago faz diferença quando você trava no platô: toca alguns riffs, sabe a pentatônica numa posição e não sabe o que estudar a seguir. É ali que uma sequência pensada por um professor encurta o caminho.',
    livros: ['livro-como-tocar-guitarra-passo-a-passo', 'livro-metodo-moderno-de-guitarra-berklee', 'livro-harmonia-aplicada-violao-guitarra-nelson-faria', 'livro-acordes-arpejos-e-escalas-nelson-faria', 'livro-a-arte-da-improvisacao-nelson-faria', 'livro-escalas-para-improvisacao-luciano-alves'],
    ferramentas: [
      { href: '/gerador-de-escalas/', nome: 'Gerador de escalas', texto: 'Desenha qualquer escala no braço, em qualquer tom.' },
      { href: '/metronomo/', nome: 'Metrônomo online', texto: 'Para subir o andamento dos exercícios aos poucos.' },
      { href: '/tablaturas/', nome: 'Tablaturas', texto: 'Riffs para praticar, com a tablatura completa.' },
    ],
    guiaCompra: { href: '/blog/melhores-guitarras-eletricas-para-iniciantes-2026/', nome: 'Melhores guitarras para começar' },
    faq: [
      { question: 'Qual o melhor curso de guitarra online?', answer: 'Depende do seu ponto de partida. Para começar do zero, um curso completo com ordem do básico ao avançado; para quem já toca e quer rock e solos, um curso focado no estilo. A tabela desta página compara nota, avaliações, nível e preço de cada um.' },
      { question: 'Dá para aprender guitarra sem amplificador?', answer: 'Dá para estudar técnica de mão esquerda e palheta sem amplificador, mas o som limpo engana: erros que somem sem distorção aparecem com ela. Um amplificador pequeno ou uma interface com simulador no fone resolve.' },
      { question: 'Começo pelo violão ou pela guitarra?', answer: 'Pelo instrumento que toca a música que você quer tocar. Guitarra tem cordas mais finas e é mais fácil de apertar no começo; violão constrói mais força. Os dois se ajudam depois.' },
      garantia,
    ],
  },
  {
    slug: 'piano-e-teclado',
    tema: 'Piano e teclado',
    nome: 'Piano e teclado',
    de: 'de piano e teclado',
    titulo: 'Curso de Piano e Teclado Online: Qual Escolher em 2026',
    h1: 'Curso de piano e teclado online',
    descricao: 'Curso de piano e teclado online bem avaliado na Hotmart, cifras com aula em vídeo, livros clássicos de método e ferramentas grátis, com uma trilha por nível.',
    intro: 'Piano e teclado têm uma vantagem para quem começa: a nota está ali, visível, sem afinação nem calo. A dificuldade vem depois, quando as duas mãos precisam fazer coisas diferentes. Os cursos e livros desta página foram escolhidos para atravessar essa fase.',
    trilha: [
      { nivel: 'Do zero', texto: 'Notas no teclado, postura das mãos e acordes básicos com a mão esquerda. Cifras simples dão o gosto de tocar música desde a primeira semana.', curso: 'metodo-triade-piano', livro: 'livro-curso-de-piano-para-adultos-leila-fletcher', ferramenta: jogo },
      { nivel: 'Já toco o básico', texto: 'Independência das mãos, inversões de acordes e ritmos de acompanhamento. Exercícios de técnica curtos todo dia evitam o vício de tocar só o que já sabe.', curso: 'ebook-70-cifras-gospel', livro: 'livro-o-pianista-virtuoso-hanon-schott', ferramenta: metronomo },
      { nivel: 'Quero ir além', texto: 'Harmonia, leitura de partitura e improvisação. É quando a teoria passa a explicar o que a mão já faz.', curso: 'metodo-triade-piano', livro: 'livro-harmonia-funcional-carlos-almada', ferramenta: acordes },
    ],
    escolher: [
      { titulo: 'Popular ou erudito', texto: 'Curso de piano popular ensina cifra e acompanhamento; método erudito ensina leitura e técnica. Escolha pelo repertório.' },
      { titulo: 'Câmera nas mãos', texto: 'Aula boa de piano mostra as duas mãos de cima, com as teclas visíveis. Confira numa aula gratuita.' },
      { titulo: 'Teclado de 61 teclas basta?', texto: 'Para começar, sim. Para piano erudito, um piano digital de 88 teclas com peso faz diferença cedo.' },
      { titulo: 'Material para imprimir', texto: 'Partituras e cifras em PDF fazem o estudo longe da tela render mais.' },
    ],
    gratisOuPago: 'Aplicativos e vídeos grátis ensinam as primeiras músicas. O curso pago vale quando você quer tocar de ouvido, acompanhar a igreja ou a banda e entender harmonia, porque essas coisas dependem de uma sequência que o conteúdo solto não dá.',
    livros: ['livro-curso-de-piano-para-adultos-leila-fletcher', 'livro-curso-de-piano-mario-mascarenhas-vol-1', 'livro-metodo-rapido-teclado-mascarenhas-vol-1', 'livro-o-pianista-virtuoso-hanon-schott', 'livro-a-dose-do-dia-piano', 'livro-harmonia-funcional-carlos-almada'],
    ferramentas: [
      { href: '/aprender/jogo/', nome: 'Jogo das notas', texto: 'Treina a leitura das notas na pauta, em poucos minutos por dia.' },
      { href: '/acordes/', nome: 'Dicionário de acordes', texto: 'Para conferir a formação de cada acorde.' },
      { href: '/metronomo/', nome: 'Metrônomo online', texto: 'Estudo de técnica com andamento marcado.' },
    ],
    guiaCompra: { href: '/blog/melhor-teclado-para-iniciantes/', nome: 'Melhor teclado para começar' },
    faq: [
      { question: 'Dá para aprender piano em um teclado?', answer: 'Dá para aprender notas, acordes e acompanhamento num teclado comum. Para técnica de piano, um instrumento com teclas de peso ajuda, porque o toque leve do teclado não prepara a mão para o piano acústico.' },
      { question: 'Quanto tempo leva para tocar piano?', answer: 'Acompanhamentos simples com acordes saem em poucos meses de estudo diário. Tocar com independência das duas mãos e ler partitura com fluência costuma levar de um a dois anos.' },
      { question: 'Preciso aprender partitura?', answer: 'Para piano popular e acompanhamento, cifra resolve. Para repertório erudito, partitura é indispensável. Um caminho comum é começar pela cifra e aprender leitura em paralelo.' },
      garantia,
    ],
  },
  {
    slug: 'canto',
    tema: 'Canto',
    nome: 'Canto',
    de: 'de canto',
    titulo: 'Curso de Canto Online: Qual Escolher e o Que Esperar',
    h1: 'Curso de canto online',
    descricao: 'Curso de canto online bem avaliado na Hotmart, livros de técnica vocal e o que esperar de aprender a cantar pela internet, com trilha por nível.',
    intro: 'Canto é o instrumento que não se vê, e por isso é o mais difícil de aprender sozinho: você não percebe a tensão na garganta até ela virar rouquidão. Um curso dá os exercícios de respiração, apoio e afinação na ordem certa. Para quem canta sério, aula presencial em algum momento continua valendo.',
    trilha: [
      { nivel: 'Do zero', texto: 'Respiração, postura e afinação com escalas simples. Cante gravando: a voz que você ouve por dentro é diferente da que sai.', livro: 'livro-canto-uma-expressao', curso: 'pilares-do-canto', ferramenta: { href: '/afinador/', nome: 'Afinador online' } },
      { nivel: 'Já canto', texto: 'Apoio, passagem de registro e extensão. Aqui a técnica protege a voz de quem canta muitas horas por semana.', curso: 'pilares-do-canto', livro: 'livro-canto-popular-berklee', ferramenta: { href: '/afinador/', nome: 'Afinador online' } },
      { nivel: 'Quero ir além', texto: 'Interpretação, estilo e leitura. Saber teoria ajuda a conversar com músicos e a montar o próprio repertório.', curso: 'pilares-do-canto', livro: 'livro-teoria-da-musica-bohumil-med', ferramenta: jogo },
    ],
    escolher: [
      { titulo: 'Saúde vocal no centro', texto: 'Curso sério de canto fala de aquecimento, descanso e limites antes de falar de agudo.' },
      { titulo: 'Exercício com áudio', texto: 'Vocalizes com áudio para acompanhar valem mais que aula teórica sobre aparelho fonador.' },
      { titulo: 'Retorno sobre a sua voz', texto: 'Se o curso tem canal para mandar gravações e receber correção, ele se aproxima da aula presencial.' },
      { titulo: 'Nível certo', texto: 'Alguns cursos são para quem já canta. Leia o público de cada um antes de comprar.' },
    ],
    gratisOuPago: 'Vocalizes grátis existem aos montes. O que o curso pago traz é a ordem e o porquê de cada exercício. Se sentir dor ou rouquidão frequente, procure um fonoaudiólogo antes de qualquer curso.',
    livros: ['livro-canto-uma-expressao', 'livro-canto-popular-berklee', 'livro-teoria-da-musica-bohumil-med'],
    ferramentas: [
      { href: '/afinador/', nome: 'Afinador online', texto: 'Mostra se a nota cantada está afinada, pelo microfone.' },
      { href: '/aprender/jogo/', nome: 'Jogo das notas', texto: 'Treino de leitura de notas para quem quer ler partitura.' },
      { href: '/metronomo/', nome: 'Metrônomo online', texto: 'Para estudar divisão rítmica da melodia.' },
    ],
    guiaCompra: { href: '/blog/melhor-microfone-para-cantar/', nome: 'Melhor microfone para cantar' },
    faq: [
      { question: 'Dá para aprender a cantar online?', answer: 'Dá para aprender respiração, afinação e os fundamentos da técnica. O limite é o retorno: ninguém ouve sua voz ao vivo. Gravar-se e comparar com a aula compensa parte disso; para quem quer cantar profissionalmente, algumas aulas presenciais completam o estudo.' },
      { question: 'Qualquer pessoa pode aprender a cantar?', answer: 'Quase todo mundo pode cantar afinado com treino. Afinação é uma habilidade que se desenvolve com escuta e exercício, não um dom que se tem ou não tem.' },
      { question: 'Quanto tempo de estudo por dia?', answer: 'Para voz, sessões curtas e frequentes rendem mais e cansam menos: 15 a 30 minutos por dia, sempre com aquecimento antes.' },
      garantia,
    ],
  },
  {
    slug: 'cavaquinho',
    tema: 'Cavaquinho',
    nome: 'Cavaquinho',
    de: 'de cavaquinho',
    titulo: 'Curso de Cavaquinho Online: Curso, Cifras e Método',
    h1: 'Curso de cavaquinho online',
    descricao: 'Curso de cavaquinho online, e-books com centenas de cifras simplificadas e o método clássico do Henrique Cazes, com trilha do primeiro acorde ao samba.',
    intro: 'O cavaquinho é pequeno, barato e está no centro do samba e do pagode. Começar é rápido; tocar no tempo da roda é que pede estudo. Aqui estão o curso de iniciação e os e-books de cifras que selecionamos pela nota dos compradores, e os livros que dão base.',
    trilha: [
      { nivel: 'Do zero', texto: 'Afinação, os primeiros acordes e a batida de samba mais simples. Um curso curto e barato basta para essa fase.', curso: 'curso-basico-de-cavaco', livro: 'livro-iniciacao-ao-cavaquinho', ferramenta: { href: '/afinador/cavaquinho/', nome: 'Afinador de cavaquinho' } },
      { nivel: 'Já toco o básico', texto: 'Repertório. Tocar muitas músicas com cifra simplificada é o que firma as trocas de acorde e a mão direita.', curso: 'ebook-355-musicas-cavaquinho', livro: 'livro-escola-moderna-do-cavaquinho-henrique-cazes', ferramenta: metronomo },
      { nivel: 'Quero ir além', texto: 'Centro, solo e harmonia do choro. O método do Henrique Cazes é referência para essa fase.', curso: 'ebook-350-cifras-cavaquinho-victor-cazzoli', livro: 'livro-escola-moderna-do-cavaquinho-henrique-cazes', ferramenta: acordes },
    ],
    escolher: [
      { titulo: 'Afinação usada', texto: 'Confira se o curso usa a afinação mais comum (Ré, Sol, Si, Ré) ou outra; muda os desenhos dos acordes.' },
      { titulo: 'Mão direita', texto: 'No cavaquinho o ritmo é metade do instrumento. O curso precisa ensinar as levadas, não só os acordes.' },
      { titulo: 'Cifra simplificada', texto: 'Cifras com acordes fáceis deixam você tocar música de verdade cedo, o que segura a motivação.' },
      { titulo: 'Repertório do seu estilo', texto: 'Samba, pagode, choro e gospel pedem repertórios diferentes. Veja a lista de músicas antes de comprar.' },
    ],
    gratisOuPago: 'Cifras grátis existem para quase toda música, mas muitas vêm com acordes difíceis ou erradas. O valor dos e-books pagos está na cifra revisada e simplificada; o do curso, na mão direita, que cifra nenhuma ensina.',
    livros: ['livro-iniciacao-ao-cavaquinho', 'livro-escola-moderna-do-cavaquinho-henrique-cazes', 'livro-dicionario-historia-social-do-samba'],
    ferramentas: [
      { href: '/afinador/cavaquinho/', nome: 'Afinador de cavaquinho', texto: 'Afinação Ré, Sol, Si, Ré pelo microfone.' },
      { href: '/metronomo/', nome: 'Metrônomo online', texto: 'Para firmar a levada no tempo.' },
      { href: '/acordes/', nome: 'Dicionário de acordes', texto: 'Formação dos acordes para conferir a cifra.' },
    ],
    guiaCompra: { href: '/blog/melhor-cavaquinho-para-iniciante/', nome: 'Melhor cavaquinho para começar' },
    faq: [
      { question: 'Cavaquinho é fácil de aprender?', answer: 'Os primeiros acordes saem rápido, porque o braço é curto e são só quatro cordas. O desafio é a mão direita: as levadas de samba e pagode pedem tempo e metrônomo.' },
      { question: 'Qual a afinação do cavaquinho?', answer: 'A mais usada no Brasil é Ré, Sol, Si, Ré (da corda mais grave para a mais aguda). O afinador de cavaquinho do site já vem nessa afinação.' },
      { question: 'Vale comprar e-book de cifras?', answer: 'Vale se você quer repertório pronto e revisado, com acordes simplificados. Para músicas soltas, os sites de cifra grátis resolvem; o e-book poupa o trabalho de conferir e simplificar cada uma.' },
      garantia,
    ],
  },
  {
    slug: 'percussao',
    tema: 'Percussão',
    nome: 'Percussão e bateria',
    de: 'de percussão e bateria',
    titulo: 'Curso de Pandeiro e Bateria Online: Cursos e Métodos',
    h1: 'Curso de pandeiro e bateria online',
    descricao: 'Curso de pandeiro online, e-book para baterista iniciante e métodos de bateria e rítmica, com uma trilha para estudar percussão em casa.',
    intro: 'Percussão se aprende com o corpo: a mão sabe antes da cabeça. Por isso vídeo funciona bem para pandeiro e bateria, desde que o curso mostre as mãos de perto e devagar. Selecionamos o curso de pandeiro e o e-book de bateria pela nota dos alunos, e os livros que dão base de leitura rítmica.',
    trilha: [
      { nivel: 'Do zero', texto: 'Postura, os toques básicos e o primeiro ritmo em andamento lento. Contar em voz alta ajuda mais do que parece.', curso: 'pandeiro-online', livro: 'livro-bateria-metodo-pratico-berklee', ferramenta: metronomo },
      { nivel: 'Já toco o básico', texto: 'Variações de ritmo, viradas e independência. Estude com metrônomo e grave para conferir se está no tempo.', curso: 'ebook-manual-do-batera', livro: 'livro-ritmica-gramani', ferramenta: metronomo },
      { nivel: 'Quero ir além', texto: 'Leitura de partitura de percussão, que abre a porta para tocar em grupo, escola de samba e orquestra.', curso: 'partitura-facil-percussao', livro: 'livro-bona-metodo-de-divisao-musical', ferramenta: jogo },
    ],
    escolher: [
      { titulo: 'Mãos em close', texto: 'Em percussão a técnica está no detalhe do toque. A aula precisa mostrar as mãos de perto e em câmera lenta.' },
      { titulo: 'Material do instrumento', texto: 'Pandeiro de nylon e de couro soam e respondem diferente. Veja se o curso fala do que você tem.' },
      { titulo: 'Ritmos brasileiros', texto: 'Samba, choro, baião e partido-alto pedem levadas próprias. Confira a lista de ritmos.' },
      { titulo: 'Leitura rítmica', texto: 'Mesmo para tocar de ouvido, entender divisão rítmica acelera tudo.' },
    ],
    gratisOuPago: 'Os ritmos básicos estão em vídeos grátis. O curso pago vale pela progressão: do toque isolado à levada completa, com exercícios de independência que vídeo solto raramente ensina na ordem.',
    livros: ['livro-bateria-metodo-pratico-berklee', 'livro-ritmica-gramani', 'livro-bona-metodo-de-divisao-musical', 'livro-dicionario-historia-social-do-samba'],
    ferramentas: [
      { href: '/metronomo/', nome: 'Metrônomo online', texto: 'O instrumento de estudo mais importante do percussionista.' },
      { href: '/aprender/jogo/', nome: 'Jogo das notas', texto: 'Treino de leitura para quem vai encarar a partitura.' },
    ],
    guiaCompra: { href: '/blog/melhor-bateria-eletronica-custo-beneficio/', nome: 'Melhor bateria eletrônica' },
    faq: [
      { question: 'Dá para aprender bateria em apartamento?', answer: 'Dá, com bateria eletrônica e fone, ou com pad de estudo e baquetas para a técnica de mão. Bateria acústica em apartamento costuma gerar problema com vizinhos, mesmo com abafadores.' },
      { question: 'Pandeiro de nylon ou de couro para começar?', answer: 'Nylon é mais estável, não muda com o tempo e é mais comum no samba de roda e pagode. Couro tem som mais grave e tradicional, usado no choro, e varia com a umidade.' },
      { question: 'Preciso ler partitura para tocar percussão?', answer: 'Não para tocar de ouvido. Para tocar em grupo, escola de samba organizada ou orquestra, leitura de divisão rítmica faz muita diferença.' },
      garantia,
    ],
  },
  {
    slug: 'teoria-musical',
    tema: 'Teoria e leitura',
    nome: 'Teoria musical',
    de: 'de teoria musical',
    titulo: 'Curso de Teoria Musical e Partitura Online: Qual Escolher',
    h1: 'Curso de teoria musical online',
    descricao: 'Cursos de teoria musical e leitura de partitura online bem avaliados na Hotmart, e-book de improvisação, livros clássicos de teoria e ferramentas grátis.',
    intro: 'Teoria musical tem fama de chata porque costuma ser ensinada antes de fazer sentido. Ensinada junto com o instrumento, ela explica por que um acorde soa bem depois do outro e encurta anos de tentativa e erro. Os cursos e livros abaixo cobrem leitura, notas, harmonia e improvisação.',
    trilha: [
      { nivel: 'Do zero', texto: 'Nome das notas, pauta, figuras rítmicas e compasso. Poucos minutos de leitura por dia funcionam melhor que uma maratona.', curso: 'dominando-as-notas-musicais', livro: 'livro-teoria-da-musica-bohumil-med', ferramenta: jogo },
      { nivel: 'Já sei o básico', texto: 'Intervalos, escalas, formação de acordes e campo harmônico. É aqui que a teoria começa a aparecer no instrumento.', curso: 'partitura-facil-percussao', livro: 'livro-bona-metodo-de-divisao-musical', ferramenta: escalas },
      { nivel: 'Quero ir além', texto: 'Harmonia funcional e improvisação: entender a música que você toca e criar sobre ela.', curso: 'ebook-caminhos-da-improvisacao', livro: 'livro-harmonia-e-improvisacao-chediak-kit', ferramenta: acordes },
    ],
    escolher: [
      { titulo: 'Teoria aplicada', texto: 'O melhor curso de teoria mostra cada conceito soando, de preferência no seu instrumento.' },
      { titulo: 'Exercícios de leitura', texto: 'Ler partitura é prática, não conceito. Procure material com muitos exercícios.' },
      { titulo: 'Público certo', texto: 'Há cursos para percussionistas, para produtores e para quem toca harmonia. Leia para quem cada um foi feito.' },
      { titulo: 'Ouvido junto', texto: 'Teoria sem percepção vira decoreba. Curso que treina o ouvido junto rende mais.' },
    ],
    gratisOuPago: 'Os conceitos básicos estão em livros e vídeos grátis. O pago vale pela aplicação: um professor que liga a teoria ao repertório e dá exercícios em ordem, que é o que mais falta no estudo autodidata.',
    livros: ['livro-teoria-da-musica-bohumil-med', 'livro-principios-basicos-da-musica-priolli', 'livro-bona-metodo-de-divisao-musical', 'livro-harmonia-e-improvisacao-chediak-kit', 'livro-harmonia-funcional-carlos-almada', 'livro-teoria-musical-para-leigos'],
    ferramentas: [
      { href: '/aprender/jogo/', nome: 'Jogo das notas', texto: 'Leitura de notas na pauta em rodadas curtas.' },
      { href: '/gerador-de-escalas/', nome: 'Gerador de escalas', texto: 'Monta qualquer escala, com as notas e o desenho.' },
      { href: '/acordes/', nome: 'Dicionário de acordes', texto: 'Formação de acordes nota por nota.' },
    ],
    guiaCompra: { href: '/blog/campo-harmonico-guitarra/', nome: 'Campo harmônico explicado' },
    faq: [
      { question: 'Preciso de teoria musical para tocar?', answer: 'Não para começar. Muita gente toca bem de ouvido. A teoria ajuda a aprender mais rápido, a tocar com outros músicos e a improvisar e compor com intenção.' },
      { question: 'Quanto tempo leva para ler partitura?', answer: 'O básico de leitura (notas na pauta e figuras rítmicas) sai em algumas semanas de prática diária. Ler com fluência, à primeira vista, leva anos e depende de praticar sempre.' },
      { question: 'Qual livro de teoria musical para começar?', answer: 'Teoria da Música, de Bohumil Med, e Princípios Básicos da Música, de Maria Luisa Priolli, são os mais usados em escolas de música no Brasil. Para leitura rítmica, o método Bona.' },
      garantia,
    ],
  },
  {
    slug: 'producao-musical',
    tema: 'Produção musical',
    nome: 'Produção musical',
    de: 'de produção musical',
    titulo: 'Curso de Produção Musical Online: FL Studio e Home Studio',
    h1: 'Curso de produção musical online',
    descricao: 'Cursos de FL Studio e de gravação em home studio bem avaliados na Hotmart, teoria para produtores, livros e guias para começar a produzir música em casa.',
    intro: 'Produzir música em casa nunca foi tão barato: um computador, uma DAW e fones já bastam para começar. O que falta para a maioria é método: as DAWs têm centenas de funções e é fácil se perder em plugins. Os cursos abaixo cobrem a DAW e a teoria que o produtor autodidata costuma pular.',
    trilha: [
      { nivel: 'Do zero', texto: 'A DAW: interface, padrões, piano roll e a primeira batida. Termine uma música curta antes de comprar qualquer plugin.', curso: 'fl-studio-absoluto', livro: 'livro-teoria-musical-para-leigos', ferramenta: { href: '/blog/como-gravar-guitarra-no-computador/', nome: 'Guia de gravação no computador' } },
      { nivel: 'Já produzo', texto: 'Notas, escalas e acordes para compor melodias e harmonias que funcionam, sem depender de preset.', curso: 'dominando-as-notas-musicais', livro: 'livro-harmonia-funcional-carlos-almada', ferramenta: escalas },
      { nivel: 'Quero gravar', texto: 'Gravar voz e instrumento em casa, editar, mixar, masterizar e subir a música para o streaming. Monitorar em fone ou monitor de referência confiável muda a mixagem.', curso: 'grave-voce-mesmo-sua-musica', livro: 'livro-o-som-e-o-sentido-wisnik', ferramenta: metronomo },
    ],
    escolher: [
      { titulo: 'A DAW que você usa', texto: 'Curso de FL Studio ensina FL Studio. Os conceitos passam para outras DAWs, os atalhos não.' },
      { titulo: 'Projeto do começo ao fim', texto: 'O curso precisa terminar músicas, não só mostrar funções.' },
      { titulo: 'Teoria para produtor', texto: 'Escala e acorde no piano roll economizam horas de tentativa.' },
      { titulo: 'Sem depender de plugin pago', texto: 'Bom curso de início usa os recursos nativos da DAW.' },
    ],
    gratisOuPago: 'Tutoriais grátis cobrem quase toda função da DAW. O curso pago vale por amarrar tudo num fluxo de trabalho, do primeiro loop à música exportada, que é o que separa quem termina músicas de quem tem cem projetos abertos.',
    livros: ['livro-teoria-musical-para-leigos', 'livro-harmonia-funcional-carlos-almada', 'livro-o-som-e-o-sentido-wisnik'],
    ferramentas: [
      { href: '/gerador-de-escalas/', nome: 'Gerador de escalas', texto: 'As notas de cada escala para usar no piano roll.' },
      { href: '/acordes/', nome: 'Dicionário de acordes', texto: 'Formação de acordes para montar progressões.' },
      { href: '/metronomo/', nome: 'Metrônomo online', texto: 'Para gravar instrumentos no tempo.' },
    ],
    guiaCompra: { href: '/blog/melhor-interface-de-audio-para-guitarra-2026/', nome: 'Melhor interface de áudio' },
    faq: [
      { question: 'Qual DAW aprender primeiro?', answer: 'A que tem mais conteúdo no estilo que você quer produzir. FL Studio é muito usado em beats, funk e eletrônica; Reaper e Cubase em gravação de bandas; GarageBand é gratuito no Mac. Os conceitos passam de uma para outra.' },
      { question: 'Preciso de interface de áudio para produzir?', answer: 'Para produzir só com instrumentos virtuais, não. Para gravar voz ou instrumento, sim: a interface dá entrada de qualidade e latência baixa.' },
      { question: 'Produtor precisa saber teoria musical?', answer: 'Não é obrigatório, mas saber escalas e acordes acelera muito a composição e evita depender de presets e loops prontos.' },
      garantia,
    ],
  },
];

export const cursoInstrumentoPorTema = (tema: string) => CURSOS_INSTRUMENTOS.find((c) => c.tema === tema);
