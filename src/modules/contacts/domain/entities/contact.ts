import type { ContactStatus } from "../value-objects/contact-status";
import { normalizeWhatsapp } from "../value-objects/whatsapp";
import type { ContactAnalysis } from "./contact-analysis";

export interface Contact {
  id: string;
  fullName: string;
  whatsapp: string;
  message: string;
  status: ContactStatus;
  createdAt: string; // ISO 8601
  analysis?: ContactAnalysis;
}

export class ContactValidationError extends Error {}

export interface NewContactInput {
  fullName: string;
  whatsapp: string;
  message: string;
}

/** Regras de negócio para criar um contato: valida, normaliza e define estado inicial. */
export function buildContact(input: NewContactInput, deps: { id: string; now: Date }): Contact {
  const fullName = input.fullName.trim().replace(/\s+/g, " ");
  const message = input.message.trim();
  const whatsapp = normalizeWhatsapp(input.whatsapp);
  if (fullName.length < 3) throw new ContactValidationError("Nome inválido.");
  if (!whatsapp) throw new ContactValidationError("WhatsApp inválido.");
  if (message.length < 10) throw new ContactValidationError("Mensagem muito curta.");
  return { id: deps.id, fullName, whatsapp, message, status: "NEW", createdAt: deps.now.toISOString() };
}
