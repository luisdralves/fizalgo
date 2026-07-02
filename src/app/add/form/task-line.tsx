'use client';

import { Button, Popover, Slider } from '@heroui/react';
import { X } from 'lucide-react';
import { type Control, Controller } from 'react-hook-form';
import { DivisionBadge } from '@/components/division-badge';
import { cn } from '@/lib/utils';
import type { SessionSchema } from './schema';
import { TimeOfDayStepper } from './time-of-day-stepper';
import type { FormI18n, TaskWithDivision } from './types';

type Props = {
  index: number;
  task: TaskWithDivision;
  control: Control<SessionSchema>;
  onRemove: () => void;
  i18n: FormI18n;
};

function EffortField({ value, onChange, i18n }: { value: number; onChange: (value: number) => void; i18n: FormI18n }) {
  return (
    <Popover>
      <Popover.Trigger>
        <Button variant='outline' size='sm' className='w-14 shrink-0 font-normal tabular-nums'>
          {`${value.toFixed(2)}x`}
        </Button>
      </Popover.Trigger>
      <Popover.Content className='w-64 p-4'>
        <Popover.Dialog className='space-y-2'>
          <p className='font-medium text-sm'>{i18n.fields.newExecution.effort.label}</p>
          <Slider
            aria-label={i18n.fields.newExecution.effort.label}
            minValue={0.25}
            maxValue={2}
            step={0.05}
            value={value}
            onChange={next => onChange(Array.isArray(next) ? next[0] : next)}
          >
            <Slider.Track>
              <Slider.Fill />
              <Slider.Thumb />
            </Slider.Track>
          </Slider>
          <p className='text-muted-foreground text-xs'>{i18n.fields.newExecution.effort.description}</p>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

export function TaskLine({ index, task, control, onRemove, i18n }: Props) {
  const removeButton = (className: string) => (
    <Button
      variant='ghost'
      isIconOnly
      size='sm'
      className={cn('h-7 w-7 shrink-0 p-1 text-muted-foreground', className)}
      aria-label={i18n.actions.remove}
      onPress={onRemove}
    >
      <X className='h-4 w-4' />
    </Button>
  );

  return (
    <li className='flex flex-col gap-2 rounded-md border border-input p-2 sm:flex-row sm:items-center'>
      <div className='flex min-w-0 flex-1 items-center gap-2'>
        <span className='min-w-0 truncate font-medium text-sm'>{task.name}</span>
        <DivisionBadge {...task.division} />
        {removeButton('ml-auto sm:hidden')}
      </div>

      <div className='flex items-center justify-end gap-2'>
        <Controller
          name={`lines.${index}.timeOfDay`}
          control={control}
          render={({ field }) => (
            <TimeOfDayStepper value={field.value} onChange={field.onChange} labels={i18n.labels.timeOfDay} />
          )}
        />

        <Controller
          name={`lines.${index}.effort`}
          control={control}
          render={({ field }) => <EffortField value={field.value} onChange={field.onChange} i18n={i18n} />}
        />

        {removeButton('hidden sm:inline-flex')}
      </div>
    </li>
  );
}
