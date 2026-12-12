export const LEAD_CATEGORIES = ["BUSINESS_OPENING", "CONSULTING", "DIGITAL_PRODUCTS", "OTHER_SERVICES"] as const;
export type LeadCategory = (typeof LEAD_CATEGORIES)[number];
export const isLeadCategory = (v: unknown): v is LeadCategory =>
  typeof v === "string" && (LEAD_CATEGORIES as readonly string[]).includes(v);
