// Confere os desenhos de src/data/acordes-desenhos.json: calcula as notas que cada desenho
// soa e compara com as notas da cifra. Pega casa errada antes de ir para a página.
// Uso: node scripts/teste-acordes.mjs   (sem libs de fora: roda no CI sem npm ci)
import fs from 'node:fs';

const D = JSON.parse(fs.readFileSync(new URL('../src/data/acordes-desenhos.json', import.meta.url), 'utf8'));
const NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pc = (n) => (NOTA[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12) % 12;
// obrigatórias / aceitas (a quinta pode faltar nos acordes com sétima ou nona)
const TIPOS = {
  '': [[0, 4, 7]], m: [[0, 3, 7]], 5: [[0, 7]], 7: [[0, 4, 10], [7]], '7M': [[0, 4, 11], [7]], m7: [[0, 3, 10], [7]],
  'm(7M)': [[0, 3, 11], [7]], m6: [[0, 3, 9], [7]], 'm7(b5)': [[0, 3, 6, 10]], '7(b13)': [[0, 4, 10, 8]], '7(9)': [[0, 4, 10, 2], [7]],
  '7(13)': [[0, 4, 10, 9], [7]], '7(b9)': [[0, 4, 10, 1], [7]], 'm7(9)': [[0, 3, 10, 2], [7]], dim: [[0, 3, 6, 9]],
  '7M(9)': [[0, 4, 11, 2], [7]], 4: [[0, 5, 7]], sus4: [[0, 5, 7]], '7sus4': [[0, 5, 7, 10]],
  9: [[0, 2, 7], [4]], m9: [[0, 3, 7, 2]],
};
const AFINA = { violao: [4, 9, 2, 7, 11, 4], ukulele: [7, 0, 4, 9], cavaquinho: [2, 7, 11, 2] };
const erros = [];
let n = 0;
for (const [inst, lista] of Object.entries(D)) {
  for (const [cifra, [casas, dedos]] of Object.entries(lista)) {
    n++;
    const onde = `${inst} ${cifra}`;
    if (casas.length !== AFINA[inst].length || dedos.length !== casas.length) { erros.push(`${onde}: tamanho errado`); continue; }
    [...casas].forEach((c, i) => {
      if ((c === 'x') !== (dedos[i] === 'x') || (c === '0') !== (dedos[i] === '0')) erros.push(`${onde}: dedo e casa não batem na corda ${casas.length - i}`);
    });
    const [base, baixo] = cifra.split('/');
    const m = base.match(/^([A-G][#b]?)(.*)$/);
    const tipo = TIPOS[m?.[2]];
    if (!tipo) { erros.push(`${onde}: tipo desconhecido`); continue; }
    const soam = [...casas].map((c, i) => (c === 'x' ? null : (AFINA[inst][i] + Number(c)) % 12)).filter((x) => x !== null);
    const rel = (l) => l.map((i) => (pc(m[1]) + i) % 12);
    const obrig = rel(tipo[0]);
    const ok = new Set([...obrig, ...rel(tipo[1] ?? []), ...(baixo ? [pc(baixo)] : [])]);
    const falta = obrig.filter((x) => !soam.includes(x));
    const sobra = soam.filter((x) => !ok.has(x));
    if (falta.length) erros.push(`${onde} ${casas}: falta nota ${falta}`);
    if (sobra.length) erros.push(`${onde} ${casas}: nota de fora ${sobra}`);
    if (inst === 'violao' && soam[0] !== pc(baixo ?? m[1])) erros.push(`${onde} ${casas}: baixo errado (${soam[0]})`);
    const dedosUsados = [...casas].filter((c) => c !== 'x' && c !== '0').map(Number);
    if (dedosUsados.length && Math.max(...dedosUsados) - Math.min(...dedosUsados) > 4) erros.push(`${onde}: abertura grande demais`);
  }
}
if (erros.length) { console.log(erros.join('\n')); process.exit(1); }
console.log(`OK: ${n} desenhos de acorde conferidos nota a nota.`);
