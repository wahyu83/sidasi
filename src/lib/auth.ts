import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import {
  SESSION_COOKIE,
  createSessionToken,
  verifySessionToken,
} from "./session";

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

/** Hash password dengan scrypt. Format: salt:hash */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return (
    candidate.length === expected.length && timingSafeEqual(candidate, expected)
  );
}

export function createSessionTokenFor(payload: {
  userId: string;
  username: string;
  nama: string;
  role: string;
}): Promise<string> {
  return createSessionToken(payload);
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function createSession(payload: {
  userId: string;
  username: string;
  nama: string;
  role: string;
}) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSessionToken(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Ambil user dari database berdasarkan session (dengan pengecekan isActive). */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, username: true, nama: true, role: true, isActive: true },
  });
  if (!user || !user.isActive) return null;
  return user;
}
