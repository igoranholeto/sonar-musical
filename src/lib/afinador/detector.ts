// Motor do afinador, sem DOM: detecção de altura (McLeod/NSDF em duas etapas),
// suavização por tempo e escolha da corda alvo. Fica separado do componente
// para os testes (scripts/teste-afinador.mjs) rodarem o mesmo código no Node.

export interface Leitura { f: number; clareza: number; rms: number }

function nsdf(x: Float32Array, W: number, tau: number, o = 0): number {
  let r = 0, e = 0;
  for (let i = o; i < o + W; i++) {
    const a = x[i], b = x[i + tau];
    r += a * b; e += a * a + b * b;
  }
  return e > 0 ? (2 * r) / e : 0;
}

export class Detector {
  private dec: Float32Array;
  private pisoRuido = 0.002;
  fMin: number;
  fMax: number;
  cordaGrossa: boolean;
  /**
   * fMin e fMax em Hz; o buffer precisa de ~2,6 períodos de fMin (8192 abaixo de ~55 Hz).
   * cordaGrossa (baixo): desconta a inarmonicidade, ver medirHarmonicos().
   */
  constructor(n: number, fMin = 50, fMax = 1400, { cordaGrossa = false } = {}) {
    this.dec = new Float32Array(n);
    this.fMin = fMin; this.fMax = fMax;
    this.cordaGrossa = cordaGrossa;
  }

  reset() { this.pisoRuido = 0.002; }
  /** Volume mínimo (RMS) para analisar; abaixo disso é ruído de fundo. */
  get portao() { return Math.max(0.0035, this.pisoRuido * 2.5); }

