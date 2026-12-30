/**
 * Autenticação do admin: palavra-passe + sessão em cookie HttpOnly.
 *
 * - A palavra-passe tem de estar definida na variável de ambiente
 *   ADMIN_PASSWORD (segredo do alojamento, fora do código). Sem ela,
 *   o admin fica fechado em qualquer ambiente — não há palavra-passe
 *   por omissão.
 * - Ao entrar, o servidor emite um cookie de sessão assinado (HMAC com
 *   a própria ADMIN_PASSWORD como chave). O browser nunca guarda a
 *   palavra-passe; atualizar a página não obriga a entrar outra vez e
 *   há um botão Sair que apaga o cookie.
 * - Tentativas de login falhadas têm travão por IP: 5 falhas em
 *   15 minutos bloqueiam novas tentativas durante 15 minutos.
 *
 * Este módulo só corre no servidor (é importado pelos server functions).
 */
import { createHmac } from "crypto";
import { getCookie, setCookie, deleteCookie, getRequestIP, getRequestProtocol } from "@tanstack/react-start/server";

const SESSION_COOKIE = "rosmaninho-admin";
const SESSION_DAYS = 7;

function expectedPassword(): string {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    throw new Error(
      "O admin ainda não está configurado no alojamento (falta a palavra-passe). Não foi engano teu."
    );
  }
  return expected;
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

// ── Sessão ──────────────────────────────────────────────────────────────────

function signSession(expiresAt: number, key: string): string {
  const payload = String(expiresAt);
  const sig = createHmac("sha256", key).update(`admin-session:${payload}`).digest("base64url");
  return `${payload}.${sig}`;
}

function validSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const [payload, sig] = token.split(".");
  const expiresAt = Number(payload);
  if (!payload || !sig || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  return safeEqual(token, signSession(expiresAt, expected));
}

/** True se o pedido traz uma sessão de admin válida. */
export function hasAdminSession(): boolean {
  try {
    return validSessionToken(getCookie(SESSION_COOKIE));
  } catch {
    return false;
  }
}

function cookieOptions() {
  let secure = process.env.NODE_ENV === "production";
  try {
    if (getRequestProtocol({ xForwardedProto: true }) === "https") secure = true;
    if (getRequestProtocol({ xForwardedProto: true }) === "http" && process.env.NODE_ENV !== "production") secure = false;
  } catch { /* mantém o valor por omissão */ }
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

/** Emite o cookie de sessão após login com sucesso. */
export function startAdminSession(): void {
  const expected = expectedPassword();
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  setCookie(SESSION_COOKIE, signSession(expiresAt, expected), cookieOptions());
}

/** Apaga o cookie de sessão (botão Sair). */
export function endAdminSession(): void {
  deleteCookie(SESSION_COOKIE, cookieOptions());
}

// ── Rate limit do login ─────────────────────────────────────────────────────

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; firstAt: number; blockedUntil: number }>();

function clientKey(): string {
  try {
    return getRequestIP({ xForwardedFor: true }) ?? "desconhecido";
  } catch {
    return "desconhecido";
  }
}

/** Lança erro claro se este IP estiver temporariamente bloqueado. */
export function assertLoginAllowed(): void {
  const rec = failures.get(clientKey());
  if (rec && rec.blockedUntil > Date.now()) {
    const minutes = Math.max(1, Math.ceil((rec.blockedUntil - Date.now()) / 60000));
    throw new Error(
      `Demasiadas tentativas. Espera ${minutes} ${minutes === 1 ? "minuto" : "minutos"} e tenta outra vez.`
    );
  }
}

export function recordLoginFailure(): void {
  const key = clientKey();
  const now = Date.now();
  const rec = failures.get(key);
  if (!rec || now - rec.firstAt > WINDOW_MS) {
    failures.set(key, { count: 1, firstAt: now, blockedUntil: 0 });
    return;
  }
  rec.count += 1;
  if (rec.count >= MAX_FAILURES) rec.blockedUntil = now + WINDOW_MS;
}

export function recordLoginSuccess(): void {
  failures.delete(clientKey());
}

// ── Verificação usada pelos server functions de escrita ────────────────────

/**
 * Aceita a sessão (cookie) OU a palavra-passe enviada no pedido.
 * A sessão é o caminho normal; a palavra-passe mantém compatibilidade
 * com fluxos de trabalho locais (ex.: publicar no GitHub em dev).
 */
export function checkAdminPassword(password: string): void {
  if (hasAdminSession()) return;
  const expected = expectedPassword();
  if (!password || !safeEqual(password, expected)) {
    throw new Error("Palavra-passe incorreta — ou a sessão expirou. Entra outra vez, por favor.");
  }
}

/** Verifica só a palavra-passe (login), em tempo constante. */
export function verifyPasswordOnly(password: string): void {
  const expected = expectedPassword();
  if (!password || !safeEqual(password, expected)) {
    throw new Error("Palavra-passe incorreta.");
  }
}

/** Só sessão ou palavra-passe certa, para leituras reservadas ao admin. */
export function requireAdmin(password?: string): void {
  checkAdminPassword(password ?? "");
}
