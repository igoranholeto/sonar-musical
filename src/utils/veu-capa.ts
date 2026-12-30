import path from 'node:path';
import { carregarSharp } from './foto-email';

const cache = new Map<string, Promise<boolean>>();

/**
 * A foto de capa é clara no alto? É onde fica a trilha em letra branca (Início / Bandas).
 * Mede o pedaço que aparece no topo largo do computador, na posição vertical escolhida.
 */
async function claraNoAlto(publico: string, posicao: number): Promise<boolean> {
  try {
    const sharp = await carregarSharp();
    if (!sharp) return false;
    const arq = path.join(process.cwd(), 'public', publico);
    const { width: w = 0, height: h = 0 } = await sharp(arq).metadata();
    const visivel = Math.min(h, Math.round((w * 420) / 1280));
    const top = Math.round(((h - visivel) * posicao) / 100);
    const { channels } = await sharp(arq).extract({ left: 0, top, width: w, height: Math.max(1, Math.round(visivel * 0.4)) }).greyscale().stats();
    return channels[0].mean > 105;
  } catch {
    return false;
  }
}

/** Degradê escuro sobre a foto de capa: mais forte no alto quando a foto é clara. */
export async function veuDaCapa(publico: string | undefined, posicao = 20, padrao = 'rgba(10,10,10,.3),rgba(10,10,10,.82) 74%'): Promise<string> {
  const chave = `${publico}|${posicao}`;
  if (publico && !cache.has(chave)) cache.set(chave, claraNoAlto(publico, posicao));
  const clara = publico ? await cache.get(chave) : false;
  return `linear-gradient(180deg,${clara ? 'rgba(10,10,10,.6),rgba(10,10,10,.64) 34%,rgba(10,10,10,.84) 74%' : padrao},#0a0a0a)`;
}
