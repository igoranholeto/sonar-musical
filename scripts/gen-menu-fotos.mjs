// Miniaturas do menu (public/images/menu/<slug>.webp, 112x112), da foto do produto escolhido
// em src/data/instrumentos.ts. Rode de novo se trocar o campo `foto`.
import fs from 'node:fs';
import sharp from 'sharp';
import { INSTRUMENTOS } from '../src/data/instrumentos.ts';

fs.mkdirSync('public/images/menu', { recursive: true });
for (const i of INSTRUMENTOS) {
  const de = `public/images/produtos/${i.foto}.webp`;
  if (!fs.existsSync(de)) {
    console.error(`${i.slug}: sem foto ${de}`);
    process.exitCode = 1;
    continue;
  }
  const { size } = await sharp(await sharp(de).flatten({ background: '#fff' }).trim({ threshold: 12 }).toBuffer())
    .resize(100, 100, { fit: 'contain', background: '#fff' })
    .extend({ top: 6, bottom: 6, left: 6, right: 6, background: '#fff' })
    .webp({ quality: 78 })
    .toFile(`public/images/menu/${i.slug}.webp`);
  console.log(i.slug, i.foto, `${(size / 1024).toFixed(1)} KB`);
}
