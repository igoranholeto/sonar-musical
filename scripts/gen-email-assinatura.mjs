// Gera as imagens da assinatura de e-mail do fundador (Zoho, oi@sonarmusical.com.br).
// E-mail não carrega SVG, WebP nem fonte da web com segurança, então tudo vira PNG
// com fundo próprio, para ficar igual no modo claro e no escuro.
//
// Uso: node scripts/gen-email-assinatura.mjs
// Saída em public/images/email/:
//   assinatura-igor.png    foto redonda com anel vermelho, 192x192, exibida a 96x96
//   assinatura-marca.png   selo escuro com o logo, 400x80, exibido a 200x40
// O HTML da assinatura (pt e en) fica em docs/assinatura-email.html.
import sharp from 'sharp';

const OUT = 'public/images/email';
const FONTE = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const VERMELHO = '#e63946';

// Mesma colcheia do cabeçalho dos e-mails (scripts/gen-email-logo.mjs).
const NOTA = (cor) => `
  <ellipse cx="6.6" cy="18.2" rx="3.4" ry="2.55" transform="rotate(-22 6.6 18.2)" fill="${cor}"/>
  <ellipse cx="17.6" cy="16.2" rx="3.4" ry="2.55" transform="rotate(-22 17.6 16.2)" fill="${cor}"/>
  <rect x="8.75" y="5.6" width="1.75" height="12.3" fill="${cor}"/>
  <rect x="19.75" y="3.6" width="1.75" height="12.3" fill="${cor}"/>
  <polygon points="8.75,4.6 21.5,2.4 21.5,5.4 8.75,7.6" fill="${cor}"/>`;

// Foto: recorte redondo, anel vermelho e um respiro branco entre os dois.
const T = 192;
const foto = await sharp('public/images/autores/igor-anholeto.jpg')
  .resize(168, 168, { fit: 'cover', position: 'attention' })
  .toBuffer();
const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168"><circle cx="84" cy="84" r="84" fill="#fff"/></svg>`);
const fotoRedonda = await sharp(foto).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
const moldura = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}">
  <circle cx="96" cy="96" r="93" fill="none" stroke="${VERMELHO}" stroke-width="6"/>
  <circle cx="96" cy="96" r="87" fill="#fff"/>
</svg>`);
await sharp(moldura)
  .composite([{ input: fotoRedonda, top: 12, left: 12 }])
  .png({ compressionLevel: 9, palette: true, quality: 92, dither: 0.6 })
  .toFile(`${OUT}/assinatura-igor.png`);
console.log(`${OUT}/assinatura-igor.png`);

// Selo: quadrado vermelho com a nota + "SonarMusical" sobre fundo escuro arredondado.
const selo = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="80" viewBox="0 0 400 80">
  <rect width="400" height="80" rx="16" fill="#141416"/>
  <g transform="translate(18,13) scale(1.59)">
    <rect width="34" height="34" rx="9" fill="${VERMELHO}"/>
    <g transform="translate(17,17) scale(1.05) translate(-12.35,-11.6)">${NOTA('#fff')}</g>
  </g>
  <text x="88" y="52" font-family="${FONTE}" font-size="34" font-weight="700" letter-spacing="0.3" fill="#f4f4f5">Sonar<tspan fill="${VERMELHO}">Musical</tspan></text>
</svg>`;
await sharp(Buffer.from(selo)).png({ compressionLevel: 9 }).toFile(`${OUT}/assinatura-marca.png`);
console.log(`${OUT}/assinatura-marca.png`);
