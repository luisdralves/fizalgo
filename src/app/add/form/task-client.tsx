'use client';

import { Description, FieldError, Input, Label, ListBox, Select, Separator, TextField } from '@heroui/react';
import { ChevronDown, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { InputNumber } from '@/components/ui/input-number';
import type { Task } from '@/db/types';
import type { I18N } from '@/i18n';
import { stringifyFreq } from '@/lib/span';
import { Span } from '@/lib/span-enum';
import { cn } from '@/lib/utils';
import { type FormSchema, newId } from './schema';

type Props = {
  i18n: { labels: Pick<I18N['common']['labels'], 'every' | 'span' | 'time' | 'by'> } & Pick<
    I18N['add']['form']['fields'],
    'task' | 'newTask'
  >;
  tasks: Task[];
};

export function TaskClient({ i18n, tasks }: Props) {
  const form = useFormContext<FormSchema>();
  const selectedDivisionId = form.watch('divisionId');
  const selectedTaskIds = form.watch('taskIds');
  const currentNewTaskN = form.watch('newTask.n');
  const currentNewTaskEveryN = form.watch('newTask.everyN');
  const options = useMemo(
    () => tasks.filter(({ divisionId }) => divisionId === selectedDivisionId),
    [selectedDivisionId, tasks],
  );

  return (
    <>
      <Controller
        name='taskIds'
        control={form.control}
        render={({ field, fieldState }) => (
          <Select
            aria-label={i18n.task.label}
            selectionMode='multiple'
            value={field.value ?? []}
            onChange={keys => field.onChange(Array.isArray(keys) ? keys.map(String) : [])}
            isInvalid={!!fieldState.error}
            className={cn('transition-opacity', !selectedDivisionId && 'pointer-events-none opacity-25')}
          >
            <Label>{i18n.task.label}</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator>
                <ChevronDown className='h-4 w-4 opacity-50' />
              </Select.Indicator>
            </Select.Trigger>
            <Select.Popover>
              <ListBox selectionMode='multiple'>
                {options.map(task => (
                  <ListBox.Item key={task.id} id={task.id} textValue={task.name}>
                    <div className='grid'>
                      {task.name}
                      <small className='mt-1 font-thin text-xs leading-none opacity-50'>
                        {stringifyFreq(i18n.labels, task)}
                      </small>
                    </div>
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
                <ListBox.Item id={newId} textValue={i18n.task.new}>
                  <span className='flex items-center gap-1'>
                    <Plus className='h-4 w-4' />
                    {i18n.task.new}
                  </span>
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              </ListBox>
            </Select.Popover>
            {fieldState.error ? (
              <FieldError>{fieldState.error.message}</FieldError>
            ) : (
              <Description>{i18n.task[selectedDivisionId ? 'description' : 'notReady']}</Description>
            )}
          </Select>
        )}
      />

      {selectedTaskIds?.includes(newId) && (
        <>
          <Controller
            name='newTask.name'
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                name={field.name}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                isInvalid={!!fieldState.error}
              >
                <Label>{i18n.newTask.name.label}</Label>
                <Input ref={field.ref} placeholder={i18n.newTask.name.placeholder} />
                {fieldState.error ? (
                  <FieldError>{fieldState.error.message}</FieldError>
                ) : (
                  <Description>{i18n.newTask.name.description}</Description>
                )}
              </TextField>
            )}
          />

          <div className='space-y-2'>
            <p className='font-medium text-sm'>{i18n.newTask.frequency.label}</p>
            <span className='flex items-center gap-2'>
              <Controller
                name='newTask.n'
                control={form.control}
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
              {i18n.labels.time[Number(currentNewTaskN) === 1 ? 'singular' : 'plural']}
            </span>
            <div className='grid grid-cols-[max-content_max-content_3fr] items-center gap-2'>
              <span className='w-max'>{i18n.labels.every}</span>
              <Controller
                name='newTask.everyN'
                control={form.control}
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
                name='newTask.everySpan'
                control={form.control}
                render={({ field }) => (
                  <Select
                    aria-label={i18n.newTask.frequency.label}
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
                        {[Span.HOUR, Span.DAY, Span.WEEK, Span.MONTH, Span.YEAR, Span.DECADE, Span.CENTURY].map(
                          span => (
                            <ListBox.Item key={span} id={span} textValue={i18n.labels.span[span].singular}>
                              {i18n.labels.span[span][Number(currentNewTaskEveryN) === 1 ? 'singular' : 'plural']}
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                          ),
                        )}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                )}
              />
            </div>
          </div>

          <Controller
            name='newTask.xp'
            control={form.control}
            render={({ field }) => (
              <div className='space-y-2'>
                <p className='font-medium text-sm'>{i18n.newTask.xp.label}</p>
                <InputNumber
                  aria-label={i18n.newTask.xp.label}
                  className='max-w-[120px]'
                  value={field.value}
                  onChange={field.onChange}
                  min={1}
                  max={32}
                />
                <p className='text-muted-foreground text-xs'>{i18n.newTask.xp.description}</p>
              </div>
            )}
          />

          <Separator />
        </>
      )}
    </>
  );
}
