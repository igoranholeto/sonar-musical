// Plano "7 primeiros dias no violão", a isca da newsletter. A página fica em
// /newsletter/7-primeiros-dias/ (noindex, fora do sitemap) e só é aberta por quem confirma o
// e-mail pedido no componente GuiaViolao.astro.
//
// Regra: cada dia soma 15 minutos e as digitações batem com o acorde (o build quebra se não).

export interface Acorde {
  cifra: string;
  nome: string;
  /** Casas da 6ª para a 1ª corda; null = não toca, 0 = corda solta. */
  casas: (number | null)[];
  /** Dedos na mesma ordem: 1 indicador, 2 médio, 3 anelar, 4 mínimo, 0 = corda solta. */
  dedos: (number | null)[];
}

export const ACORDES_GUIA: Record<'A9' | 'D9' | 'E', Acorde> = {
  A9: { cifra: 'A9', nome: 'Lá com nona', casas: [null, 0, 2, 2, 0, 0], dedos: [null, 0, 1, 2, 0, 0] },
  D9: { cifra: 'D9', nome: 'Ré com nona', casas: [null, null, 0, 2, 3, 0], dedos: [null, null, 0, 1, 3, 0] },
  E: { cifra: 'E', nome: 'Mi maior', casas: [0, 2, 2, 1, 0, 0], dedos: [0, 2, 3, 1, 0, 0] },
};

export interface Dia {
  titulo: string;
  objetivo: string;
  acordes: (keyof typeof ACORDES_GUIA)[];
  /** [minutos, o que fazer, como]. O texto aceita HTML simples. */
  plano: [number, string, string][];
  dica: string;
  teste: string;
}

