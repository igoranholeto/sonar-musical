// Conteúdo das páginas /afinador/<instrumento>/ (ver src/pages/afinador/[instrumento].astro).
// As afinações em si ficam no script de src/components/Afinador.astro.

export type Instrumento = 'guitarra' | 'baixo' | 'cavaquinho' | 'ukulele' | 'viola' | 'bandolim';
export interface Pagina {
  slug: string;
  instrumento: Instrumento;
  nome: string;
  artigo: 'o' | 'a';
  /** Só para página criada depois das primeiras: o arquivo é um só, e a data do git seria a delas. */
  publicadoEm?: string;
  title: string;
  description: string;
  h1: string;
  subtitulo: string;
  afinacoesResumo: string;
  intro: string;
  passos: string[];
  secoes: { titulo: string; html: string }[];
  faq: { question: string; answer: string }[];
}

export const AFINADORES: Pagina[] = [
  {
    slug: 'guitarra',
    instrumento: 'guitarra',
    nome: 'guitarra',
    artigo: 'a',
    publicadoEm: '2026-12-29T14:00:00-03:00',
    title: 'Afinador de Guitarra Online e Grátis (Drop D, Drop C)',
    description: 'Afinador de guitarra online e grátis pelo microfone: afinação padrão, Drop D, Drop C, meio tom abaixo, DADGAD e abertas, com agulha e desvio em cents.',
    h1: 'Afinador de Guitarra Online',
    subtitulo: 'Padrão · Drop D · Drop C · Grátis',
    afinacoesResumo: 'Padrão, Drop D, Drop C, meio tom abaixo, um tom abaixo, DADGAD, Open G, Open D e Open E, da 6ª corda para a 1ª.',
    intro: 'Este <strong>afinador de guitarra</strong> funciona pelo microfone do celular ou do computador, sem instalar aplicativo e sem cabo. Ele já abre na afinação padrão <strong>Mi, Lá, Ré, Sol, Si, Mi</strong>; para tocar em outra, escolha no menu. Toque uma corda por vez e leve a agulha até o centro.',
    passos: [
      'Escolha a afinação no menu. A <strong>padrão (E A D G B E)</strong> já vem selecionada.',
      'Clique em <strong>Ativar microfone</strong> e permita o acesso.',
      'Aproxime o aparelho da guitarra, ou do amplificador com som limpo, e toque a 6ª corda (a mais grossa) solta.',
      'Agulha à esquerda: a corda está grave, aperte a tarraxa. À direita: está aguda, afrouxe.',
      'Quando ficar verde e no centro, passe para a próxima corda até a 1ª. No fim, confira as seis de novo.',
    ],
    secoes: [
      {
        titulo: 'Afinações de guitarra no menu',
        html: '<p>As notas vão da 6ª corda, a mais grossa, para a 1ª, a mais fina:</p><ul><li><strong>Padrão:</strong> E A D G B E (Mi, Lá, Ré, Sol, Si, Mi).</li><li><strong>Drop D:</strong> D A D G B E. Só a 6ª corda desce um tom, e o power chord sai com um dedo.</li><li><strong>Drop C:</strong> C G C F A D. É o Drop D um tom abaixo, comum no metal.</li><li><strong>Meio tom abaixo:</strong> Eb Ab Db Gb Bb Eb. As cordas ficam mais macias para bends.</li><li><strong>Um tom abaixo:</strong> D G C F A D.</li><li><strong>DADGAD:</strong> D A D G A D.</li><li><strong>Open G:</strong> D G D G B D. <strong>Open D:</strong> D A D F# A D. <strong>Open E:</strong> E B E G# B E.</li></ul><p>Para saber quando usar cada uma, veja o guia de <a href="/blog/afinacoes-de-guitarra/">afinações de guitarra</a>. Em Drop C e em um tom abaixo, cordas finas ficam frouxas e trastejam: compare os <a href="/blog/cordas-de-guitarra-009-ou-010/">calibres 009 e 010</a>.</p>',
      },
      {
        titulo: 'Como afinar a guitarra sem ligar no amplificador',
        html: '<p>A guitarra desligada soa baixo, mas o microfone do celular capta se estiver perto. Encoste a guitarra na perna, deixe o aparelho a um palmo das cordas e toque com um pouco mais de força, num lugar sem barulho. A barrinha ao lado dos Hz mostra se o som está chegando.</p><p>Com o amplificador ligado, use o canal limpo e desligue distorção, chorus e reverb. O efeito mistura outras frequências à nota, e o afinador passa a oscilar.</p>',
      },
      {
        titulo: 'Por que a guitarra desafina logo depois de afinar',
        html: '<p>As causas mais comuns são corda nova que ainda está esticando, corda velha, poucas voltas na tarraxa e nut prendendo a corda. Em guitarra com <strong>ponte flutuante</strong>, mexer em uma corda altera a tensão das outras: dê duas ou três passadas pelas seis até todas pararem no lugar.</p><p>Se ela continua escapando, siga o diagnóstico em <a href="/blog/guitarra-desafinando/">guitarra desafinando</a>. Para outros métodos, como afinar de ouvido, veja <a href="/blog/como-afinar-guitarra-guia-completo/">como afinar a guitarra</a>. E, para palco e ensaio, compare os modelos de pedal e de clipe em <a href="/blog/melhor-afinador-de-guitarra/">melhor afinador de guitarra</a>.</p>',
      },
    ],
    faq: [
      { question: 'Qual a afinação padrão da guitarra?', answer: 'Mi, Lá, Ré, Sol, Si, Mi (E A D G B E), da 6ª corda, a mais grossa, para a 1ª, a mais fina. É a mesma do violão e já vem selecionada no afinador.' },
      { question: 'Como afinar a guitarra em Drop D?', answer: 'Escolha "Drop D" no menu e afrouxe a 6ª corda até o visor marcar Ré (D). As outras cinco cordas ficam como na afinação padrão: Lá, Ré, Sol, Si e Mi.' },
      { question: 'Como afinar a guitarra em Drop C?', answer: 'Escolha "Drop C" no menu e desça as cordas para C G C F A D, da 6ª para a 1ª. É um tom abaixo do Drop D. Com cordas finas elas ficam frouxas, então vale usar um jogo mais grosso.' },
      { question: 'Dá para afinar a guitarra sem cabo e sem amplificador?', answer: 'Sim. O afinador usa o microfone do aparelho. Deixe o celular perto das cordas, num lugar silencioso, e toque uma corda de cada vez.' },
      { question: 'O afinador de guitarra é grátis e funciona no celular?', answer: 'Sim. É gratuito, sem cadastro e sem aplicativo. Funciona no navegador do celular ou do computador; basta permitir o microfone. O som é analisado no próprio aparelho e nada é gravado.' },
    ],
  },
  {
    slug: 'baixo',
    instrumento: 'baixo',
    nome: 'baixo',
    artigo: 'o',
    publicadoEm: '2026-12-29T14:20:00-03:00',
    title: 'Afinador de Baixo Online e Grátis (4, 5 e 6 Cordas)',
    description: 'Afinador de baixo online e grátis pelo microfone: 4 cordas (Mi Lá Ré Sol), 5 cordas com Si grave e 6 cordas, mais Drop D e meio tom abaixo.',
    h1: 'Afinador de Baixo Online',
    subtitulo: '4, 5 e 6 cordas · Microfone · Grátis',
    afinacoesResumo: 'Baixo de 4, 5 e 6 cordas na afinação padrão, Drop D, meio tom abaixo e um tom abaixo.',
    intro: 'Este <strong>afinador de baixo</strong> funciona pelo microfone do celular ou do computador, sem instalar aplicativo. Ele escuta até o Si grave do baixo de 5 cordas e já abre em <strong>Mi, Lá, Ré, Sol</strong>, a afinação do baixo de 4 cordas. Serve também para contrabaixo acústico, que usa as mesmas notas.',
    passos: [
      'Escolha no menu se o seu baixo tem <strong>4, 5 ou 6 cordas</strong>.',
      'Clique em <strong>Ativar microfone</strong> e permita o acesso.',
      'Com o baixo ligado, deixe o aparelho perto do alto-falante do amplificador, em volume baixo. Sem amplificador, encoste o aparelho perto do corpo do baixo.',
      'Toque a corda mais grossa solta, com firmeza, e deixe soar. Agulha à esquerda: aperte a tarraxa. À direita: afrouxe.',
      'Quando ficar verde e no centro, passe para a próxima corda até a mais fina.',
    ],
    secoes: [
      {
        titulo: 'Afinação do baixo de 4, 5 e 6 cordas',
        html: '<p>As cordas vão da mais grossa para a mais fina. O baixo de 4 cordas usa <strong>Mi, Lá, Ré, Sol</strong> (E A D G), as mesmas notas das quatro cordas graves do violão, uma oitava abaixo. O de 5 cordas ganha um Si grave, e o de 6, também um Dó agudo.</p><table><thead><tr><th>Nota</th><th>Cifra</th><th>Frequência</th><th>Baixo de</th></tr></thead><tbody><tr><td>Si grave</td><td>B</td><td>30,87 Hz</td><td>5 e 6 cordas</td></tr><tr><td>Mi</td><td>E</td><td>41,20 Hz</td><td>4, 5 e 6</td></tr><tr><td>Lá</td><td>A</td><td>55,00 Hz</td><td>4, 5 e 6</td></tr><tr><td>Ré</td><td>D</td><td>73,42 Hz</td><td>4, 5 e 6</td></tr><tr><td>Sol</td><td>G</td><td>98,00 Hz</td><td>4, 5 e 6</td></tr><tr><td>Dó agudo</td><td>C</td><td>130,81 Hz</td><td>6 cordas</td></tr></tbody></table><p>Para achar essas notas no braço todo, veja as <a href="/blog/notas-do-baixo/">notas do baixo</a>.</p>',
      },
      {
        titulo: 'O afinador não lê o Mi ou o Si grave?',
        html: '<p>As cordas graves do baixo são as mais difíceis para um microfone de celular. Se a agulha pular ou nada aparecer:</p><ul><li><strong>Toque o harmônico da 12ª casa:</strong> encoste o dedo de leve na corda, em cima do traste 12, sem apertar. A nota é a mesma, uma oitava acima, e o afinador reconhece a corda certa.</li><li><strong>Abafe as outras cordas</strong> com a mão. Elas vibram junto e puxam a leitura, principalmente a do Si grave.</li><li><strong>Tire efeitos e distorção</strong> e feche um pouco o volume, para o alto-falante não rachar o som.</li><li><strong>Trave na corda:</strong> toque no card dela. O afinador passa a medir só essa corda, em qualquer oitava.</li></ul><p>Em ensaio ou palco, com barulho em volta, um afinador de clipe ou de pedal funciona melhor que qualquer microfone. Os modelos e os outros jeitos de afinar estão em <a href="/blog/como-afinar-baixo/">como afinar baixo</a>.</p>',
      },
      {
        titulo: 'Drop D e afinações mais baixas no baixo',
        html: '<p>O baixo acompanha a afinação da guitarra da banda. No menu:</p><ul><li><strong>Drop D:</strong> D A D G. Só a corda Mi desce para Ré.</li><li><strong>Meio tom abaixo:</strong> Eb Ab Db Gb no baixo de 4 cordas e Bb Eb Ab Db Gb no de 5.</li><li><strong>Um tom abaixo:</strong> D G C F.</li></ul><p>Quanto mais grave a afinação, mais frouxa fica a corda. Se ela trastejar, um jogo mais grosso resolve: veja <a href="/blog/cordas-de-baixo/">cordas de baixo</a>. E, se a banda vive no grave, compare <a href="/blog/baixo-4-ou-5-cordas/">baixo de 4 ou 5 cordas</a>.</p>',
      },
    ],
    faq: [
      { question: 'Qual a afinação do baixo de 4 cordas?', answer: 'Mi, Lá, Ré, Sol (E A D G), da corda mais grossa para a mais fina. É a que já vem selecionada no afinador.' },
      { question: 'Qual a afinação do baixo de 5 cordas?', answer: 'Si, Mi, Lá, Ré, Sol (B E A D G). É a do baixo de 4 cordas com um Si grave a mais. Escolha "5 cordas" no menu.' },
      { question: 'Posso afinar o baixo com afinador de violão?', answer: 'As notas têm o mesmo nome, mas o baixo soa uma oitava abaixo, e muitos afinadores de violão não escutam um som tão grave. Use um afinador com opção de baixo, como este, ou um cromático de clipe.' },
      { question: 'Por que a nota de referência toca mais aguda que a corda?', answer: 'Ela soa uma oitava acima de propósito. O alto-falante do celular não reproduz bem o grave do baixo, e uma oitava acima a nota é a mesma e dá para ouvir.' },
      { question: 'O afinador de baixo é grátis e funciona no celular?', answer: 'Sim. É gratuito, sem cadastro e sem aplicativo. Funciona no navegador do celular ou do computador; basta permitir o microfone. O som é analisado no próprio aparelho e nada é gravado.' },
    ],
  },
  {
    slug: 'cavaquinho',
    instrumento: 'cavaquinho',
    nome: 'cavaquinho',
    artigo: 'o',
    title: 'Afinador de Cavaquinho Online e Grátis (Ré Sol Si Ré)',
    description: 'Afinador de cavaquinho online e grátis pelo microfone. Afinação padrão Ré Sol Si Ré (DGBD) e natural Ré Sol Si Mi (DGBE), com agulha e desvio em cents.',
    h1: 'Afinador de Cavaquinho Online',
    subtitulo: 'Ré Sol Si Ré · Microfone · Grátis',
    afinacoesResumo: 'Ré Sol Si Ré (DGBD), a mais usada no samba, no pagode e no choro, e Ré Sol Si Mi (DGBE), a afinação natural.',
    intro: 'Este <strong>afinador de cavaquinho</strong> funciona pelo microfone do celular ou do computador, sem instalar aplicativo. Ele já abre na afinação padrão <strong>Ré, Sol, Si, Ré</strong>: toque uma corda por vez e leve a agulha até o centro.',
    passos: [
      'Confira a afinação no menu: <strong>Ré Sol Si Ré</strong> já vem selecionada.',
      'Clique em <strong>Ativar microfone</strong> e permita o acesso.',
      'Toque a 4ª corda (a mais grossa, em cima) solta. O afinador mostra a nota e o desvio.',
      'Agulha à esquerda: a corda está grave, aperte a tarraxa. À direita: está aguda, afrouxe.',
      'Quando ficar verde e no centro, passe para a próxima corda até a 1ª.',
    ],
    secoes: [
      {
        titulo: 'Qual a afinação do cavaquinho',
        html: '<p>A afinação mais usada no Brasil é <strong>Ré, Sol, Si, Ré</strong> (DGBD), da 4ª corda, a mais grossa, para a 1ª, a mais fina. É a do samba, do pagode e do choro, e a que quase todo método ensina primeiro.</p><p>A outra opção do afinador é a <strong>natural, Ré, Sol, Si, Mi</strong> (DGBE). Ela repete o desenho das quatro cordas mais finas do violão, então quem já toca violão reconhece os acordes. Siga a afinação do professor ou do método que você usa, porque os desenhos de acorde mudam de uma para a outra.</p>',
      },
      {
        titulo: 'Por que o cavaquinho desafina tanto',
        html: '<p>As cordas de aço do cavaquinho são curtas e finas, então qualquer mudança de temperatura ou um toque na tarraxa mexe na nota. Cordas novas também esticam nos primeiros dias: afine, toque um pouco e afine de novo. Se o instrumento não segura a afinação nem depois disso, o problema pode ser tarraxa frouxa ou corda velha.</p><p>Ainda escolhendo o instrumento? Veja o guia do <a href="/blog/melhor-cavaquinho-para-iniciante/">melhor cavaquinho para iniciante</a>.</p>',
      },
    ],
    faq: [
      { question: 'Qual a afinação padrão do cavaquinho?', answer: 'Ré, Sol, Si, Ré (DGBD), da 4ª corda (mais grossa) para a 1ª (mais fina). É a mais usada no samba, no pagode e no choro, e é a que o afinador abre selecionada.' },
      { question: 'O que é a afinação natural do cavaquinho?', answer: 'É Ré, Sol, Si, Mi (DGBE). Ela tem o mesmo desenho das quatro cordas mais finas do violão, por isso alguns métodos usam para quem vem do violão. Está no menu de afinações do afinador.' },
      { question: 'O afinador de cavaquinho é grátis e funciona no celular?', answer: 'Sim. É gratuito, sem cadastro e sem aplicativo. Funciona no navegador do celular ou do computador; basta permitir o microfone. O som é analisado no próprio aparelho e nada é gravado.' },
    ],
  },
  {
    slug: 'ukulele',
    instrumento: 'ukulele',
    nome: 'ukulele',
    artigo: 'o',
    title: 'Afinador de Ukulele Online e Grátis (Sol Dó Mi Lá)',
    description: 'Afinador de ukulele online e grátis pelo microfone. Afinação padrão Sol Dó Mi Lá (GCEA), Sol grave (Low G) e barítono, com agulha e desvio em cents.',
    h1: 'Afinador de Ukulele Online',
    subtitulo: 'Sol Dó Mi Lá · Microfone · Grátis',
    afinacoesResumo: 'Sol Dó Mi Lá (GCEA), a padrão do soprano, concert e tenor, Sol grave (Low G) e barítono, Ré Sol Si Mi.',
    intro: 'Este <strong>afinador de ukulele</strong> funciona pelo microfone do celular ou do computador, sem instalar aplicativo. Ele já abre na afinação padrão <strong>Sol, Dó, Mi, Lá</strong>: toque uma corda por vez e leve a agulha até o centro.',
    passos: [
      'Confira a afinação no menu: <strong>Sol Dó Mi Lá</strong> já vem selecionada. Para ukulele barítono, escolha a opção barítono.',
      'Clique em <strong>Ativar microfone</strong> e permita o acesso.',
      'Toque a 4ª corda (a de cima, Sol) solta. O afinador mostra a nota e o desvio.',
      'Agulha à esquerda: a corda está grave, aperte a tarraxa. À direita: está aguda, afrouxe.',
      'Quando ficar verde e no centro, passe para a próxima corda até a 1ª (Lá).',
    ],
    secoes: [
      {
        titulo: 'Qual a afinação do ukulele',
        html: '<p>Os ukuleles soprano, concert e tenor usam <strong>Sol, Dó, Mi, Lá</strong> (GCEA), da 4ª corda para a 1ª. A corda Sol é mais aguda que a Dó, mesmo estando em cima: é a afinação reentrante, que dá o som brilhante típico do instrumento.</p><p>Algumas pessoas trocam a corda Sol por uma mais grossa, afinada uma oitava abaixo: é o <strong>Sol grave (Low G)</strong>, que dá mais corpo. O <strong>ukulele barítono</strong>, maior, usa <strong>Ré, Sol, Si, Mi</strong>, igual às quatro cordas mais finas do violão. As três opções estão no menu.</p>',
      },
      {
        titulo: 'Por que o ukulele novo desafina tanto',
        html: '<p>Cordas de nylon esticam bastante nas primeiras uma ou duas semanas. Nesse período o ukulele desafina a cada poucos minutos, mesmo sendo um instrumento bom. Afine sempre antes de tocar e a afinação estabiliza. Se depois de algumas semanas ele ainda não segura, desconfie das tarraxas.</p><p>Ainda escolhendo o seu? Veja o guia do <a href="/blog/melhor-ukulele-para-iniciante/">melhor ukulele para iniciante</a>.</p>',
      },
    ],
    faq: [
      { question: 'Qual a afinação padrão do ukulele?', answer: 'Sol, Dó, Mi, Lá (GCEA), da 4ª corda para a 1ª, nos ukuleles soprano, concert e tenor. A corda Sol é mais aguda que a Dó, e isso dá o som característico do ukulele.' },
      { question: 'Como afinar ukulele barítono?', answer: 'O barítono usa Ré, Sol, Si, Mi (DGBE), igual às quatro cordas mais finas do violão. Escolha "Barítono" no menu de afinações e afine da 4ª corda (Ré) para a 1ª (Mi).' },
      { question: 'O afinador de ukulele é grátis e funciona no celular?', answer: 'Sim. É gratuito, sem cadastro e sem aplicativo. Funciona no navegador do celular ou do computador; basta permitir o microfone. O som é analisado no próprio aparelho e nada é gravado.' },
    ],
  },
  {
    slug: 'viola-caipira',
    instrumento: 'viola',
    nome: 'viola caipira',
    artigo: 'a',
    title: 'Afinador de Viola Caipira Online (Cebolão, Rio Abaixo)',
    description: 'Afinador de viola caipira online e grátis pelo microfone: Cebolão em Ré e em Mi, Rio Abaixo e Natural, com agulha, desvio em cents e dica para os pares.',
    h1: 'Afinador de Viola Caipira Online',
    subtitulo: 'Cebolão · Rio Abaixo · Microfone · Grátis',
    afinacoesResumo: 'Cebolão em Ré, Cebolão em Mi, Rio Abaixo e Natural, do 5º par para o 1º.',
    intro: 'Este <strong>afinador de viola caipira</strong> funciona pelo microfone do celular ou do computador, sem instalar aplicativo. Escolha a afinação no menu (Cebolão em Ré já vem selecionada), toque um par de cada vez e leve a agulha até o centro.',
    passos: [
      'Escolha a afinação no menu: <strong>Cebolão em Ré</strong>, <strong>Cebolão em Mi</strong>, <strong>Rio Abaixo</strong> ou <strong>Natural</strong>.',
      'Clique em <strong>Ativar microfone</strong> e permita o acesso.',
      'Comece pelo 5º par. Toque só a corda mais grossa do par e leve a agulha ao centro.',
      'Depois toque a outra corda do mesmo par. O afinador reconhece a corda fina da oitava e mostra "corda da oitava" no mesmo par. Se quiser ouvir a nota certa, toque no card do par: ele soa a referência e trava o afinador nele.',
      'Repita par a par até o 1º. Agulha à esquerda: aperte a cravelha. À direita: afrouxe.',
    ],
    secoes: [
      {
        titulo: 'Como afinar os pares da viola',
        html: '<p>A viola caipira tem <strong>dez cordas em cinco pares</strong>. Nos dois pares mais agudos (2º e 1º), as duas cordas têm exatamente a mesma nota. Nos três mais graves (5º, 4º e 3º), uma corda fica uma oitava acima da outra. Por isso a dica é afinar cada corda sozinha: com as duas soando juntas, o microfone fica confuso.</p><p>O afinador sabe quais pares são oitavados: a corda fina do 5º, 4º e 3º par aparece como "corda da oitava" do mesmo par, medida contra a nota certa. Quando a nota de uma corda fina coincide com a de outro par (no Cebolão em Ré, o Lá da oitava do 5º par é a mesma nota do 2º par), o visor avisa que a leitura serve para as duas. Para não ter dúvida, toque no card do par: o afinador toca a nota de referência e fica travado nele até você tocar no card de novo.</p>',
      },
      {
        titulo: 'Afinações de viola no menu',
        html: '<p>Do 5º par para o 1º:</p><ul><li><strong>Cebolão em Ré:</strong> Lá, Ré, Fá#, Lá, Ré.</li><li><strong>Cebolão em Mi:</strong> Si, Mi, Sol#, Si, Mi, um tom acima do Cebolão em Ré.</li><li><strong>Rio Abaixo:</strong> Sol, Ré, Sol, Si, Ré.</li><li><strong>Natural:</strong> Lá, Ré, Sol, Si, Mi, igual às cinco cordas mais finas do violão.</li></ul><p>Não existe afinação certa para começar: siga a do professor ou do método. Para escolher o instrumento, veja o guia da <a href="/blog/melhor-viola-caipira/">melhor viola caipira</a>.</p>',
      },
    ],
    faq: [
      { question: 'Qual a afinação mais usada na viola caipira?', answer: 'O Cebolão, em Ré (Lá, Ré, Fá#, Lá, Ré) ou em Mi (Si, Mi, Sol#, Si, Mi), do 5º par para o 1º. Rio Abaixo e a afinação Natural também são comuns, e as quatro estão no menu do afinador.' },
      { question: 'Como afinar as cordas oitavadas da viola?', answer: 'Afine uma corda de cada vez. Primeiro a mais grossa do par, depois a mais fina: o afinador reconhece a corda da oitava e mede contra a nota certa do par. Se preferir, toque no card do par para ouvir a referência e travar o afinador nele.' },
      { question: 'O afinador de viola caipira é grátis e funciona no celular?', answer: 'Sim. É gratuito, sem cadastro e sem aplicativo. Funciona no navegador do celular ou do computador; basta permitir o microfone. O som é analisado no próprio aparelho e nada é gravado.' },
    ],
  },
  {
    slug: 'bandolim',
    instrumento: 'bandolim',
    nome: 'bandolim',
    artigo: 'o',
    title: 'Afinador de Bandolim Online e Grátis (Sol Ré Lá Mi)',
    description: 'Afinador de bandolim online e grátis pelo microfone. Afinação Sol Ré Lá Mi (GDAE), a mesma do violino, com agulha, desvio em cents e dica para os pares.',
    h1: 'Afinador de Bandolim Online',
    subtitulo: 'Sol Ré Lá Mi · Microfone · Grátis',
    afinacoesResumo: 'Sol Ré Lá Mi (GDAE), do par mais grave para o mais agudo, a mesma afinação do violino.',
    intro: 'Este <strong>afinador de bandolim</strong> funciona pelo microfone do celular ou do computador, sem instalar aplicativo. Ele já abre na afinação <strong>Sol, Ré, Lá, Mi</strong>: toque uma corda de cada vez e leve a agulha até o centro.',
    passos: [
      'Clique em <strong>Ativar microfone</strong> e permita o acesso.',
      'Comece pelo par mais grave (Sol). Toque uma corda só e leve a agulha ao centro.',
      'Toque a outra corda do mesmo par e afine pela mesma nota.',
      'Agulha à esquerda: a corda está grave, aperte a tarraxa. À direita: está aguda, afrouxe.',
      'Repita nos pares Ré, Lá e Mi.',
    ],
    secoes: [
      {
        titulo: 'Qual a afinação do bandolim',
        html: '<p>O bandolim de 8 cordas tem <strong>quatro pares</strong>, e as duas cordas de cada par têm a mesma nota. Do par mais grave para o mais agudo, a afinação é <strong>Sol, Ré, Lá, Mi</strong> (GDAE), a mesma do violino. Afine uma corda de cada vez: com as duas soando juntas, qualquer diferença vira um batimento que confunde o microfone.</p><p>Para escolher o instrumento, veja o guia do <a href="/blog/melhor-bandolim/">melhor bandolim</a>.</p>',
      },
    ],
    faq: [
      { question: 'Qual a afinação do bandolim?', answer: 'Sol, Ré, Lá, Mi (GDAE), do par mais grave para o mais agudo, igual ao violino. Cada nota tem duas cordas afinadas iguais.' },
      { question: 'O afinador de bandolim é grátis e funciona no celular?', answer: 'Sim. É gratuito, sem cadastro e sem aplicativo. Funciona no navegador do celular ou do computador; basta permitir o microfone. O som é analisado no próprio aparelho e nada é gravado.' },
    ],
  },
];
