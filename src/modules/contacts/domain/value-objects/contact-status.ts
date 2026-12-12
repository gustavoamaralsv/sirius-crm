export const CONTACT_STATUSES = ["NEW", "IN_PROGRESS", "COMPLETED"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];
export const isContactStatus = (v: unknown): v is ContactStatus =>
  typeof v === "string" && (CONTACT_STATUSES as readonly string[]).includes(v);
