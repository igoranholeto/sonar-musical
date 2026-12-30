// Guias "como tocar <música>": a lista única que alimenta /tablaturas/, as páginas de banda, a
// página de cada instrumento e as capas (scripts/gen-covers.mjs). Guia novo entra aqui.
// Sem imports, para os scripts em Node lerem direto.

export interface GuiaMusica {
  slug: string;
  musica: string;
  artista: string;
  /** id em src/data/bandas, quando a banda tem página. */
  banda?: string;
  estilo: string;
  nivel: 'Fácil' | 'Intermediário' | 'Avançado';
  /** Página do instrumento principal do guia. */
  instrumento: 'violoes' | 'guitarras' | 'teclados' | 'baixos' | 'ukuleles';
  /** Primeiros acordes da música; vazio quando o guia é de um riff. */
  cifras: string[];
  /** Linhas do título na capa desenhada; sem isto, a capa não é gerada por aqui. */
  capa?: string[];
}

export const ESTILOS = ['Rock nacional', 'MPB, samba e pop brasileiro', 'Sertanejo e moda de viola', 'Gospel', 'Rock internacional', 'Pop e clássicos para toda ocasião'];

export const GUIAS_MUSICA: GuiaMusica[] = [
  { slug: 'como-tocar-epitafio-titas', musica: 'Epitáfio', artista: 'Titãs', banda: 'titas', estilo: 'Rock nacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['G', 'D', 'Em', 'Cm'], capa: ['EPITÁFIO'] },
  { slug: 'como-tocar-enquanto-houver-sol-titas', musica: 'Enquanto Houver Sol', artista: 'Titãs', banda: 'titas', estilo: 'Rock nacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['E', 'A', 'Am', 'B'], capa: ['ENQUANTO', 'HOUVER SOL'] },
  { slug: 'como-tocar-sonifera-ilha-titas', musica: 'Sonífera Ilha', artista: 'Titãs', banda: 'titas', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Am', 'Dm', 'E', 'F'], capa: ['SONÍFERA', 'ILHA'] },
  { slug: 'como-tocar-primeiros-erros-capital-inicial', musica: 'Primeiros Erros', artista: 'Capital Inicial', banda: 'capital-inicial', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['D', 'Bm7', 'Em7', 'G'], capa: ['PRIMEIROS', 'ERROS'] },
  { slug: 'como-tocar-natasha-capital-inicial', musica: 'Natasha', artista: 'Capital Inicial', banda: 'capital-inicial', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['D', 'G', 'Em', 'A'], capa: ['NATASHA'] },
  { slug: 'como-tocar-so-os-loucos-sabem-charlie-brown-jr', musica: 'Só os Loucos Sabem', artista: 'Charlie Brown Jr.', banda: 'charlie-brown-jr', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['G', 'Em', 'C', 'Am'], capa: ['SÓ OS LOUCOS', 'SABEM'] },
  { slug: 'como-tocar-ceu-azul-charlie-brown-jr', musica: 'Céu Azul', artista: 'Charlie Brown Jr.', banda: 'charlie-brown-jr', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Em9', 'D', 'Bm', 'A'], capa: ['CÉU', 'AZUL'] },
  { slug: 'como-tocar-me-encontra-charlie-brown-jr', musica: 'Me Encontra', artista: 'Charlie Brown Jr.', banda: 'charlie-brown-jr', estilo: 'Rock nacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['Am', 'C', 'G', 'F'], capa: ['ME', 'ENCONTRA'] },
  { slug: 'como-tocar-proibida-pra-mim-charlie-brown-jr', musica: 'Proibida pra Mim', artista: 'Charlie Brown Jr.', banda: 'charlie-brown-jr', estilo: 'Rock nacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['D', 'A', 'Bm', 'G'], capa: ['PROIBIDA', 'PRA MIM'] },
  { slug: 'como-tocar-pais-e-filhos-legiao-urbana', musica: 'Pais e Filhos', artista: 'Legião Urbana', banda: 'legiao-urbana', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['C', 'D', 'G', 'Em'], capa: ['PAIS E', 'FILHOS'] },
  { slug: 'como-tocar-faroeste-caboclo-legiao-urbana', musica: 'Faroeste Caboclo', artista: 'Legião Urbana', banda: 'legiao-urbana', estilo: 'Rock nacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['G', 'D', 'C9', 'G/B'], capa: ['FAROESTE', 'CABOCLO'] },
  { slug: 'como-tocar-eduardo-e-monica-legiao-urbana', musica: 'Eduardo e Mônica', artista: 'Legião Urbana', banda: 'legiao-urbana', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['E', 'A', 'D', 'B7'], capa: ['EDUARDO', 'E MÔNICA'] },
  { slug: 'como-tocar-exagerado-cazuza', musica: 'Exagerado', artista: 'Cazuza', estilo: 'Rock nacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['G', 'D', 'C', 'Em'], capa: ['EXAGERADO'] },
  { slug: 'como-tocar-menina-veneno-ritchie', musica: 'Menina Veneno', artista: 'Ritchie', estilo: 'Rock nacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['C', 'D', 'Em', 'Bm'], capa: ['MENINA', 'VENENO'] },
  { slug: 'como-tocar-velha-infancia-tribalistas', musica: 'Velha Infância', artista: 'Tribalistas', banda: 'tribalistas', estilo: 'MPB, samba e pop brasileiro', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Em', 'Am', 'D'], capa: ['VELHA', 'INFÂNCIA'] },
  { slug: 'como-tocar-o-sol-vitor-kley', musica: 'O Sol', artista: 'Vitor Kley', estilo: 'MPB, samba e pop brasileiro', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Em7', 'D9', 'Am', 'C7M'], capa: ['O SOL'] },
  { slug: 'como-tocar-mulher-de-fases-raimundos', musica: 'Mulher de Fases', artista: 'Raimundos', banda: 'raimundos', estilo: 'Rock nacional', nivel: 'Intermediário', instrumento: 'guitarras', cifras: ['G5', 'D5', 'C5', 'E5'], capa: ['MULHER', 'DE FASES'] },
  { slug: 'como-tocar-maluco-beleza-raul-seixas', musica: 'Maluco Beleza', artista: 'Raul Seixas', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['C', 'G/B', 'Am', 'F'], capa: ['MALUCO', 'BELEZA'] },
  { slug: 'como-tocar-metamorfose-ambulante-raul-seixas', musica: 'Metamorfose Ambulante', artista: 'Raul Seixas', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['D', 'A', 'G', 'C'], capa: ['METAMORFOSE', 'AMBULANTE'] },
  { slug: 'como-tocar-oceano-djavan', musica: 'Oceano', artista: 'Djavan', estilo: 'MPB, samba e pop brasileiro', nivel: 'Avançado', instrumento: 'violoes', cifras: ['D7M', 'G7M', 'Bm', 'Am7'], capa: ['OCEANO'] },
  { slug: 'como-tocar-flor-de-lis-djavan', musica: 'Flor de Lis', artista: 'Djavan', estilo: 'MPB, samba e pop brasileiro', nivel: 'Avançado', instrumento: 'violoes', cifras: ['C7M(9)', 'Fm6', 'Am7(9)', 'D7(13)'], capa: ['FLOR DE LIS'] },
  { slug: 'como-tocar-anunciacao-alceu-valenca', musica: 'Anunciação', artista: 'Alceu Valença', estilo: 'MPB, samba e pop brasileiro', nivel: 'Fácil', instrumento: 'violoes', cifras: ['G', 'Am', 'C', 'Em7'], capa: ['ANUNCIAÇÃO'] },
  { slug: 'como-tocar-aquarela-toquinho', musica: 'Aquarela', artista: 'Toquinho', estilo: 'MPB, samba e pop brasileiro', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['G', 'G/B', 'C', 'C/D'], capa: ['AQUARELA'] },
  { slug: 'como-tocar-trem-bala-ana-vilela', musica: 'Trem Bala', artista: 'Ana Vilela', estilo: 'MPB, samba e pop brasileiro', nivel: 'Fácil', instrumento: 'violoes', cifras: ['A9', 'D9', 'E'], capa: ['TREM', 'BALA'] },
  { slug: 'como-tocar-trem-das-onze-adoniran-barbosa', musica: 'Trem das Onze', artista: 'Adoniran Barbosa', estilo: 'MPB, samba e pop brasileiro', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Am', 'Dm', 'E7', 'A7'], capa: ['TREM DAS', 'ONZE'] },
  { slug: 'como-tocar-asa-branca-luiz-gonzaga', musica: 'Asa Branca', artista: 'Luiz Gonzaga', estilo: 'MPB, samba e pop brasileiro', nivel: 'Fácil', instrumento: 'violoes', cifras: ['G', 'C', 'D7', 'G7'], capa: ['ASA', 'BRANCA'] },
  { slug: 'como-tocar-tocando-em-frente-almir-sater', musica: 'Tocando em Frente', artista: 'Almir Sater', estilo: 'Sertanejo e moda de viola', nivel: 'Fácil', instrumento: 'violoes', cifras: ['G', 'F9', 'C', 'Dm'], capa: ['TOCANDO', 'EM FRENTE'] },
  { slug: 'como-tocar-menino-da-porteira-sergio-reis', musica: 'Menino da Porteira', artista: 'Sérgio Reis', estilo: 'Sertanejo e moda de viola', nivel: 'Fácil', instrumento: 'violoes', cifras: ['A', 'E', 'D', 'E7'], capa: ['MENINO DA', 'PORTEIRA'] },
  { slug: 'como-tocar-romaria-renato-teixeira', musica: 'Romaria', artista: 'Renato Teixeira', estilo: 'Sertanejo e moda de viola', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['D', 'G', 'F#7', 'Bm'], capa: ['ROMARIA'] },
  { slug: 'como-tocar-fio-de-cabelo-chitaozinho-e-xororo', musica: 'Fio de Cabelo', artista: 'Chitãozinho & Xororó', banda: 'chitaozinho-e-xororo', estilo: 'Sertanejo e moda de viola', nivel: 'Fácil', instrumento: 'violoes', cifras: ['D', 'A7', 'D7', 'G'], capa: ['FIO DE', 'CABELO'] },
  { slug: 'como-tocar-porque-ele-vive-harpa-crista', musica: 'Porque Ele Vive', artista: 'Harpa Cristã', estilo: 'Gospel', nivel: 'Fácil', instrumento: 'violoes', cifras: ['G', 'G7/B', 'C', 'D7'], capa: ['PORQUE', 'ELE VIVE'] },
  { slug: 'como-tocar-ousado-amor-isaias-saad', musica: 'Ousado Amor', artista: 'Isaías Saad', estilo: 'Gospel', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Em', 'D', 'C', 'G'], capa: ['OUSADO', 'AMOR'] },
  { slug: 'como-tocar-lugar-secreto-gabriela-rocha', musica: 'Lugar Secreto', artista: 'Gabriela Rocha', estilo: 'Gospel', nivel: 'Fácil', instrumento: 'violoes', cifras: ['F7M', 'Am', 'G', 'Dm'], capa: ['LUGAR', 'SECRETO'] },
  { slug: 'como-tocar-me-atraiu-gabriela-rocha', musica: 'Me Atraiu', artista: 'Gabriela Rocha', estilo: 'Gospel', nivel: 'Fácil', instrumento: 'violoes', cifras: ['C7M', 'D9', 'Bm7', 'Em'], capa: ['ME', 'ATRAIU'] },
  { slug: 'como-tocar-raridade-anderson-freire', musica: 'Raridade', artista: 'Anderson Freire', estilo: 'Gospel', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['D', 'A', 'Bm', 'G'], capa: ['RARIDADE'] },
  { slug: 'como-tocar-creep-radiohead', musica: 'Creep', artista: 'Radiohead', banda: 'radiohead', estilo: 'Rock internacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['G', 'B', 'C', 'Cm'], capa: ['CREEP'] },
  { slug: 'como-tocar-hotel-california-eagles', musica: 'Hotel California', artista: 'Eagles', banda: 'eagles', estilo: 'Rock internacional', nivel: 'Avançado', instrumento: 'violoes', cifras: ['Em', 'B7', 'D', 'A'], capa: ['HOTEL', 'CALIFORNIA'] },
  { slug: 'como-tocar-wonderwall-oasis', musica: 'Wonderwall', artista: 'Oasis', banda: 'oasis', estilo: 'Rock internacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Em7', 'G', 'Dsus4', 'A7sus4'], capa: ['WONDERWALL'] },
  { slug: 'como-tocar-stand-by-me-baixo', musica: 'Stand by Me', artista: 'Ben E. King', estilo: 'Pop e clássicos para toda ocasião', nivel: 'Fácil', instrumento: 'baixos', cifras: ['A', 'F#m', 'D', 'E'], capa: ['STAND BY', 'ME'] },
  { slug: 'como-tocar-nothing-else-matters-metallica', musica: 'Nothing Else Matters', artista: 'Metallica', banda: 'metallica', estilo: 'Rock internacional', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['Em', 'D', 'C', 'B7'], capa: ['NOTHING ELSE', 'MATTERS'] },
  { slug: 'como-tocar-november-rain-guns-n-roses-piano', musica: 'November Rain', artista: 'Guns N\' Roses', banda: 'guns-n-roses', estilo: 'Rock internacional', nivel: 'Intermediário', instrumento: 'teclados', cifras: ['F', 'Dm', 'C', 'G'], capa: ['NOVEMBER', 'RAIN'] },
  { slug: 'como-tocar-hallelujah-leonard-cohen-jeff-buckley', musica: 'Hallelujah', artista: 'Leonard Cohen e Jeff Buckley', estilo: 'Pop e clássicos para toda ocasião', nivel: 'Fácil', instrumento: 'violoes', cifras: ['C', 'Am', 'F', 'G'], capa: ['HALLELUJAH'] },
  { slug: 'como-tocar-let-it-be-beatles-piano', musica: 'Let It Be', artista: 'The Beatles', banda: 'the-beatles', estilo: 'Pop e clássicos para toda ocasião', nivel: 'Fácil', instrumento: 'teclados', cifras: ['C', 'G', 'Am', 'F'], capa: ['LET', 'IT BE'] },
  { slug: 'como-tocar-stairway-to-heaven-led-zeppelin', musica: 'Stairway to Heaven', artista: 'Led Zeppelin', banda: 'led-zeppelin', estilo: 'Rock internacional', nivel: 'Avançado', instrumento: 'violoes', cifras: ['Am', 'C', 'D', 'F7M'], capa: ['STAIRWAY', 'TO HEAVEN'] },
  { slug: 'como-tocar-californication-red-hot-chili-peppers', musica: 'Californication', artista: 'Red Hot Chili Peppers', banda: 'red-hot-chili-peppers', estilo: 'Rock internacional', nivel: 'Intermediário', instrumento: 'guitarras', cifras: ['Am', 'F', 'C', 'G'], capa: ['CALIFORNICATION'] },
  { slug: 'como-tocar-zombie-the-cranberries', musica: 'Zombie', artista: 'The Cranberries', banda: 'the-cranberries', estilo: 'Rock internacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Em', 'C', 'G', 'D/F#'], capa: ['ZOMBIE'] },
  { slug: 'como-tocar-imagine-john-lennon-teclado', musica: 'Imagine', artista: 'John Lennon', estilo: 'Pop e clássicos para toda ocasião', nivel: 'Fácil', instrumento: 'teclados', cifras: ['C', 'C7M', 'F', 'G'], capa: ['IMAGINE'] },
  { slug: 'como-tocar-perfect-ed-sheeran', musica: 'Perfect', artista: 'Ed Sheeran', estilo: 'Pop e clássicos para toda ocasião', nivel: 'Fácil', instrumento: 'violoes', cifras: ['G', 'Em', 'C', 'D'], capa: ['PERFECT'] },
  { slug: 'como-tocar-over-the-rainbow-ukulele', musica: 'Over the Rainbow', artista: 'Israel Kamakawiwo\'ole', estilo: 'Pop e clássicos para toda ocasião', nivel: 'Fácil', instrumento: 'ukuleles', cifras: ['C', 'Em', 'F', 'Am'], capa: ['OVER THE', 'RAINBOW'] },
  { slug: 'como-tocar-parabens-pra-voce-teclado-violao', musica: 'Parabéns pra Você', artista: 'Tradicional', estilo: 'Pop e clássicos para toda ocasião', nivel: 'Fácil', instrumento: 'teclados', cifras: ['C', 'G7', 'F'], capa: ['PARABÉNS', 'PRA VOCÊ'] },
  { slug: 'como-tocar-tempo-perdido-legiao-urbana', musica: 'Tempo Perdido', artista: 'Legião Urbana', banda: 'legiao-urbana', estilo: 'Rock nacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Em', 'C', 'Am', 'Bm7'] },
  { slug: 'como-tocar-evidencias-chitaozinho-e-xororo', musica: 'Evidências', artista: 'Chitãozinho & Xororó', banda: 'chitaozinho-e-xororo', estilo: 'Sertanejo e moda de viola', nivel: 'Intermediário', instrumento: 'violoes', cifras: ['E', 'A', 'F#m', 'B7'] },
  { slug: 'como-tocar-wish-you-were-here-pink-floyd', musica: 'Wish You Were Here', artista: 'Pink Floyd', banda: 'pink-floyd', estilo: 'Rock internacional', nivel: 'Fácil', instrumento: 'violoes', cifras: ['Em7', 'G', 'A7sus4', 'C'] },
  { slug: 'como-tocar-enter-sandman-metallica', musica: 'Enter Sandman', artista: 'Metallica', banda: 'metallica', estilo: 'Rock internacional', nivel: 'Intermediário', instrumento: 'guitarras', cifras: ['E5', 'A5', 'G5', 'F#5'] },
  { slug: 'como-tocar-come-as-you-are-nirvana', musica: 'Come as You Are', artista: 'Nirvana', banda: 'nirvana', estilo: 'Rock internacional', nivel: 'Fácil', instrumento: 'guitarras', cifras: [] },
  { slug: 'como-tocar-seven-nation-army', musica: 'Seven Nation Army', artista: 'The White Stripes', estilo: 'Rock internacional', nivel: 'Fácil', instrumento: 'guitarras', cifras: [] },
  { slug: 'como-tocar-smoke-on-the-water', musica: 'Smoke on the Water', artista: 'Deep Purple', banda: 'deep-purple', estilo: 'Rock internacional', nivel: 'Fácil', instrumento: 'guitarras', cifras: [] },
];

export const hrefGuia = (g: GuiaMusica) => `/blog/${g.slug}/`;
