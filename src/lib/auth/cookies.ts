import 'server-only';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'session';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days, matches the session TTL

export const setSessionCookie = async (token: string, expiresAt: Date) => {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    maxAge: MAX_AGE,
    path: '/',
  });
};

export const deleteSessionCookie = async () => {
  (await cookies()).set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/',
  });
};

export const readSessionCookie = async () => (await cookies()).get(SESSION_COOKIE)?.value ?? null;
