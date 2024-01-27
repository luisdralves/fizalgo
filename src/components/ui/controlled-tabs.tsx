// WIP
'use client';

import { ReactNode, useMemo, useRef } from 'react';

type Props<T> = {
  tabs: Array<{
    id: T;
    display: ReactNode;
  }>;
  active: T;
};

export const ControlledTabs = <T extends string | number>({ tabs, active }: Props<T>) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: recalculate widths on tabs change
  const widths = useMemo(
    () =>
      Array.from(wrapperRef.current?.children ?? [])
        .slice(1)
        .map(child => child.getBoundingClientRect().width),
    [tabs],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: index is not external
  const [left, width] = useMemo(() => {
    const index = tabs.findIndex(({ id }) => id === active);
    return [widths.slice(0, index).reduce((total, current) => total + current + 8, 4), widths[index]];
  }, [active, tabs, widths]);

  return (
    <div
      ref={wrapperRef}
      className='w-max gap-2 relative inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground'
    >
      <div
        className='h-8 absolute transition-[left_width] rounded-sm bg-background shadow-sm'
        style={{ left, width }}
      />
      {tabs.map(({ id, display }) => (
        <button
          {...(id === active && { 'data-state': 'active' })}
          key={id}
          className='inline-flex whitespace-nowrap rounded-sm px-3 py-1.5 text-sm uppercase font-medium ring-offset-background transition-[color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-foreground relative'
          type={'submit'}
        >
          {display}
        </button>
      ))}
    </div>
  );
};
