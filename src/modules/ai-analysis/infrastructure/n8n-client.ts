import "server-only";
import { AnalysisFailedError } from "../domain/analysis-gateway";
import { normalizeN8nResponse, type NormalizedAnalysis } from "../domain/analysis-normalizer";

export interface N8nConfig {
  url: string; timeoutMs: number; authHeaderName?: string; authHeaderValue?: string;
}

/**
 * Chama o webhook do n8n enviando apenas nome, WhatsApp e mensagem.
 * ATENÇÃO: um timeout aqui NÃO garante que o workflow não executou; novas tentativas podem gerar análises duplicadas.
 */
export async function callN8n(
  payload: { name: string; whatsapp: string; message: string },
  cfg: N8nConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<NormalizedAnalysis> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (cfg.authHeaderName && cfg.authHeaderValue) headers[cfg.authHeaderName] = cfg.authHeaderValue;
  let res: Response;
  try {
    res = await fetchImpl(cfg.url, {
      method: "POST", headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(cfg.timeoutMs),
    });
  } catch (e) {
    const timedOut = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    throw timedOut
      ? new AnalysisFailedError("A análise demorou demais. Tente novamente em instantes.", "TIMEOUT")
      : new AnalysisFailedError("Não foi possível conectar ao serviço de análise.", "UPSTREAM_UNREACHABLE");
  }
  if (!res.ok) throw new AnalysisFailedError("O serviço de análise retornou um erro.", "UPSTREAM_ERROR");
  const json: unknown = await res.json().catch(() => null);
  const result = normalizeN8nResponse(json);
  if (!result) throw new AnalysisFailedError("O serviço de análise retornou uma resposta inválida.", "INVALID_UPSTREAM_RESPONSE");
  return result;
}
