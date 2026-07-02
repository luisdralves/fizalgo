'use client';

import { Button } from '@heroui/react';
import { ChevronLeft, ChevronRight, Moon, Sun, Sunrise } from 'lucide-react';
import { type TimeOfDay, TimeOfDay as TOD, timesOfDay } from '@/config/time-of-day';
import type { I18N } from '@/i18n';

const icon: Record<TimeOfDay, typeof Sun> = {
  [TOD.MORNING]: Sunrise,
  [TOD.AFTERNOON]: Sun,
  [TOD.NIGHT]: Moon,
};

type Props = {
  value: TimeOfDay;
  onChange: (value: TimeOfDay) => void;
  labels: I18N['common']['labels']['timeOfDay'];
};

// All labels are stacked in one grid cell (only the active one shown) so the control's width
// settles on the widest label and doesn't jump between morning, afternoon, and night.
export function TimeOfDayStepper({ value, onChange, labels }: Props) {
  const cycle = (delta: number) =>
    onChange(timesOfDay[(timesOfDay.indexOf(value) + delta + timesOfDay.length) % timesOfDay.length]);

  return (
    <div className='flex items-center'>
      <Button variant='ghost' isIconOnly size='sm' className='h-7 w-7 p-1' onPress={() => cycle(-1)}>
        <ChevronLeft className='h-4 w-4' />
      </Button>
      <span className='grid justify-items-center px-1 text-sm'>
        {timesOfDay.map(tod => {
          const Icon = icon[tod];
          return (
            <span
              key={tod}
              aria-hidden={tod !== value}
              className='col-start-1 row-start-1 flex items-center gap-1.5'
              style={{ visibility: tod === value ? 'visible' : 'hidden' }}
            >
              <Icon className='h-4 w-4 shrink-0 opacity-70' />
              {labels[tod]}
            </span>
          );
        })}
      </span>
      <Button variant='ghost' isIconOnly size='sm' className='h-7 w-7 p-1' onPress={() => cycle(1)}>
        <ChevronRight className='h-4 w-4' />
      </Button>
    </div>
  );
}
