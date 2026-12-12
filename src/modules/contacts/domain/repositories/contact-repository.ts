import type { Contact } from "../entities/contact";

/** Contrato de persistência. Trocar localStorage por PostgreSQL = nova implementação desta interface. */
export interface ContactRepository {
  list(): Promise<Contact[]>;
  getById(id: string): Promise<Contact | null>;
  save(contact: Contact): Promise<void>;
}
