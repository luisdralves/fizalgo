import i18n from '@/i18n';
import { prisma } from '@/lib/prisma';
import pick from 'lodash.pick';
import { TaskClient } from './task-client';

export async function Task() {
  const tasks = await prisma.task.findMany({
    orderBy: {
      period: {
        period: 'asc',
      },
    },
  });

  return (
    <TaskClient
      tasks={tasks}
      i18n={{
        labels: pick(i18n.common.labels, ['every', 'span', 'time']),
        ...pick(i18n.add.form.fields, ['task', 'newTask']),
      }}
    />
  );
}
