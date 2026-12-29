// Testes sintéticos do motor do afinador (src/lib/afinador/detector.ts).
// Uso: node scripts/teste-afinador.mjs   (Node 22.18+ lê o .ts direto)
// Sinais idealizados: confirmam precisão, erros de oitava e custo, mas não
// substituem gravação real em celular.
import { Detector, Suavizador, escolherAlvo, DetectorAtaque } from '../src/lib/afinador/detector.ts';

let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const gauss = () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };

/** H harmônicos 1/h; g1 = ganho da fundamental, odd = ganho dos ímpares, B = inarmonicidade, corta = Hz abaixo do qual o microfone perde 24 dB por oitava. */
function gerar(sr, N, f0, { H = 10, g1 = 1, odd = 1, B = 0, corta = 0, snr = Infinity } = {}) {
  const x = new Float32Array(N);
  for (let h = 1; h <= H; h++) {
    const fh = h * f0 * Math.sqrt(1 + B * h * h); if (fh > sr / 2.2) break;
    let A = 1 / h; if (h === 1) A *= g1; else if (h % 2 === 1) A *= odd;
    if (fh < corta) A *= (fh / corta) ** 4;
    const w = 2 * Math.PI * fh / sr, p = rnd() * 6.283;
    for (let n = 0; n < N; n++) x[n] += A * Math.sin(w * n + p);
  }
  let p = 0; for (let n = 0; n < N; n++) p += x[n] * x[n];
  const s = 0.1 / Math.sqrt(p / N); for (let n = 0; n < N; n++) x[n] *= s;
  if (isFinite(snr)) { const sn = 0.1 / Math.pow(10, snr / 20); for (let n = 0; n < N; n++) x[n] += sn * gauss(); }
  return x;
}

let falhas = 0;
function confere(cond, msg) { if (!cond) { falhas++; console.log('  FALHOU:', msg); } }

function bateria(nome, notas, { N = 4096, fMin = 50, cordaGrossa = false, sr = 48000, reps = 40, opts = {}, minCertos = 0.95, maxDp = 2 }) {
  const out = [];
  for (const [n, f0] of notas) {
    const hist = {}; const errs = [];
    for (let r = 0; r < reps; r++) {
      const det = f0 * Math.pow(2, (rnd() - 0.5) * 0.2 / 12);
      const d = new Detector(N, fMin, 1400, { cordaGrossa });
      const { f } = d.detectar(gerar(sr, N, det, opts), sr);
      const k = f <= 0 ? 'nada' : (Math.round(Math.log2(f / det) * 12) === 0 ? 'certo' : `x${(f / det).toFixed(2)}`);
      hist[k] = (hist[k] || 0) + 1; if (k === 'certo') errs.push(1200 * Math.log2(f / det));
    }
    const m = errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : NaN;
    const dp = errs.length ? Math.sqrt(errs.reduce((a, b) => a + (b - m) ** 2, 0) / errs.length) : NaN;
    out.push(`  ${n.padEnd(3)} ${JSON.stringify(hist)} viés ${m.toFixed(2)}¢ dp ${dp.toFixed(2)}¢`);
    confere((hist.certo || 0) / reps >= minCertos, `${nome} ${n}: ${JSON.stringify(hist)}`);
    confere(!(Math.abs(m) > 1) && !(dp > maxDp), `${nome} ${n}: viés ${m.toFixed(2)} dp ${dp.toFixed(2)}`);
  }
  console.log(`\n${nome}\n` + out.join('\n'));
}

const comuns = [['A1', 55], ['E2', 82.41], ['A2', 110], ['D3', 146.83], ['G3', 196], ['B3', 246.94], ['E4', 329.63], ['A4', 440], ['D5', 587.33], ['E5', 659.26], ['A5', 880], ['E6', 1318.5]];
bateria('Limpo, 48 kHz', comuns, {});
bateria('Limpo, 44,1 kHz', comuns, { sr: 44100 });
bateria('Fundamental -20 dB', comuns, { opts: { g1: 0.1 } });
bateria('Ruído 10 dB', comuns, { opts: { snr: 10 }, maxDp: 2.5 });
bateria('Inarmonicidade B=1e-4', comuns.slice(0, 8), { opts: { B: 1e-4, H: 12 } });
bateria('Agudos sem fundamental (alias da redução)', [['E5', 659.26], ['A5', 880], ['C6', 1046.5], ['E6', 1318.5]], { opts: { g1: 0 } });
bateria('Baixo: 8192, piso 28 Hz, fundamental -30 dB, ruído 15 dB', [['B0', 30.87], ['E1', 41.2], ['A1', 55], ['D2', 73.42], ['G2', 98]], { N: 8192, fMin: 28, opts: { g1: 0.03, snr: 15 } });

