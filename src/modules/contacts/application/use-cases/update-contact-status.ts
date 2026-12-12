import type { Contact } from "../../domain/entities/contact";
import type { ContactRepository } from "../../domain/repositories/contact-repository";
import { isContactStatus, type ContactStatus } from "../../domain/value-objects/contact-status";

export class UpdateContactStatus {
  constructor(private readonly repo: ContactRepository) {}
  async execute(id: string, status: ContactStatus): Promise<Contact> {
    if (!isContactStatus(status)) throw new Error("Status inválido.");
    const contact = await this.repo.getById(id);
    if (!contact) throw new Error("Contato não encontrado.");
    const updated = { ...contact, status };
    await this.repo.save(updated);
    return updated;
  }
}
