/** Só os dígitos com DDD. Tira o 55 do país, mas não o DDD 55 (Santa Maria, RS): 11 dígitos já é o número completo. */
export function normalizePhone(raw: string): string {
  const d = raw.replace(/\D/g, '');
  // Com 12 dígitos, "559..." é um celular do DDD 55 com um dígito a mais, não o código do país.
  const temPais = d.startsWith('55') && (d.length >= 13 || (d.length === 12 && d[2] !== '9'));
  return temPais ? d.slice(2) : d;
}

export function formatPhone(raw: string): string {
  const d = normalizePhone(raw);
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function validatePhone(raw: string): boolean {
  const d = normalizePhone(raw);
  return d.length >= 10 && d.length <= 11;
}

/** Número com o 55 do país, para links wa.me. Null se não for um telefone válido. */
export function whatsappNumber(raw?: string | null): string | null {
  const d = (raw || '').replace(/\D/g, '');
  if (d.length === 10 || d.length === 11) return `55${d}`;
  return (d.length === 12 || d.length === 13) && d.startsWith('55') ? d : null;
}
