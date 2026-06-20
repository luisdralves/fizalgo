import type { Metadata } from 'next/types';
import { getDict } from '@/i18n/server';
import { LoginForm } from './login-form';

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return { title: `${dict.login.title} - fizalgo` };
}

export default async function Login() {
  const dict = await getDict();
  return (
    <div className='m-auto grid max-w-screen-sm gap-8'>
      <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>{dict.login.title}</h1>
      <LoginForm i18n={dict.login} />
    </div>
  );
}
