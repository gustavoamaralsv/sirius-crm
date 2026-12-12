import type { ContactStatus } from "../domain/value-objects/contact-status";
import type { LeadCategory } from "../domain/value-objects/lead-category";
import type { LeadPriority } from "../domain/value-objects/lead-priority";

export const STATUS_LABEL: Record<ContactStatus, string> = { NEW: "Novo", IN_PROGRESS: "Em andamento", COMPLETED: "Concluído" };
export const CATEGORY_LABEL: Record<LeadCategory, string> = {
  BUSINESS_OPENING: "Abertura de empresa", CONSULTING: "Consultoria", DIGITAL_PRODUCTS: "Produtos digitais", OTHER_SERVICES: "Outros serviços",
};
export const PRIORITY_LABEL: Record<LeadPriority, string> = { HIGH: "Alta", MEDIUM: "Média", LOW: "Baixa" };
export const STATUS_TONE = { NEW: "blue", IN_PROGRESS: "amber", COMPLETED: "green" } as const;
export const PRIORITY_TONE = { HIGH: "red", MEDIUM: "amber", LOW: "slate" } as const;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
export const formatWhatsapp = (d: string) =>
  d.length === 13 && d.startsWith("55") ? `+55 (${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}` : `+${d}`;
