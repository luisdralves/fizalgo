'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Button, toast } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type ReactNode, useMemo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { I18N } from '@/i18n';
import { tReplacer } from '@/i18n/t';
import { Span } from '@/lib/span-enum';
import { registerExecution } from '../actions';
import { type FormErrors, type FormSchema, makeFormSchema, newId } from './schema';

type Props = {
  sections: ReactNode[];
  i18n: Pick<I18N['add']['form'], 'messages' | 'actions'> & { and: string };
  errors: FormErrors;
  prefill?: { divisionId?: string; taskId?: string };
  returnTo?: string;
};

export function AddForm({ sections, i18n, errors, prefill, returnTo }: Props) {
  const [ref] = useAutoAnimate();
  const router = useRouter();
  const now = useMemo(() => new Date(), []);
  const { person, division, task } = errors;
  const resolver = useMemo(() => zodResolver(makeFormSchema({ person, division, task })), [person, division, task]);

  const form = useForm<FormSchema>({
    resolver,
    defaultValues: {
      divisionId: prefill?.divisionId ?? '',
      newDivision: {
        name: '',
      },
      personId: '',
      newPerson: {
        name: '',
      },
      taskIds: prefill?.taskId ? [prefill.taskId] : [],
      newTask: {
        name: '',
        n: 1,
        everyN: 2,
        everySpan: Span.DAY,
        xp: 1,
      },
      newExecution: {
        date: now,
        effort: 1,
      },
    },
  });

  async function onSubmit(values: FormSchema) {
    const executions = await registerExecution(values);

    const taskNames = executions.map(({ task }) => `"${task.name}"`);
    const lastTaskName = taskNames.pop();

    toast.success(i18n.messages.success.title, {
      description: tReplacer(i18n.messages.success.description[executions.length === 1 ? 'singular' : 'plural'], {
        person: executions[0].person.name,
        task: [...(taskNames.length ? [taskNames.join(', ')] : []), lastTaskName].join(` ${i18n.and} `),
        xp: String(Math.round(executions.reduce((total, { task, effort }) => total + task.xp * effort, 0))),
      }),
    });

    if (returnTo) {
      router.push(returnTo);
      return;
    }

    if ([values.divisionId, values.personId, ...values.taskIds].includes(newId)) {
      router.refresh();
    }

    form.reset();
  }

  return (
    <FormProvider {...form}>
      <form ref={ref} onSubmit={form.handleSubmit(onSubmit)} className='w-full space-y-8'>
        {sections}

        <Button type='submit' fullWidth className='relative' isDisabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className='absolute right-6 h-4 w-4 animate-spin' />}
          {i18n.actions.register}
        </Button>
      </form>
    </FormProvider>
  );
}
