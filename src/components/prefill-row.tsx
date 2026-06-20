'use client';

import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { TableRow } from '@/components/ui/table';

export function PrefillRow({ taskId, children }: { taskId: string; children: ReactNode }) {
  const router = useRouter();
  const from = usePathname();

  return (
    <TableRow
      className='cursor-pointer'
      onClick={() => router.push(`/add?task=${taskId}&from=${encodeURIComponent(from)}`)}
    >
      {children}
    </TableRow>
  );
}

export function StopClick({ children }: { children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: transparent click-guard for nested controls
    // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard activates the inner control directly
    <span className='contents' onClick={event => event.stopPropagation()}>
      {children}
    </span>
  );
}
