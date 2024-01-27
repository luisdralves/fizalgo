import { Button } from '@/components/ui/button';
import i18n from '@/i18n.json';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function Home() {
  return (
    <div className='h-full flex flex-col items-center justify-center gap-8'>
      {i18n.common.navigation.map(({ href, label, emoji }) => (
        <Button asChild key={href} suppressHydrationWarning>
          <Link href={href}>
            {label} {emoji[Math.floor(Math.random() * emoji.length)]}
          </Link>
        </Button>
      ))}
    </div>
  );
}
