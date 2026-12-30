/**
 * Verificação centralizada da palavra-passe do admin.
 * Todos os server functions de escrita devem usar esta função.
 *
 * A palavra-passe tem de estar definida na variável de ambiente
 * ADMIN_PASSWORD (segredo do alojamento, fora do código). Sem ela,
 * o admin fica fechado em qualquer ambiente — não há palavra-passe
 * por omissão.
 */
export function checkAdminPassword(password: string): void {
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    throw new Error(
      "Admin indisponível: ADMIN_PASSWORD não está definida no alojamento."
    );
  }

  if (!password || !safeEqual(password, expected)) {
    throw new Error("Palavra-passe incorreta.");
  }
}

/** Comparação em tempo constante, sem depender de módulos do Node. */
function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}
