import { buildContact, type Contact, type NewContactInput } from "../../domain/entities/contact";
import type { ContactRepository } from "../../domain/repositories/contact-repository";

export class CreateContact {
  constructor(
    private readonly repo: ContactRepository,
    private readonly newId: () => string = () => crypto.randomUUID(),
    private readonly clock: () => Date = () => new Date(),
  ) {}
  async execute(input: NewContactInput): Promise<Contact> {
    const contact = buildContact(input, { id: this.newId(), now: this.clock() });
    await this.repo.save(contact);
    return contact;
  }
}
