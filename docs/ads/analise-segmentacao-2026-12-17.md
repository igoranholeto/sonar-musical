# Segmentação das campanhas de Natal: GA4 + painel de afiliados (17/12/2026)

Base: GA4 de 15/09 a 17/12/2026 (10.745 sessões, 2.509 affiliate_click) e painel de afiliados do ML de 01/11 a 17/12 (164 pedidos, 157 válidos, R$ 7.035 de comissão). Taxa = affiliate_click por sessão.

## Resumo

1. **Local, dispositivo, idade e sexo não separam quem clica no ML.** No tráfego do Google orgânico, que é o mais parecido com o do Ads, quase todos os recortes ficam em torno de 17%. Ajuste de lance nesses recortes cortaria alcance sem ganho comprovado. Não apliquei nenhum.
2. **O que separa é a intenção e o tíquete.** ChatGPT converte 46% contra 17% do Google; visitante novo 26% contra 15% do recorrente. As vendas acima de R$ 1 mil são 18% dos pedidos e 63% da comissão. Isso confirma o desenho atual: palavra-chave de modelo (C1) levando para a ficha, que é a página que mais converte.
3. **Interesse:** o GA4 não mostra interesses (Google Signals sem volume). Por isso os segmentos foram para o próprio Ads em **observação**: eles medem sem restringir o alcance e, com cliques, mostram se vale dar lance maior.

## GA4: Google orgânico (proxy do tráfego pago)

| Recorte | Sessões | affiliate_click | Taxa |
|---|---|---|---|
| Mobile | 3.787 | 643 | 17% |
| Desktop | 2.180 | 381 | 17% |
| Tablet | 62 | 10 | 16% |

Estados (mín. 40 sessões): GO 29%, PB 39% (44 sessões), MS 23%, AM 23%, RN 22%, BA 20%, RS 19%, MG 19%, CE 18%, RJ 18%, ES 18%, SP 17%, DF 15%, PR 15%, SC 14%, PE 13%, AL 9%, PA 7%, MT 6%. Os extremos têm amostra pequena (menos de 60 sessões) e não aguentam um ajuste de lance.

Horário: 2h a 5h e 0h acima da média (amostra pequena); 18h (11%) e 6h (7%) abaixo. Fora isso fica tudo entre 14% e 21%. Por dia da semana, todos os sete ficam entre 22% e 27% (todas as origens).

## GA4: todas as origens

| Recorte | Taxa |
|---|---|
| chatgpt.com | 46% (2.396 sessões) |
| google / organic | 17% (6.029) |
| direct | 19% (1.464) |
| bing / organic | 5% (593) |
| Idade 18-24 / 25-34 / 35-44 / 45-54 / 55-64 / 65+ | 30% / 29% / 25% / 23% / 30% / 21% |
| Masculino / feminino | 28% / 26% |
| Novo / recorrente | 26% / 15% |

## Painel do ML (01/11 a 17/12)

| Faixa de preço | Pedidos | Comissão | Tíquete |
|---|---|---|---|
| R$ 2 mil ou mais | 12 | R$ 2.798 | R$ 2.607 |
| R$ 1 a 2 mil | 17 | R$ 1.620 | R$ 1.269 |
| R$ 500 a 1 mil | 16 | R$ 1.155 | R$ 742 |
| R$ 200 a 500 | 30 | R$ 928 | R$ 332 |
| Abaixo de R$ 200 | 82 | R$ 534 | R$ 74 |

Por categoria: cordas R$ 2.395 (50 pedidos), baterias e percussão R$ 1.712 (10, tíquete R$ 1.386), pianos e teclados R$ 1.478 (16, tíquete R$ 871). Venda direta rende 91% da comissão. A loja musicstbr: 7 pedidos, R$ 541.

O painel não tem local nem dispositivo, então não dá para cruzar a venda com a região.

## O que foi aplicado no Google Ads

- C1 e C2: segmentos **"Acessórios e instrumentos musicais" (no mercado)** e **"Amantes de música" (afinidade)** em **observação**, sem ajuste de lance. Não mudam o alcance nem o gasto.
- Opção de local conferida: já estava em "Presença" (só quem está no Brasil), o que corta o tráfego de Portugal visto no GA.

## Quando mexer em lance por segmento (regra para o gestor)

Com 30 ou mais cliques num recorte do próprio Ads (dispositivo, estado, horário ou segmento de público) e taxa de clique de saída 50% acima ou abaixo da média da campanha: ajuste de +20% / -20%, no máximo uma vez por rodada. Antes disso, não mexer.
