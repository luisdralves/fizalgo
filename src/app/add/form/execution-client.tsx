'use client';

import { Button, Calendar, ListBox, Popover, Select, Slider } from '@heroui/react';
import { CalendarDate, getLocalTimeZone, parseDate, today } from '@internationalized/date';
import { CalendarIcon, ChevronDown, Clock } from 'lucide-react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { I18N } from '@/i18n';
import { dateFnsLocale, format } from '@/lib/date-fns';
import { cn } from '@/lib/utils';
import type { FormSchema } from './schema';

type Props = {
  i18n: I18N['add']['form']['fields']['newExecution'];
};

const toCalendarDate = (date: Date) => new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());

export function ExecutionClient({ i18n }: Props) {
  const form = useFormContext<FormSchema>();
  const { i18n: i18next } = useTranslation();
  const df = dateFnsLocale(i18next.language);

  return (
    <>
      <Controller
        name='newExecution.date'
        control={form.control}
        render={({ field }) => (
          <div className='grid gap-4 sm:grid-cols-2'>
            <div className='flex flex-col gap-2'>
              <p className='font-medium text-sm'>{i18n.date.label}</p>
              <Popover>
                <Popover.Trigger>
                  <Button
                    variant='outline'
                    className={cn('w-full justify-start pl-3 font-normal', !field.value && 'text-muted-foreground')}
                  >
                    {field.value ? format(field.value, 'PPP', { locale: df }) : <span>{i18n.date.placeholder}</span>}
                    <CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
                  </Button>
                </Popover.Trigger>
                <Popover.Content className='w-auto p-0'>
                  <Popover.Dialog>
                    <Calendar
                      aria-label={i18n.date.label}
                      value={toCalendarDate(field.value)}
                      onChange={value => {
                        if (!value) {
                          return;
                        }
                        const next = new Date(field.value);
                        next.setFullYear(value.year, value.month - 1, value.day);
                        field.onChange(next);
                      }}
                      minValue={parseDate('2020-01-01')}
                      maxValue={today(getLocalTimeZone())}
                    >
                      <Calendar.Header>
                        <Calendar.NavButton slot='previous' />
                        <Calendar.Heading />
                        <Calendar.NavButton slot='next' />
                      </Calendar.Header>
                      <Calendar.Grid>
                        <Calendar.GridHeader>
                          {day => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
                        </Calendar.GridHeader>
                        <Calendar.GridBody>{date => <Calendar.Cell date={date} />}</Calendar.GridBody>
                      </Calendar.Grid>
                    </Calendar>
                  </Popover.Dialog>
                </Popover.Content>
              </Popover>
              <p className='text-muted-foreground text-xs'>{i18n.date.description}</p>
            </div>

            <div className='space-y-2'>
              <p className='font-medium text-sm'>{i18n.time.label}</p>
              <span className='grid grid-cols-[1fr_max-content_1fr_max-content] items-center gap-4'>
                <Select
                  aria-label={i18n.time.hours}
                  value={String(field.value.getHours() + 1)}
                  onChange={key => {
                    const next = new Date(field.value);
                    next.setHours(Number(key) - 1);
                    field.onChange(next);
                  }}
                >
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator>
                      <ChevronDown className='h-4 w-4 opacity-50' />
                    </Select.Indicator>
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {Array.from({ length: 24 }).map((_, index) => (
                        <ListBox.Item
                          // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length time picker
                          key={index}
                          id={String(index + 1)}
                          textValue={String(index).padStart(2, '0')}
                        >
                          {String(index).padStart(2, '0')}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>
                {':'}
                <Select
                  aria-label={i18n.time.minutes}
                  value={String((Math.round(field.value.getMinutes() / 15) % 4) + 1)}
                  onChange={key => {
                    const next = new Date(field.value);
                    next.setMinutes((Number(key) - 1) * 15);
                    field.onChange(next);
                  }}
                >
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator>
                      <ChevronDown className='h-4 w-4 opacity-50' />
                    </Select.Indicator>
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {Array.from({ length: 4 }).map((_, index) => (
                        <ListBox.Item
                          // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length time picker
                          key={index}
                          id={String(index + 1)}
                          textValue={String(index * 15).padStart(2, '0')}
                        >
                          {String(index * 15).padStart(2, '0')}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>
                <Clock className='opacity-50' />
              </span>
              <p className='text-muted-foreground text-xs'>{i18n.time.description}</p>
            </div>
          </div>
        )}
      />

      <Controller
        name='newExecution.effort'
        control={form.control}
        render={({ field: { value, onChange } }) => (
          <div className='space-y-2'>
            <p className='font-medium text-sm'>{i18n.effort.label}</p>
            <div className='grid grid-cols-[64px_1fr] items-center gap-3'>
              <span className='h-10 rounded-md border border-input bg-background px-3 py-2 text-center text-sm'>
                {`${value.toFixed(2)}x`}
              </span>
              <Slider
                aria-label={i18n.effort.label}
                minValue={0.25}
                maxValue={2}
                step={0.01}
                value={value}
                onChange={next => onChange(Array.isArray(next) ? next[0] : next)}
              >
                <Slider.Track>
                  <Slider.Fill />
                  <Slider.Thumb />
                </Slider.Track>
              </Slider>
            </div>
            <p className='text-muted-foreground text-xs'>{i18n.effort.description}</p>
          </div>
        )}
      />
    </>
  );
}
