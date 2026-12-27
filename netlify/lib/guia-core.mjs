// Pedido do plano "7 primeiros dias no violão" (isca da newsletter): valida, segura robô e
// pede ao Brevo o e-mail de confirmação. A pessoa só entra na lista quando clica no e-mail,
// e o clique já abre a página do plano. Usado por netlify/functions/guia-violao.mts e pelo
// teste scripts/teste-guia.mjs.
//
// As travas existem porque em 12/2026 um robô usou o alerta de preço para mandar e-mail a
// terceiros (subscription bombing). Os contadores ficam em ip/ no store do alerta: a limpeza
// diária de lá apaga os dias anteriores, e as chaves guardam só o hash do e-mail e do IP.
import { sha, MIN_MS_NA_PAGINA } from './alertas-core.mjs';

export const PAGINA_DO_PLANO = 'https://sonarmusical.com.br/newsletter/7-primeiros-dias/';
export const MAX_IP_DIA = 5;
export const MAX_EMAIL_DIA = 2;
export const MAX_DIA = 40;
const PAISES = ['BR', 'PT'];
const EMAIL_VALIDO = /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[a-z]{2,}$/i;

async function contar(store, chave, max, dia) {
  const atual = (await store.get(chave, { type: 'json' })) ?? { dia, n: 0 };
  if (atual.n >= max) return false;
  await store.setJSON(chave, { dia, n: atual.n + 1 });
  return true;
}

/** Devolve { ok, robo?, codigo?, erro? }. `robo` = descartado em silêncio. */
export async function pedirGuia({ store, dados, ip, pais, chave, listas, modelo, agora = new Date(), buscar = fetch }) {
  if (dados['bot-field']) return { ok: true, robo: 'honeypot' };
  const ms = Number(dados.js);
  if (!Number.isFinite(ms) || ms < MIN_MS_NA_PAGINA) return { ok: true, robo: 'sem-js-ou-rapido' };

  const email = String(dados.email ?? '').trim().toLowerCase();
  if (!EMAIL_VALIDO.test(email) || email.length > 254) return { ok: false, codigo: 'email', erro: 'Confira o e-mail: parece incompleto.' };
  if (pais && !PAISES.includes(pais)) {
    return { ok: false, codigo: 'pais', erro: 'O envio automático só funciona no Brasil e em Portugal. Escreva para oi@sonarmusical.com.br e a gente manda o plano.' };
  }
  if (!chave) return { ok: false, codigo: 'envio', erro: 'Não conseguimos enviar agora. Tente de novo em alguns minutos.' };

  const dia = agora.toISOString().slice(0, 10);
  if (ip && !(await contar(store, `ip/guia-${sha(`${ip}|${dia}`)}`, MAX_IP_DIA, dia))) {
    return { ok: false, codigo: 'limite-ip', erro: 'Muitos pedidos hoje a partir desta conexão. Tente amanhã.' };
  }
  if (!(await contar(store, `ip/guia-${sha(`${email}|${dia}`)}`, MAX_EMAIL_DIA, dia))) {
    return { ok: false, codigo: 'limite-email', erro: 'Já enviamos o e-mail para este endereço hoje. Olhe a caixa de spam e a aba Promoções.' };
  }
  if (!(await contar(store, `ip/guia-dia-${dia}`, MAX_DIA, dia))) {
    console.error('guia: teto diário de pedidos atingido');
    return { ok: false, codigo: 'limite-dia', erro: 'Recebemos muitos pedidos hoje. Tente de novo amanhã.' };
  }

  const r = await buscar('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
    method: 'POST',
    headers: { 'api-key': chave, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ email, includeListIds: listas, templateId: modelo, redirectionUrl: PAGINA_DO_PLANO }),
  });
  if (!r.ok) {
    // Nunca registra o e-mail: só o status e a mensagem do Brevo.
    console.error(`guia: Brevo respondeu ${r.status}: ${(await r.text().catch(() => '')).slice(0, 200)}`);
    return { ok: false, codigo: 'envio', erro: 'Não conseguimos enviar agora. Tente de novo em alguns minutos.' };
  }
  return { ok: true };
}
