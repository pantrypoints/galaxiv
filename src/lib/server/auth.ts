import { eq } from 'drizzle-orm';
import type { DB } from './db/index';
import * as schema from './db/schema';

// ─── Web Crypto helpers (no Node.js Buffer needed) ────────────────────────────

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const hashBuf = await crypto.subtle.digest('SHA-256', enc.encode(password));
  return toHex(hashBuf);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const computed = await hashPassword(password);
  return computed === hash;
}

export function generateSessionId(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

// ─── Session management ───────────────────────────────────────────────────────

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function createSession(db: DB, userId: number) {
  const id = generateSessionId();
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  await db.insert(schema.sessions).values({ id, user_id: userId, expires_at: expiresAt });
  return { id, expiresAt };
}

export async function getSessionUser(db: DB, sessionId: string) {
  const session = await db
    .select({ session: schema.sessions, user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.user_id))
    .where(eq(schema.sessions.id, sessionId))
    .get();

  if (!session) return null;
  if (session.session.expires_at < Date.now()) {
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId));
    return null;
  }
  return session.user;
}

export async function deleteSession(db: DB, sessionId: string) {
  await db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId));
}

// ─── Faction color palette ────────────────────────────────────────────────────
export const FACTION_COLORS = [
  '#00ff88', '#38bdf8', '#fb923c', '#f472b6',
  '#a78bfa', '#facc15', '#34d399', '#f87171',
];
