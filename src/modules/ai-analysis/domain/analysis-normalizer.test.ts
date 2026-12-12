import { describe, expect, it } from "vitest";
import { normalizeN8nResponse } from "./analysis-normalizer";

describe("normalizeN8nResponse", () => {
  it("converte valores em português para enums internos", () => {
    expect(normalizeN8nResponse({ categoria: "Abertura de empresa", prioridade: "Alta", resposta: "Olá!" }))
      .toEqual({ category: "BUSINESS_OPENING", priority: "HIGH", suggestedResponse: "Olá!" });
    expect(normalizeN8nResponse({ categoria: "outros serviços", prioridade: "MÉDIA", resposta: "Oi" })?.priority).toBe("MEDIUM");
  });
  it("rejeita categoria, prioridade, resposta ou payload inválidos", () => {
    expect(normalizeN8nResponse({ categoria: "Jurídico", prioridade: "Alta", resposta: "x" })).toBeNull();
    expect(normalizeN8nResponse({ categoria: "Consultoria", prioridade: "Urgente", resposta: "x" })).toBeNull();
    expect(normalizeN8nResponse({ categoria: "Consultoria", prioridade: "Baixa", resposta: "  " })).toBeNull();
    expect(normalizeN8nResponse("texto")).toBeNull();
    expect(normalizeN8nResponse(null)).toBeNull();
  });
});
