'use server';

import { notFound, redirect } from 'next/navigation';
import { getRequestDb } from '@/db/request';
import { getCurrentUser } from '@/lib/auth';
import { insertRandomExecutions } from '@/lib/random-executions';

export async function doThings() {
  if (await getCurrentUser()) {
    notFound();
  }

  await insertRandomExecutions(await getRequestDb());

  return redirect('/stats');
}
