import { z } from "zod";
import { normalizeWhatsapp } from "@/modules/contacts/domain/value-objects/whatsapp";

/** Contrato navegador → /api/analyze (validado no servidor). */
export const analyzeRequestSchema = z.object({
  contactId: z.string().min(1).max(100),
  name: z.string().trim().min(3).max(120),
  whatsapp: z.string().refine((v) => normalizeWhatsapp(v) !== null),
  message: z.string().trim().min(10).max(4000),
});
export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
