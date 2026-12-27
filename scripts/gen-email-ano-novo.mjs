// Arte do topo do e-mail de ano novo (public/images/email/ano-novo-2027.png) e capas dos
// guias citados nele (public/images/email/guias/<slug>.jpg, 504x284).
// 1200x560, exibida a 600x280. PNG com fundo próprio, igual no modo claro e no escuro.
//
// Uso: node scripts/gen-email-ano-novo.mjs
import sharp from 'sharp';
import { GUIAS } from './lib/email-ano-novo-guias.mjs';

// Mesma colcheia de scripts/gen-email-logo.mjs (importar aquele script regeraria todas as imagens).
const NOTA = (cor) => `
  <ellipse cx="6.6" cy="18.2" rx="3.4" ry="2.55" transform="rotate(-22 6.6 18.2)" fill="${cor}"/>
  <ellipse cx="17.6" cy="16.2" rx="3.4" ry="2.55" transform="rotate(-22 17.6 16.2)" fill="${cor}"/>
  <rect x="8.75" y="5.6" width="1.75" height="12.3" fill="${cor}"/>
  <rect x="19.75" y="3.6" width="1.75" height="12.3" fill="${cor}"/>
  <polygon points="8.75,4.6 21.5,2.4 21.5,5.4 8.75,7.6" fill="${cor}"/>`;

const OUT = 'public/images/email/ano-novo-2027.png';
const FONTE = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const W = 1200;
const H = 560;
const CX = 930;
const CY = 280;

// Ondas do sonar, com a colcheia no centro.
const ondas = [88, 128, 172, 218, 266].map((r, i) => `<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="#d32f3c" stroke-width="${6 - i}" opacity="${(0.85 - i * 0.17).toFixed(2)}"/>`);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#141416"/>
  ${ondas.join('\n  ')}
  <circle cx="${CX}" cy="${CY}" r="64" fill="#d32f3c"/>
  <g transform="translate(${CX - 42} ${CY - 38}) scale(3)">${NOTA('#ffffff')}</g>
  <text x="68" y="196" font-family="${FONTE}" font-size="132" font-weight="800" fill="#ef4b57">2027</text>
  <text x="70" y="286" font-family="${FONTE}" font-size="62" font-weight="800" fill="#ffffff">O ano de tocar</text>
  <text x="70" y="356" font-family="${FONTE}" font-size="62" font-weight="800" fill="#ffffff">de verdade</text>
  <text x="72" y="428" font-family="${FONTE}" font-size="27" fill="#d4d4d8">Um plano de 4 semanas, 15 minutos por dia,</text>
  <text x="72" y="466" font-family="${FONTE}" font-size="27" fill="#d4d4d8">e o que baixou de preço depois do Natal.</text>
</svg>`;
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(OUT);
console.log(OUT);
for (const g of GUIAS) {
  const s = `public/images/email/guias/${g.slug}.jpg`;
  await sharp(`public/images/blog/${g.slug}.jpg`).resize(504, 284, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(s);
  console.log(s);
}
