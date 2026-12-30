import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const BLOG_CATEGORIES = [
  'Guitarras',
  'Amplificadores',
  'Pedais',
  'Acessórios',
  'Guias de Compra',
  'Dicas para Iniciantes',
  'Home Studio',
  'Reviews',
  'Tutoriais',
  'Técnica e Teoria',
  'Violões',
] as const;

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/data/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(BLOG_CATEGORIES),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    rating: z.number().min(1).max(5).optional(),
    reviewedName: z.string().optional(),
    pros: z.array(z.string()).optional(),
    cons: z.array(z.string()).optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    author: z.string().default('Sonar Musical'),
    // 'decisao' = guia de decisão: escolhas com preço no topo e capa fora do topo no celular.
    formato: z.enum(['decisao']).optional(),
  }),
});

// Catálogo de produtos com link de afiliado: um JSON por produto. Os posts citam o
// produto por id (<AfiliadoCTA id="..." />) e o nome, o link meli.la, o preço e a foto
// saem daqui. Para atualizar um preço, muda-se um arquivo só.
export const CATEGORIAS_PRODUTO = ['guitarra', 'violao', 'cavaquinho', 'ukulele', 'pedal', 'pedaleira', 'amplificador', 'cordas', 'interface', 'acessorio', 'baixo', 'viola', 'bandolim', 'teclado', 'piano', 'violino', 'bateria', 'percussao', 'sopro', 'microfone', 'fone', 'estudio', 'controlador', 'livro'] as const;

const produtos = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/data/produtos' }),
  schema: z.object({
    nome: z.string(),
    // Cor ou versão, só quando dois anúncios do catálogo têm o mesmo nome: entra no título, no
    // H1 e na descrição da ficha, para as duas páginas não saírem iguais.
    variante: z.string().optional(),
    meli: z.string().url(),
    preco: z.number().positive(),
    // Data em que o preço foi conferido no Mercado Livre.
    precoEm: z.coerce.date(),
    historico: z.array(z.object({ data: z.coerce.date(), preco: z.number().positive() })).default([]),
    categoria: z.enum(CATEGORIAS_PRODUTO).optional(),
    imagem: z.string().optional(),
    imagemAlt: z.string().optional(),
    // Nota e número de avaliações dos compradores no Mercado Livre, na data de precoEm.
    nota: z.number().min(0).max(5).optional(),
    avaliacoes: z.number().int().nonnegative().optional(),
    // Situação do anúncio na última checagem (scripts/check-afiliados.mjs --atualizar-precos).
    // antes/off = preço riscado e "% OFF" que o próprio anúncio exibe; desde = data em que
    // a situação mudou; catalogo = página do produto no ML, só para coletar a ficha técnica.
    anuncio: z
      .object({
        status: z.enum(['ativo', 'pausado', 'encerrado']),
        desde: z.coerce.date(),
        antes: z.number().positive().optional(),
        off: z.number().int().positive().optional(),
        // pix = o preço do catálogo é o do Pix (o ML exibe "X% OFF no Pix");
        // cartao = o total no cartão, que o anúncio mostra embaixo ("ou R$ 573,54 em 10x").
        pix: z.boolean().optional(),
        cartao: z.number().positive().optional(),
        parcelas: z.string().optional(),
        freteGratis: z.boolean().optional(),
        catalogo: z.string().url().optional(),
      })
      .optional(),
    // Ficha técnica (pares rótulo/valor) copiada da página do produto no ML.
    ficha: z.array(z.tuple([z.string(), z.string()])).optional(),
    // Link secundário na Amazon (utils/amazon.ts): ASIN conferido, texto de busca ou "nao"
    // (tira o botão). Livros sem o campo ganham busca automática por título e autor.
    amazon: z.string().optional(),
  }),
});

const GENEROS_BANDA =['Rock', 'Metal', 'Blues', 'Pop', 'Jazz', 'R&B', 'Sertanejo', 'Nacional'] as const;

const equipamentoItem = z.object({
  nome: z.string(),
  preco: z.string().optional(),
  urlAfiliado: z.string().optional(),
  // Quando o modelo original não é vendido novo no Brasil, o link aponta para um
  // similar à venda aqui; este campo guarda o nome dele e a página mostra a etiqueta.
  similar: z.string().optional(),
});

