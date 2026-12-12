import type { ContactAnalysis } from "@/modules/contacts/domain/entities/contact-analysis";

export interface AnalysisRequest { contactId: string; name: string; whatsapp: string; message: string }

export class AnalysisFailedError extends Error {
  constructor(message: string, readonly code: string = "ANALYSIS_FAILED") { super(message); }
}

/** Porta usada pelo caso de uso; a implementação ativa chama /api/analyze. */
export interface AnalysisGateway { analyze(req: AnalysisRequest): Promise<ContactAnalysis> }
