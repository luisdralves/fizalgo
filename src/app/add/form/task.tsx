import { asc, eq, isNull } from 'drizzle-orm';
import pick from 'lodash.pick';
import { getRequestDb } from '@/db/request';
import { task, taskPeriod } from '@/db/schema';
import { getDict } from '@/i18n/server';
import { TaskClient } from './task-client';

export async function Task() {
  const db = await getRequestDb();
  const dict = await getDict();
  // Order by the TaskPeriod view's `period` (ascending).
  const tasks = (
    await db
      .select({ task })
      .from(task)
      .leftJoin(taskPeriod, eq(taskPeriod.id, task.id))
      .where(isNull(task.retiredAt))
      .orderBy(asc(taskPeriod.period))
  ).map(row => row.task);

  return (
    <TaskClient
      tasks={tasks}
      i18n={{
        labels: pick(dict.common.labels, ['every', 'span', 'time', 'by']),
        ...pick(dict.add.form.fields, ['task', 'newTask']),
      }}
    />
  );
}