const bandas = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/data/bandas' }),
  schema: z.object({
    nome: z.string(),
    genero: z.enum(GENEROS_BANDA),
    origem: z.string(),
    ano: z.number(),
    fotoCapa: z.string().optional(),
    fotoCapaAlt: z.string().optional(),
    fotoCapaPosition: z.number().min(0).max(100).optional(),
    // Onde está o assunto da foto na horizontal (0 = esquerda, 100 = direita), para o recorte
    // do quadro e da miniatura em /bandas/ não ficar com um pedaço vazio do palco.
    fotoCapaFocoX: z.number().min(0).max(100).optional(),
    blurb: z.string(),
    // Produtos do catálogo para tocar o som da banda (components/KitProdutos.astro). O bloco
    // aparece na página da banda e em cada álbum. `porque` é uma frase, sem preço.
    kitTitulo: z.string().optional(),
    kit: z.array(z.object({ id: z.string(), papel: z.string(), porque: z.string() })).min(3).max(4),
    integrantes: z.array(
      z.object({
        nome: z.string(),
        funcao: z.string(),
        foto: z.string().optional(),
        fotoAlt: z.string().optional(),
        anos: z.string().optional(),
        status: z.string().optional(),
        inspiracoes: z.string().optional(),
        resumo: z.string().optional(),
        pontos: z.array(z.string()).default([]),
        setup: z.array(
          z.object({
            tipo: z.string(),
            original: equipamentoItem.optional(),
            low: equipamentoItem.extend({ obs: z.string().optional() }).optional(),
          })
        ).default([]),
      })
    ),
    albuns: z.array(
      z.object({
        nome: z.string(),
        ano: z.number().optional(),
        descricao: z.string(),
        capa: z.string().optional(),
        capaAlt: z.string().optional(),
        spotifyUrl: z.string().optional(),
        temas: z.array(
          z.object({
            tema: z.string(),
            explicacao: z.string(),
          })
        ).default([]),
        scoresCriticos: z.array(
          z.object({
            fonte: z.string(),
            nota: z.number(),
            notaMax: z.number(),
          })
        ).default([]),
        musicasPopulares: z.array(
          z.object({
            nome: z.string(),
            streams: z.string(),
          })
        ).default([]),
        videoYoutubeId: z.string().optional(),
        videoTitulo: z.string().optional(),
        secoesAnalise: z.array(
          z.object({
            titulo: z.string(),
            texto: z.string(),
          })
        ).default([]),
      })
    ).default([]),
  }),
});

// Textos longos das páginas de banda: integrantes, história, curiosidades e quiz. Ficam fora
// do frontmatter da banda, que guarda o setup, os links e os álbuns. Um arquivo por banda,
// com o mesmo nome (src/data/bandas-historia/<slug>.yml).
const pessoa = z.object({ nome: z.string(), funcao: z.string(), anos: z.string().default(""), nota: z.string().optional() });

// Nos textos, a fonte do fato vai colada nele: "Texto do fato. [[Nome do veículo|https://...]]"
// (src/utils/fontes.ts). Só entra página aberta e que confirme o fato.
const historias = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/data/bandas-historia' }),
  schema: z.object({
    // "integrantes dos Titãs", "integrantes do Metallica", "equipamentos de B.B. King".
    preposicao: z.enum(['de', 'do', 'da', 'dos', 'das']),
    tituloSeo: z.string(),
    descricaoSeo: z.string(),
    tituloEquipamentos: z.string().optional(),
    descricaoEquipamentos: z.string().optional(),
    // Pergunta que as pessoas fazem no Google, com a resposta direta logo abaixo.
    perguntaIntegrantes: z.string(),
    respostaIntegrantes: z.string(),
    membros: z.array(
      z.object({
        // Igual ao `nome` do integrante no arquivo da banda.
        nome: z.string(),
        grupo: z.enum(['atual', 'apoio', 'ex']).default('atual'),
        sobre: z.array(z.string()).min(1),
        // Como toca e com que equipamento; só faz falta em quem tem setup.
        som: z.array(z.string()).default([]),
        curiosidades: z.array(z.string()).default([]),
      })
    ),
    // Quem passou pela banda e não tem perfil próprio na página.
    exIntegrantes: z.array(pessoa).default([]),
    apoio: z.array(pessoa).default([]),
    // `album` é o nome de um disco da banda: a capa aparece ao lado do texto.
    historia: z.array(z.object({ titulo: z.string(), texto: z.array(z.string()).min(1), album: z.string().optional() })).min(2),
    // Linha do tempo: um momento por entrada, em ordem. A imagem tem que mostrar o que o texto conta:
    // `imagem` (id em src/data/fotos-bandas.json, foto livre com legenda e crédito), a capa de `album`
    // ou a foto do integrante em `foto`. Nas duas últimas o texto precisa citar o disco ou a pessoa.
    // Sem nenhuma, fica só o vinil.
    linha: z
      .array(z.object({ ano: z.number().int(), titulo: z.string(), texto: z.string(), album: z.string().optional(), foto: z.string().optional(), imagem: z.string().optional() }))
      .min(6),
    curiosidades: z.array(z.string()).min(3),
    // `prova` é uma frase que está na página, palavra por palavra (o lint confere).
    quiz: z
      .array(z.object({ pergunta: z.string(), certa: z.string(), erradas: z.array(z.string()).length(3), prova: z.string() }))
      .min(5),
  }),
});

export const collections = { blog, bandas, historias, produtos };