  /** Analisa buf (é alterado: tira a média e filtra). */
  detectar(buf: Float32Array, sr: number): Leitura {
    const N = buf.length, dec = this.dec;
    let media = 0;
    for (let i = 0; i < N; i++) media += buf[i];
    media /= N;
    let rms = 0;
    for (let i = 0; i < N; i++) { buf[i] -= media; rms += buf[i] * buf[i]; }
    rms = Math.sqrt(rms / N);
    if (rms < this.portao) {
      this.pisoRuido = this.pisoRuido * 0.97 + rms * 0.03;
      return { f: -1, clareza: 0, rms };
    }

    // 1) Reduz para ~11 kHz (média de D amostras + suavização 1-2-1).
    const D = Math.max(1, Math.floor(sr / 11000));
    const M = Math.floor(N / D);
    for (let i = 0; i < M; i++) {
      let s = 0;
      for (let k = 0; k < D; k++) s += buf[i * D + k];
      dec[i] = s / D;
    }
    for (let i = M - 2; i >= 1; i--) dec[i] = 0.25 * dec[i - 1] + 0.5 * dec[i] + 0.25 * dec[i + 1];
    const srD = sr / D;
    const W = Math.floor(M / 2);
    const tMin = Math.max(2, Math.floor(srD / this.fMax));
    const tMax = Math.min(M - W - 2, Math.ceil(srD / this.fMin));

    // 2) Picos dos lóbulos positivos DEPOIS do primeiro cruzamento negativo
    //    (o lóbulo do atraso zero não é período).
    let cruzou = false;
    let lobMax = -1, lobLag = -1;
    const picos: Array<[number, number]> = [];
    for (let t = 1; t <= tMax; t++) {
      const v = nsdf(dec, W, t);
      if (!cruzou) { if (v <= 0) cruzou = true; continue; }
      if (v > 0) {
        if (v > lobMax) { lobMax = v; lobLag = t; }
      } else if (lobLag > 0) {
        picos.push([lobLag, lobMax]);
        lobMax = -1; lobLag = -1;
      }
    }
    if (lobLag > 0) picos.push([lobLag, lobMax]);
    const validos = picos.filter(([t]) => t >= tMin);
    if (!validos.length) return { f: -1, clareza: 0, rms };
    const maior = validos.reduce((m, p) => Math.max(m, p[1]), 0);
    const escolhido = validos.find((p) => p[1] >= 0.9 * maior)!;
    if (escolhido[1] < 0.6) return { f: -1, clareza: escolhido[1], rms };

    const WF = Math.floor(N / 2);
    let c = escolhido[0] * D;

    // 2b) Nos agudos, a redução para 11 kHz deixa passar alias e a busca
    //     grossa pode cair no dobro do período (leitura uma oitava abaixo).
    //     Na taxa cheia, aplica a mesma regra do McLeod em c/2: se ali também
    //     há um pico quase tão alto, ele é o período.
    if (D > 1 && srD / escolhido[0] > 300) {
      const h = Math.round(c / 2);
      const vC = nsdf(buf, WF, c);
      let vH = -2, tH = h;
      for (let t = Math.max(2, h - D - 1); t <= h + D + 1; t++) {
        const v = nsdf(buf, WF, t);
        if (v > vH) { vH = v; tH = t; }
      }
      if (vH >= 0.9 * vC && sr / tH <= this.fMax * 1.05) c = tH;
    }

    // 3) Refino na taxa cheia, só em volta do período achado. Antes, um
    //    passa-baixa de 2 polos em ~2,5x a fundamental: os harmônicos agudos de
    //    corda real são um pouco "esticados" (inarmonicidade) e puxariam a
    //    leitura alguns cents para cima.
    const fc = Math.min(sr / 4, 2.5 * (sr / c));
    const k = 1 - Math.exp((-2 * Math.PI * fc) / sr);
    let y1 = 0, y2 = 0;
    for (let i = 0; i < N; i++) { y1 += k * (buf[i] - y1); y2 += k * (y1 - y2); buf[i] = y2; }
    // O começo do sinal filtrado tem o transiente do filtro: fica de fora.
    const O = Math.min(Math.ceil((3 * sr) / fc), Math.floor(N / 8));
    let melhor = c, vMelhor = -2;
    const ini = Math.max(2, c - D - 1), fim = Math.min(N - O - WF - 2, c + D + 1);
    for (let t = ini; t <= fim; t++) {
      const v = nsdf(buf, WF, t, O);
      if (v > vMelhor) { vMelhor = v; melhor = t; }
    }
    if (vMelhor < -1) return { f: -1, clareza: 0, rms }; // período maior que o buffer
    const a = nsdf(buf, WF, melhor - 1, O), b = nsdf(buf, WF, melhor + 1, O);
    const den = a - 2 * vMelhor + b;
    const ajuste = den !== 0 ? (0.5 * (a - b)) / den : 0;
    const periodo = melhor + Math.max(-0.5, Math.min(0.5, ajuste));
    let f = sr / periodo;
    if (this.cordaGrossa && f < 150) f = this.medirHarmonicos(M, srD, f);
    return { f, clareza: vMelhor, rms };
  }

