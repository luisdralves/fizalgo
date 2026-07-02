'use server';

import { eq, inArray } from 'drizzle-orm';
import { getRequestDb } from '@/db/request';
import { division, execution, person, task } from '@/db/schema';
import type { Division, Task } from '@/db/types';
import { getDict } from '@/i18n/server';
import { makeCreateTaskSchema, makeRegisterSchema, newId } from './form/schema';

export async function registerExecution(rawValues: unknown) {
  const fields = (await getDict()).add.form.fields;
  const values = makeRegisterSchema({ person: fields.person.error, task: fields.task.empty }).parse(rawValues);
  const db = await getRequestDb();

  const executions = await db.transaction(async tx => {
    let personId = values.personId;
    let personName: string;
    if (personId === newId) {
      const [created] = await tx.insert(person).values(values.newPerson).returning();
      personId = created.id;
      personName = created.name;
    } else {
      const [found] = await tx.select({ name: person.name }).from(person).where(eq(person.id, personId)).limit(1);
      personName = found.name;
    }

    const taskIds = [...new Set(values.executions.map(e => e.taskId))];
    const tasks = await tx
      .select({ id: task.id, name: task.name, xp: task.xp })
      .from(task)
      .where(inArray(task.id, taskIds));
    const tasksById = new Map(tasks.map(t => [t.id, t]));

    const out: { effort: number; person: { name: string }; task: { name: string; xp: number } }[] = [];
    for (const entry of values.executions) {
      const found = tasksById.get(entry.taskId);
      if (!found) {
        continue;
      }

      const [created] = await tx
        .insert(execution)
        .values({ taskId: entry.taskId, personId, date: entry.date, effort: entry.effort })
        .returning({ effort: execution.effort });

      out.push({ effort: created.effort, person: { name: personName }, task: { name: found.name, xp: found.xp } });
    }
    return out;
  });

  return executions;
}

export type CreatedTask = Task & { division: Division };

export async function createTask(rawValues: unknown): Promise<CreatedTask> {
  const fields = (await getDict()).add.form.fields;
  const values = makeCreateTaskSchema({ division: fields.division.error, task: fields.newTask.name.error }).parse(
    rawValues,
  );
  const db = await getRequestDb();

  const created = await db.transaction(async tx => {
    let resolvedDivision: Division;
    if (values.divisionId === newId) {
      [resolvedDivision] = await tx.insert(division).values(values.newDivision).returning();
    } else {
      [resolvedDivision] = await tx.select().from(division).where(eq(division.id, values.divisionId)).limit(1);
    }

    const [createdTask] = await tx
      .insert(task)
      .values({
        name: values.name,
        description: values.description || null,
        n: values.n,
        everyN: values.everyN,
        everySpan: values.everySpan,
        xp: values.xp,
        divisionId: resolvedDivision.id,
      })
      .returning();

    return { ...createdTask, division: resolvedDivision };
  });

  // No revalidatePath: dynamic routes refetch on navigation (see db/request.ts), and the caller
  // adds the returned task to local state for immediate in-place use.
  return created;
}
