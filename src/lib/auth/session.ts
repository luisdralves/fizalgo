import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { dbReal } from '@/db';
import { session as sessionTable } from '@/db/schema';
import type { Session, User } from '@/db/types';

const DAY_MS = 1000 * 60 * 60 * 24;
const SESSION_TTL_MS = DAY_MS * 30;
const SESSION_REFRESH_MS = DAY_MS * 15;

export type SessionValidationResult = { session: Session; user: User } | { session: null; user: null };

const sha256Hex = (value: string) => createHash('sha256').update(value).digest('hex');

export const generateSessionToken = (): string => randomBytes(32).toString('hex');

export const createSession = async (token: string, userId: string): Promise<Session> => {
  const id = sha256Hex(token);
  const [row] = await dbReal
    .insert(sessionTable)
    .values({ id, userId, expiresAt: new Date(Date.now() + SESSION_TTL_MS) })
    .returning();
  return row;
};

export const validateSessionToken = async (token: string): Promise<SessionValidationResult> => {
  const id = sha256Hex(token);
  const row = await dbReal.query.session.findFirst({
    where: eq(sessionTable.id, id),
    with: { user: true },
  });

  if (!row) {
    return { session: null, user: null };
  }

  const { user, ...session } = row;

  if (Date.now() >= session.expiresAt.getTime()) {
    await dbReal.delete(sessionTable).where(eq(sessionTable.id, session.id));
    return { session: null, user: null };
  }

  // Sliding expiry: refresh when inside the last refresh window.
  if (Date.now() >= session.expiresAt.getTime() - SESSION_REFRESH_MS) {
    session.expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await dbReal.update(sessionTable).set({ expiresAt: session.expiresAt }).where(eq(sessionTable.id, session.id));
  }

  return { session, user };
};

export const invalidateSession = async (sessionId: string): Promise<void> => {
  await dbReal.delete(sessionTable).where(eq(sessionTable.id, sessionId));
};

export const invalidateUserSessions = async (userId: string): Promise<void> => {
  await dbReal.delete(sessionTable).where(eq(sessionTable.userId, userId));
};
