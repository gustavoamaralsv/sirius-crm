import { z } from "zod";
import { CONTACT_STATUSES } from "../domain/value-objects/contact-status";
import { LEAD_CATEGORIES } from "../domain/value-objects/lead-category";
import { LEAD_PRIORITIES } from "../domain/value-objects/lead-priority";

export const analysisStorageSchema = z.object({
  category: z.enum(LEAD_CATEGORIES),
  priority: z.enum(LEAD_PRIORITIES),
  suggestedResponse: z.string().min(1),
  analyzedAt: z.string(),
  source: z.enum(["n8n", "mock"]).default("n8n"),
});
export const contactListSchema = z.array(
  z.object({
    id: z.string(), fullName: z.string(), whatsapp: z.string(), message: z.string(),
    status: z.enum(CONTACT_STATUSES), createdAt: z.string(),
    analysis: analysisStorageSchema.optional(),
  }),
);
