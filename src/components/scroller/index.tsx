'use client';

import { cn } from '@/lib/utils';
import { PropsWithChildren, useState } from 'react';
import styles from './index.module.css';

export default function Scroller({
  children,
  shadowColor = 'var(--background)',
}: PropsWithChildren<{ shadowColor?: string }>) {
  const [xProgress, setXProgress] = useState(0);

  return (
    <div
      className={cn(
        'w-full relative',
        styles.scroller,
        xProgress > 0 && styles.hasLeftShadow,
        xProgress < 1 && styles.hasRightShadow,
      )}
      style={{
        //@ts-expect-error: Passing the color as a CSS var
        '--scroller-shadow': shadowColor,
      }}
    >
      <div
        onScroll={({ currentTarget }) => {
          setXProgress(currentTarget.scrollLeft / (currentTarget.scrollWidth - currentTarget.clientWidth));
        }}
        className={'overflow-x-auto w-full'}
      >
        {children}
      </div>
    </div>
  );
}
