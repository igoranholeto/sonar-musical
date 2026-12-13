# Auditoria de imagens para busca multimodal (13/12/2026)

Medido no HTML gerado (1.954 páginas, 27.667 `<img>`) com `node scripts/audit-imagens.mjs`, mesmo script no build de antes (db4bcfe4) e no de depois.

| Item | Antes | Depois |
|---|---|---|
| `<img>` sem alt | 0 | 0 |
| Alt curto/só nome (ex.: "AKG K52") | 82 | 0 |
| Alt repetido na mesma página para fotos diferentes | 39 | 17 (variantes iguais do mesmo produto) |
| Alts de banda reescritos (palavra-chave, erro de digitação, "sonar") | 34 ruins | 34 corrigidos olhando a foto |
| Alts de capa do blog imprecisos/genéricos | 13 | 0 (círculo das quintas, piano com móvel, Pacifica, Squier...) |
| Alts de produto gerados (tipo + nome + cor) | 0 | 784 de 1.338 fotos |
| Lazy sem `decoding="async"` | 1.735 | 0 |
| `<img>` sem width/height | 6 | 0 |
| Páginas com imagem LCP sem `<link rel="preload" as="image">` | 1.866 de 1.866 | 0 de 1.878 |
| ImageObject com licença (creator, creditText, license, acquireLicensePage) | 0 | 1.140 |
| Product de review com a capa ilustrativa como imagem | 38 | 0 (foto do catálogo, 38/38 casados) |
| Posts com a mesma review em dois Product | 8 | 0 |
| Erros pelas regras do Google (Image metadata, Product, Review) | 0 | 0 |
| Product sem imagem (produto sem foto no catálogo) | 4 | 4 (TR25 e RX207) |

## Lighthouse (mobile, mediana de 3, servidor local, GA/Clarity bloqueados)

| Página | LCP antes | LCP depois | Nota | Observação |
|---|---|---|---|---|
| Home | 2,21 s | 1,90 s | 99 | LCP é o H1, imagens adiadas de propósito |
| Post (alesis-nitro-max-e-boa) | 1,89 s | 1,96 s | 99 | atraso de carga 40 → 17 ms |
| /produto/boss-katana-mini/ | 1,66 s | 1,66 s | 100 | atraso de carga 32 → 13 ms |
| /categoria/guitarras/ | 1,96 s | 2,04 s | 99 | antes falhava "LCP lazy" e "sem fetchpriority"; agora passa; atraso 77 → 13 ms |

CLS 0 e TBT 0 nos dois lados. Diferenças de ±80 ms são ruído do servidor local; o ganho aparece no campo (rede real).

## Outras mudanças
- Gráficos de /dados/black-friday-2026/: miniaturas WebP de 640 px (925 KB → 96 KB); o PNG segue no download.
- Foto do /produto/ nunca passa do tamanho real (≤256 px) e usa as medidas reais do arquivo.
- `og:image:alt`/`twitter:image:alt` em posts, produtos, bandas e álbuns.
- Lint: alt ausente, curto, genérico, nome de arquivo, só minúsculas ou com "sonar" solto (capa, `<img>` no MDX, bandas, catálogo); `<img>` do MDX sem medidas.

## Pendências
- Fotos de Don Caprini TR25 e Rozini RX207 no catálogo.
- Rich Results Test ao vivo depois do deploy (só a validação offline foi feita).
- Home: fotos com `data-src` (decisão de performance) ficam invisíveis para crawler sem JS; são as mesmas das fichas.
