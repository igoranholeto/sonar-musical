// Texto alternativo e metadados das imagens (busca de imagens, Google Lens e respostas
// com imagem das IAs leem o alt e o ImageObject para saber o que a foto mostra).
import fs from 'node:fs';
import path from 'node:path';
import { CREDITOS_CAPAS, CREDITOS_FOTOS, type CreditoCapa } from '../data/creditos';
import { cardImg } from './image';
import atribuicoesCapas from '../../covers-src/_fullbleed_attrib.json';
import { ORG_ID, SITE_URL } from './schema';

// Tipo do objeto por categoria do catálogo, para o alt dizer O QUE é a foto ("Fone de
// ouvido AKG K52" em vez de só "AKG K52"). `termos` são palavras que, se já estiverem no
// nome, dispensam o prefixo. Categorias genéricas (acessório, percussão, sopro, estúdio,
// controlador, livro) ficam sem prefixo: "Acessório Dunlop..." não ajuda ninguém.
const TIPO_POR_CATEGORIA: Record<string, { tipo: string; termos: string[] }> = {
  guitarra: { tipo: 'Guitarra', termos: ['guitarra'] },
  violao: { tipo: 'Violão', termos: ['violão', 'violao'] },
  baixo: { tipo: 'Contrabaixo', termos: ['baixo', 'bass'] },
  amplificador: { tipo: 'Amplificador', termos: ['amplificador', 'cubo', 'combo', 'cabeçote', 'caixa', 'amp '] },
  pedal: { tipo: 'Pedal', termos: ['pedal'] },
  pedaleira: { tipo: 'Pedaleira', termos: ['pedaleira', 'multiefeito', 'processador'] },
  teclado: { tipo: 'Teclado', termos: ['teclado', 'sintetizador', 'workstation', 'arranjador', 'acordeon', 'acordeão', 'sanfona', 'escaleta', 'controlador', 'midi', 'órgão'] },
  piano: { tipo: 'Piano digital', termos: ['piano'] },
  bateria: { tipo: 'Bateria', termos: ['bateria', 'pedal', 'sampler', 'pad ', 'banco', 'baqueta', 'pele', 'prato', 'caixa'] },
  ukulele: { tipo: 'Ukulele', termos: ['ukulele', 'uke'] },
  cavaquinho: { tipo: 'Cavaquinho', termos: ['cavaquinho', 'cavaco', 'banjo'] },
  viola: { tipo: 'Viola caipira', termos: ['viola'] },
  bandolim: { tipo: 'Bandolim', termos: ['bandolim'] },
  violino: { tipo: 'Violino', termos: ['violino', 'viola', 'violoncelo', 'cello', 'rabeca'] },
  interface: { tipo: 'Interface de áudio', termos: ['interface', 'placa de som', 'placa de áudio'] },
  microfone: { tipo: 'Microfone', termos: ['microfone', 'mic '] },
  fone: { tipo: 'Fone de ouvido', termos: ['fone', 'headphone', 'headset', 'in-ear', 'retorno', 'monitor'] },
  cordas: { tipo: 'Encordoamento', termos: ['encordoamento', 'corda'] },
};

// Cor como o ML escreve na ficha (português ou inglês) para o feminino de "cor ...".
const CORES: Record<string, string> = {
  preto: 'preta', preta: 'preta', black: 'preta',
  branco: 'branca', branca: 'branca', white: 'branca',
  vermelho: 'vermelha', vermelha: 'vermelha', red: 'vermelha',
  azul: 'azul', blue: 'azul',
  amarelo: 'amarela', amarela: 'amarela', yellow: 'amarela',
  verde: 'verde', green: 'verde',
  rosa: 'rosa', pink: 'rosa',
  roxo: 'roxa', roxa: 'roxa', purple: 'roxa',
  marrom: 'marrom', brown: 'marrom',
  cinza: 'cinza', gray: 'cinza', grey: 'cinza',
  prata: 'prata', silver: 'prata',
  dourado: 'dourada', dourada: 'dourada', gold: 'dourada',
  laranja: 'laranja', orange: 'laranja',
  natural: 'natural', sunburst: 'sunburst',
};

const sem = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Alt da foto de um produto do catálogo. Um `imagemAlt` escrito à mão (diferente do nome)
 * vale como está; senão monta "Tipo + nome" e acrescenta a cor da ficha quando ela não
 * está no nome (o catálogo tem variantes do mesmo modelo só com a cor diferente).
 */
