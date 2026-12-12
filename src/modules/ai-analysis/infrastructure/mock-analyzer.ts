import type { NormalizedAnalysis } from "../domain/analysis-normalizer";

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** SIMULAÇÃO determinística por palavras-chave. NÃO é IA e é sempre rotulada como "mock". */
export function mockAnalyze(name: string, message: string): NormalizedAnalysis {
  const m = fold(message);
  const first = name.trim().split(/\s+/)[0] ?? "";
  let category: NormalizedAnalysis["category"] = "OTHER_SERVICES";
  if (/(abrir|abertura|criar|constituir).*(empresa|sociedade|sa\b|srl)|empresa no paraguai/.test(m)) category = "BUSINESS_OPENING";
  else if (/(consultoria|reuniao|orientacao|duvida|estrutura)/.test(m)) category = "CONSULTING";
  else if (/(curso|ebook|e-book|material|aula|produto digital|aprender)/.test(m)) category = "DIGITAL_PRODUCTS";
  const urgent = /(urgente|o quanto antes|hoje|essa semana|preciso agora|quanto custa|quero contratar|quero abrir)/.test(m);
  const vague = m.length < 40 || /(talvez|nao sei|curiosidade|so queria saber)/.test(m);
  const priority: NormalizedAnalysis["priority"] = urgent ? "HIGH" : vague ? "LOW" : "MEDIUM";
  const replies = {
    BUSINESS_OPENING: `Olá, ${first}! Obrigado pelo contato. Podemos conversar sobre seu projeto de abertura de empresa no Paraguai e explicar os próximos passos. Qual é a atividade principal do negócio?`,
    CONSULTING: `Olá, ${first}! Que bom ter você por aqui. Sugerimos uma consultoria para entender seu cenário e indicar a melhor estrutura. Qual seria o melhor horário para conversarmos?`,
    DIGITAL_PRODUCTS: `Olá, ${first}! Temos conteúdos e produtos digitais que podem ajudar. Quer que enviemos uma indicação de acordo com seu objetivo?`,
    OTHER_SERVICES: `Olá, ${first}! Obrigado pela mensagem. Para direcionarmos você ao serviço certo, poderia contar um pouco mais sobre o que precisa?`,
  } as const;
  return { category, priority, suggestedResponse: replies[category] };
}
