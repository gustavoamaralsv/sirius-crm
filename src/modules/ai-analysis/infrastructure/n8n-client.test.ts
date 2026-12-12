import { describe, expect, it } from "vitest";
import { callN8n } from "./n8n-client";

const cfg = { url: "http://n8n.test/webhook/x", timeoutMs: 1000 };
const payload = { name: "Maria Silva", whatsapp: "5511999999999", message: "Quero abrir uma empresa." };
const json = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status });

describe("callN8n", () => {
  it("retorna análise normalizada", async () => {
    const r = await callN8n(payload, cfg, json({ categoria: "Consultoria", prioridade: "Baixa", resposta: "Olá" }) as typeof fetch);
    expect(r.category).toBe("CONSULTING");
  });
  it("falha em HTTP de erro, payload inválido e rede", async () => {
    await expect(callN8n(payload, cfg, json({}, 500) as typeof fetch)).rejects.toMatchObject({ code: "UPSTREAM_ERROR" });
    await expect(callN8n(payload, cfg, json({ foo: 1 }) as typeof fetch)).rejects.toMatchObject({ code: "INVALID_UPSTREAM_RESPONSE" });
    await expect(callN8n(payload, cfg, (async () => { throw new Error("x"); }) as typeof fetch)).rejects.toMatchObject({ code: "UPSTREAM_UNREACHABLE" });
  });
  it("envia só os campos necessários e o header de autenticação quando configurado", async () => {
    let seen: RequestInit | undefined;
    const f = (async (_u: string, init: RequestInit) => { seen = init; return new Response(JSON.stringify({ categoria: "Consultoria", prioridade: "Alta", resposta: "ok" })); }) as unknown as typeof fetch;
    await callN8n(payload, { ...cfg, authHeaderName: "X-Key", authHeaderValue: "s" }, f);
    expect(JSON.parse(seen?.body as string)).toEqual(payload);
    expect((seen?.headers as Record<string, string>)["X-Key"]).toBe("s");
  });
});