export const DIAS: Dia[] = [
  {
    titulo: 'Afine o violão e monte o A9',
    objetivo: 'Montar o Lá com nona, que usa só dois dedos, com cinco cordas soando limpas.',
    acordes: ['A9'],
    plano: [
      [3, 'Afine', 'Abra o <a href="/afinador/">afinador</a>, toque uma corda por vez e gire a tarraxa devagar até o ponteiro parar no centro.'],
      [2, 'Grave o antes', 'Faça um vídeo de 20 segundos tocando as cordas soltas. Ninguém precisa ver. No dia 7 você compara.'],
      [7, 'Monte o A9', 'Indicador na 2ª casa da 4ª corda, médio na 2ª casa da 3ª corda. Toque corda por corda, da 5ª até a 1ª. Tire a mão do braço, monte de novo e repita umas dez vezes.'],
      [3, 'Teste do dia', 'Está logo abaixo.'],
    ],
    dica: 'A 2ª corda sai abafada? É o dedo médio deitado, encostando nela. Arqueie os dedos e aperte só com a ponta, perto da barrinha de metal.',
    teste: 'Monte o A9 cinco vezes, tirando a mão entre uma e outra. Passou se as cinco cordas soarem limpas em pelo menos quatro.',
  },
  {
    titulo: 'D9 e a primeira troca',
    objetivo: 'Montar o Ré com nona e ir do A9 para ele sem procurar os dedos.',
    acordes: ['A9', 'D9'],
    plano: [
      [2, 'Aquecimento', 'Afine e monte o A9 cinco vezes.'],
      [5, 'Monte o D9', 'Indicador na 2ª casa da 3ª corda, anelar na 3ª casa da 2ª corda. Toque da 4ª até a 1ª corda e deixe as duas mais grossas de fora.'],
      [5, 'Troca de 1 minuto', 'Ligue o cronômetro e vá de A9 para D9 e de volta, com um toque em cada acorde. Conte quantas trocas saíram. Descanse e repita mais duas vezes.'],
      [3, 'Teste do dia', 'Anote o seu melhor número: ele vai subir a semana inteira.'],
    ],
    dica: 'O indicador fica na mesma casa nos dois acordes. Na troca ele só passa da 4ª para a 3ª corda. Mova esse dedo primeiro e o outro acompanha.',
    teste: 'Passou se saírem dez trocas em um minuto.',
  },
  {
    titulo: 'Mi maior, o acorde de três dedos',
    objetivo: 'Montar o E com as seis cordas soando e ligar os três acordes.',
    acordes: ['D9', 'E'],
    plano: [
      [2, 'Aquecimento', 'Afine e faça uma rodada da troca de 1 minuto entre A9 e D9.'],
      [5, 'Monte o E', 'Médio na 2ª casa da 5ª corda, anelar na 2ª casa da 4ª corda, indicador na 1ª casa da 3ª corda. Aqui valem as seis cordas.'],
      [5, 'Troca de 1 minuto', 'Duas rodadas de D9 para E e duas de E para A9, com uma pausa curta entre elas.'],
      [3, 'Teste do dia', 'Faça sem pressa. Limpo vem antes de rápido.'],
    ],
    dica: 'Do D9 para o E, o indicador não sai da 3ª corda: ele só escorrega da 2ª para a 1ª casa.',
    teste: 'Toque A9, D9, E e A9, um toque em cada. Passou se fizer isso três vezes seguidas sem corda abafada.',
  },
  {
    titulo: 'A mão que não para',
    objetivo: 'Tocar quatro vezes para baixo por compasso, no tempo do metrônomo.',
    acordes: ['A9', 'D9'],
    plano: [
      [2, 'Aquecimento', 'Afine e passe pelos três acordes, devagar.'],
      [4, 'Só o ritmo', 'Ponha o <a href="/metronomo/">metrônomo</a> em 60. Segure o A9 e toque para baixo uma vez em cada clique, contando 1, 2, 3, 4 em voz alta.'],
      [6, 'Ritmo com troca', 'Quatro toques no A9, quatro no D9, e volta. Se o acorde atrasar, a mão direita continua mesmo assim.'],
      [3, 'Teste do dia', 'Ligue o cronômetro.'],
    ],
    dica: 'Quem ouve percebe a pausa muito mais do que uma nota abafada. Por isso a regra do dia é não parar, mesmo quando o acorde sai feio.',
    teste: 'Toque um minuto inteiro entre A9 e D9. Passou se a mão direita não parar nenhuma vez.',
  },
  {
    titulo: 'Os três acordes no tempo',
    objetivo: 'Tocar a sequência A9, D9, E e A9 em círculo, sem quebrar o ritmo.',
    acordes: ['A9', 'D9', 'E'],
    plano: [
      [2, 'Aquecimento', 'Afine e faça uma troca de 1 minuto no par que estiver pior.'],
      [4, 'Sequência sem ritmo', 'Um toque em cada acorde, na ordem A9, D9, E, A9. Olhe para a mão esquerda.'],
      [6, 'Sequência com metrônomo', 'Metrônomo em 60, quatro toques por acorde. Se não der tempo, toque três e use o quarto clique para trocar.'],
      [3, 'Teste do dia', 'Pode usar o truque dos três toques.'],
    ],
    dica: 'Travou sempre na mesma troca? Tire o resto e repita só ela por dois minutos. Treinar a sequência toda esconde o problema.',
    teste: 'Passou se der quatro voltas seguidas na sequência sem parar.',
  },
  {
    titulo: 'Trem-Bala, primeira parte',
    objetivo: 'Tocar a primeira estrofe com os três acordes que você já sabe.',
    acordes: ['A9', 'D9', 'E'],
    plano: [
      [2, 'Aquecimento', 'Afine e dê duas voltas na sequência de ontem.'],
      [3, 'Abra a cifra', 'Procure “Trem-Bala, Ana Vilela” no Cifra Club ou no seu aplicativo de cifras. Use a versão com A9, D9 e E. Se aparecerem outros acordes, escolha a simplificada.'],
      [7, 'Um toque por acorde', 'Cante baixinho ou fale a letra e toque uma vez cada acorde, na sílaba em que ele aparece. Quando sair, passe para quatro toques.'],
      [3, 'Teste do dia', 'Só a primeira estrofe.'],
    ],
    dica: 'Não toque junto com a gravação ainda. Ela não espera você trocar de acorde. Primeiro no seu tempo.',
    teste: 'Passou se tocar a primeira estrofe inteira, devagar, sem parar para procurar um dedo.',
  },
  {
    titulo: 'A música inteira',
    objetivo: 'Tocar Trem-Bala do começo ao fim e gravar o depois.',
    acordes: ['A9', 'D9', 'E'],
    plano: [
      [2, 'Aquecimento', 'Afine e faça uma troca de 1 minuto. Compare com o número do dia 2.'],
      [4, 'As partes que faltam', 'Passe o resto da cifra com um toque por acorde e marque onde você trava.'],
      [6, 'Do começo ao fim', 'Toque a música inteira duas vezes, no seu tempo. Errou, continue.'],
      [3, 'Grave o depois', 'Faça outro vídeo e veja ao lado do primeiro.'],
    ],
    dica: 'Se ainda não saiu inteira, repita os dias 5 e 6 antes de escolher outra música. Uma semana virar dez dias é normal.',
    teste: 'Passou se chegou ao fim da música, com erro e tudo.',
  },
];

// ---------- Conferência no build ----------
const AFINACAO = [4, 9, 2, 7, 11, 4]; // Mi Lá Ré Sol Si Mi, em semitons a partir de Dó
const NOTAS: Record<string, number[]> = { A9: [9, 11, 4], D9: [2, 4, 9], E: [4, 8, 11] };
for (const a of Object.values(ACORDES_GUIA)) {
  const soam = a.casas.flatMap((c, i) => (c == null ? [] : [(AFINACAO[i] + c) % 12]));
  const certas = NOTAS[a.cifra];
  if (soam[0] !== certas[0] || soam.some((n) => !certas.includes(n)) || certas.some((n) => !soam.includes(n)))
    throw new Error(`guia-7-dias: digitação do ${a.cifra} não bate com o acorde`);
}
DIAS.forEach((d, i) => {
  const min = d.plano.reduce((s, [m]) => s + m, 0);
  if (min !== 15) throw new Error(`guia-7-dias: o dia ${i + 1} soma ${min} minutos, e não 15`);
});
