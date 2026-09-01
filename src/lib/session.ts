import "server-only";

export const SESSION_COOKIE = "sidasi_session";

/**
 * Helper session untuk middleware (Edge runtime).
 * Menggunakan Web Crypto API (crypto.subtle) agar kompatibel dengan Edge —
 * TIDAK menyentuh Prisma/database.
 * Pengecekan user aktif dilakukan di layout server ((app)/layout.tsx).
 */

export interface SessionPayload {
  userId: string;
  username: string;
  nama: string;
  role: string;
}

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET belum diatur di .env (minimal 32 karakter)."
    );
  }
  return secret;
}

const te = new TextEncoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(s: string): Uint8Array {
  const b64 =
    s.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    te.encode(sessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

async function sign(payload: string): Promise<string> {
  const key = await hmacKey();
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    te.encode(payload)
  );
  return bytesToHex(new Uint8Array(sig));
}

/** Buat nilai cookie session: base64(payload).signature */
export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  const body = bytesToBase64Url(te.encode(JSON.stringify(payload)));
  return `${body}.${await sign(body)}`;
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = await sign(body);
  if (sig.length !== expected.length || !timingSafeEqualHex(sig, expected)) {
    return null;
  }
  try {
    const bytes = base64UrlToBytes(body);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

/** Perbandingan string hex dengan waktu konstan. */
function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
