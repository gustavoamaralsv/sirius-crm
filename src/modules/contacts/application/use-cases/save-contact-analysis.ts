import type { Contact } from "../../domain/entities/contact";
import type { ContactAnalysis } from "../../domain/entities/contact-analysis";
import type { ContactRepository } from "../../domain/repositories/contact-repository";

export class SaveContactAnalysis {
  constructor(private readonly repo: ContactRepository) {}
  async execute(id: string, analysis: ContactAnalysis): Promise<Contact> {
    const contact = await this.repo.getById(id);
    if (!contact) throw new Error("Contato não encontrado.");
    const updated = { ...contact, analysis };
    await this.repo.save(updated);
    return updated;
  }
}
