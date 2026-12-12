import type { Contact } from "./entities/contact";

export interface PipelineSummary { total: number; new: number; inProgress: number; completed: number }

export function summarizePipeline(contacts: readonly Contact[]): PipelineSummary {
  return {
    total: contacts.length,
    new: contacts.filter((c) => c.status === "NEW").length,
    inProgress: contacts.filter((c) => c.status === "IN_PROGRESS").length,
    completed: contacts.filter((c) => c.status === "COMPLETED").length,
  };
}
