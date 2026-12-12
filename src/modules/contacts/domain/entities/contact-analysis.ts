import type { LeadCategory } from "../value-objects/lead-category";
import type { LeadPriority } from "../value-objects/lead-priority";

export type AnalysisSource = "n8n" | "mock";

export interface ContactAnalysis {
  category: LeadCategory;
  priority: LeadPriority;
  suggestedResponse: string;
  analyzedAt: string; // ISO 8601
  /** "mock" = resultado simulado por regras fixas; nunca é saída de IA. */
  source: AnalysisSource;
}
