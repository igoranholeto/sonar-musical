// Arte do topo do e-mail de Natal (public/images/email/natal-2026.png).
// 1200x560, exibida a 600x280. PNG com fundo próprio, igual no modo claro e no escuro.
//
// Uso: node scripts/gen-email-natal.mjs
import sharp from 'sharp';

// Mesma colcheia de scripts/gen-email-logo.mjs (importar aquele script regeraria todas as imagens).
const NOTA = (cor) => `
  <ellipse cx="6.6" cy="18.2" rx="3.4" ry="2.55" transform="rotate(-22 6.6 18.2)" fill="${cor}"/>
  <ellipse cx="17.6" cy="16.2" rx="3.4" ry="2.55" transform="rotate(-22 17.6 16.2)" fill="${cor}"/>
  <rect x="8.75" y="5.6" width="1.75" height="12.3" fill="${cor}"/>
  <rect x="19.75" y="3.6" width="1.75" height="12.3" fill="${cor}"/>
  <polygon points="8.75,4.6 21.5,2.4 21.5,5.4 8.75,7.6" fill="${cor}"/>`;

const OUT = 'public/images/email/natal-2026.png';
const FONTE = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const W = 1200;
const H = 560;

// Pontinhos de "neve" em posições fixas (sem aleatório, para a arte não mudar a cada geração).
const neve = [];
let s = 7;
const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
for (let i = 0; i < 70; i++) {
  const x = Math.round(rnd() * W);
  const y = Math.round(rnd() * H);
  const r = (rnd() * 2.2 + 0.8).toFixed(1);
  const o = (rnd() * 0.35 + 0.1).toFixed(2);
  neve.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="${o}"/>`);
}
const brilho = (x, y, t, o = 0.9) =>
  `<path d="M${x} ${y - t} L${x + t * 0.22} ${y - t * 0.22} L${x + t} ${y} L${x + t * 0.22} ${y + t * 0.22} L${x} ${y + t} L${x - t * 0.22} ${y + t * 0.22} L${x - t} ${y} L${x - t * 0.22} ${y - t * 0.22} Z" fill="#f6d28b" opacity="${o}"/>`;

// Caixa de presente com laço e uma colcheia saindo dela.
const gx = 840;
const gy = 250;
const presente = `
  <g transform="translate(${gx} ${gy})">
    <ellipse cx="130" cy="262" rx="170" ry="18" fill="#000000" opacity="0.35"/>
    <rect x="0" y="80" width="260" height="180" rx="14" fill="#d32f3c"/>
    <rect x="0" y="80" width="260" height="180" rx="14" fill="url(#sombraCaixa)"/>
    <rect x="-14" y="44" width="288" height="54" rx="12" fill="#e63946"/>
    <rect x="-14" y="44" width="288" height="54" rx="12" fill="url(#brilhoTampa)"/>
    <rect x="112" y="44" width="36" height="216" fill="#f6d28b"/>
    <rect x="112" y="44" width="12" height="216" fill="#ffffff" opacity="0.25"/>
    <path d="M130 46 C 92 -6, 30 6, 52 38 C 64 56, 104 52, 130 46 Z" fill="#f6d28b"/>
    <path d="M130 46 C 168 -6, 230 6, 208 38 C 196 56, 156 52, 130 46 Z" fill="#f0c06a"/>
    <circle cx="130" cy="44" r="15" fill="#e9b85c"/>
  </g>
  <g transform="translate(${gx + 168} ${gy - 128}) scale(4.2) rotate(10 12 12)">${NOTA("#ffffff")}</g>
  <g transform="translate(${gx + 22} ${gy - 92}) scale(2.6) rotate(-14 12 12)" opacity="0.75">${NOTA("#f6d28b")}</g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#17171a"/>
      <stop offset="1" stop-color="#0f0f11"/>
    </linearGradient>
    <radialGradient id="luz" cx="0.78" cy="0.55" r="0.55">
      <stop offset="0" stop-color="#d32f3c" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#d32f3c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sombraCaixa" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.28"/>
    </linearGradient>
    <linearGradient id="brilhoTampa" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#fundo)"/>
  <rect width="${W}" height="${H}" fill="url(#luz)"/>
  ${neve.join('\n  ')}
  ${brilho(770, 120, 16)}${brilho(1140, 210, 12, 0.8)}${brilho(1110, 470, 9, 0.6)}${brilho(650, 86, 10, 0.55)}
  ${presente}
  <text x="72" y="168" font-family="${FONTE}" font-size="26" font-weight="700" letter-spacing="7" fill="#ef4b57">NATAL 2026</text>
  <text x="68" y="262" font-family="${FONTE}" font-size="80" font-weight="800" fill="#ffffff">Presentes</text>
  <text x="68" y="352" font-family="${FONTE}" font-size="80" font-weight="800" fill="#ffffff">para quem toca</text>
  <rect x="72" y="392" width="64" height="5" rx="2.5" fill="#d32f3c"/>
  <text x="72" y="448" font-family="${FONTE}" font-size="27" fill="#c4c4cc">Escolhidos pela nota de quem comprou,</text>
  <text x="72" y="486" font-family="${FONTE}" font-size="27" fill="#c4c4cc">com o preço conferido no Mercado Livre.</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(OUT);
console.log(OUT);
