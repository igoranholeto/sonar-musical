// IndexNow depois do deploy: compara o manifesto de conteúdo do deploy novo
// (dist/indexnow-conteudo.json, gerado por scripts/indexnow-manifesto.mjs) com o do deploy
// anterior, guardado no Netlify Blobs, e envia só as URLs novas, alteradas ou removidas.
// Primeira rodada (sem manifesto anterior): só guarda, não envia nada.

export const STORE = 'indexnow';
const CHAVE_MANIFESTO = 'manifesto';
const KEY = '5469a95b822a0e5ffc2379e28e60c0ed';
const HOST = 'sonarmusical.com.br';
// Limite do protocolo por requisição.
const MAX_URLS = 10000;

/** Caminhos com hash diferente, novos ou que saíram do site (o IndexNow aceita os três). */
export function mudancas(antigo, novo) {
  const mudou = [];
  for (const [p, h] of Object.entries(novo)) if (antigo[p] !== h) mudou.push(p);
  for (const p of Object.keys(antigo)) if (!(p in novo)) mudou.push(p);
  return mudou;
}

async function enviar(urls) {
  const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls });
  // Um endpoint basta (o Bing repassa aos outros); o genérico só se o Bing recusar.
  for (const ep of ['https://www.bing.com/indexnow', 'https://api.indexnow.org/indexnow']) {
    const status = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body })
      .then((r) => r.status)
      .catch(() => 0);
    if (status === 200 || status === 202) return { endpoint: ep, status };
  }
  return null;
}

/**
 * @param {{ store: { get: Function, setJSON: Function }, baseUrl: string }} opts
 * baseUrl = URL do deploy (o manifesto é lido dele, não do domínio, que pode estar em cache).
 */
export async function avisarMudancas({ store, baseUrl }) {
  const r = await fetch(`${baseUrl.replace(/\/$/, '')}/indexnow-conteudo.json`);
  if (!r.ok) return { situacao: `manifesto indisponível (${r.status})` };
  const novo = (await r.json()).paginas ?? {};
  const anterior = await store.get(CHAVE_MANIFESTO, { type: 'json' }).catch(() => null);
  if (!anterior?.paginas) {
    await store.setJSON(CHAVE_MANIFESTO, { paginas: novo, em: new Date().toISOString() });
    return { situacao: 'primeiro manifesto guardado, nada enviado', urls: Object.keys(novo).length };
  }
  const caminhos = mudancas(anterior.paginas, novo);
  if (!caminhos.length) {
    return { situacao: 'nenhuma página mudou', urls: Object.keys(novo).length };
  }
  const urls = caminhos.slice(0, MAX_URLS).map((p) => `https://${HOST}${p}`);
  const envio = await enviar(urls);
  // Só troca o manifesto guardado quando o envio deu certo: se falhar, a próxima rodada
  // compara com o mesmo anterior e reenvia o que ficou pendente.
  if (envio) await store.setJSON(CHAVE_MANIFESTO, { paginas: novo, em: new Date().toISOString() });
  return {
    situacao: envio ? 'enviado' : 'nenhum endpoint aceitou',
    enviadas: envio ? urls.length : 0,
    mudaram: caminhos.length,
    exemplo: caminhos.slice(0, 5),
    ...(envio ?? {}),
  };
}
