import { z } from "zod";
import { analysisStorageSchema } from "@/modules/contacts/infrastructure/contact-storage-schema";
import { AnalysisFailedError, type AnalysisGateway, type AnalysisRequest } from "../domain/analysis-gateway";

const okSchema = z.object({ analysis: analysisStorageSchema });
const errSchema = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

export class HttpAnalysisGateway implements AnalysisGateway {
  async analyze(req: AnalysisRequest) {
    let res: Response;
    try {
      res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req),
      });
    } catch {
      throw new AnalysisFailedError("Sem conexão com o servidor. Verifique sua internet e tente novamente.", "NETWORK");
    }
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const e = errSchema.safeParse(body);
      throw new AnalysisFailedError(e.success ? e.data.error.message : "Falha ao analisar o contato.", e.success ? e.data.error.code : "UNKNOWN");
    }
    const ok = okSchema.safeParse(body);
    if (!ok.success) throw new AnalysisFailedError("O servidor retornou uma resposta inválida.", "INVALID_RESPONSE");
    return ok.data.analysis;
  }
}