  /**
   * Corda grossa tem harmônicos "esticados": o de ordem h soa em
   * h·f0·√(1 + B·h²). Quando o microfone do celular corta o grave, sobram só
   * eles, e o período medido sai agudo (até ~20 cents no Si do baixo). Aqui cada
   * harmônico é medido sozinho (diferença de fase entre dois trechos) e a reta
   * (f_h/h)² = f0² + f0²·B·h² devolve a fundamental, mesmo que ela não soe.
   */
  private medirHarmonicos(M: number, srD: number, f: number): number {
    const x = this.dec, H = Math.floor(M / 4), W = M - H;
    const X: number[] = [], Y: number[] = [], P: number[] = [];
    for (let h = 1; h <= 12 && h * f < 700; h++) {
      const w = (2 * Math.PI * h * f) / srD, cw = Math.cos(w), sw = Math.sin(w);
      let re1 = 0, im1 = 0, re2 = 0, im2 = 0, co = 1, se = 0;
      for (let n = 0; n < M; n++) {
        const a = x[n] * co, b = x[n] * se;
        if (n < W) { const j = this.janela(n, W); re1 += j * a; im1 -= j * b; }
        if (n >= H) { const j = this.janela(n - H, W); re2 += j * a; im2 -= j * b; }
        const c2 = co * cw - se * sw; se = se * cw + co * sw; co = c2;
      }
      const df = (Math.atan2(im2 * re1 - re2 * im1, re2 * re1 + im2 * im1) * srD) / (2 * Math.PI * H);
      const fh = f + df / h;
      if (Math.abs(1200 * Math.log2(fh / f)) > 60) continue;
      X.push(h * h); Y.push(fh * fh);
      P.push((re1 * re1 + im1 * im1 + re2 * re2 + im2 * im2) * h * h);
    }
    // Reta ponderada; harmônico longe dela (zumbido, corda vizinha) sai da conta.
    for (let volta = 0; volta < 4 && X.length >= 3; volta++) {
      let s = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (let i = 0; i < X.length; i++) { s += P[i]; sx += P[i] * X[i]; sy += P[i] * Y[i]; sxx += P[i] * X[i] * X[i]; sxy += P[i] * X[i] * Y[i]; }
      const den = s * sxx - sx * sx;
      let inc = den > 0 ? (s * sxy - sx * sy) / den : 0;
      inc = Math.max(0, Math.min(0.001 * f * f, inc)); // B entre 0 e 1e-3
      const f02 = (sy - inc * sx) / s;
      let pior = -1, desvio = 8;
      for (let i = 0; i < X.length; i++) {
        const d = Math.abs(600 * Math.log2(Y[i] / (f02 + inc * X[i])));
        if (d > desvio) { desvio = d; pior = i; }
      }
      if (pior < 0) return Math.sqrt(f02 + inc);
      X.splice(pior, 1); Y.splice(pior, 1); P.splice(pior, 1);
    }
    return f;
  }

  private hann: Float32Array = new Float32Array(0);
  private janela(n: number, W: number): number {
    if (this.hann.length !== W) this.hann = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / W));
    return this.hann[n];
  }
}

// ─── Suavização (em semitons MIDI), por tempo e não por quadro ──────────────
// Antes tudo contava quadros de requestAnimationFrame: numa tela de 120 Hz a
// média ficava 2x mais rápida e no modo economia (30 Hz) 2x mais lenta.
export class Suavizador {
  valor = 0;
  tem = false;
  private ultimas: number[] = [];
  private ultimaValida = 0;
  private saltoDesde = 0;
  private reiniciar = false;
  tauMs: number; confirmaMs: number; confirmaOitavaMs: number;
  constructor(tauMs = 50, confirmaMs = 45, confirmaOitavaMs = 150) {
    this.tauMs = tauMs; this.confirmaMs = confirmaMs; this.confirmaOitavaMs = confirmaOitavaMs;
  }

  /** Próxima leitura começa do zero (ataque novo da corda). */
  novoAtaque() { this.reiniciar = true; }
  limpar() { this.tem = false; this.ultimas.length = 0; this.saltoDesde = 0; this.reiniciar = false; }
  ultimaEm() { return this.ultimaValida; }

  registrar(m: number, agora: number) {
    const dt = Math.min(100, Math.max(1, agora - this.ultimaValida));
    if (agora - this.ultimaValida > 250 || this.reiniciar) this.ultimas.length = 0;
    this.ultimaValida = agora;
    this.ultimas.push(m);
    if (this.ultimas.length > 3) this.ultimas.shift();
    const med = this.ultimas.slice().sort((x, y) => x - y)[Math.floor(this.ultimas.length / 2)];
    if (!this.tem || this.reiniciar) {
      this.valor = med; this.tem = true; this.saltoDesde = 0; this.reiniciar = false;
      return;
    }
    const d = med - this.valor;
    if (Math.abs(d) > 0.6) {
      // Nota nova: confirma por um tempo para não piscar com o ataque. Salto de
      // oitava exato pede mais tempo: costuma ser erro de oitava passageiro.
      const oitava = Math.abs(Math.abs(d) - 12) < 0.5;
      if (!this.saltoDesde) this.saltoDesde = agora;
      if (agora - this.saltoDesde >= (oitava ? this.confirmaOitavaMs : this.confirmaMs)) {
        this.valor = med; this.saltoDesde = 0;
        this.ultimas.length = 0; this.ultimas.push(med);
      }
      return;
    }
    this.saltoDesde = 0;
    this.valor += d * (1 - Math.exp(-dt / this.tauMs));
  }
}

