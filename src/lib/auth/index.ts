import 'server-only';
import { cache } from 'react';
import type { User } from '@/db/types';
import { readSessionCookie } from './cookies';
import { validateSessionToken } from './session';

// Request-scoped: validated once per request, reused by guards, the data seam and pages.
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = await readSessionCookie();
  if (!token) {
    return null;
  }
  const { user } = await validateSessionToken(token);
  return user;
});

export const isAuthenticated = async (): Promise<boolean> => (await getCurrentUser()) !== null;

export * from './cookies';
export * from './password';
export * from './session';
