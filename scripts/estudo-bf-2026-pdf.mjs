// Resumo em PDF (2 páginas A4) do levantamento da Black Friday 2026, para a imprensa.
// Monta um HTML com os números de src/data/estudos/black-friday-2026.json e os PNGs de
// public/dados/black-friday-2026/ e imprime com o Chrome headless.
// Uso: node scripts/estudo-bf-2026-pdf.mjs   (rodar depois de scripts/estudo-bf-2026.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const e = JSON.parse(fs.readFileSync('src/data/estudos/black-friday-2026.json', 'utf8'));
const OUT = 'public/dados/black-friday-2026';
const img = (f) => pathToFileURL(path.resolve(f)).href;
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => fs.existsSync(p));

const numeros = [
  [`${e.anunciado.medianaAnunciado}%`, 'desconto mediano exibido no anúncio na sexta, 27/11'],
  ['3,2%', 'desconto real dos mesmos produtos, contra 05 a 16/11'],
  ['1 em 4', 'produtos mais caro na Black Friday do que no começo do mês'],
  ['54,5%', 'dos menores preços da semana saíram antes da sexta'],
  ['37%', 'mais caros na Cyber Monday do que na sexta'],
];

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Black Friday 2026 em dados · Sonar Musical</title>
<style>
@page { size: A4; margin: 14mm 14mm 12mm; }
* { box-sizing: border-box; }
body { font-family: Inter, Arial, Helvetica, sans-serif; color: #141416; font-size: 10pt; line-height: 1.4; margin: 0; }
.topo { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #d32f3c; padding-bottom: 6mm; }
.topo img { height: 9mm; }
.topo span { font-size: 8.5pt; color: #5b5b63; text-transform: uppercase; letter-spacing: .12em; font-weight: 700; }
h1 { font-size: 21pt; line-height: 1.15; margin: 6mm 0 3mm; }
.lead { font-size: 11pt; color: #3a3a40; margin: 0 0 5mm; }
.nums { display: grid; grid-template-columns: repeat(5, 1fr); gap: 3mm; margin-bottom: 5mm; }
.num { border: 1px solid #e5e5e5; border-radius: 3mm; padding: 3mm; }
.num b { display: block; font-size: 17pt; color: #d32f3c; line-height: 1.1; }
.num span { font-size: 8pt; color: #5b5b63; line-height: 1.3; display: block; margin-top: 1mm; }
h2 { font-size: 12pt; margin: 4mm 0 1.5mm; }
ul { margin: 0; padding-left: 5mm; } li { margin-bottom: 1.2mm; }
.graf { width: 100%; border: 1px solid #eee; border-radius: 2mm; }
.duas { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
.quebra { page-break-before: always; }
.fala { display: flex; gap: 5mm; align-items: center; background: #f4f4f5; border-left: 4px solid #d32f3c; padding: 4mm 5mm; border-radius: 0 3mm 3mm 0; margin-top: 5mm; }
.fala img { width: 18mm; height: 18mm; border-radius: 50%; }
.fala p { margin: 0; font-size: 10.5pt; font-style: italic; }
.fala small { display: block; margin-top: 1.5mm; font-style: normal; color: #5b5b63; font-size: 8.5pt; }
.rodape { margin-top: 5mm; padding-top: 3mm; border-top: 1px solid #e5e5e5; font-size: 8.5pt; color: #5b5b63; }
a { color: #d32f3c; text-decoration: none; }
</style></head><body>
<div class="topo"><img src="${img('public/images/email/assinatura-marca.png')}" alt="Sonar Musical"><span>Levantamento · Black Friday 2026</span></div>
<h1>Black Friday 2026: o desconto real dos instrumentos musicais foi de 3,2%, não de 23%</h1>
<p class="lead">O Sonar Musical conferiu todo dia, de 5 a 30 de novembro de 2026, o preço de ${e.produtos} instrumentos e equipamentos de áudio no Mercado Livre e comparou três coisas: o preço do começo do mês, o preço da semana da Black Friday e o desconto que o próprio anúncio exibia.</p>
<div class="nums">${numeros.map(([v, r]) => `<div class="num"><b>${v}</b><span>${r}</span></div>`).join('')}</div>
<h2>Principais achados</h2>
<ul>
<li>Entre os ${e.anunciado.n} produtos com "% OFF" no anúncio em 27/11, o desconto exibido tinha mediana de 23%; a queda real, contra o preço de 5 a 16/11, foi de 3,2%. Em 36% deles, o preço da sexta era igual ou maior que o do começo do mês.</li>
<li>No dia da Black Friday, o preço médio caiu 2,3% (índice 97,7). Na Cyber Monday, voltou a 100,6, acima do começo do mês.</li>
<li>Na semana inteira, 47% dos produtos caíram 5% ou mais; só 6,5% caíram 20% ou mais.</li>
<li>Cavaquinhos, controladores MIDI e pedaleiras caíram de verdade (queda mediana de 9,5% a 11,5%). Amplificadores e acessórios quase não mudaram.</li>
<li>Em ${e.sobeDesce.n} produtos, o preço subiu 5% ou mais entre 17 e 22/11 e chegou à sexta no nível do começo do mês, ou acima, com etiqueta de desconto.</li>
</ul>
<h2>Desconto exibido x desconto real, por categoria</h2>
<img class="graf" style="display:block;height:100mm;width:auto;margin:0 auto" src="${img(`${OUT}/grafico-1-desconto-exibido-x-real.png`)}" alt="">

<div class="quebra"></div>
<div class="duas">
<img class="graf" src="${img(`${OUT}/grafico-2-indice-diario.png`)}" alt="">
<img class="graf" src="${img(`${OUT}/grafico-4-dia-do-menor-preco.png`)}" alt="">
</div>
<img class="graf" style="display:block;margin:4mm auto 0;height:86mm;width:auto" src="${img(`${OUT}/grafico-6-sobe-e-desce.png`)}" alt="">
<h2>Metodologia</h2>
<ul>
<li>${e.produtos} produtos do catálogo do Sonar Musical (${e.nCategorias} categorias), com preço conferido de 5 a 16/11 e na semana da Black Friday; ${e.checagens} checagens diárias do preço principal do anúncio no Mercado Livre (em parte dos anúncios, o preço do Pix).</li>
<li>Preço de antes: mediana de 5 a 16/11. Desconto real: variação contra esse preço em 27/11 e no menor preço de 23 a 30/11. Desconto exibido: preço riscado e "% OFF" do anúncio em 27/11.</li>
<li>Limites: só Mercado Livre; amostra puxa para modelos populares; promoções de poucas horas podem não ter sido captadas.</li>
</ul>
<div class="fala"><img src="${img('public/images/email/assinatura-igor.png')}" alt="">
<p>"O preço riscado virou parte da embalagem da Black Friday. Quando a gente compara com o que o mesmo anúncio cobrava duas semanas antes, o desconto de instrumento musical quase some. A dica para o consumidor é olhar o histórico, não a etiqueta."<small>Igor Silva Anholeto, fundador do Sonar Musical</small></p></div>
<div class="rodape">Dados completos (planilhas e gráficos em PNG): <a href="https://sonarmusical.com.br/dados/black-friday-2026/">sonarmusical.com.br/dados/black-friday-2026</a> · Licença CC BY 4.0: cite o Sonar Musical com link.<br>Contato para imprensa, recortes e entrevistas: <a href="mailto:oi@sonarmusical.com.br">oi@sonarmusical.com.br</a></div>
</body></html>`;

fs.mkdirSync('covers-src', { recursive: true });
const tmp = path.resolve('covers-src/_resumo-bf-2026.html');
fs.writeFileSync(tmp, html);
const pdf = path.resolve(`${OUT}/resumo-black-friday-2026.pdf`);
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', `--print-to-pdf=${pdf}`, pathToFileURL(tmp).href], { stdio: 'ignore', timeout: 120000 });
console.log(`PDF: ${pdf} (${Math.round(fs.statSync(pdf).size / 1024)} KB)`);
