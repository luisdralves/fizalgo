'use server';

import { eq } from 'drizzle-orm';
import { getRequestDb } from '@/db/request';
import { division, execution, person, task } from '@/db/schema';
import { getDict } from '@/i18n/server';
import { makeFormSchema, newId } from './form/schema';

export async function registerExecution(rawValues: unknown) {
  const fields = (await getDict()).add.form.fields;
  const values = makeFormSchema({
    person: fields.person.error,
    division: fields.division.error,
    task: fields.task.empty,
  }).parse(rawValues);
  const db = await getRequestDb();

  const executions = await db.transaction(async tx => {
    // Resolve the person once (a new person is created a single time, not per task).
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

    // New division is created at most once, lazily, only if a new task needs it.
    let divisionId = values.divisionId;
    let divisionResolved = false;
    const ensureDivisionId = async () => {
      if (!divisionResolved) {
        if (divisionId === newId) {
          const [created] = await tx.insert(division).values(values.newDivision).returning({ id: division.id });
          divisionId = created.id;
        }
        divisionResolved = true;
      }
      return divisionId;
    };

    const out: { effort: number; person: { name: string }; task: { name: string; xp: number } }[] = [];
    for (const taskId of values.taskIds) {
      let realTaskId = taskId;
      let taskName: string;
      let taskXp: number;
      if (taskId === newId) {
        const [created] = await tx
          .insert(task)
          .values({ ...values.newTask, divisionId: await ensureDivisionId() })
          .returning({ id: task.id, name: task.name, xp: task.xp });
        realTaskId = created.id;
        taskName = created.name;
        taskXp = created.xp;
      } else {
        const [found] = await tx
          .select({ name: task.name, xp: task.xp })
          .from(task)
          .where(eq(task.id, realTaskId))
          .limit(1);
        taskName = found.name;
        taskXp = found.xp;
      }

      const [created] = await tx
        .insert(execution)
        .values({
          taskId: realTaskId,
          personId,
          date: values.newExecution.date,
          effort: values.newExecution.effort,
        })
        .returning({ effort: execution.effort });

      out.push({ effort: created.effort, person: { name: personName }, task: { name: taskName, xp: taskXp } });
    }
    return out;
  });

  // No revalidatePath: dynamic routes re-render on navigation; the form's own
  // router.refresh() (when a new person/division/task is added) updates the dropdowns.
  return executions;
}