// ─── Corda alvo ──────────────────────────────────────────────────────────────
export interface Corda { midi: number; oitavada?: boolean }
export interface Alvo { idx: number; midi: number; oitava: boolean; harmonico?: boolean; tambem?: number }

/**
 * Corda mais próxima da leitura m (semitons MIDI). travada >= 0 aceita a corda
 * em qualquer oitava. No automático, se nenhuma corda está perto mas a mesma
 * nota uma oitava acima ou abaixo está, assume erro de oitava do detector (ou o
 * harmônico da 12ª casa) e mede contra a corda nessa oitava.
 */
export function escolherAlvo(m: number, cordas: Corda[], travada: number, anterior: Alvo | null): Alvo | null {
  if (travada >= 0) {
    const base = cordas[travada].midi;
    const k = Math.round((m - base) / 12);
    return { idx: travada, midi: base + 12 * k, oitava: k !== 0 };
  }
  const cands: Alvo[] = [];
  cordas.forEach((c, i) => {
    cands.push({ idx: i, midi: c.midi, oitava: false });
    if (c.oitavada) cands.push({ idx: i, midi: c.midi + 12, oitava: true });
  });
  // Empate de nota (ex.: Lá3 é o 2º par e também a corda fina do 5º no
  // Cebolão em Ré): prefere o par principal e avisa da outra corda.
  const dist = (c: Alvo) => Math.abs(m - c.midi) + (c.oitava ? 0.01 : 0);
  let melhor = cands[0];
  for (const c of cands) if (dist(c) < dist(melhor)) melhor = c;

  if (Math.abs(m - melhor.midi) > 1) {
    let oit: Alvo | null = null;
    for (const c of cands) {
      if (c.oitava) continue;
      for (const s of [12, -12]) {
        const d = Math.abs(m - (c.midi + s));
        if (d <= 0.5 && (!oit || d < Math.abs(m - oit.midi))) oit = { idx: c.idx, midi: c.midi + s, oitava: true, harmonico: true };
      }
    }
    if (oit) return oit;
  }

  const gemea = cands.find((c) => c !== melhor && c.midi === melhor.midi);
  if (gemea) melhor = { ...melhor, tambem: gemea.idx };
  if (Math.abs(m - melhor.midi) > 2.6) return null;
  // Histerese: não troca de corda por pouco (evita pular entre pares vizinhos).
  if (anterior && !anterior.harmonico && anterior.midi !== melhor.midi
      && Math.abs(m - anterior.midi) <= Math.abs(m - melhor.midi) + 0.35 && Math.abs(m - anterior.midi) <= 2.6) {
    return anterior;
  }
  return melhor;
}

// ─── Ataque ──────────────────────────────────────────────────────────────────
// Corda recém-tocada soa alguns cents aguda (a tensão cai enquanto a vibração
// diminui). Um salto de volume marca o ataque; logo depois dele a leitura
// aparece, mas não conta para "Afinado".
export class DetectorAtaque {
  private lento = 0;
  ultimo = -1e9;
  razao: number; tauMs: number; intervaloMs: number;
  constructor(razao = 2, tauMs = 200, intervaloMs = 120) {
    this.razao = razao; this.tauMs = tauMs; this.intervaloMs = intervaloMs;
  }
  registrar(rms: number, portao: number, agora: number, dt: number): boolean {
    const ataque = rms > portao && rms > this.razao * this.lento && agora - this.ultimo > this.intervaloMs;
    this.lento += (rms - this.lento) * (1 - Math.exp(-Math.max(1, dt) / this.tauMs));
    if (ataque) this.ultimo = agora;
    return ataque;
  }
}