const cordasBaixo = [['B0', 30.87], ['E1', 41.2], ['A1', 55], ['D2', 73.42], ['G2', 98], ['C3', 130.81]];
const comoNoSite = { N: 8192, fMin: 25, cordaGrossa: true }; // o que o componente usa no baixo
bateria('Baixo na página, 48 kHz', cordasBaixo, comoNoSite);
bateria('Baixo na página, 44,1 kHz', cordasBaixo, { ...comoNoSite, sr: 44100 });
bateria('Baixo na página, 96 kHz (janela dobrada)', cordasBaixo, { ...comoNoSite, N: 16384, sr: 96000, reps: 15 });
bateria('Baixo sem a fundamental (microfone de celular corta o grave)', cordasBaixo, { ...comoNoSite, opts: { g1: 0, snr: 20 } });
bateria('Baixo, um tom abaixo e meio tom abaixo', [['Bb0', 29.14], ['D1', 36.71], ['Eb1', 38.89], ['G1', 49]], { ...comoNoSite, opts: { g1: 0.03, snr: 15 } });

// Sem descontar a inarmonicidade, estes dois casos davam Si ~20 cents e Mi ~7 cents agudos.
const grossas = cordasBaixo.slice(0, 4);
bateria('Baixo, corda grossa (B=3e-4) e celular que corta abaixo de 150 Hz', grossas, { ...comoNoSite, opts: { B: 3e-4, H: 16, corta: 150, snr: 25 } });
bateria('Baixo, corda grossa (B=3e-4) e celular que corta abaixo de 250 Hz', grossas, { ...comoNoSite, opts: { B: 3e-4, H: 16, corta: 250, snr: 25 } });

// ─── Erro de oitava do detector no modo automático ──────────────────────────
console.log('\nAutomático com espectro adversário (fundamental -30 dB, ímpares -14 dB)');
const padrao = [40, 45, 50, 55, 59, 64].map((midi) => ({ midi })); // E2 A2 D3 G3 B3 E4
for (const [n, f0, idx] of [['E2', 82.41, 0], ['A2', 110, 1], ['D3', 146.83, 2], ['G3', 196, 3]]) {
  let certos = 0, reps = 30;
  for (let r = 0; r < reps; r++) {
    const d = new Detector(4096);
    const { f } = d.detectar(gerar(48000, 4096, f0, { g1: 0.03, odd: 0.2 }), 48000);
    if (f <= 0) continue;
    const m = 69 + 12 * Math.log2(f / 440);
    const a = escolherAlvo(m, padrao, -1, null);
    if (a && a.idx === idx && Math.abs(((m - a.midi) * 100)) < 10) certos++;
  }
  console.log(`  ${n}: corda certa e cents certos em ${certos}/${reps}`);
  confere(certos / reps >= 0.9, `oitava ${n}: ${certos}/${reps}`);
}
// Baixo no automático, 4 e 6 cordas, com o mesmo espectro adversário
for (const [nome, cordas] of [['4 cordas', [28, 33, 38, 43]], ['6 cordas', [23, 28, 33, 38, 43, 48]]]) {
  const alvos = cordas.map((midi) => ({ midi }));
  const placar = cordas.map((midi, idx) => {
    let certos = 0; const f0 = 440 * Math.pow(2, (midi - 69) / 12);
    for (let r = 0; r < 30; r++) {
      const { f } = new Detector(8192, 25, 1400, { cordaGrossa: true }).detectar(gerar(48000, 8192, f0, { g1: 0.03, odd: 0.2 }), 48000);
      const a = f > 0 ? escolherAlvo(69 + 12 * Math.log2(f / 440), alvos, -1, null) : null;
      if (a && a.idx === idx && Math.abs((69 + 12 * Math.log2(f / 440) - a.midi) * 100) < 10) certos++;
    }
    confere(certos >= 27, `baixo ${nome} corda ${idx}: ${certos}/30`);
    // Harmônico da 12ª casa: mesma corda, uma oitava acima
    const h = escolherAlvo(midi + 12.03, alvos, -1, null);
    confere(h && h.idx === idx && h.harmonico, `baixo ${nome} corda ${idx}: harmônico da 12ª casa`);
    return `${certos}/30`;
  });
  console.log(`  Baixo ${nome}: ${placar.join(' ')}`);
}
// Harmônico da 12ª casa do Mi grave cai no Mi grave, uma oitava acima
{
  const a = escolherAlvo(52.03, padrao, -1, null);
  confere(a && a.idx === 0 && a.harmonico, 'harmônico da 12ª casa do Mi grave');
  // Nota legítima perto de uma corda não pode ser rebaixada
  const b = escolherAlvo(64.1, padrao, -1, null);
  confere(b && b.idx === 5 && !b.harmonico, 'Mi agudo continua Mi agudo');
  // Cavaquinho DGBD: Ré4 e Ré5 são cordas; ler Ré5 não vira Ré4
  const cav = [62, 67, 71, 74].map((midi) => ({ midi }));
  const c = escolherAlvo(74, cav, -1, null);
  confere(c && c.idx === 3 && !c.harmonico, 'cavaquinho Ré5 é a 1ª corda');
  // Viola: corda fina do 5º par (Lá3) continua avisando do 2º par
  const viola = [{ midi: 45, oitavada: true }, { midi: 50, oitavada: true }, { midi: 54, oitavada: true }, { midi: 57 }, { midi: 62 }];
  const v = escolherAlvo(57, viola, -1, null);
  confere(v && v.idx === 3 && v.tambem === 0, 'viola Lá3 = 2º par, serve para o 5º');
}

