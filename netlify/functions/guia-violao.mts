// POST /api/guia: pedido do plano "7 primeiros dias no violão" (GuiaViolao.astro).
// Regras e travas em netlify/lib/guia-core.mjs. A chave do Brevo vem de BREVO_API_KEY; a
// lista e o modelo de confirmação foram criados por `node scripts/brevo-setup.mjs --criar`
// (não são segredos).
import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
// @ts-ignore: módulo JS compartilhado com o teste local
import { pedirGuia } from '../lib/guia-core.mjs';
// @ts-ignore: idem
import { STORE } from '../lib/alertas-core.mjs';

const LISTA_NEWSLETTER = 4;
const LISTA_GUIA = 10;
const MODELO_GUIA = 8;

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req: Request, context: Context) => {
  if (req.method !== 'POST') return json({ ok: false, erro: 'Método não permitido' }, 405);
  try {
    const f = await req.formData();
    const dados = Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v)]));
    const r = await pedirGuia({
      store: getStore({ name: STORE, consistency: 'strong' }),
      dados,
      ip: context.ip,
      pais: context.geo?.country?.code,
      chave: process.env.BREVO_API_KEY,
      listas: [LISTA_NEWSLETTER, LISTA_GUIA],
      modelo: MODELO_GUIA,
    });
    if (r.robo) console.log(`guia: pedido descartado (${r.robo})`);
    return json(r.ok ? { ok: true } : r, r.ok ? 200 : 400);
  } catch (err) {
    console.error(`guia: ${String((err as Error)?.message ?? err).slice(0, 200)}`);
    return json({ ok: false, erro: 'Algo deu errado do nosso lado. Tente de novo em alguns minutos.' }, 500);
  }
};

export const config: Config = { path: '/api/guia' };
