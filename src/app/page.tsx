import { buttonVariants } from '@heroui/react';
import { LogIn, Play } from 'lucide-react';
import Link from 'next/link';
import { getDict } from '@/i18n/server';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [user, dict] = await Promise.all([getCurrentUser(), getDict()]);

  if (user) {
    return (
      <div className='flex h-full flex-col items-center justify-center gap-8'>
        {dict.common.navigation.map(({ href, label, emoji }) => (
          <Link key={href} href={href} className={buttonVariants()}>
            {label} {emoji[Math.floor(Math.random() * emoji.length)]}
          </Link>
        ))}
      </div>
    );
  }

  // Guests get the landing page: try the demo (demo DB) or log in (real DB).
  return (
    <div className='m-auto grid max-w-screen-sm gap-8'>
      <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>fizalgo</h1>
      <h2 className='scroll-m-20 text-center font-semibold text-3xl text-muted-foreground tracking-tight'>
        {dict.add.title}
      </h2>

      <div className='flex flex-col items-center justify-center gap-4 sm:flex-row'>
        <Link href='/next' className={buttonVariants({ size: 'lg' })}>
          <Play className='mr-2 h-4 w-4' /> {dict.landing.demo}
        </Link>
        <Link href='/login' className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
          <LogIn className='mr-2 h-4 w-4' /> {dict.landing.login}
        </Link>
      </div>
    </div>
  );
}
