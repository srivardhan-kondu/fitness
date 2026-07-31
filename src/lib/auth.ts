/**
 * Session handling for the admin panel.
 *
 * Deliberately dependency-free and built on Web Crypto so the exact same
 * verification runs in Edge middleware and in Node route handlers. There is
 * one operator (the coach), so a shared password plus a signed, httpOnly,
 * expiring cookie is the right amount of machinery — no user table, no
 * password reset flow, nothing to leak.
 */

export const SESSION_COOKIE = "fc_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12h — one working day

const encoder = new TextEncoder();

function b64urlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Backed by a concrete ArrayBuffer (not ArrayBufferLike) so the result
// satisfies BufferSource for crypto.subtle.
function b64urlDecode(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    throw new Error("SESSION_SECRET is missing or too short — set it to at least 32 random characters.");
  }
  return s;
}

async function key(): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", encoder.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

/** Length-independent, value-constant comparison. */
function safeEqual(a: string, b: string): boolean {
  const ab = encoder.encode(a);
  const bb = encoder.encode(b);
  let diff = ab.length ^ bb.length;
  const len = Math.max(ab.length, bb.length);
  for (let i = 0; i < len; i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

export async function verifyPassword(input: string): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    console.error("[auth] ADMIN_PASSWORD is not set — refusing all logins");
    return false;
  }
  return safeEqual(input, expected);
}

/** `<base64url(payload)>.<base64url(hmac)>` */
export async function createSession(): Promise<string> {
  const payload = JSON.stringify({
    sub: "coach",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  });
  const body = b64urlEncode(encoder.encode(payload));
  const sig = await crypto.subtle.sign("HMAC", await key(), encoder.encode(body));
  return `${body}.${b64urlEncode(new Uint8Array(sig))}`;
}

export async function verifySession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [body, sig] = token.split(".");
  if (!body || !sig) return false;

  try {
    const valid = await crypto.subtle.verify("HMAC", await key(), b64urlDecode(sig), encoder.encode(body));
    if (!valid) return false;

    const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(body))) as { exp?: number };
    return typeof payload.exp === "number" && payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function sessionCookieOptions(maxAge: number = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
