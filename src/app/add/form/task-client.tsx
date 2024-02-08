'use client';

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { InputNumber } from '@/components/ui/input-number';
import MultiSelect, { type Option } from '@/components/ui/multi-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import type { I18N } from '@/i18n';
import { stringifyFreq } from '@/lib/span';
import { cn } from '@/lib/utils';
import { Span, type Task } from '@prisma/client';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { type FormSchema, newId } from './schema';

type Props = {
  i18n: { labels: Pick<I18N['common']['labels'], 'every' | 'span' | 'time'> } & Pick<
    I18N['add']['form']['fields'],
    'task' | 'newTask'
  >;
  tasks: Task[];
};

const taskToOption = ({ name, id, ...task }: Task): Option => ({
  labelSelected: name,
  labelSelectable: (
    <div className='grid'>
      {name}
      <small className='mt-1 font-thin text-xs leading-none opacity-50'>{stringifyFreq(task)}</small>
    </div>
  ),
  value: id,
});

export function TaskClient({ i18n, tasks }: Props) {
  const form = useFormContext<FormSchema>();
  const selectedDivisionId = form.watch('divisionId');
  const selectedTaskIds = form.watch('taskIds');
  const currentNewTaskN = form.watch('newTask.n');
  const currentNewTaskEveryN = form.watch('newTask.everyN');
  const options = useMemo(
    () => tasks.filter(({ divisionId, name }) => divisionId === selectedDivisionId).map(taskToOption),
    [selectedDivisionId, tasks],
  );

  return (
    <>
      <FormField
        control={form.control}
        name='taskIds'
        key='taskIds'
        render={({ field }) => (
          <FormItem className={cn('transition-opacity', !selectedDivisionId && 'pointer-events-none opacity-25')}>
            <FormLabel>{i18n.task.label}</FormLabel>
            <MultiSelect
              {...field}
              creatable={{
                labelSelectable: (
                  <span className='flex items-center gap-1'>
                    <Plus />
                    {i18n.task.new}
                  </span>
                ),
                labelSelected: i18n.task.new,
                value: newId,
              }}
              commandProps={{ shouldFilter: false }}
              options={options}
            />
            <FormDescription>{i18n.task[selectedDivisionId ? 'description' : 'notReady']}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {selectedTaskIds?.includes(newId) && (
        <>
          <FormField
            control={form.control}
            name='newTask.name'
            key='newTask.name'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{i18n.newTask.name.label}</FormLabel>
                <FormControl>
                  <Input placeholder={i18n.newTask.name.placeholder} {...field} />
                </FormControl>
                <FormDescription>{i18n.newTask.name.description}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormItem key='newTask.frequency'>
            <FormLabel>{i18n.newTask.frequency.label}</FormLabel>
            <div>
              <FormField
                control={form.control}
                name='newTask.n'
                render={({ field }) => (
                  <>
                    <span className='flex items-center gap-2'>
                      <FormControl>
                        <InputNumber
                          className='max-w-[40px] text-center'
                          {...field}
                          min={1}
                          max={32}
                          onDecrease={() => form.setValue('newTask.n', Math.max(field.value - 1, 1))}
                          onIncrease={() => form.setValue('newTask.n', Math.min(field.value + 1, 32))}
                        />
                      </FormControl>
                      {i18n.labels.time[Number(currentNewTaskN) === 1 ? 'singular' : 'plural']}
                    </span>
                    <FormMessage />
                  </>
                )}
              />
            </div>
            <div className='grid grid-cols-[max-content_max-content_3fr] items-center gap-2'>
              <span className='w-max'>{i18n.labels.every}</span>
              <FormField
                control={form.control}
                name='newTask.everyN'
                render={({ field }) => (
                  <>
                    <FormControl>
                      <InputNumber
                        className='max-w-[40px] text-center'
                        {...field}
                        min={1}
                        max={32}
                        onDecrease={() => form.setValue('newTask.everyN', Math.max(field.value - 1, 1))}
                        onIncrease={() => form.setValue('newTask.everyN', Math.min(field.value + 1, 32))}
                      />
                    </FormControl>
                    <FormMessage />
                  </>
                )}
              />
              <FormField
                control={form.control}
                name='newTask.everySpan'
                render={({ field }) => (
                  <>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {[Span.HOUR, Span.DAY, Span.WEEK, Span.MONTH, Span.YEAR, Span.DECADE, Span.CENTURY].map(
                          span => (
                            <SelectItem value={span} key={span}>
                              {i18n.labels.span[span][Number(currentNewTaskEveryN) === 1 ? 'singular' : 'plural']}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </>
                )}
              />
            </div>
          </FormItem>

          <FormField
            control={form.control}
            name='newTask.xp'
            key='newTask.xp'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{i18n.newTask.xp.label}</FormLabel>
                <FormControl>
                  <InputNumber
                    className='max-w-[40px] text-center'
                    {...field}
                    min={1}
                    max={32}
                    onDecrease={() => form.setValue('newTask.xp', Math.max(field.value - 1, 1))}
                    onIncrease={() => form.setValue('newTask.xp', Math.min(field.value + 1, 32))}
                  />
                </FormControl>
                <FormDescription>{i18n.newTask.xp.description}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Separator />
        </>
      )}
    </>
  );
}