export function altProduto(d: {
  nome: string;
  imagemAlt?: string | null;
  categoria?: string | null;
  ficha?: [string, string][] | null;
}): string {
  const nome = d.nome.trim();
  const manual = d.imagemAlt?.trim();
  if (manual && manual !== nome) return manual;

  const nomeSem = ` ${sem(nome)} `;
  const cat = d.categoria ? TIPO_POR_CATEGORIA[d.categoria] : undefined;
  const temTipo = !cat || cat.termos.some((t) => nomeSem.includes(sem(t)));
  let alt = temTipo ? nome : `${cat!.tipo} ${nome}`;

  const corFicha = d.ficha?.find(([k]) => /^cor\b/i.test(k.trim()))?.[1]?.trim();
  if (corFicha && corFicha.length <= 30) {
    const chave = sem(corFicha);
    const cor = CORES[chave] ?? corFicha;
    if (!nomeSem.includes(sem(cor)) && !nomeSem.includes(chave)) alt += `, cor ${cor}`;
  }
  return alt;
}

// ── Créditos das capas do blog ───────────────────────────────────────────────
// As capas são fotos do Wikimedia Commons recortadas e compostas com o título (scripts/
// gen-fullbleed-covers.mjs). A fonte de verdade de qual foto está em qual capa é o
// covers-src/_fullbleed_attrib.json do gerador; o crédito vem de CREDITOS_CAPAS pela URL de
// origem (o lint garante que toda origem tem crédito). Sem a capa no JSON, vale o
// "(post: slug)" no fim da descrição do crédito.
const creditoPorFonte = new Map(CREDITOS_CAPAS.map((c) => [c.fonteUrl, c]));
const creditoPorSlug = new Map<string, CreditoCapa>();
for (const c of CREDITOS_CAPAS) {
  const m = c.descricao.match(/\(post: ([a-z0-9-]+)\)\s*$/);
  if (m) creditoPorSlug.set(m[1], c);
}

export function creditoDaCapa(slug: string): CreditoCapa | undefined {
  const fonte = (atribuicoesCapas as Record<string, { source?: string }>)[slug]?.source;
  return (fonte ? creditoPorFonte.get(fonte) : undefined) ?? creditoPorSlug.get(slug);
}

/** Crédito da foto de capa de uma banda (descrição com "foto de capa" em CREDITOS_FOTOS). */
export function creditoCapaBanda(bandaSlug: string): CreditoCapa | undefined {
  return CREDITOS_FOTOS.find((c) => c.bandaSlug === bandaSlug && /foto de capa/i.test(c.descricao));
}

const AUTOR_DESCONHECIDO = /^(autor desconhecido|unknown|desconhecido|anonymous|anônimo)$/i;

/**
 * ImageObject de uma capa com os metadados de licença que o Google mostra como
 * "Licenciável" na busca de imagens (creator, creditText, license, acquireLicensePage).
 * contentUrl é obrigatório quando há metadado de licença; sem crédito sai só url/medidas.
 */
