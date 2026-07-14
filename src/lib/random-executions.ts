import { applyTimeOfDay, timesOfDay } from '@/config/time-of-day';
import type { Db } from '@/db';
import { execution, person, task } from '@/db/schema';

const personMaxTimes = 6;
const taskMaxTimes = 4;

export const insertRandomExecutions = async (db: Db): Promise<number> => {
  const people = await db.select().from(person);
  const tasks = await db.select().from(task);
  if (!people.length || !tasks.length) {
    return 0;
  }

  const rows: (typeof execution.$inferInsert)[] = [];
  for (let i = 0; i <= Math.random() * personMaxTimes; i++) {
    const randomPerson = people[Math.floor(Math.random() * people.length)];

    for (let j = 0; j <= Math.random() * taskMaxTimes; j++) {
      const randomTask = tasks[Math.floor(Math.random() * tasks.length)];

      rows.push({
        personId: randomPerson.id,
        taskId: randomTask.id,
        date: applyTimeOfDay(new Date(), timesOfDay[Math.floor(Math.random() * timesOfDay.length)]),
        effort: Math.random() * 1.5 + 0.5,
      });
    }
  }

  await db.insert(execution).values(rows);
  return rows.length;
};
