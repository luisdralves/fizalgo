'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import type { I18N } from '@/i18n';
import { format } from '@/lib/date-fns';
import { cn } from '@/lib/utils';
import { CalendarIcon, Clock } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import type { FormSchema } from './schema';

type Props = {
  i18n: I18N['add']['form']['fields']['newExecution'];
};

export function ExecutionClient({ i18n }: Props) {
  const form = useFormContext<FormSchema>();

  return (
    <>
      <FormField
        control={form.control}
        name='newExecution.date'
        key='newExecution.date'
        render={({ field }) => (
          <>
            <FormItem className='flex flex-col'>
              <FormLabel>{i18n.date.label}</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn('pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}
                    >
                      {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                      <CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className='w-auto p-0' align='start'>
                  <Calendar
                    mode='single'
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={date => date > new Date() || date < new Date('2020-01-01')}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormDescription>{i18n.date.description}</FormDescription>
              <FormMessage />
            </FormItem>

            <FormItem>
              <FormLabel>{i18n.time.label}</FormLabel>
              <FormControl>
                <span className='grid grid-cols-[1fr_max-content_1fr_max-content] items-center gap-4'>
                  <Select
                    value={String(field.value.getHours() + 1)}
                    onValueChange={value => {
                      const newDate = new Date(field.value);
                      newDate.setHours(Number(value) - 1);
                      field.onChange(newDate);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }).map((_, index) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: time picker
                        <SelectItem key={index} value={String(index + 1)}>
                          {String(index).padStart(2, '0')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {':'}
                  <Select
                    value={String((Math.round(field.value.getMinutes() / 15) % 4) + 1)}
                    onValueChange={value => {
                      const newDate = new Date(field.value);
                      newDate.setMinutes((Number(value) - 1) * 15);
                      field.onChange(newDate);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 4 }).map((_, index) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: time picker
                        <SelectItem key={index} value={String(index + 1)}>
                          {String(index * 15).padStart(2, '0')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Clock className='opacity-50' />
                </span>
              </FormControl>
              <FormDescription>{i18n.time.description}</FormDescription>
              <FormMessage />
            </FormItem>
          </>
        )}
      />

      <FormField
        control={form.control}
        name='newExecution.effort'
        key='newExecution.effort'
        render={({ field: { value, onChange, ...rest } }) => (
          <FormItem>
            <FormLabel>{i18n.effort.label}</FormLabel>
            <FormControl>
              <span className='grid grid-cols-[64px_1fr] items-center gap-3'>
                <span
                  className={
                    'h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-center text-sm ring-offset-background'
                  }
                >
                  {`${value.toFixed(2)}x`}
                </span>
                <Slider
                  defaultValue={[1]}
                  min={0.25}
                  max={2}
                  step={0.01}
                  {...rest}
                  value={[value]}
                  onValueChange={value => onChange(value[0])}
                />
              </span>
            </FormControl>
            <FormDescription>{i18n.effort.description}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
