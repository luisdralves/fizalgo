'use client';

import { Button, toast } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { applyTimeOfDay, timeOfDayFromHours } from '@/config/time-of-day';
import type { Division, Person } from '@/db/types';
import { tReplacer } from '@/i18n/t';
import { celebrate } from '@/lib/confetti';
import { registerExecution } from '../actions';
import { makeSessionSchema, newId, type SessionSchema } from './schema';
import { SessionHeader } from './session-header';
import { TaskBasket } from './task-basket';
import type { FormI18n, TaskWithDivision } from './types';

type Props = {
  people: Person[];
  divisions: Division[];
  tasks: TaskWithDivision[];
  defaultPersonId?: string;
  prefillTaskId?: string;
  returnTo?: string;
  i18n: FormI18n;
};

// Midday keeps the session date's day component stable across time-of-day shifts and TZ math.
const startOfToday = () => {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return now;
};

export function AddForm({ people, divisions, tasks, defaultPersonId, prefillTaskId, returnTo, i18n }: Props) {
  const router = useRouter();

  // Tasks created inline during this session, merged with the server-provided list. Deduped by id
  // so a router.refresh() (on new-person submit) that surfaces a just-created task can't double it.
  const [createdTasks, setCreatedTasks] = useState<TaskWithDivision[]>([]);
  const allTasks = useMemo(() => {
    const byId = new Map<string, TaskWithDivision>();
    for (const task of [...createdTasks, ...tasks]) {
      byId.set(task.id, task);
    }
    return [...byId.values()];
  }, [createdTasks, tasks]);

  const resolver = useMemo(
    () => zodResolver(makeSessionSchema({ person: i18n.fields.person.error, task: i18n.fields.task.empty })),
    [i18n.fields.person.error, i18n.fields.task.empty],
  );

  const form = useForm<SessionSchema>({
    resolver,
    defaultValues: {
      personId: defaultPersonId ?? '',
      newPerson: { name: '' },
      date: startOfToday(),
      lines: prefillTaskId
        ? [{ taskId: prefillTaskId, timeOfDay: timeOfDayFromHours(new Date().getHours()), effort: 1 }]
        : [],
    },
  });

  const onTaskCreated = useCallback((task: TaskWithDivision) => setCreatedTasks(prev => [task, ...prev]), []);

  async function onSubmit(values: SessionSchema) {
    let executions: Awaited<ReturnType<typeof registerExecution>>;
    try {
      executions = await registerExecution({
        personId: values.personId,
        newPerson: values.newPerson,
        executions: values.lines.map(line => ({
          taskId: line.taskId,
          date: applyTimeOfDay(values.date, line.timeOfDay),
          effort: line.effort,
        })),
      });
    } catch {
      toast.danger(i18n.messages.error);
      return;
    }

    // Every line's task was gone by submit time (retired/deleted since page load): nothing recorded.
    if (!executions.length) {
      toast.danger(i18n.messages.error);
      return;
    }

    const taskNames = executions.map(({ task }) => `"${task.name}"`);
    const lastTaskName = taskNames.pop();
    const xp = Math.round(executions.reduce((total, { task, effort }) => total + task.xp * effort, 0));

    toast.success(i18n.messages.success.title, {
      description: tReplacer(i18n.messages.success.description[executions.length === 1 ? 'singular' : 'plural'], {
        person: executions[0].person.name,
        task: [...(taskNames.length ? [taskNames.join(', ')] : []), lastTaskName].join(` ${i18n.labels.and} `),
        xp: String(xp),
      }),
    });

    celebrate(xp);

    if (returnTo) {
      router.push(returnTo);
      return;
    }

    if (values.personId === newId) {
      router.refresh();
    }

    form.reset({ personId: values.personId, newPerson: { name: '' }, date: startOfToday(), lines: [] });
  }

  const lineCount = form.watch('lines').length;

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='w-full space-y-8'>
        <SessionHeader people={people} defaultPersonId={defaultPersonId} i18n={i18n} />

        <TaskBasket tasks={allTasks} divisions={divisions} i18n={i18n} onTaskCreated={onTaskCreated} />

        <Button type='submit' fullWidth className='relative' isDisabled={form.formState.isSubmitting || !lineCount}>
          {form.formState.isSubmitting && <Loader2 className='absolute right-6 h-4 w-4 animate-spin' />}
          {lineCount
            ? tReplacer(i18n.actions.registerCount[lineCount === 1 ? 'singular' : 'plural'], {
                count: String(lineCount),
              })
            : i18n.actions.register}
        </Button>
      </form>
    </FormProvider>
  );
}
