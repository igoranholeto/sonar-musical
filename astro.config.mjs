// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { lastmodSerializer } from './src/utils/lastmod.mjs';
import semMarcaLoja from './src/integrations/sem-marca-loja.mjs';
import fs from 'node:fs';

/** A página gerada em dist/ tem meta robots noindex? */
function paginaNoindex(url) {
  const arq = `dist${new URL(url).pathname}index.html`;
  try {
    return /<meta name="robots" content="noindex/.test(fs.readFileSync(arq, 'utf8'));
  } catch {
    return false;
  }
}

export default defineConfig({
  site: 'https://sonarmusical.com.br',
  // Padroniza a URL canônica com barra final (default do output de diretório do
  // Astro). Consolida o sinal de SEO que o GSC mostrava dividido entre /rota e
  // /rota/. A Netlify (Pretty URLs) faz o 301 da versão sem barra.
  trailingSlash: 'always',
  integrations: [mdx(), semMarcaLoja(), sitemap({
    serialize: lastmodSerializer(),
    // Busca interna e páginas de retorno de formulário são noindex: não entram no sitemap.
    // '/alerta' cobre /alerta/* (alerta de preço) e /alertas/precos.json.
    // Fora isso, qualquer página que saia com noindex no HTML (fichas /produto/ sem post e
    // com ficha curta, ver fichaIndexavel) também fica fora: no sitemap ela virava
    // "Excluída pela tag noindex" no GSC. O filtro roda no build:done, com o dist pronto.
    filter: (page) =>
      !page.includes('/busca/') && !page.includes('/black-friday/mais/') && !page.includes('/contato-enviado/') && !page.includes('/newsletter/') && !page.includes('/alerta') &&
      !paginaNoindex(page),
  })],
  compressHTML: true,
  build: {
    // Inline de todo o CSS: elimina as requisições de CSS que bloqueiam a
    // renderização (o PageSpeed apontava ~690ms no mobile). O CSS do site é
    // pequeno (~14KB), então embutir compensa o custo de não cachear entre páginas.
    inlineStylesheets: 'always',
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssMinify: true,
      rollupOptions: {
        output: {
          manualChunks: undefined,
        },
      },
    },
  },
});
