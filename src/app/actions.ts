'use server';

import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { dbReal } from '@/db';
import { user as userTable } from '@/db/schema';
import {
  createSession,
  deleteSessionCookie,
  generateSessionToken,
  getCurrentUser,
  invalidateSession,
  readSessionCookie,
  setSessionCookie,
  verifyPassword,
} from '@/lib/auth';

export type LoginState = { error?: string };

export const login = async (_prev: LoginState, formData: FormData): Promise<LoginState> => {
  const username = formData.get('username')?.toString().trim() ?? '';
  const password = formData.get('password')?.toString() ?? '';

  if (!username || !password) {
    return { error: 'missing' };
  }

  const found = await dbReal.select().from(userTable).where(eq(userTable.username, username)).limit(1);
  const user = found[0];

  // Verify even when the user is missing, to keep timing roughly constant.
  const valid = user
    ? await verifyPassword(user.passwordHash, password)
    : await verifyPassword('0:0', password).then(() => false);

  if (!user || !valid) {
    return { error: 'invalid' };
  }

  const token = generateSessionToken();
  const session = await createSession(token, user.id);
  await setSessionCookie(token, session.expiresAt);

  redirect('/');
};

export const logout = async () => {
  const token = await readSessionCookie();
  if (token) {
    await invalidateSession(createHash('sha256').update(token).digest('hex'));
    await deleteSessionCookie();
  }
  redirect('/');
};

export { getCurrentUser };
