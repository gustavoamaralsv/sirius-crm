import type { ContactRepository } from "@/modules/contacts/domain/repositories/contact-repository";
import type { ContactAnalysis } from "@/modules/contacts/domain/entities/contact-analysis";
import type { AnalysisGateway } from "../domain/analysis-gateway";

export class AnalyzeContact {
  constructor(private readonly repo: ContactRepository, private readonly gateway: AnalysisGateway) {}
  async execute(contactId: string): Promise<ContactAnalysis> {
    const c = await this.repo.getById(contactId);
    if (!c) throw new Error("Contato não encontrado.");
    return this.gateway.analyze({ contactId: c.id, name: c.fullName, whatsapp: c.whatsapp, message: c.message });
  }
}
