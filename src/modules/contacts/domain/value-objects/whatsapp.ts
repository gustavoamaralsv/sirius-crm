/** Normaliza para apenas dígitos. Retorna null se inválido (10 a 15 dígitos, padrão E.164). */
export function normalizeWhatsapp(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 ? digits : null;
}
