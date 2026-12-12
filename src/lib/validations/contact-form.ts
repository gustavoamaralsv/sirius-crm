import { z } from "zod";
import { normalizeWhatsapp } from "@/modules/contacts/domain/value-objects/whatsapp";

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(3, "Informe o nome completo (mín. 3 caracteres).").max(120, "Nome muito longo."),
  whatsapp: z.string().trim().refine((v) => normalizeWhatsapp(v) !== null, "Informe um WhatsApp válido com DDI e DDD (10 a 15 dígitos)."),
  message: z.string().trim().min(10, "Descreva a mensagem com pelo menos 10 caracteres.").max(4000, "Mensagem muito longa (máx. 4000)."),
});
export type ContactFormValues = z.infer<typeof contactFormSchema>;
