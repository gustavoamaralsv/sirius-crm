import { z } from "zod";
import type { LeadCategory } from "@/modules/contacts/domain/value-objects/lead-category";
import type { LeadPriority } from "@/modules/contacts/domain/value-objects/lead-priority";

/** Resposta bruta do n8n (valores em português). */
export const n8nResponseSchema = z.object({
  categoria: z.string(),
  prioridade: z.string(),
  resposta: z.string().trim().min(1).max(2000),
});

const fold = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

const CATEGORY_MAP: Record<string, LeadCategory> = {
  "abertura de empresa": "BUSINESS_OPENING",
  consultoria: "CONSULTING",
  "produtos digitais": "DIGITAL_PRODUCTS",
  "outros servicos": "OTHER_SERVICES",
};
const PRIORITY_MAP: Record<string, LeadPriority> = { alta: "HIGH", media: "MEDIUM", baixa: "LOW" };

export interface NormalizedAnalysis {
  category: LeadCategory;
  priority: LeadPriority;
  suggestedResponse: string;
}

/** Normaliza a saída do modelo para enums internos. Retorna null se qualquer campo for inválido. */
export function normalizeN8nResponse(payload: unknown): NormalizedAnalysis | null {
  const parsed = n8nResponseSchema.safeParse(payload);
  if (!parsed.success) return null;
  const category = CATEGORY_MAP[fold(parsed.data.categoria)];
  const priority = PRIORITY_MAP[fold(parsed.data.prioridade)];
  if (!category || !priority) return null;
  return { category, priority, suggestedResponse: parsed.data.resposta };
}
