'use client';

import { ListBox, Select } from '@heroui/react';
import { ChevronDown } from 'lucide-react';
import { type Control, Controller, useWatch } from 'react-hook-form';
import { InputNumber } from '@/components/ui/input-number';
import { Span } from '@/lib/span-enum';
import type { CreateTaskSchema } from './schema';
import type { FormI18n } from './types';

const spans = [Span.HOUR, Span.DAY, Span.WEEK, Span.MONTH, Span.YEAR, Span.DECADE, Span.CENTURY];

type Props = {
  control: Control<CreateTaskSchema>;
  i18n: FormI18n;
};

export function FrequencyField({ control, i18n }: Props) {
  const n = useWatch({ control, name: 'n' });
  const everyN = useWatch({ control, name: 'everyN' });

  return (
    <div className='space-y-2'>
      <p className='font-medium text-sm'>{i18n.fields.newTask.frequency.label}</p>
      <span className='flex items-center gap-2'>
        <Controller
          name='n'
          control={control}
          render={({ field }) => (
            <InputNumber
              aria-label={i18n.labels.time.plural}
              className='max-w-[120px]'
              value={field.value}
              onChange={field.onChange}
              min={1}
              max={32}
            />
          )}
        />
        {i18n.labels.time[Number(n) === 1 ? 'singular' : 'plural']}
      </span>
      <div className='grid grid-cols-[max-content_max-content_3fr] items-center gap-2'>
        <span className='w-max'>{i18n.labels.every}</span>
        <Controller
          name='everyN'
          control={control}
          render={({ field }) => (
            <InputNumber
              aria-label={i18n.labels.every}
              className='max-w-[120px]'
              value={field.value}
              onChange={field.onChange}
              min={1}
              max={32}
            />
          )}
        />
        <Controller
          name='everySpan'
          control={control}
          render={({ field }) => (
            <Select
              aria-label={i18n.fields.newTask.frequency.label}
              value={field.value}
              onChange={key => field.onChange(String(key))}
            >
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator>
                  <ChevronDown className='h-4 w-4 opacity-50' />
                </Select.Indicator>
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {spans.map(span => (
                    <ListBox.Item key={span} id={span} textValue={i18n.labels.span[span].singular}>
                      {i18n.labels.span[span][Number(everyN) === 1 ? 'singular' : 'plural']}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          )}
        />
      </div>
    </div>
  );
}
