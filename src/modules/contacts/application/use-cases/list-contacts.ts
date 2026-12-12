import type { Contact } from "../../domain/entities/contact";
import type { ContactRepository } from "../../domain/repositories/contact-repository";

export class ListContacts {
  constructor(private readonly repo: ContactRepository) {}
  async execute(): Promise<Contact[]> {
    const all = await this.repo.list();
    return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
