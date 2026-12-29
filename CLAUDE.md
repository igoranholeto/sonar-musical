## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Preços no texto dos posts

A Action `precos-ml.yml` (3x por dia) e a rotina de links pedida no chat já trocam os preços escritos no texto, pelo catálogo `src/data/produtos/`. Para o post novo entrar nisso sem conserto depois:

- Preço de um produto: escreva o nome dele perto do número ("**Yamaha P-45** (cerca de R$ 2.159)"). Use o preço do catálogo, não o que está na aba do anúncio.
- Diferença ("R$ 940 a menos") ou soma de kit: registre a conta. `node scripts/contas-precos.mjs <slug>` lista o que falta com os ids do post; `--registrar <arquivo>` grava em `src/data/contas-precos.json`. O lint barra diferença sem conta.
- Se a frase só vale com o preço de hoje ("quase o mesmo preço", "abaixo de R$ 1.000"), prefira uma que continue verdadeira ("na mesma faixa", "oscila em torno do teto").
- Linhas `VIROU` e `REVISAR` no relatório de preços: resolva na hora, reescrevendo a frase ou registrando o dono do preço.
- Mexeu em `scripts/lib/precos-texto.mjs` ou `contas-preco.mjs`? Rode `node scripts/teste-precos.mjs` e a simulação `node scripts/sincronizar-precos-texto.mjs` antes de usar `--aplicar`.

## Escolher pauta ou atualizar post

Antes de criar ou atualizar posts, siga `docs/pesquisa-de-pautas.md`. O mínimo obrigatório: `node scripts/pautas.mjs "<busca>"`. Se der `COBERTA`, atualize o post indicado em vez de criar outro.
