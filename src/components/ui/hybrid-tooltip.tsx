'use client';

/**
 * Tooltip on pointer devices, popover (tap) on touch devices — over HeroUI v3.
 * Single component: react-aria's Tooltip/Popover inspect their direct children, so the
 * trigger and content must be composed inline here (not split across wrapper components).
 */

import { Popover, Tooltip } from '@heroui/react';
import { createContext, type PropsWithChildren, type ReactNode, useContext, useEffect, useState } from 'react';

const TouchContext = createContext<boolean | undefined>(undefined);
const useTouch = () => useContext(TouchContext);

export const TouchProvider = (props: PropsWithChildren) => {
  const [isTouch, setTouch] = useState<boolean>();

  useEffect(() => {
    setTouch(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  return <TouchContext.Provider value={isTouch} {...props} />;
};

type Props = { children: ReactNode; content: ReactNode; className?: string };

export const HybridTooltip = ({ children, content, className }: Props) => {
  const isTouch = useTouch();

  if (isTouch) {
    return (
      <Popover>
        <Popover.Trigger>{children}</Popover.Trigger>
        <Popover.Content className={className}>
          <Popover.Dialog>{content}</Popover.Dialog>
        </Popover.Content>
      </Popover>
    );
  }

  return (
    <Tooltip delay={0} closeDelay={0}>
      <Tooltip.Trigger>{children}</Tooltip.Trigger>
      <Tooltip.Content className={className}>{content}</Tooltip.Content>
    </Tooltip>
  );
};
