'use client';

import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { useToast } from '@/components/ui/use-toast';
import { I18N } from '@/i18n';
import { tReplacer } from '@/i18n/t';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Span } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { registerExecution } from '../actions';
import { FormSchema, formSchema } from './schema';

type Props = {
  now: Date;
  sections: ReactNode[];
  i18n: Pick<I18N['add']['form'], 'messages' | 'actions'>;
};

export function AddForm({ now, sections, i18n }: Props) {
  const [ref] = useAutoAnimate();
  const { toast } = useToast();
  const router = useRouter();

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

    if ([values.divisionId, values.personId, ...values.taskIds].includes('new')) {
      router.refresh();
      if (values.personId === 'new') {
        form.resetField('newPerson');
        form.resetField('personId');
      }

      if (values.divisionId === 'new') {
        form.resetField('newDivision');
        form.resetField('divisionId');
      }

      if (values.taskIds.includes('new')) {
        form.resetField('newTask');
        form.resetField('taskIds');
      }
    }
  }

  return (
    <Form {...form}>
      <form ref={ref} onSubmit={form.handleSubmit(onSubmit)} className='w-full space-y-8'>
        {sections}

        <Button className='w-full' type='submit'>
          {i18n.actions.register}
        </Button>
      </form>
    </Form>
  );
}
