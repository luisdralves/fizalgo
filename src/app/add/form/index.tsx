'use client';

import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { useToast } from '@/components/ui/use-toast';
import type { I18N } from '@/i18n';
import { tReplacer } from '@/i18n/t';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Span } from '@prisma/client';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type ReactNode, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { registerExecution } from '../actions';
import { type FormSchema, formSchema, newId } from './schema';

type Props = {
  sections: ReactNode[];
  i18n: Pick<I18N['add']['form'], 'messages' | 'actions'>;
};

export function AddForm({ sections, i18n }: Props) {
  const [ref] = useAutoAnimate();
  const { toast } = useToast();
  const router = useRouter();
  const now = useMemo(() => new Date(), []);

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      divisionId: '',
      newDivision: {
        name: '',
      },
      personId: '',
      newPerson: {
        name: '',
      },
      taskIds: [],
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

    toast({
      title: i18n.messages.success.title,
      description: tReplacer(i18n.messages.success.description[executions.length === 1 ? 'singular' : 'plural'], {
        person: executions[0].person.name,
        task: [...(taskNames.length ? [taskNames.join(', ')] : []), lastTaskName].join(' e '),
        xp: String(Math.round(executions.reduce((total, { task, effort }) => total + task.xp * effort, 0))),
      }),
    });

    if ([values.divisionId, values.personId, ...values.taskIds].includes(newId)) {
      router.refresh();
    }

    form.reset();
  }

  return (
    <Form {...form}>
      <form ref={ref} onSubmit={form.handleSubmit(onSubmit)} className='w-full space-y-8'>
        {sections}

        <Button className='relative w-full' type='submit' disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className='absolute right-6 h-4 w-4 animate-spin' />}
          {i18n.actions.register}
        </Button>
      </form>
    </Form>
  );
}
