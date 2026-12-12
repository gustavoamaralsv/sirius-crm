export const LEAD_PRIORITIES = ["HIGH", "MEDIUM", "LOW"] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];
export const isLeadPriority = (v: unknown): v is LeadPriority =>
  typeof v === "string" && (LEAD_PRIORITIES as readonly string[]).includes(v);