// ─── Suavização igual em 60 e 120 Hz ────────────────────────────────────────
console.log('\nSuavização por tempo (degrau de 0,3 semitom)');
for (const fps of [30, 60, 120]) {
  const s = new Suavizador(); const dt = 1000 / fps; let t = 0;
  for (let i = 0; i < 30; i++) { t += dt; s.registrar(60, t); }
  const t0 = t; let ate90 = -1;
  for (let i = 0; i < 400; i++) { t += dt; s.registrar(60.3, t); if (ate90 < 0 && s.valor >= 60.27) ate90 = t - t0; }
  console.log(`  ${fps} Hz: 90% em ${ate90.toFixed(0)} ms`);
  confere(ate90 > 80 && ate90 < 220, `suavização ${fps} Hz: ${ate90}`);
}
{
  // Nota nova é confirmada por tempo; salto de oitava pede mais tempo
  const s = new Suavizador(); let t = 0;
  for (let i = 0; i < 10; i++) { t += 16.7; s.registrar(40, t); }
  for (let i = 0; i < 4; i++) { t += 16.7; s.registrar(52, t); }
  confere(Math.abs(s.valor - 40) < 0.01, 'oitava passageira (67 ms) ignorada');
  for (let i = 0; i < 8; i++) { t += 16.7; s.registrar(52, t); }
  confere(Math.abs(s.valor - 52) < 0.01, 'oitava que persiste é aceita');
}
{
  const a = new DetectorAtaque(); let t = 0, n = 0;
  for (let i = 0; i < 60; i++) { t += 16.7; if (a.registrar(0.004, 0.0035, t, 16.7)) n++; }
  const antes = n;
  t += 16.7; const pegou = a.registrar(0.05, 0.0035, t, 16.7);
  let depois = 0; for (let i = 0; i < 60; i++) { t += 16.7; if (a.registrar(0.05 * Math.exp(-i / 60), 0.0035, t, 16.7)) depois++; }
  confere(pegou && depois === 0, `ataque detectado uma vez (antes ${antes}, depois ${depois})`);
}

// ─── Custo ──────────────────────────────────────────────────────────────────
for (const [N, fMin, f0] of [[4096, 50, 82.4], [8192, 28, 41.2]]) {
  const d = new Detector(N, fMin); const src = gerar(48000, N, f0); const t0 = performance.now();
  for (let i = 0; i < 300; i++) d.detectar(src.slice(), 48000);
  console.log(`\nCusto por janela ${N} (piso ${fMin} Hz): ${((performance.now() - t0) / 300).toFixed(2)} ms`);
}

console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
