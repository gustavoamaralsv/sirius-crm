import { expect, it } from "vitest";
import { mockAnalyze } from "./mock-analyzer";

it("classifica de forma determinística", () => {
  const a = mockAnalyze("Maria Silva", "Quero abrir uma empresa no Paraguai o quanto antes.");
  expect(a).toMatchObject({ category: "BUSINESS_OPENING", priority: "HIGH" });
  expect(mockAnalyze("Maria Silva", "Quero abrir uma empresa no Paraguai o quanto antes.")).toEqual(a);
  expect(mockAnalyze("João Souza", "Vocês têm algum curso para aprender sobre isso?").category).toBe("DIGITAL_PRODUCTS");
});
