// Seções da página /livros/. Os livros são produtos do catálogo (src/data/produtos/livro-*.json,
// categoria 'livro'); aqui fica só a curadoria: em que seção cada um entra, a ordem e o
// "por onde começar" de cada seção, com o motivo. Nota, avaliações e preço saem do catálogo.

export interface EscolhaLivro {
  id: string;
  perfil: string;
  motivo: string;
}

export interface SecaoLivros {
  id: string;
  titulo: string;
  /** Rótulo curto para o índice da página. */
  curto: string;
  intro: string;
  escolhas: EscolhaLivro[];
  ids: string[];
  /** Guias do blog sobre o tema (slugs), quando existirem. */
  guias?: string[];
}

export const SECOES_LIVROS: SecaoLivros[] = [
  {
    id: 'violao-e-guitarra',
    titulo: 'Livros de violão e guitarra',
    curto: 'Violão e guitarra',
    intro:
      'Métodos de violão conhecidos de quem estuda no Brasil, do primeiro acorde à harmonia e à improvisação. Para quem vai estudar sozinho, um método com exercícios em ordem rende mais que um livro de acordes solto.',
    escolhas: [
      { id: 'livro-iniciacao-ao-violao-vol-1-henrique-pinto', perfil: 'Para começar do zero', motivo: 'Método clássico de iniciação, com leitura de partitura desde a primeira lição; o volume 2 continua de onde ele para.' },
      { id: 'livro-metodo-paulinho-nogueira-violao', perfil: 'Para tocar música popular', motivo: 'Ensina acompanhamento e ritmos brasileiros com cifra, sem exigir leitura de partitura no começo.' },
      { id: 'livro-harmonia-aplicada-violao-guitarra-nelson-faria', perfil: 'Para quem já toca', motivo: 'Harmonia pensada no braço do instrumento: formação de acordes, tensões e rearmonização.' },
    ],
    ids: [
      'livro-iniciacao-ao-violao-vol-1-henrique-pinto',
      'livro-iniciacao-ao-violao-vol-2-henrique-pinto',
      'livro-metodo-paulinho-nogueira-violao',
      'livro-metodo-pratico-violao-paraguassu',
      'livro-novo-metodo-violao-carcassi-op-59',
      'livro-metodo-de-violao-fernando-azevedo',
      'livro-metodo-violao-canhoto-americo-jacomino',
      'livro-primeiros-acordes-ao-violao',
      'livro-abc-de-viola-e-violao-tonico-e-tinoco',
      'livro-violao-de-7-cordas-luiz-otavio-braga',
      'livro-acordes-arpejos-e-escalas-nelson-faria',
      'livro-harmonia-aplicada-violao-guitarra-nelson-faria',
      'livro-a-arte-da-improvisacao-nelson-faria',
      'livro-metodo-moderno-de-guitarra-berklee',
      'livro-como-tocar-guitarra-passo-a-passo',
      'livro-dicionario-de-acordes-cifrados-chediak',
      'livro-3250-acordes-para-violao',
    ],
  },
  {
    id: 'piano-e-teclado',
    titulo: 'Livros de piano e teclado',
    curto: 'Piano e teclado',
    intro:
      'Os métodos de piano mais conhecidos (Mascarenhas, Leila Fletcher, Schmoll) e os livros de técnica que vêm depois (Hanon, Czerny, Burgmüller). Teclado arranjador tem método próprio, mais rápido e com cifra.',
    escolhas: [
      { id: 'livro-curso-de-piano-leila-fletcher-vol-1', perfil: 'Para começar do zero', motivo: 'O método de piano com mais avaliações desta página; vai da leitura das notas às primeiras peças com as duas mãos.' },
      { id: 'livro-curso-de-piano-para-adultos-leila-fletcher', perfil: 'Para adulto iniciante', motivo: 'Mesmo caminho do método infantil, com repertório e ritmo de estudo pensados para quem começa depois de adulto.' },
      { id: 'livro-o-pianista-virtuoso-hanon-schott', perfil: 'Para ganhar técnica', motivo: 'Os 60 exercícios de independência e velocidade dos dedos que costumam entrar depois do primeiro ano de estudo.' },
    ],
    ids: [
      'livro-curso-de-piano-leila-fletcher-vol-1',
      'livro-curso-de-piano-leila-fletcher-vol-2',
      'livro-curso-de-piano-para-adultos-leila-fletcher',
      'livro-curso-de-piano-mario-mascarenhas-vol-1',
      'livro-curso-de-piano-mario-mascarenhas-vol-2',
      'livro-novo-metodo-para-piano-schmoll-1',
      'livro-meu-piano-e-divertido-vol-2',
      'livro-divirta-se-tocando-piano-1-ano',
      'livro-metodo-infantil-piano-francisco-russo',
      'livro-duas-maozinhas-no-teclado',
      'livro-metodo-rapido-teclado-mascarenhas-vol-1',
      'livro-o-pianista-virtuoso-hanon-schott',
      'livro-o-pianista-virtuoso-hanon-vitale',
      'livro-czerny-barrozo-netto-vol-1',
      'livro-czerny-o-primeiro-mestre-op-599',
      'livro-czerny-estudos-escolhidos-vol-1',
      'livro-burgmuller-25-estudos-op-100',
      'livro-a-dose-do-dia-piano',
      'livro-album-para-a-juventude-schumann',
    ],
  },
  {
    id: 'teoria-e-harmonia',
    titulo: 'Livros de teoria musical, leitura e harmonia',
    curto: 'Teoria e harmonia',
    intro:
      'Teoria serve para qualquer instrumento: leitura de partitura, ritmo, solfejo e harmonia. Bona e Pozzoli são livros clássicos de leitura e ditado musical; Bohumil Med é a referência de teoria em português.',
    escolhas: [
      { id: 'livro-teoria-da-musica-bohumil-med', perfil: 'Referência de teoria', motivo: 'Cobre de notas e intervalos a acordes e formas musicais; é o livro de consulta de teoria mais conhecido em português.' },
      { id: 'livro-bona-metodo-de-divisao-musical', perfil: 'Para aprender a ler ritmo', motivo: 'Exercícios curtos de divisão rítmica e leitura, um por dia; barato e muito adotado em escola de música.' },
      { id: 'livro-harmonia-e-improvisacao-chediak-kit', perfil: 'Harmonia de música popular', motivo: 'Os dois volumes de Almir Chediak sobre harmonia funcional e improvisação aplicadas à música brasileira.' },
    ],
    ids: [
      'livro-teoria-da-musica-bohumil-med',
      'livro-teoria-da-musica-exercicios-bohumil-med',
      'livro-principios-basicos-da-musica-priolli',
      'livro-compendio-teoria-elementar-osvaldo-lacerda',
      'livro-exercicios-teoria-elementar-ricordi',
      'livro-teoria-musical-para-leigos',
      'livro-bona-metodo-de-divisao-musical',
      'livro-bona-clave-de-fa',
      'livro-pozzoli-guia-teorico-pratico-1-e-2',
      'livro-pozzoli-guia-teorico-pratico-3-e-4',
      'livro-ritmica-gramani',
      'livro-harmonia-e-improvisacao-chediak-kit',
      'livro-harmonia-e-improvisacao-chediak-vol-2',
      'livro-harmonia-metodo-pratico-ian-guest-vol-1',
      'livro-harmonia-funcional-carlos-almada',
      'livro-harmonia-tradicional-hindemith',
      'livro-harmonia-schoenberg',
      'livro-escalas-para-improvisacao-luciano-alves',
    ],
  },
  {
    id: 'outros-instrumentos',
    titulo: 'Métodos de outros instrumentos e canto',
    curto: 'Outros instrumentos',
    intro:
      'Baixo, bateria, cavaquinho, ukulele, sopros, violino, acordeon, gaita e canto. Os métodos de Amadeu Russo (sax e metais) e o de Laoureux (violino) estão entre os mais avaliados da página.',
    escolhas: [
      { id: 'livro-metodo-completo-saxofone-amadeu-russo', perfil: 'Sopro', motivo: 'O método de saxofone mais avaliado desta página, com escalas e estudos em ordem de dificuldade.' },
      { id: 'livro-metodo-pratico-violino-laoureux-vol-1', perfil: 'Violino', motivo: 'Primeiro volume de um método clássico de violino: postura, arco e primeiras posições.' },
      { id: 'livro-contrabaixo-completo-jorge-pescara', perfil: 'Baixo', motivo: 'Técnica, leitura e levadas de estilos brasileiros e internacionais num livro só.' },
    ],
    ids: [
      'livro-contrabaixo-completo-jorge-pescara',
      'livro-bass-solo-nico-assumpcao',
      'livro-bateria-metodo-pratico-berklee',
      'livro-escola-moderna-do-cavaquinho-henrique-cazes',
      'livro-iniciacao-ao-cavaquinho',
      'livro-iniciacao-ao-ukulele',
      'livro-ukulele-para-leigos',
      'livro-metodo-completo-saxofone-amadeu-russo',
      'livro-metodo-completo-saxofone-klose',
      'livro-metodo-pistao-trombone-bombardino-amadeu-russo',
      'livro-metodo-pratico-flauta-transversal-galli',
      'livro-sopro-novo-flauta-doce-yamaha',
      'livro-minha-doce-flauta-doce-vol-1',
      'livro-metodo-flauta-doce-monkemeyer',
      'livro-metodo-pratico-violino-laoureux-vol-1',
      'livro-metodo-para-acordeon-alencar-terra',
      'livro-gaita-para-leigos',
      'livro-canto-uma-expressao',
      'livro-canto-popular-berklee',
    ],
  },
  {
    id: 'songbooks',
    titulo: 'Songbooks de música brasileira',
    curto: 'Songbooks',
    intro:
      'Os songbooks de Almir Chediak trazem melodia, letra e cifra revisadas com os próprios compositores. São o material de repertório de quem toca MPB e bossa nova.',
    escolhas: [],
    ids: [
      'livro-songbook-tom-jobim-vol-1',
      'livro-songbook-djavan-vol-1',
      'livro-songbook-caetano-veloso-vol-1',
      'livro-songbook-gilberto-gil-vol-1',
      'livro-songbook-bossa-nova-vol-2',
    ],
  },
  {
    id: 'biografias-e-historia',
    titulo: 'Biografias e livros sobre a história da música',
    curto: 'Biografias e história',
    intro:
      'Leitura para quem gosta de música, toque ou não: autobiografias de rock (Dave Grohl, Rita Lee, Ozzy, Bono), biografias de nomes da MPB e livros que contam a história da música de forma acessível.',
    escolhas: [
      { id: 'livro-rita-lee-uma-autobiografia', perfil: 'Biografia brasileira', motivo: 'A autobiografia de Rita Lee, a mais avaliada desta lista, contada no tom bem-humorado dela.' },
      { id: 'livro-o-contador-de-historias-dave-grohl', perfil: 'Biografia de rock', motivo: 'Dave Grohl conta do Nirvana ao Foo Fighters; leitura leve e boa opção de presente.' },
      { id: 'livro-uma-breve-historia-da-musica', perfil: 'História da música', motivo: 'Panorama curto e didático da música ocidental, da Idade Média ao século 20.' },
    ],
    ids: [
      'livro-rita-lee-uma-autobiografia',
      'livro-o-contador-de-historias-dave-grohl',
      'livro-surrender-bono',
      'livro-o-ultimo-ritual-ozzy-osbourne',
      'livro-scar-tissue-anthony-kiedis',
      'livro-heavier-than-heaven-kurt-cobain',
      'livro-ghost-rider-neil-peart',
      'livro-the-beatles-a-biografia-bob-spitz',
      'livro-belchior-jotabe-medeiros',
      'livro-travessia-milton-nascimento',
      'livro-eu-queria-ser-cassia-eller',
      'livro-roberto-carlos-outra-vez',
      'livro-uma-breve-historia-da-musica',
      'livro-o-livro-da-musica-classica',
      'livro-a-historia-da-musica-carpeaux',
      'livro-o-som-e-o-sentido-wisnik',
      'livro-dicionario-historia-social-do-samba',
      'livro-a-cura-pela-musica-levitin',
    ],
  },
  {
    id: 'infantil',
    titulo: 'Livros de música para crianças',
    curto: 'Para crianças',
    intro:
      'Livros ilustrados para apresentar instrumentos e compositores, e jogos para musicalização. Para a criança que já vai estudar um instrumento, os métodos infantis estão nas seções acima: Ciranda das 6 Cordas (violão), Meu Piano É Divertido e Duas Mãozinhas no Teclado.',
    escolhas: [],
    ids: [
      'livro-a-orquestra-descobrindo-a-musica-usborne',
      'livro-procure-e-ache-a-musica-em-cena',
      'livro-mozart-pequena-maravilha-musical',
      'livro-jogos-musicais-vania-malagutti',
      'livro-ciranda-das-6-cordas-violao-infantil',
    ],
  },
];
