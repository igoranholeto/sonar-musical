// Função de evento do Netlify: roda depois de cada deploy publicado. Os preços do
// catálogo só mudam por deploy (a rotina diária faz push), então é aqui que os alertas
// de preço são conferidos e os avisos saem, logo depois que o preço novo vai ao ar.
// Regras em netlify/lib/alertas-core.mjs; a reserva diária fica em alertas-diario.mts.
// Depois dos alertas, avisa o IndexNow das páginas cujo conteúdo mudou neste deploy
// (netlify/lib/indexnow-core.mjs), inclusive as que só mudaram de preço.
import { connectLambda, getStore } from '@netlify/blobs';
// @ts-ignore: módulo JS compartilhado com os scripts locais
import * as core from '../lib/alertas-core.mjs';
// @ts-ignore: módulo JS
import { STORE as STORE_INDEXNOW, avisarMudancas } from '../lib/indexnow-core.mjs';

export const handler = async (event: { body?: string | null }) => {
  let deploy: { context?: string; deploy_ssl_url?: string; ssl_url?: string } = {};
  try {
    deploy = JSON.parse(event.body || '{}').payload || {};
  } catch {
    /* corpo inválido: segue com o domínio principal */
  }
  if (deploy.context && deploy.context !== 'production') {
    return { statusCode: 200, body: `deploy ${deploy.context} ignorado` };
  }
  const baseUrl = deploy.deploy_ssl_url || deploy.ssl_url || 'https://sonarmusical.com.br';
  let resposta = 'erro registrado';
  try {
    connectLambda(event as never);
    const produtos = await core.carregarPrecos(baseUrl);
    const r = await core.verificarAlertas({
      // Consistência padrão (eventual): no formato Lambda o Blobs não tem a URL sem cache
      // que a leitura "strong" exige e a leitura falha. Um alerta criado segundos antes
      // fica para a próxima rodada (o diário às 9h30 ou o próximo deploy).
      store: getStore(core.STORE),
      produtos,
      chave: process.env.BREVO_API_KEY,
    });
    const { porProduto, ...resumo } = r;
    console.log(`alertas depois do deploy: ${JSON.stringify(resumo)}`);
    resposta = JSON.stringify(resumo);
  } catch (err) {
    console.error(`alertas depois do deploy: ${String((err as Error)?.message ?? err).slice(0, 200)}`);
  }
  // IndexNow depois dos alertas e independente deles: um erro num não impede o outro.
  try {
    const r = await avisarMudancas({ store: getStore(STORE_INDEXNOW), baseUrl });
    console.log(`indexnow depois do deploy: ${JSON.stringify(r)}`);
  } catch (err) {
    console.error(`indexnow depois do deploy: ${String((err as Error)?.message ?? err).slice(0, 200)}`);
  }
  return { statusCode: 200, body: resposta };
};
