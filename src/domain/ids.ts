/** Gera um identificador único para envelopes e despesas. */
export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Alternativa para ambientes sem Web Crypto (navegadores antigos ou contextos não seguros).
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
