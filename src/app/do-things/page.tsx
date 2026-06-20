import { Button } from '@heroui/react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next/types';
import { getDict } from '@/i18n/server';
import { getTitle } from '@/i18n/title';
import { getCurrentUser } from '@/lib/auth';
import { doThings } from './actions';

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return { title: getTitle(dict.common.navigation, '/add') };
}

export default async function Add() {
  // Demo-only sandbox: hidden for authenticated users (would pollute real data).
  if (await getCurrentUser()) {
    return notFound();
  }

  const dict = await getDict();

  return (
    <div className='m-auto grid max-w-screen-sm gap-8'>
      <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>
        {dict.doThings.title}
      </h1>

      <form action={doThings} className='m-auto'>
        <Button type='submit'>{dict.doThings.button}</Button>
      </form>
    </div>
  );
}
