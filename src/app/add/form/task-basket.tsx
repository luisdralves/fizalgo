'use client';

import { Button, FieldError } from '@heroui/react';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { timeOfDayFromHours } from '@/config/time-of-day';
import type { Division } from '@/db/types';
import { AddTaskDrawer } from './add-task-drawer';
import type { SessionSchema } from './schema';
import { TaskLine } from './task-line';
import type { FormI18n, TaskWithDivision } from './types';

type Props = {
  tasks: TaskWithDivision[];
  divisions: Division[];
  i18n: FormI18n;
  onTaskCreated: (task: TaskWithDivision) => void;
};

export function TaskBasket({ tasks, divisions, i18n, onTaskCreated }: Props) {
  const form = useFormContext<SessionSchema>();
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'lines' });
  const tasksById = useMemo(() => new Map(tasks.map(task => [task.id, task])), [tasks]);
  const usedTaskIds = useMemo(() => new Set(fields.map(field => field.taskId)), [fields]);
  const linesError = form.formState.errors.lines;

  return (
    <div className='space-y-3'>
      <p className='font-medium text-sm'>{i18n.fields.session.what}</p>

      <ul className='space-y-2'>
        {fields.map((field, index) => {
          const task = tasksById.get(field.taskId);
          return task ? (
            <TaskLine
              key={field.id}
              index={index}
              task={task}
              control={form.control}
              onRemove={() => remove(index)}
              i18n={i18n}
            />
          ) : null;
        })}
      </ul>

      {linesError && <FieldError className='text-danger text-sm'>{linesError.message as string}</FieldError>}

      <AddTaskDrawer
        tasks={tasks}
        divisions={divisions}
        usedTaskIds={usedTaskIds}
        i18n={i18n}
        onAdd={taskIds => {
          for (const taskId of taskIds) {
            append({ taskId, timeOfDay: timeOfDayFromHours(new Date().getHours()), effort: 1 });
          }
        }}
        onRemove={taskIds => {
          const indices = fields.flatMap((field, index) => (taskIds.includes(field.taskId) ? [index] : []));
          if (indices.length) {
            remove(indices);
          }
        }}
        onTaskCreated={onTaskCreated}
      >
        <Button type='button' variant='outline' fullWidth>
          <Plus className='mr-2 h-4 w-4' />
          {i18n.actions.addTask}
        </Button>
      </AddTaskDrawer>
    </div>
  );
}
