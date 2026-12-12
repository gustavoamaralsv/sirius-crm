import type { Contact } from "../../domain/entities/contact";
import type { ContactRepository } from "../../domain/repositories/contact-repository";
import { contactListSchema } from "../contact-storage-schema";

export const STORAGE_KEY = "sirius-crm:contacts:v1";

/** Persistência ATIVA no MVP: localStorage do navegador (dados não saem do dispositivo). */
export class LocalStorageContactRepository implements ContactRepository {
  constructor(private readonly storage: Pick<Storage, "getItem" | "setItem"> = window.localStorage) {}

  private read(): Contact[] {
    const raw = this.storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = contactListSchema.safeParse(JSON.parse(raw));
      return parsed.success ? (parsed.data as Contact[]) : [];
    } catch {
      return [];
    }
  }
  private write(contacts: Contact[]) {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  }
  async list() { return this.read(); }
  async getById(id: string) { return this.read().find((c) => c.id === id) ?? null; }
  async save(contact: Contact) {
    const all = this.read();
    const i = all.findIndex((c) => c.id === contact.id);
    if (i >= 0) all[i] = contact; else all.push(contact);
    this.write(all);
  }
}
