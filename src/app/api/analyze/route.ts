import { NextResponse } from "next/server";
import { analyzeRequestSchema } from "@/lib/validations/analyze-request";
import { AnalysisFailedError } from "@/modules/ai-analysis/domain/analysis-gateway";
import { callN8n } from "@/modules/ai-analysis/infrastructure/n8n-client";
import { mockAnalyze } from "@/modules/ai-analysis/infrastructure/mock-analyzer";
import type { ContactAnalysis } from "@/modules/contacts/domain/entities/contact-analysis";

export const runtime = "nodejs";

const STATUS: Record<string, number> = {
  NOT_CONFIGURED: 503, TIMEOUT: 504, UPSTREAM_UNREACHABLE: 502, UPSTREAM_ERROR: 502, INVALID_UPSTREAM_RESPONSE: 502,
};
const fail = (code: string, message: string, status: number) =>
  NextResponse.json({ error: { code, message } }, { status });

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = analyzeRequestSchema.safeParse(body);
  if (!parsed.success) return fail("INVALID_REQUEST", "Dados do contato inválidos.", 400);
  const { name, whatsapp, message } = parsed.data;

  const url = process.env.N8N_WEBHOOK_URL?.trim();
  try {
    let analysis: ContactAnalysis;
    if (url) {
      const r = await callN8n({ name, whatsapp, message }, {
        url,
        timeoutMs: Number(process.env.N8N_TIMEOUT_MS) || 30000,
        authHeaderName: process.env.N8N_WEBHOOK_AUTH_HEADER_NAME || undefined,
        authHeaderValue: process.env.N8N_WEBHOOK_AUTH_HEADER_VALUE || undefined,
      });
      analysis = { ...r, analyzedAt: new Date().toISOString(), source: "n8n" };
    } else if (process.env.ALLOW_MOCK_ANALYSIS === "true") {
      analysis = { ...mockAnalyze(name, message), analyzedAt: new Date().toISOString(), source: "mock" };
    } else {
      throw new AnalysisFailedError("A integração com o n8n não está configurada neste ambiente.", "NOT_CONFIGURED");
    }
    return NextResponse.json({ analysis });
  } catch (e) {
    if (e instanceof AnalysisFailedError) return fail(e.code, e.message, STATUS[e.code] ?? 502);
    return fail("INTERNAL", "Erro interno ao analisar o contato.", 500);
  }
}
