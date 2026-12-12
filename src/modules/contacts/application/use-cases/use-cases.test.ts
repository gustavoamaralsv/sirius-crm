import { describe, expect, it } from "vitest";
import type { Contact } from "../../domain/entities/contact";
import type { ContactRepository } from "../../domain/repositories/contact-repository";
import { summarizePipeline } from "../../domain/summary";
import { CreateContact } from "./create-contact";
import { ListContacts } from "./list-contacts";
import { SaveContactAnalysis } from "./save-contact-analysis";
import { UpdateContactStatus } from "./update-contact-status";

class MemoryRepo implements ContactRepository {
  items = new Map<string, Contact>();
  async list() { return [...this.items.values()]; }
  async getById(id: string) { return this.items.get(id) ?? null; }
  async save(c: Contact) { this.items.set(c.id, c); }
}
const input = { fullName: "  Maria   Silva ", whatsapp: "+55 (11) 99999-9999", message: "Quero abrir uma empresa." };

describe("casos de uso de contatos", () => {
  it("cria contato com id, data ISO, status NEW e dados normalizados", async () => {
    const repo = new MemoryRepo();
    const c = await new CreateContact(repo, () => "id-1", () => new Date("2026-01-01T10:00:00Z")).execute(input);
    expect(c).toMatchObject({ id: "id-1", fullName: "Maria Silva", whatsapp: "5511999999999", status: "NEW", createdAt: "2026-01-01T10:00:00.000Z" });
  });
  it("rejeita dados inválidos", async () => {
    const uc = new CreateContact(new MemoryRepo());
    await expect(uc.execute({ ...input, whatsapp: "123" })).rejects.toThrow();
    await expect(uc.execute({ ...input, message: "oi" })).rejects.toThrow();
  });
  it("atualiza status, salva análise e lista do mais novo ao mais antigo", async () => {
    const repo = new MemoryRepo();
    const a = await new CreateContact(repo, () => "a", () => new Date("2026-01-01")).execute(input);
    await new CreateContact(repo, () => "b", () => new Date("2026-02-01")).execute(input);
    await new UpdateContactStatus(repo).execute(a.id, "COMPLETED");
    await new SaveContactAnalysis(repo).execute(a.id, { category: "CONSULTING", priority: "LOW", suggestedResponse: "x", analyzedAt: "2026-01-02T00:00:00Z", source: "n8n" });
    const list = await new ListContacts(repo).execute();
    expect(list.map((c) => c.id)).toEqual(["b", "a"]);
    expect(list[1]?.analysis?.category).toBe("CONSULTING");
    expect(summarizePipeline(list)).toEqual({ total: 2, new: 1, inProgress: 0, completed: 1 });
  });
});