export function imageObjectCapa(opts: {
  url: string;
  width: number;
  height: number;
  caption?: string;
  credito?: CreditoCapa;
  /** A imagem é composição do Sonar sobre a foto (capas do blog). */
  arte?: boolean;
}) {
  const { url, width, height, caption, credito, arte = true } = opts;
  const autorConhecido = credito && !AUTOR_DESCONHECIDO.test(credito.autor.trim().replace(/\s*\(.*\)$/, ''));
  // license: sem URL no crédito, domínio público aponta para o Public Domain Mark e o
  // resto para a página do arquivo no Commons (onde estão os termos). Sem isso o GSC
  // acusava "license não encontrado" em 45 capas (16/12).
  const dominioPublico = credito && /dom[ií]nio p[uú]blico|public domain/i.test(credito.licenca);
  const licenca = credito
    ? (credito.licencaUrl?.trim().replace(/^http:\/\//, 'https://') ||
      (dominioPublico ? 'https://creativecommons.org/publicdomain/mark/1.0/' : credito.fonteUrl))
    : undefined;
  const nomeAutor = autorConhecido ? credito!.autor : 'autor desconhecido';
  return {
    '@type': 'ImageObject',
    url,
    contentUrl: url,
    width,
    height,
    ...(caption ? { caption } : {}),
    ...(credito
      ? {
          creditText: `Foto: ${nomeAutor}, ${credito.licenca}, via Wikimedia Commons${arte ? '. Arte: Sonar Musical' : ''}`,
          // creator: o fotógrafo e, nas capas, o Sonar (autor da arte). Foto de autor
          // desconhecido fica só com o Sonar; sem arte e sem autor, só com o Commons.
          creator: [
            ...(autorConhecido
              ? [{ '@type': 'Person', name: credito.autor, ...(credito.autorUrl ? { url: credito.autorUrl } : {}) }]
              : []),
            ...(arte ? [{ '@id': ORG_ID }] : []),
            ...(!autorConhecido && !arte ? [{ '@type': 'Organization', name: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/' }] : []),
          ],
          copyrightNotice: `Foto: ${nomeAutor} (${credito.licenca})${arte ? '; arte: Sonar Musical' : ''}`,
          license: licenca,
          acquireLicensePage: `${SITE_URL}/creditos/`,
          isBasedOn: credito.fonteUrl,
        }
      : {}),
  };
}

// ── Medidas reais de imagens em public/ ──────────────────────────────────────
// Lê só o cabeçalho (PNG, JPEG, WebP) para dar width/height certos às <img> e ao
// ImageObject sem depender de lib. Devolve undefined se o arquivo não existir.
const cacheMedidas = new Map<string, { width: number; height: number } | undefined>();

function lerMedidas(buf: Buffer): { width: number; height: number } | undefined {
  // PNG: IHDR logo depois da assinatura.
  if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  // WebP: RIFF....WEBP + VP8 / VP8L / VP8X.
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const tipo = buf.toString('ascii', 12, 16);
    if (tipo === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (tipo === 'VP8L') {
      const b = buf.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (tipo === 'VP8X') return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  }
  // JPEG: percorre os segmentos até um SOFn.
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      i += 2 + len;
    }
  }
  return undefined;
}

/** Medidas de um arquivo servido de public/ (ex.: "/images/produtos/x.webp"). */
export function medidasImagem(publico: string | undefined): { width: number; height: number } | undefined {
  if (!publico || /^https?:\/\//.test(publico)) return undefined;
  const limpo = publico.split(/[?#]/)[0];
  if (cacheMedidas.has(limpo)) return cacheMedidas.get(limpo);
  let r: { width: number; height: number } | undefined;
  try {
    const arq = path.join(process.cwd(), 'public', limpo);
    const fd = fs.openSync(arq, 'r');
    const buf = Buffer.alloc(64 * 1024);
    const n = fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    r = lerMedidas(buf.subarray(0, n));
  } catch {
    r = undefined;
  }
  cacheMedidas.set(limpo, r);
  return r;
}

/**
 * srcset de uma foto local com a variante WebP de cards (/images/cards/ ou
 * /images/blog/cards/, gerada por scripts/gen-card-thumbs.mjs) quando ela existe e é
 * menor: o celular baixa a de ~900 px em vez do original.
 */
export function srcsetLocal(src: string | undefined): { srcset?: string; width?: number; height?: number } {
  const orig = medidasImagem(src);
  if (!src || !orig) return {};
  const card = cardImg(src);
  const medCard = card && card !== src ? medidasImagem(card) : undefined;
  if (!medCard || medCard.width >= orig.width) return { ...orig };
  return { srcset: `${card} ${medCard.width}w, ${src} ${orig.width}w`, ...orig };
}

// ── Foto do produto de um review ─────────────────────────────────────────────
const slugTokens = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const GENERICAS = new Set(
  'bateria eletronica acustica guitarra violao piano digital teclado arranjador amplificador pedaleira pedal microfone fone de ouvido interface audio baixo contrabaixo classic series kit com e o a'.split(' '),
);

/**
 * Produto do catálogo que um review de produto único avalia, pelo nome do review
 * ("Bateria Acústica Voik BAM22" → voik-bam22-gd). 1º: nome do catálogo contido no do
 * review (o mais longo). 2º: mesma marca e todos os tokens de modelo (os com número,
 * ou, sem número, os não genéricos) presentes no produto; vence o de nome mais curto.
 */
export function produtoDoReview<T extends { nome: string; imagem?: string }>(nomeReview: string, catalogo: T[]): T | undefined {
  const rev = slugTokens(nomeReview);
  const revStr = ` ${rev.join(' ')} `;
  const comFoto = catalogo.filter((p) => p.imagem);
  const contido = comFoto
    .map((p) => ({ p, t: slugTokens(p.nome) }))
    .filter(({ t }) => t.length >= 2 && revStr.includes(` ${t.join(' ')} `))
    .sort((a, b) => b.t.length - a.t.length)[0];
  if (contido) return contido.p;

  const modelo = rev.filter((t) => /\d/.test(t));
  const chave = modelo.length ? modelo : rev.filter((t) => !GENERICAS.has(t));
  if (!chave.length) return undefined;
  return comFoto
    .map((p) => ({ p, t: slugTokens(p.nome) }))
    .filter(({ t }) => rev.includes(t[0]) && chave.every((k) => t.includes(k)))
    .sort((a, b) => a.t.length - b.t.length)[0]?.p;
}
