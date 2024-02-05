'use server';

import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

type AccessState = 'GRANTED' | 'REQUESTED' | 'UNKNOWN';

export const getAccessState = async (): Promise<AccessState> => {
  if (process.env.DISABLE_AUTHENTICATION === 'true') {
    return 'GRANTED';
  }

  const key = cookies().get('key')?.value;

  if (key) {
    return (await prisma.keys.findUnique({ where: { id: key } }))?.grantedAt?.getTime() ? 'GRANTED' : 'REQUESTED';
  }

  return 'UNKNOWN';
};

export const register = async (formData: FormData) => {
  const message = formData.get('message')?.toString() ?? '';
  const key = await prisma.keys.create({ data: { message } });

  cookies().set('key', key.id, { maxAge: 10 * 365.2425 * 24 * 60 * 60 });
  redirect('/');
};
